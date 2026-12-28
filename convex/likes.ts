import { getAuthUserId } from "@convex-dev/auth/server";
import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { notify } from "./notify";

// Like if not liked yet, unlike if already liked
export const toggle = mutation({
  args: { productId: v.id("products") },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (userId === null) return { error: "NOT_SIGNED_IN" };

    const profile = await ctx.db
      .query("profiles")
      .withIndex("by_userId", (q) => q.eq("userId", userId))
      .unique();
    if (profile === null) return { error: "NO_PROFILE" };

    const product = await ctx.db.get("products", args.productId);
    if (product === null || product.status !== "active") {
      return { error: "NO_PRODUCT" };
    }

    const existing = await ctx.db
      .query("likes")
      .withIndex("by_userId_productId", (q) =>
        q.eq("userId", userId).eq("productId", args.productId),
      )
      .unique();
    const count = product.likeCount ?? 0;

    if (existing !== null) {
      await ctx.db.delete("likes", existing._id);
      await ctx.db.patch("products", product._id, { likeCount: Math.max(0, count - 1) });
    } else {
      await ctx.db.insert("likes", { userId, productId: args.productId });
      await ctx.db.patch("products", product._id, { likeCount: count + 1 });

      // Tell the store owner
      const store = await ctx.db.get("stores", product.storeId);
      if (store !== null) {
        await notify(ctx, {
          userId: store.ownerId,
          actorId: userId,
          type: "like",
          productId: product._id,
        });
      }
    }
    return { error: null };
  },
});

// Which products have I liked? Used to fill in my hearts
export const mine = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (userId === null) return [];
    const rows = await ctx.db
      .query("likes")
      .withIndex("by_userId_productId", (q) => q.eq("userId", userId))
      .order("desc")
      .take(500);
    return rows.map((row) => row.productId);
  },
});