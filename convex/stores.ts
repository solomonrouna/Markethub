import { getAuthUserId } from "@convex-dev/auth/server";
import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

type Details = { name: string; description: string; state: string; city: string };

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

// Public: anyone can view a store, so return public details only
export const getBySlug = query({
  args: { slug: v.string() },
  handler: async (ctx, args) => {
    const store = await ctx.db
      .query("stores")
      .withIndex("by_slug", (q) => q.eq("slug", args.slug.toLowerCase()))
      .unique();
    if (store === null) return null;

    return {
      name: store.name,
      slug: store.slug,
      description: store.description,
      state: store.state,
      city: store.city,
    };
  },
});