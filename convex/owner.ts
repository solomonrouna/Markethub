import { getAuthUserId } from "@convex-dev/auth/server";
import { v } from "convex/values";
import { query } from "./_generated/server";

export const isMyProduct = query({
  args: { productId: v.id("products") },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (userId === null) return false;
    const product = await ctx.db.get("products", args.productId);
    if (product === null) return false;
    const store = await ctx.db.get("stores", product.storeId);
    return store?.ownerId === userId;
  },
});