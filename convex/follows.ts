import { getAuthUserId } from "@convex-dev/auth/server";
import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { notify } from "./notify";

// Follow if not following yet, unfollow if already following
export const toggle = mutation({
  args: { storeId: v.id("stores") },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (userId === null) return { error: "NOT_SIGNED_IN" };

    const profile = await ctx.db
      .query("profiles")
      .withIndex("by_userId", (q) => q.eq("userId", userId))
      .unique();
    if (profile === null) return { error: "NO_PROFILE" };

    const store = await ctx.db.get("stores", args.storeId);
    if (store === null) return { error: "NO_STORE" };
    if (store.ownerId === userId) return { error: "OWN_STORE" };

    const existing = await ctx.db
      .query("follows")
      .withIndex("by_userId_storeId", (q) =>
        q.eq("userId", userId).eq("storeId", args.storeId),
      )
      .unique();
    const count = store.followerCount ?? 0;

    if (existing !== null) {
      await ctx.db.delete("follows", existing._id);
      await ctx.db.patch("stores", store._id, { followerCount: Math.max(0, count - 1) });
    } else {
      await ctx.db.insert("follows", { userId, storeId: args.storeId });
      await ctx.db.patch("stores", store._id, { followerCount: count + 1 });
      await notify(ctx, { userId: store.ownerId, actorId: userId, type: "follow" });
    }
    return { error: null };
  },
});

// Which stores do I follow? Used to fill in the buttons
export const mine = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (userId === null) return [];
    const rows = await ctx.db
      .query("follows")
      .withIndex("by_userId_storeId", (q) => q.eq("userId", userId))
      .take(500);
    return rows.map((row) => row.storeId);
  },
});