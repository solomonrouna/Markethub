import { getAuthUserId } from "@convex-dev/auth/server";
import { query } from "./_generated/server";

// Newest products from the stores I follow
export const list = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (userId === null) return [];

    const follows = await ctx.db
      .query("follows")
      .withIndex("by_userId_storeId", (q) => q.eq("userId", userId))
      .take(50);

    const perStore = await Promise.all(
      follows.map(async (f) => {
        const store = await ctx.db.get("stores", f.storeId);
        if (store === null) return [];
        const logoUrl = store.logoId === undefined ? null : await ctx.storage.getUrl(store.logoId);
        const products = await ctx.db
          .query("products")
          .withIndex("by_storeId", (q) => q.eq("storeId", f.storeId))
          .order("desc")
          .take(24);
        return products
          .filter((p) => p.status === "active")
          .map((p) => ({ p, store, logoUrl }));
      }),
    );

    const newest = perStore
      .flat()
      .sort((a, b) => b.p._creationTime - a.p._creationTime)
      .slice(0, 24);

    return await Promise.all(
      newest.map(async ({ p, store, logoUrl }) => ({
        _id: p._id,
        name: p.name,
        priceKobo: p.priceKobo,
        stock: p.stock,
        createdAt: p._creationTime,
        likeCount: p.likeCount ?? 0,
        imageUrl: p.imageId === undefined ? null : await ctx.storage.getUrl(p.imageId),
        storeName: store.name,
        storeSlug: store.slug,
        storeLogoUrl: logoUrl,
      })),
    );
  },
});