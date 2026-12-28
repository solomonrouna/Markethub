import { getAuthUserId } from "@convex-dev/auth/server";
import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

type Details = { name: string; description: string; state: string; city: string };

const MAX_LOGO_BYTES = 2 * 1024 * 1024; // 2 MB
const ALLOWED_LOGO_TYPES: string[] = ["image/jpeg", "image/png", "image/webp"];

// One set of text rules, used by both create and update
function cleanDetails(args: Details) {
  const details = {
    name: args.name.trim(),
    description: args.description.trim(),
    state: args.state.trim(),
    city: args.city.trim(),
  };
  const badText = [details.name, details.state, details.city].some(
    (t) => t.length < 2 || t.length > 80,
  );
  const badDescription = details.description.length < 10 || details.description.length > 500;
  return badText || badDescription ? null : details;
}

export const getMine = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (userId === null) return null;
    return await ctx.db
      .query("stores")
      .withIndex("by_ownerId", (q) => q.eq("ownerId", userId))
      .unique();
  },
});

// The signed-in owner's own logo address (or null if no logo)
export const getMyLogoUrl = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (userId === null) return null;
    const store = await ctx.db
      .query("stores")
      .withIndex("by_ownerId", (q) => q.eq("ownerId", userId))
      .unique();
    if (store === null || store.logoId === undefined) return null;
    return await ctx.storage.getUrl(store.logoId);
  },
});

export const create = mutation({
  args: {
    name: v.string(),
    slug: v.string(),
    description: v.string(),
    state: v.string(),
    city: v.string(),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (userId === null) return { error: "NOT_SIGNED_IN" };

    const profile = await ctx.db
      .query("profiles")
      .withIndex("by_userId", (q) => q.eq("userId", userId))
      .unique();
    if (profile === null) return { error: "NO_PROFILE" };

    const details = cleanDetails(args);
    if (details === null) return { error: "INVALID_TEXT" };

    const slug = args.slug.trim().toLowerCase();
    const slugPattern = /^[a-z0-9]+(-[a-z0-9]+)*$/;
    if (slug.length < 3 || slug.length > 40 || !slugPattern.test(slug)) {
      return { error: "INVALID_SLUG" };
    }

    const myStore = await ctx.db
      .query("stores")
      .withIndex("by_ownerId", (q) => q.eq("ownerId", userId))
      .unique();
    if (myStore !== null) return { error: "ALREADY_HAS_STORE" };

    const sameSlug = await ctx.db
      .query("stores")
      .withIndex("by_slug", (q) => q.eq("slug", slug))
      .unique();
    if (sameSlug !== null) return { error: "SLUG_TAKEN" };

    await ctx.db.insert("stores", { ownerId: userId, slug, ...details });
    return { error: null };
  },
});

// Changes only the signed-in person's own store. The link (slug) is locked.
export const update = mutation({
  args: {
    name: v.string(),
    description: v.string(),
    state: v.string(),
    city: v.string(),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (userId === null) return { error: "NOT_SIGNED_IN" };

    const store = await ctx.db
      .query("stores")
      .withIndex("by_ownerId", (q) => q.eq("ownerId", userId))
      .unique();
    if (store === null) return { error: "NO_STORE" };

    const details = cleanDetails(args);
    if (details === null) return { error: "INVALID_TEXT" };

    await ctx.db.patch("stores", store._id, details);
    return { error: null };
  },
});

// The "ticket window": only a signed-in store owner gets an upload ticket
export const generateUploadUrl = mutation({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (userId === null) return { error: "NOT_SIGNED_IN" };

    const store = await ctx.db
      .query("stores")
      .withIndex("by_ownerId", (q) => q.eq("ownerId", userId))
      .unique();
    if (store === null) return { error: "NO_STORE" };

    const url = await ctx.storage.generateUploadUrl();
    return { error: null, url };
  },
});

// The "inspection desk": checks the uploaded file, then writes its tag on my store
export const saveLogo = mutation({
  args: { storageId: v.id("_storage") },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (userId === null) return { error: "NOT_SIGNED_IN" };

    const store = await ctx.db
      .query("stores")
      .withIndex("by_ownerId", (q) => q.eq("ownerId", userId))
      .unique();
    if (store === null) return { error: "NO_STORE" };

    // Never accept a file that any store already uses (it may belong to someone else)
    const inUse = await ctx.db
      .query("stores")
      .withIndex("by_logoId", (q) => q.eq("logoId", args.storageId))
      .first();
    if (inUse !== null) {
      return { error: inUse._id === store._id ? null : "FILE_IN_USE" };
    }

    // Never accept a file that a product picture already uses either
    const usedByProduct = await ctx.db
      .query("products")
      .withIndex("by_imageId", (q) => q.eq("imageId", args.storageId))
      .first();
    if (usedByProduct !== null) return { error: "FILE_IN_USE" };

    const file = await ctx.db.system.get("_storage", args.storageId);
    if (file === null) return { error: "FILE_MISSING" };

    const type = file.contentType ?? "";
    if (file.size > MAX_LOGO_BYTES) {
      await ctx.storage.delete(args.storageId);
      return { error: "TOO_BIG" };
    }
    if (!ALLOWED_LOGO_TYPES.includes(type)) {
      await ctx.storage.delete(args.storageId);
      return { error: "WRONG_TYPE" };
    }

    const oldLogoId = store.logoId;
    await ctx.db.patch("stores", store._id, { logoId: args.storageId });
    if (oldLogoId !== undefined) {
      await ctx.storage.delete(oldLogoId);
    }
    return { error: null };
  },
});

// Public: anyone can view a store, so return public details only
export const getBySlug = query({
  args: { slug: v.string() },
  handler: async (ctx, args) => {
    const store = await ctx.db
      .query("stores")
      .withIndex("by_slug", (q) => q.eq("slug", args.slug.toLowerCase()))
      .unique();
    if (store === null) return null;

    const logoUrl =
      store.logoId === undefined ? null : await ctx.storage.getUrl(store.logoId);

    return {
      _id: store._id,
      name: store.name,
      slug: store.slug,
      description: store.description,
      state: store.state,
      city: store.city,
      logoUrl,
    };
  },
});