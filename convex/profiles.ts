import { getAuthUserId } from "@convex-dev/auth/server";
import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

export const getMine = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (userId === null) return null;
    return await ctx.db
      .query("profiles")
      .withIndex("by_userId", (q) => q.eq("userId", userId))
      .unique();
  },
});

export const saveMine = mutation({
  args: {
    fullName: v.string(),
    username: v.string(),
    phone: v.string(),
    state: v.string(),
    city: v.string(),
    intent: v.union(v.literal("shop"), v.literal("sell"), v.literal("both")),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (userId === null) return { error: "NOT_SIGNED_IN" as const };

    const data = {
      fullName: args.fullName.trim(),
      username: args.username.trim().toLowerCase(),
      phone: args.phone.replace(/\s/g, ""),
      state: args.state.trim(),
      city: args.city.trim(),
      intent: args.intent,
    };

    const textOk = [data.fullName, data.state, data.city].every(
      (text) => text.length >= 2 && text.length <= 80,
    );
    if (!textOk) return { error: "INVALID_TEXT" as const };
    if (!/^[a-z0-9_]{3,20}$/.test(data.username))
      return { error: "INVALID_USERNAME" as const };
    if (!/^(\+234|0)[789][01]\d{8}$/.test(data.phone))
      return { error: "INVALID_PHONE" as const };

    const owner = await ctx.db
      .query("profiles")
      .withIndex("by_username", (q) => q.eq("username", data.username))
      .unique();
    if (owner && owner.userId !== userId)
      return { error: "USERNAME_TAKEN" as const };

    const mine = await ctx.db
      .query("profiles")
      .withIndex("by_userId", (q) => q.eq("userId", userId))
      .unique();
    if (mine) await ctx.db.patch("profiles", mine._id, data);
    else await ctx.db.insert("profiles", { userId, ...data });

    return { error: null };
  },
});

export const enableBoth = mutation({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (userId === null) return { error: "NOT_SIGNED_IN" as const };

    const mine = await ctx.db
      .query("profiles")
      .withIndex("by_userId", (q) => q.eq("userId", userId))
      .unique();
    if (mine === null) return { error: "NO_PROFILE" as const };

    if (mine.intent !== "both") {
      await ctx.db.patch("profiles", mine._id, { intent: "both" });
    }
    return { error: null };
  },
});