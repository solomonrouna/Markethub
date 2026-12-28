import type { MutationCtx } from "./_generated/server";
import type { Doc, Id } from "./_generated/dataModel";

// Every feature uses this one function to send a notification
export async function notify(
  ctx: MutationCtx,
  note: {
    userId: Id<"users">;
    actorId: Id<"users">;
    type: Doc<"notifications">["type"];
    productId?: Id<"products">;
  },
) {
  // Never alert people about their own actions
  if (note.userId === note.actorId) return;

  // Likes and follows alert only once
  if (note.type === "like" || note.type === "follow") {
    const old = await ctx.db
      .query("notifications")
      .withIndex("by_userId_actorId_type_productId", (q) =>
        q
          .eq("userId", note.userId)
          .eq("actorId", note.actorId)
          .eq("type", note.type)
          .eq("productId", note.productId),
      )
      .first();
    if (old !== null) return;
  }

  await ctx.db.insert("notifications", { ...note, read: false });
}