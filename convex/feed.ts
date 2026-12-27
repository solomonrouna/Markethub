import { query } from "./_generated/server";
import type { Id } from "./_generated/dataModel";

const FEED_SIZE = 24;
const STORES_ROW_SIZE = 12;

type StoreCard = { name: string; slug: string; logoUrl: string | null };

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
    const storeById = new Map<Id<"stores">, StoreCard>();
    for (const id of storeIds) {
      const store = await ctx.db.get("stores", id);
      if (store === null) continue;
      const logoUrl = store.logoId === undefined ? null : await ctx.storage.getUrl(store.logoId);
      storeById.set(id, { name: store.name, slug: store.slug, logoUrl });
    }

    // A product whose store has gone missing is left out, so no card has a broken link
    const withStore = products.filter((p) => storeById.has(p.storeId));

    return await Promise.all(
      withStore.map(async (p) => {
        const store = storeById.get(p.storeId)!;
        return {
          _id: p._id,
          name: p.name,
          priceKobo: p.priceKobo,
          stock: p.stock,
          createdAt: p._creationTime,
          likeCount: p.likeCount ?? 0,
          imageUrl: p.imageId === undefined ? null : await ctx.storage.getUrl(p.imageId),
          storeName: store.name,
          storeSlug: store.slug,
          storeLogoUrl: store.logoUrl,
        };
      }),
    );
  },
});

// PUBLIC: stores for the row along the top of Home.
// Only stores that have at least one ACTIVE product, the one that posted most recently first.
// Anyone can call this, so it returns safe fields only.
export const listActiveStores = query({
  args: {},
  handler: async (ctx) => {
    const recent = await ctx.db
      .query("products")
      .withIndex("by_status", (q) => q.eq("status", "active"))
      .order("desc")
      .take(60);

    // The list is newest first, so the first time we meet a store is its most recent post
    const storeIds = Array.from(new Set(recent.map((p) => p.storeId))).slice(0, STORES_ROW_SIZE);

    const stores = [];
    for (const id of storeIds) {
      const store = await ctx.db.get("stores", id);
      if (store === null) continue;
      stores.push({
        _id: store._id,
        name: store.name,
        slug: store.slug,
        logoUrl: store.logoId === undefined ? null : await ctx.storage.getUrl(store.logoId),
      });
    }
    return stores;
  },
});