import { getAuthUserId } from "@convex-dev/auth/server";
import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import type { MutationCtx, QueryCtx } from "./_generated/server";
import type { Id } from "./_generated/dataModel";

const MAX_IMAGE_BYTES = 2 * 1024 * 1024; // 2 MB
const ALLOWED_IMAGE_TYPES: string[] = ["image/jpeg", "image/png", "image/webp"];

type Details = { name: string; description: string; priceKobo: number; stock: number };

// One set of rules for create and update. Returns null if anything is wrong.
function cleanProduct(args: Details) {
  const name = args.name.trim();
  const description = args.description.trim();
  const badName = name.length < 2 || name.length > 80;
  const badDescription = description.length > 500;
  const badPrice =
    !Number.isInteger(args.priceKobo) || args.priceKobo < 100 || args.priceKobo > 1_000_000_000;
  const badStock = !Number.isInteger(args.stock) || args.stock < 0 || args.stock > 100_000;
  if (badName || badDescription || badPrice || badStock) return null;
  return { name, description, priceKobo: args.priceKobo, stock: args.stock };
}

async function getMyStore(ctx: QueryCtx | MutationCtx, userId: Id<"users">) {
  return await ctx.db
    .query("stores")
    .withIndex("by_ownerId", (q) => q.eq("ownerId", userId))
    .unique();
}

// The "inspection desk" for a product picture. Returns an error word, or null if fine.
async function checkImage(ctx: MutationCtx, imageId: Id<"_storage">) {
  // Never accept a file that a store logo or another product already uses
  const usedByStore = await ctx.db
    .query("stores")
    .withIndex("by_logoId", (q) => q.eq("logoId", imageId))
    .first();
  const usedByProduct = await ctx.db
    .query("products")
    .withIndex("by_imageId", (q) => q.eq("imageId", imageId))
    .first();
  if (usedByStore !== null || usedByProduct !== null) return "FILE_IN_USE";

  const file = await ctx.db.system.get("_storage", imageId);
  if (file === null) return "FILE_MISSING";

  if (file.size > MAX_IMAGE_BYTES) {
    await ctx.storage.delete(imageId);
    return "TOO_BIG";
  }
  if (!ALLOWED_IMAGE_TYPES.includes(file.contentType ?? "")) {
    await ctx.storage.delete(imageId);
    return "WRONG_TYPE";
  }
  return null;
}

export const create = mutation({
  args: {
    name: v.string(),
    description: v.string(),
    priceKobo: v.number(),
    stock: v.number(),
    imageId: v.optional(v.id("_storage")),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (userId === null) return { error: "NOT_SIGNED_IN" };

    const store = await getMyStore(ctx, userId);
    if (store === null) return { error: "NO_STORE" };

    const details = cleanProduct(args);
    if (details === null) return { error: "INVALID_DETAILS" };

    if (args.imageId !== undefined) {
      const imageError = await checkImage(ctx, args.imageId);
      if (imageError !== null) return { error: imageError };
    }

    await ctx.db.insert("products", {
      storeId: store._id,
      ...details,
      ...(args.imageId !== undefined ? { imageId: args.imageId } : {}),
      status: "active",
    });
    return { error: null };
  },
});

export const update = mutation({
  args: {
    productId: v.id("products"),
    name: v.string(),
    description: v.string(),
    priceKobo: v.number(),
    stock: v.number(),
    imageId: v.optional(v.id("_storage")),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (userId === null) return { error: "NOT_SIGNED_IN" };

    const store = await getMyStore(ctx, userId);
    if (store === null) return { error: "NO_STORE" };

    const product = await ctx.db.get("products", args.productId);
    if (product === null || product.storeId !== store._id) return { error: "NOT_YOUR_PRODUCT" };

    const details = cleanProduct(args);
    if (details === null) return { error: "INVALID_DETAILS" };

    const newImage = args.imageId !== undefined && args.imageId !== product.imageId;
    if (newImage) {
      const imageError = await checkImage(ctx, args.imageId!);
      if (imageError !== null) return { error: imageError };
    }

    await ctx.db.patch("products", product._id, {
      ...details,
      ...(newImage ? { imageId: args.imageId } : {}),
    });
    if (newImage && product.imageId !== undefined) {
      await ctx.storage.delete(product.imageId);
    }
    return { error: null };
  },
});

// Hide or show a product
export const setStatus = mutation({
  args: { productId: v.id("products"), status: v.union(v.literal("active"), v.literal("hidden")) },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (userId === null) return { error: "NOT_SIGNED_IN" };

    const store = await getMyStore(ctx, userId);
    if (store === null) return { error: "NO_STORE" };

    const product = await ctx.db.get("products", args.productId);
    if (product === null || product.storeId !== store._id) return { error: "NOT_YOUR_PRODUCT" };

    await ctx.db.patch("products", product._id, { status: args.status });
    return { error: null };
  },
});

// My own products (hidden ones too), newest first
export const listMine = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (userId === null) return [];

    const store = await getMyStore(ctx, userId);
    if (store === null) return [];

    const products = await ctx.db
      .query("products")
      .withIndex("by_storeId", (q) => q.eq("storeId", store._id))
      .order("desc")
      .take(200);

    return await Promise.all(
      products.map(async (p) => ({
        _id: p._id,
        name: p.name,
        description: p.description,
        priceKobo: p.priceKobo,
        stock: p.stock,
        status: p.status,
        imageUrl: p.imageId === undefined ? null : await ctx.storage.getUrl(p.imageId),
      })),
    );
  },
});

// ONE of my products, for the edit page. The id comes from the web address, so it is text.
// Returns null if it is not a real product id, does not exist, or is not in my store.
export const getMineById = query({
  args: { id: v.string() },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (userId === null) return null;

    const store = await getMyStore(ctx, userId);
    if (store === null) return null;

    const productId = ctx.db.normalizeId("products", args.id);
    if (productId === null) return null;

    const product = await ctx.db.get("products", productId);
    if (product === null || product.storeId !== store._id) return null;

    return {
      _id: product._id,
      name: product.name,
      description: product.description,
      priceKobo: product.priceKobo,
      stock: product.stock,
      status: product.status,
      imageUrl: product.imageId === undefined ? null : await ctx.storage.getUrl(product.imageId),
    };
  },
});

// PUBLIC: active products of one store, found by its link name (slug).
// Anyone can call this, so it returns safe fields only.
export const listByStoreSlug = query({
  args: { slug: v.string() },
  handler: async (ctx, args) => {
    const store = await ctx.db
      .query("stores")
      .withIndex("by_slug", (q) => q.eq("slug", args.slug))
      .unique();
    if (store === null) return [];

    const products = await ctx.db
      .query("products")
      .withIndex("by_storeId", (q) => q.eq("storeId", store._id))
      .filter((q) => q.eq(q.field("status"), "active"))
      .order("desc")
      .take(100);

    return await Promise.all(
      products.map(async (p) => ({
        _id: p._id,
        name: p.name,
        description: p.description,
        priceKobo: p.priceKobo,
        stock: p.stock,
        imageUrl: p.imageId === undefined ? null : await ctx.storage.getUrl(p.imageId),
      })),
    );
  },
});