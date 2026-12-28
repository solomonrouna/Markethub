import { v } from "convex/values";
import { query } from "./_generated/server";
import type { QueryCtx } from "./_generated/server";
import type { Id } from "./_generated/dataModel";

const PRODUCT_LIMIT = 24;
const STORE_LIMIT = 8;
const MAX_SEARCH_LENGTH = 64;

type StoreCard = { name: string; slug: string; logoUrl: string | null };

// Look each store up only once and keep the answers in a notebook (a Map)
async function loadStoreCards(ctx: QueryCtx, storeIds: Id<"stores">[]) {
  const byId = new Map<Id<"stores">, StoreCard>();
  for (const id of storeIds) {
    if (byId.has(id)) continue;
    const store = await ctx.db.get("stores", id);
    if (store === null) continue;
    const logoUrl = store.logoId === undefined ? null : await ctx.storage.getUrl(store.logoId);
    byId.set(id, { name: store.name, slug: store.slug, logoUrl });
  }
  return byId;
}

// PUBLIC: one product, for its own page. Anyone can call this, so it returns safe fields only.
// Returns null if the id is not a real product, the product is hidden, or its store is gone.
export const getProduct = query({
  args: { id: v.string() },
  handler: async (ctx, args) => {
    const productId = ctx.db.normalizeId("products", args.id);
    if (productId === null) return null;

    const product = await ctx.db.get("products", productId);
    if (product === null || product.status !== "active") return null;

    const store = await ctx.db.get("stores", product.storeId);
    if (store === null) return null;

    return {
      _id: product._id,
      name: product.name,
      description: product.description,
      priceKobo: product.priceKobo,
      stock: product.stock,
      createdAt: product._creationTime,
      imageUrl: product.imageId === undefined ? null : await ctx.storage.getUrl(product.imageId),
      store: {
        _id: store._id,
        name: store.name,
        slug: store.slug,
        city: store.city,
        state: store.state,
        logoUrl: store.logoId === undefined ? null : await ctx.storage.getUrl(store.logoId),
      },
    };
  },
});

// PUBLIC: search products and stores by name. Anyone can call this, so it returns safe fields only.
// Results come best match first. Only ACTIVE products are searched: hidden ones are filtered
// inside the search index itself, so they can never leak.
export const search = query({
  args: { text: v.string() },
  handler: async (ctx, args) => {
    const text = args.text.trim().slice(0, MAX_SEARCH_LENGTH);
    if (text === "") return { stores: [], products: [] };

    const productHits = await ctx.db
      .query("products")
      .withSearchIndex("search_name", (q) => q.search("name", text).eq("status", "active"))
      .take(PRODUCT_LIMIT);

    const storeHits = await ctx.db
      .query("stores")
      .withSearchIndex("search_name", (q) => q.search("name", text))
      .take(STORE_LIMIT);

    const storeCards = await loadStoreCards(
      ctx,
      productHits.map((p) => p.storeId),
    );

    // A product whose store has gone missing is left out, so no card has a broken link
    const products = await Promise.all(
      productHits
        .filter((p) => storeCards.has(p.storeId))
        .map(async (p) => {
          const store = storeCards.get(p.storeId)!;
          return {
            _id: p._id,
            name: p.name,
            priceKobo: p.priceKobo,
            stock: p.stock,
            createdAt: p._creationTime,
            imageUrl: p.imageId === undefined ? null : await ctx.storage.getUrl(p.imageId),
            storeName: store.name,
            storeSlug: store.slug,
            storeLogoUrl: store.logoUrl,
          };
        }),
    );

    const stores = await Promise.all(
      storeHits.map(async (s) => ({
        _id: s._id,
        name: s.name,
        slug: s.slug,
        city: s.city,
        state: s.state,
        logoUrl: s.logoId === undefined ? null : await ctx.storage.getUrl(s.logoId),
      })),
    );

    return { stores, products };
  },
});