import { getAuthUserId } from "@convex-dev/auth/server";
import { query } from "./_generated/server";

// My follower and following numbers, plus who follows my store
export const mine = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (userId === null) return null;

    const following = await ctx.db
      .query("follows")
      .withIndex("by_userId_storeId", (q) => q.eq("userId", userId))
      .take(500);

    const store = await ctx.db
      .query("stores")
      .withIndex("by_ownerId", (q) => q.eq("ownerId", userId))
      .unique();

    const rows =
      store === null
        ? []
        : await ctx.db
            .query("follows")
            .withIndex("by_storeId", (q) => q.eq("storeId", store._id))
            .order("desc")
            .take(100);

    const followers = [];
    for (const row of rows) {
      const profile = await ctx.db
        .query("profiles")
        .withIndex("by_userId", (q) => q.eq("userId", row.userId))
        .unique();
      if (profile === null) continue;
      // Safe details only: never phone or email
      followers.push({
        _id: row._id,
        name: profile.fullName,
        username: profile.username,
        city: profile.city,
      });
    }

    return {
      followerCount: store?.followerCount ?? 0,
      followingCount: following.length,
      followers,
    };
  },
});