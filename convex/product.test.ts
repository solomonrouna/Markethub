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

test("another seller cannot touch my product", async () => {
  const t = convexTest(schema, modules);
  const { owner, rival, productId } = await t.run(async (ctx) => {
    const owner = await ctx.db.insert("users", {});
    const rival = await ctx.db.insert("users", {});
    const shop = { description: "A real test shop", state: "Lagos", city: "Ikeja" };
    const storeId = await ctx.db.insert("stores", { ...shop, ownerId: owner, name: "My Shop", slug: "my-shop" });
    await ctx.db.insert("stores", { ...shop, ownerId: rival, name: "Rival", slug: "rival" });
    const productId = await ctx.db.insert("products", { storeId, name: "Lamp", description: "A lamp", priceKobo: 500000, stock: 5, status: "active" });
    return { owner, rival, productId };
  });
  const as = (id: string) => t.withIdentity({ subject: id });
  const change = { productId, name: "Hacked", description: "", priceKobo: 100, stock: 0 };

  expect((await as(rival).mutation(api.product.update, change)).error).toBe("NOT_YOUR_PRODUCT");
  expect((await as(rival).mutation(api.product.setStatus, { productId, status: "hidden" })).error).toBe("NOT_YOUR_PRODUCT");
  expect(await as(rival).query(api.product.getMineById, { id: productId })).toBeNull();
  expect((await t.mutation(api.product.update, change)).error).toBe("NOT_SIGNED_IN");

  // The owner can hide it, and then the public can't see it
  expect((await as(owner).mutation(api.product.setStatus, { productId, status: "hidden" })).error).toBe(null);
  expect(await t.query(api.product.listByStoreSlug, { slug: "my-shop" })).toEqual([]);
});