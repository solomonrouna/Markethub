import { getAuthUserId } from "@convex-dev/auth/server";
import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

// My latest notifications, newest first
export const list = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (userId === null) return [];

    const notes = await ctx.db
      .query("notifications")
      .withIndex("by_userId", (q) => q.eq("userId", userId))
      .order("desc")
      .take(30);

    return await Promise.all(
      notes.map(async (n) => {
        const profile = await ctx.db
          .query("profiles")
          .withIndex("by_userId", (q) => q.eq("userId", n.actorId))
          .unique();
        const product = n.productId ? await ctx.db.get("products", n.productId) : null;
        return {
          _id: n._id,
          type: n.type,
          read: n.read,
          createdAt: n._creationTime,
          username: profile?.username ?? "Someone",
          productId: product?._id ?? null,
          productName: product?.name ?? null,
        };
      }),
    );
  },
});

// The red number on the bell
export const unreadCount = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (userId === null) return 0;
    const unread = await ctx.db
      .query("notifications")
      .withIndex("by_userId_read", (q) => q.eq("userId", userId).eq("read", false))
      .take(100);
    return unread.length;
  },
});

// Opening the page clears the red number
export const markAllRead = mutation({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (userId === null) return;
    const unread = await ctx.db
      .query("notifications")
      .withIndex("by_userId_read", (q) => q.eq("userId", userId).eq("read", false))
      .take(100);
    for (const n of unread) {
      await ctx.db.patch("notifications", n._id, { read: true });
    }
  },
});

// Remove one, only if it's mine
export const remove = mutation({
  args: { id: v.id("notifications") },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (userId === null) return;
    const note = await ctx.db.get("notifications", args.id);
    if (note === null || note.userId !== userId) return;
    await ctx.db.delete("notifications", note._id);
  },
});

// Remove all of mine
export const clearAll = mutation({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (userId === null) return;
    const notes = await ctx.db
      .query("notifications")
      .withIndex("by_userId", (q) => q.eq("userId", userId))
      .take(200);
    for (const n of notes) {
      await ctx.db.delete("notifications", n._id);
    }
  },
});