"use client";

import { useState } from "react";
import Link from "next/link";
import { useConvexAuth, useMutation, useQuery } from "convex/react";
import { api } from "../../../convex/_generated/api";
import type { Id } from "../../../convex/_generated/dataModel";
import { cartMoney } from "../../../convex/pricing";
import { formatNaira } from "@/lib/format";

export default function CartPage() {
  const { isAuthenticated, isLoading } = useConvexAuth();
  const items = useQuery(api.cart.list, isAuthenticated ? {} : "skip");
  const [message, setMessage] = useState("");

  // Change the number on screen at once, before the server replies
  const setQuantity = useMutation(api.cart.setQuantity).withOptimisticUpdate((localStore, args) => {
    const current = localStore.getQuery(api.cart.list, {});
    if (current === undefined) return;
    localStore.setQuery(
      api.cart.list,
      {},
      args.quantity === 0
        ? current.filter((item) => item.productId !== args.productId)
        : current.map((item) =>
            item.productId === args.productId ? { ...item, quantity: args.quantity } : item,
          ),
    );
  });

  async function change(productId: Id<"products">, quantity: number) {
    setMessage("");
    try {
      const result = await setQuantity({ productId, quantity });
      if (result.error) setMessage("Couldn't update your cart. Please try again.");
    } catch {
      setMessage("Check your connection and try again.");
    }
  }

  const count = items?.reduce((sum, item) => sum + item.quantity, 0) ?? 0;
  const money = cartMoney((items ?? []).filter((item) => item.available));
  // Checkout only when every item can really be bought
  const ready = items?.every((item) => item.available && item.quantity <= item.stock) ?? false;
  const step = "size-9 rounded-full border border-line font-bold text-navy transition duration-100 active:scale-90 disabled:opacity-30";
  const checkout = "block w-full rounded-xl bg-[#4c1d7a] py-3 text-center font-bold text-white transition duration-100";

  return (
    <main className="mx-auto min-h-screen w-full max-w-xl px-5 py-6">
      <Link href="/" className="text-sm font-bold text-navy transition duration-100 active:opacity-60">← Back</Link>

      <header className="mt-4 flex items-end justify-between rounded-2xl bg-[#4c1d7a] p-5 text-white">
        <h1 className="font-display text-3xl">Your cart</h1>
        <p className="text-sm text-white/80">{count} {count === 1 ? "item" : "items"}</p>
      </header>
      {message && <p role="alert" className="mt-3 text-sm font-semibold text-danger">{message}</p>}

      {!isLoading && !isAuthenticated ? (
        <p className="mt-6 text-muted">
          <Link href="/login" className="font-bold underline">Log in</Link> to see your cart.
        </p>
      ) : items === undefined ? (
        <div role="status" aria-label="Loading" className="mt-5 h-28 animate-pulse rounded-2xl bg-ivory-deep" />
      ) : items.length === 0 ? (
        <div className="mt-10 text-center">
          <p className="text-muted">Your cart is empty.</p>
          <Link href="/" className="mt-4 inline-block rounded-full bg-[#4c1d7a] px-6 py-3 font-bold text-white transition duration-100 active:scale-95">Start shopping</Link>
        </div>
      ) : (
        <>
          <ul className="mt-4 divide-y divide-line rounded-2xl border border-line bg-card">
            {items.map((item) => (
              <li key={item.productId} className="flex gap-3 p-3 transition duration-200 starting:translate-y-2 starting:opacity-0">
                {item.imageUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={item.imageUrl} alt="" className="size-20 shrink-0 rounded-xl object-cover" />
                ) : (
                  <div className="size-20 shrink-0 rounded-xl bg-ivory-deep" />
                )}
                <div className="min-w-0 flex-1">
                  <p className="truncate font-semibold text-slate-ink">{item.name}</p>
                  <p className="truncate text-xs text-muted">{item.storeName}</p>
                  {item.available && <p className="mt-1 font-bold text-navy">{formatNaira(item.priceKobo)}</p>}
                  {item.available && item.quantity > item.stock && (
                    <p className="text-xs font-semibold text-danger">Only {item.stock} left</p>
                  )}
                  <div className="mt-2 flex items-center gap-3">
                    {item.available && (
                      <>
                        <button type="button" aria-label="One less" className={step} disabled={item.quantity <= 1} onClick={() => change(item.productId, Math.min(item.quantity - 1, item.stock))}>−</button>
                        <span className="min-w-5 text-center font-bold">{item.quantity}</span>
                        <button type="button" aria-label="One more" className={step} disabled={item.quantity >= item.stock} onClick={() => change(item.productId, item.quantity + 1)}>+</button>
                      </>
                    )}
                    <button type="button" className="ml-auto text-sm font-semibold text-muted underline active:opacity-60" onClick={() => change(item.productId, 0)}>Remove</button>
                  </div>
                </div>
              </li>
            ))}
          </ul>

          <div className="mt-4 space-y-2 rounded-2xl border border-line bg-card p-4">
            <div className="flex justify-between text-sm text-muted"><span>Items</span><span>{formatNaira(money.items)}</span></div>
            <div className="flex justify-between text-sm text-muted">
              <span>Delivery ({money.stores} {money.stores === 1 ? "store" : "stores"})</span>
              <span>{formatNaira(money.delivery)}</span>
            </div>
            <div className="flex justify-between border-t border-line pt-3 text-lg font-bold text-navy"><span>Total</span><span>{formatNaira(money.total)}</span></div>
            {ready ? (
              <Link href="/checkout" className={`${checkout} active:scale-[0.98]`}>Checkout</Link>
            ) : (
              <p className={`${checkout} opacity-50`}>Fix your cart to check out</p>
            )}
          </div>
        </>
      )}
    </main>
  );
}