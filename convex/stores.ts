import { getAuthUserId } from "@convex-dev/auth/server";
import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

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

    const name = args.name.trim();
    const slug = args.slug.trim().toLowerCase();
    const description = args.description.trim();
    const state = args.state.trim();
    const city = args.city.trim();

    const badText = [name, state, city].some((t) => t.length < 2 || t.length > 80);
    if (badText || description.length < 10 || description.length > 500) {
      return { error: "INVALID_TEXT" };
    }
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

    await ctx.db.insert("stores", {
      ownerId: userId,
      name,
      slug,
      description,
      state,
      city,
    });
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