import { getAuthUserId } from "@convex-dev/auth/server";
import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

// Turns "0801 234 5678" or "+234 801 234 5678" into "2348012345678"
function cleanNumber(input: string) {
  let digits = input.replace(/[\s\-()+]/g, "");
  if (digits.startsWith("0")) digits = "234" + digits.slice(1);
  return /^234[789]\d{9}$/.test(digits) ? digits : null;
}

// The signed-in owner's own number, to show in the form
export const getMine = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (userId === null) return null;
    const store = await ctx.db
      .query("stores")
      .withIndex("by_ownerId", (q) => q.eq("ownerId", userId))
      .unique();
    return store?.whatsapp ?? null;
  },
});

// Public: the number for the chat button on a store or product page
export const forStore = query({
  args: { storeId: v.id("stores") },
  handler: async (ctx, args) => {
    const store = await ctx.db.get("stores", args.storeId);
    return store?.whatsapp ?? null;
  },
});

// Changes only your own store. An empty box removes the number.
export const save = mutation({
  args: { number: v.string() },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (userId === null) return { error: "NOT_SIGNED_IN" };
    const store = await ctx.db
      .query("stores")
      .withIndex("by_ownerId", (q) => q.eq("ownerId", userId))
      .unique();
    if (store === null) return { error: "NO_STORE" };

    if (args.number.trim() === "") {
      await ctx.db.patch("stores", store._id, { whatsapp: undefined });
      return { error: null };
    }

    const whatsapp = cleanNumber(args.number);
    if (whatsapp === null) return { error: "INVALID_NUMBER" };
    await ctx.db.patch("stores", store._id, { whatsapp });
    return { error: null };
  },
});