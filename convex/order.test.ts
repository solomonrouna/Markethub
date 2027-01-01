/// <reference types="vite/client" />
import { convexTest } from "convex-test";
import { expect, test, vi } from "vitest";
import { api } from "./_generated/api";
import schema from "./schema";

// Stand-in for the login system, only while testing
vi.mock("@convex-dev/auth/server", async (original) => ({
  ...(await original<object>()),
  getAuthUserId: async (ctx: { auth: { getUserIdentity: () => Promise<{ subject: string } | null> } }) =>
    (await ctx.auth.getUserIdentity())?.subject ?? null,
}));

const modules = import.meta.glob("./**/*.{ts,js}");

test("only the right people can see or change an order", async () => {
  const t = convexTest(schema, modules);
  const { seller, buyer, stranger, orderId } = await t.run(async (ctx) => {
    const seller = await ctx.db.insert("users", {});
    const buyer = await ctx.db.insert("users", {});
    const stranger = await ctx.db.insert("users", {});
    const storeId = await ctx.db.insert("stores", { ownerId: seller, name: "My Shop", slug: "my-shop", description: "A real test shop", state: "Lagos", city: "Ikeja" });
    const productId = await ctx.db.insert("products", { storeId, name: "Lamp", description: "A lamp", priceKobo: 500000, stock: 5, status: "active" });
    const orderId = await ctx.db.insert("orders", {
      buyerId: buyer, storeId, items: [{ productId, name: "Lamp", priceKobo: 500000, quantity: 1 }],
      itemsKobo: 500000, deliveryKobo: 200000, totalKobo: 700000, commissionKobo: 25000, paystackKobo: 20000, sellerKobo: 455000,
      address: "12 Test Street, Ikeja", phone: "08012345678", status: "placed",
    });
    return { seller, buyer, stranger, orderId };
  });
  const as = (id: string) => t.withIdentity({ subject: id });

  // A stranger sees nothing and changes nothing
  expect(await as(stranger).query(api.orders.mine, {})).toEqual([]);
  expect(await as(stranger).query(api.orders.forStore, {})).toEqual([]);
  expect((await as(stranger).mutation(api.orders.act, { orderId, action: "cancel" })).error).toBe("NOT_ALLOWED");
  expect((await t.mutation(api.orders.act, { orderId, action: "cancel" })).error).toBe("NOT_SIGNED_IN");

  // A buyer can't do the seller's job, and the seller can't do the buyer's
  expect((await as(buyer).mutation(api.orders.act, { orderId, action: "next" })).error).toBe("NOT_ALLOWED");
  expect((await as(seller).mutation(api.orders.act, { orderId, action: "received" })).error).toBe("NOT_ALLOWED");

  // The real seller can move it forward
  expect((await as(seller).mutation(api.orders.act, { orderId, action: "next" })).error).toBe(null);
});