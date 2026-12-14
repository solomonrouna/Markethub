import { query } from "./_generated/server";

const FEED_SIZE = 24;

// PUBLIC: the newest active products from all stores.
// Anyone can call this, so it returns safe fields only.
export const listLatest = query({
  args: {},
  handler: async (ctx) => {
    // Only active products leave the backend. Hidden ones are filtered here, inside the query.
    const products = await ctx.db
      .query("products")
      .withIndex("by_status", (q) => q.eq("status", "active"))
      .order("desc")
      .take(FEED_SIZE);

    // Several products can come from one store: look each store up only once
    const storeIds = Array.from(new Set(products.map((p) => p.storeId)));
    const stores = await Promise.all(storeIds.map((id) => ctx.db.get("stores", id)));
    const storeById = new Map(storeIds.map((id, i) => [id, stores[i]]));

    const withStore = products.filter((p) => storeById.get(p.storeId) != null);

    return await Promise.all(
      withStore.map(async (p) => {
        const store = storeById.get(p.storeId);
        return {
          _id: p._id,
          name: p.name,
          priceKobo: p.priceKobo,
          stock: p.stock,
          imageUrl: p.imageId === undefined ? null : await ctx.storage.getUrl(p.imageId),
          storeName: store?.name ?? "",
          storeSlug: store?.slug ?? "",
        };
      }),
    );
  },
});