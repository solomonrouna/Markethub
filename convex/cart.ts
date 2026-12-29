import { getAuthUserId } from "@convex-dev/auth/server";
import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

const MAX_ITEMS = 30;

// Set how many of a product I want. 0 removes it.
export const setQuantity = mutation({
  args: { productId: v.id("products"), quantity: v.number() },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (userId === null) return { error: "NOT_SIGNED_IN" };

    const existing = await ctx.db
      .query("cartItems")
      .withIndex("by_userId_productId", (q) =>
        q.eq("userId", userId).eq("productId", args.productId),
      )
      .unique();

    if (args.quantity === 0) {
      if (existing !== null) await ctx.db.delete("cartItems", existing._id);
      return { error: null };
    }
    if (!Number.isInteger(args.quantity) || args.quantity < 0) return { error: "BAD_QUANTITY" };

    const product = await ctx.db.get("products", args.productId);
    if (product === null || product.status !== "active") return { error: "NO_PRODUCT" };
    if (args.quantity > product.stock) return { error: "NOT_ENOUGH_STOCK" };

    const store = await ctx.db.get("stores", product.storeId);
    if (store === null) return { error: "NO_PRODUCT" };
    if (store.ownerId === userId) return { error: "OWN_PRODUCT" };

    if (existing !== null) {
      await ctx.db.patch("cartItems", existing._id, { quantity: args.quantity });
      return { error: null };
    }

    const mine = await ctx.db
      .query("cartItems")
      .withIndex("by_userId_productId", (q) => q.eq("userId", userId))
      .take(MAX_ITEMS);
    if (mine.length >= MAX_ITEMS) return { error: "CART_FULL" };

    await ctx.db.insert("cartItems", { userId, productId: args.productId, quantity: args.quantity });
    return { error: null };
  },
});

// Everything in my cart, with today's price and stock
export const list = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (userId === null) return [];

    const rows = await ctx.db
      .query("cartItems")
      .withIndex("by_userId_productId", (q) => q.eq("userId", userId))
      .take(MAX_ITEMS);

    return await Promise.all(
      rows.map(async (row) => {
        const product = await ctx.db.get("products", row.productId);
        const available = product !== null && product.status === "active" && product.stock > 0;
        const store = available ? await ctx.db.get("stores", product.storeId) : null;
        return {
          productId: row.productId,
          quantity: row.quantity,
          available,
          name: available ? product.name : "No longer available",
          priceKobo: available ? product.priceKobo : 0,
          stock: available ? product.stock : 0,
          storeId: store?._id ?? null,
          storeName: store?.name ?? "",
          imageUrl:
            available && product.imageId !== undefined
              ? await ctx.storage.getUrl(product.imageId)
              : null,
        };
      }),
    );
  },
});