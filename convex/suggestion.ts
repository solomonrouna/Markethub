import { getAuthUserId } from "@convex-dev/auth/server";
import { v } from "convex/values";
import { mutation } from "./_generated/server";

const DAILY_LIMIT = 3;
const ONE_DAY = 24 * 60 * 60 * 1000; // in milliseconds

export const send = mutation({
  args: { text: v.string() },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (userId === null) return { error: "NOT_SIGNED_IN" };

    const text = args.text.trim();
    if (text.length < 5 || text.length > 500) return { error: "BAD_LENGTH" };

    const recent = await ctx.db
      .query("suggestions")
      .withIndex("by_userId", (q) =>
        q.eq("userId", userId).gt("_creationTime", Date.now() - ONE_DAY),
      )
      .take(DAILY_LIMIT);
    if (recent.length >= DAILY_LIMIT) return { error: "TOO_MANY" };

    await ctx.db.insert("suggestions", { userId, text });
    return { error: null };
  },
});