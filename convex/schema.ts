import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  users: defineTable({}),
  profiles: defineTable({
    userId: v.id("users"),
    fullName: v.string(),
    username: v.string(),
    phone: v.string(),
    state: v.string(),
    city: v.string(),
    intent: v.union(v.literal("shop"), v.literal("sell"), v.literal("both")),
  })
    .index("by_userId", ["userId"])
    .index("by_username", ["username"]),
  stores: defineTable({
    ownerId: v.id("users"),
    name: v.string(),
    slug: v.string(),
    description: v.string(),
    state: v.string(),
    city: v.string(),
    logoId: v.optional(v.id("_storage")),
  })
    .index("by_ownerId", ["ownerId"])
    .index("by_slug", ["slug"])
    .index("by_logoId", ["logoId"]),
});