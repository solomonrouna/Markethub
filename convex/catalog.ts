import { v } from "convex/values";
import { query } from "./_generated/server";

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
        name: store.name,
        slug: store.slug,
        city: store.city,
        state: store.state,
        logoUrl: store.logoId === undefined ? null : await ctx.storage.getUrl(store.logoId),
      },
    };
  },
});