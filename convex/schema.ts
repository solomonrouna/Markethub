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
    followerCount: v.optional(v.number()),
    whatsapp: v.optional(v.string()),
  })
    .index("by_ownerId", ["ownerId"])
    .index("by_slug", ["slug"])
    .index("by_logoId", ["logoId"])
    .searchIndex("search_name", { searchField: "name" }),
  products: defineTable({
    storeId: v.id("stores"),
    name: v.string(),
    description: v.string(),
    priceKobo: v.number(),
    stock: v.number(),
    imageId: v.optional(v.id("_storage")),
    status: v.union(v.literal("active"), v.literal("hidden")),
    likeCount: v.optional(v.number()),
  })
    .index("by_storeId", ["storeId"])
    .index("by_status", ["status"])
    .index("by_imageId", ["imageId"])
    .searchIndex("search_name", { searchField: "name", filterFields: ["status"] }),
  likes: defineTable({
    userId: v.id("users"),
    productId: v.id("products"),
  }).index("by_userId_productId", ["userId", "productId"]),
  follows: defineTable({
    userId: v.id("users"),
    storeId: v.id("stores"),
  })
    .index("by_userId_storeId", ["userId", "storeId"])
    .index("by_storeId", ["storeId"]),
  cartItems: defineTable({
    userId: v.id("users"),
    productId: v.id("products"),
    quantity: v.number(),
  }).index("by_userId_productId", ["userId", "productId"]),
  orders: defineTable({
    buyerId: v.id("users"),
    storeId: v.id("stores"),
    items: v.array(
      v.object({
        productId: v.id("products"),
        name: v.string(),
        priceKobo: v.number(),
        quantity: v.number(),
      }),
    ),
    itemsKobo: v.number(),
    deliveryKobo: v.number(),
    totalKobo: v.number(),
    commissionKobo: v.number(),
    paystackKobo: v.number(),
    sellerKobo: v.number(),
    address: v.string(),
    phone: v.string(),
    status: v.union(
      v.literal("placed"),
      v.literal("preparing"),
      v.literal("on_the_way"),
      v.literal("delivered"),
      v.literal("received"),
      v.literal("problem"),
      v.literal("cancelled"),
    ),
  })
    .index("by_buyerId", ["buyerId"])
    .index("by_storeId", ["storeId"]),
  notifications: defineTable({
    userId: v.id("users"),
    actorId: v.id("users"),
    type: v.union(
      v.literal("like"),
      v.literal("follow"),
      v.literal("order_placed"),
      v.literal("order_paid"),
      v.literal("order_on_the_way"),
      v.literal("order_delivered"),
      v.literal("order_problem"),
    ),
    productId: v.optional(v.id("products")),
    read: v.boolean(),
  })
    .index("by_userId", ["userId"])
    .index("by_userId_read", ["userId", "read"])
    .index("by_userId_actorId_type_productId", ["userId", "actorId", "type", "productId"]),
  suggestions: defineTable({
    userId: v.id("users"),
    text: v.string(),
  }).index("by_userId", ["userId"]),
});