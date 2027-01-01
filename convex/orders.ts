import { getAuthUserId } from "@convex-dev/auth/server";
import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import type { MutationCtx } from "./_generated/server";
import type { Doc } from "./_generated/dataModel";
import { notify } from "./notify";
import { orderMoney } from "./pricing";

// Turns my cart into one order per store
export const place = mutation({
  args: { address: v.string(), phone: v.string() },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (userId === null) return { error: "NOT_SIGNED_IN" };

    const address = args.address.trim();
    const phone = args.phone.replace(/\s/g, "");
    if (address.length < 10 || address.length > 200) return { error: "BAD_ADDRESS" };
    if (!/^\+?\d{10,14}$/.test(phone)) return { error: "BAD_PHONE" };

    const cart = await ctx.db
      .query("cartItems")
      .withIndex("by_userId_productId", (q) => q.eq("userId", userId))
      .take(30);
    if (cart.length === 0) return { error: "EMPTY_CART" };

    const recent = await ctx.db
      .query('orders')
      .withIndex('by_buyerId', (q) => q.eq('buyerId', userId).gt('_creationTime', Date.now() - 60 * 60 * 1000))
      .take(10);
    if (recent.length >= 10) return { error: 'TOO_MANY_ORDERS' };

    // Check every item first, so we never save half an order
    const lines = [];
    for (const row of cart) {
      const product = await ctx.db.get("products", row.productId);
      if (product === null || product.status !== "active") return { error: "NO_PRODUCT" };
      if (row.quantity > product.stock) return { error: "NOT_ENOUGH_STOCK" };
      lines.push({ row, product });
    }

    const storeIds = Array.from(new Set(lines.map((l) => l.product.storeId)));
    for (const storeId of storeIds) {
      const store = await ctx.db.get("stores", storeId);
      if (store === null || store.ownerId === userId) return { error: "NO_PRODUCT" };
    }

    for (const storeId of storeIds) {
      const mine = lines.filter((l) => l.product.storeId === storeId);
      const items = mine.map((l) => ({
        productId: l.product._id,
        name: l.product.name,
        priceKobo: l.product.priceKobo,
        quantity: l.row.quantity,
      }));
      const money = orderMoney(items.reduce((sum, i) => sum + i.priceKobo * i.quantity, 0));

      await ctx.db.insert("orders", {
        buyerId: userId,
        storeId,
        items,
        itemsKobo: money.items,
        deliveryKobo: money.delivery,
        totalKobo: money.total,
        commissionKobo: money.commission,
        paystackKobo: money.paystack,
        sellerKobo: money.seller,
        address,
        phone,
        status: "placed",
      });

      for (const l of mine) {
        await ctx.db.patch("products", l.product._id, { stock: l.product.stock - l.row.quantity });
        await ctx.db.delete("cartItems", l.row._id);
      }

      const store = await ctx.db.get("stores", storeId);
      if (store !== null) {
        await notify(ctx, { userId: store.ownerId, actorId: userId, type: "order_placed", productId: items[0].productId });
      }
    }
    return { error: null };
  },
});

// Orders I bought
export const mine = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (userId === null) return [];
    const orders = await ctx.db
      .query("orders")
      .withIndex("by_buyerId", (q) => q.eq("buyerId", userId))
      .order("desc")
      .take(50);
    return await Promise.all(
      orders.map(async (o) => {
        const store = await ctx.db.get("stores", o.storeId);
        return { ...o, storeName: store?.name ?? "Store" };
      }),
    );
  },
});

// Orders people placed at MY store
export const forStore = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (userId === null) return [];
    const store = await ctx.db
      .query("stores")
      .withIndex("by_ownerId", (q) => q.eq("ownerId", userId))
      .unique();
    if (store === null) return [];
    const orders = await ctx.db
      .query("orders")
      .withIndex("by_storeId", (q) => q.eq("storeId", store._id))
      .order("desc")
      .take(50);
    return await Promise.all(
      orders.map(async (o) => {
        const buyer = await ctx.db
          .query("profiles")
          .withIndex("by_userId", (q) => q.eq("userId", o.buyerId))
          .unique();
        return { ...o, buyerName: buyer?.fullName ?? "Customer" };
      }),
    );
  },
});

async function restock(ctx: MutationCtx, order: Doc<"orders">) {
  for (const item of order.items) {
    const product = await ctx.db.get("products", item.productId);
    if (product !== null) {
      await ctx.db.patch("products", product._id, { stock: product.stock + item.quantity });
    }
  }
}

// One button for both sides: the server decides who may do what, and when
export const act = mutation({
  args: {
    orderId: v.id("orders"),
    action: v.union(
      v.literal("next"),
      v.literal("cancel"),
      v.literal("received"),
      v.literal("problem"),
      v.literal("solved"),
    ),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (userId === null) return { error: "NOT_SIGNED_IN" };
    const order = await ctx.db.get("orders", args.orderId);
    if (order === null) return { error: "NO_ORDER" };

    const store = await ctx.db.get("stores", order.storeId);
    const isSeller = store?.ownerId === userId;
    const isBuyer = order.buyerId === userId;

    if (args.action === "next" && isSeller) {
      const next =
        order.status === "placed" ? "preparing"
        : order.status === "preparing" ? "on_the_way"
        : order.status === "on_the_way" ? "delivered"
        : null;
      if (next === null) return { error: "NOT_ALLOWED" };
      await ctx.db.patch("orders", order._id, { status: next });
      if (next === "on_the_way" || next === "delivered") {
        await notify(ctx, {
          userId: order.buyerId,
          actorId: userId,
          type: next === "delivered" ? "order_delivered" : "order_on_the_way",
          productId: order.items[0].productId,
        });
      }
      return { error: null };
    }

    // Seller may cancel before it leaves; buyer only before the seller starts
    const canCancel =
      (isSeller && (order.status === "placed" || order.status === "preparing")) ||
      (isBuyer && order.status === "placed");
    if (args.action === "cancel" && canCancel) {
      await ctx.db.patch("orders", order._id, { status: "cancelled" });
      await restock(ctx, order);
      return { error: null };
    }

    const onItsWay = order.status === "on_the_way" || order.status === "delivered";
    if (args.action === "received" && isBuyer && onItsWay) {
      await ctx.db.patch("orders", order._id, { status: "received" });
      return { error: null };
    }

    if (args.action === "problem" && isBuyer && onItsWay) {
      await ctx.db.patch("orders", order._id, { status: "problem" });
      if (store !== null) {
        await notify(ctx, { userId: store.ownerId, actorId: userId, type: "order_problem", productId: order.items[0].productId });
      }
      return { error: null };
    }

    // Only the buyer can close their own complaint
    if (args.action === "solved" && isBuyer && order.status === "problem") {
      await ctx.db.patch("orders", order._id, { status: "received" });
      return { error: null };
    }

    return { error: "NOT_ALLOWED" };
  },
});