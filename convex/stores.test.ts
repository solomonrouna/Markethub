/// <reference types="vite/client" />
import { convexTest } from "convex-test";
import { expect, test, vi } from "vitest";
import { api } from "./_generated/api";
import schema from "./schema";

// The stand-in guard: "who is signed in?" = the name we give in the test
vi.mock("@convex-dev/auth/server", async (original) => ({
  ...(await original<object>()),
  getAuthUserId: async (ctx: { auth: { getUserIdentity: () => Promise<{ subject: string } | null> } }) =>
    (await ctx.auth.getUserIdentity())?.subject ?? null,
}));

const modules = import.meta.glob("./**/*.{ts,js}");

test("others cannot change my store", async () => {
  const t = convexTest(schema, modules);
  const owner = await t.run((ctx) => ctx.db.insert("users", {}));
  const stranger = await t.run((ctx) => ctx.db.insert("users", {}));
  const storeId = await t.run((ctx) =>
    ctx.db.insert("stores", { ownerId: owner, name: "My Shop", slug: "my-shop", description: "A real test shop", state: "Lagos", city: "Ikeja" }),
  );
  const change = { name: "Hacked", description: "Changed by someone", state: "Lagos", city: "Ikeja" };

  const asStranger = await t.withIdentity({ subject: stranger }).mutation(api.stores.update, change);
  expect(asStranger.error).toBe("NO_STORE");

  const signedOut = await t.mutation(api.stores.update, change);
  expect(signedOut.error).toBe("NOT_SIGNED_IN");

  const store = await t.run((ctx) => ctx.db.get("stores", storeId));
  expect(store?.name).toBe("My Shop");

  // The real owner CAN change it, so we know the test isn't blocking everyone
  const asOwner = await t.withIdentity({ subject: owner }).mutation(api.stores.update, change);
  expect(asOwner.error).toBe(null);
});