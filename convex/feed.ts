import { getAuthUserId } from "@convex-dev/auth/server";
import { query } from "./_generated/server";
import type { Doc, Id } from "./_generated/dataModel";

const FEED_SIZE = 24;
const STORES_ROW_SIZE = 12;
const CANDIDATES = 100;

// The points. Change these to tune the feed.
const FOLLOW_POINTS = 50;
const NEW_POINTS = 40;
const NEW_LASTS_HOURS = 72;
const LIKE_POINTS = 2;
const MAX_COUNTED_LIKES = 20;

type StoreCard = { name: string; slug: string; logoUrl: string | null };

// Puts products in "For You" order. The list comes in newest first.
function rankForYou(products: Doc<"products">[], followed: Set<Id<"stores">>) {
  const newest = products[0]?._creationTime ?? 0;

  function score(p: Doc<"products">) {
    const hoursBehind = (newest - p._creationTime) / 3_600_000;
    const freshness = Math.max(0, 1 - hoursBehind / NEW_LASTS_HOURS);
    const follow = followed.has(p.storeId) ? FOLLOW_POINTS : 0;
    const likes = Math.min(p.likeCount ?? 0, MAX_COUNTED_LIKES) * LIKE_POINTS;
    return follow + freshness * NEW_POINTS + likes;
  }

  const waiting = products.filter((p) => p.stock > 0).sort((a, b) => score(b) - score(a));
  const soldOut = products.filter((p) => p.stock === 0);
  const feed: Doc<"products">[] = [];

  while (waiting.length > 0) {
    const lastStore = feed[feed.length - 1]?.storeId;
    const discoverySpot = feed.length % 3 === 2;

    let pick = waiting.findIndex(
      (p) => p.storeId !== lastStore && (!discoverySpot || !followed.has(p.storeId)),
    );
    if (pick === -1) pick = waiting.findIndex((p) => p.storeId !== lastStore);
    if (pick === -1) pick = 0;

    feed.push(...waiting.splice(pick, 1));
  }

  return [...feed, ...soldOut];
}

// PUBLIC: active products from all stores, in For You order.
// Anyone can call this, so it returns safe fields only.
export const listLatest = query({
  args: {},
  handler: async (ctx) => {
    // Only active products leave the backend. Hidden ones are filtered here, inside the query.
    const candidates = await ctx.db
      .query("products")
      .withIndex("by_status", (q) => q.eq("status", "active"))
      .order("desc")
      .take(CANDIDATES);

    // Which stores do I follow? Nobody signed in means none
    const userId = await getAuthUserId(ctx);
    const follows =
      userId === null
        ? []
        : await ctx.db
            .query("follows")
            .withIndex("by_userId_storeId", (q) => q.eq("userId", userId))
            .take(500);
    const followed = new Set(follows.map((f) => f.storeId));

    const products = rankForYou(candidates, followed).slice(0, FEED_SIZE);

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