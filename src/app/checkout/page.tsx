"use client";

import { useState } from "react";
import Link from "next/link";
import { useConvexAuth, useMutation, useQuery } from "convex/react";
import { api } from "../../../convex/_generated/api";
import { cartMoney } from "../../../convex/pricing";
import { formatNaira } from "@/lib/format";

const MESSAGES: Record<string, string> = {
  BAD_ADDRESS: "Please type your full delivery address.",
  BAD_PHONE: "Please check your phone number.",
  TOO_MANY_ORDERS: 'You have placed many orders in the last hour. Please try again later.',
  NOT_ENOUGH_STOCK: "An item doesn't have enough stock now. Check your cart.",
  NO_PRODUCT: "An item is no longer available. Remove it from your cart.",
  EMPTY_CART: "Your cart is empty.",
};

export default function CheckoutPage() {
  const { isAuthenticated } = useConvexAuth();
  const items = useQuery(api.cart.list, isAuthenticated ? {} : "skip");
  const place = useMutation(api.orders.place);
  const [address, setAddress] = useState("");
  const [phone, setPhone] = useState("");
  const [working, setWorking] = useState(false);
  const [done, setDone] = useState(false);
  const [message, setMessage] = useState("");
  const money = cartMoney(items ?? []);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setMessage("");
    setWorking(true);
    try {
      const result = await place({ address, phone });
      if (result.error) setMessage(MESSAGES[result.error] ?? "Couldn't place your order. Please try again.");
      else setDone(true);
    } catch {
      setMessage("Check your connection and try again.");
    }
    setWorking(false);
  }

  const field = "mt-1 w-full rounded-xl border border-line bg-card px-4 py-3 text-slate-ink";

  if (done) {
    return (
      <main role="status" className="mx-auto flex min-h-screen w-full max-w-xl flex-col items-center justify-center px-5 text-center">
        <div className="flex size-24 items-center justify-center rounded-full bg-[#4c1d7a] transition duration-300 starting:scale-75 starting:opacity-0">
          <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M5 13l4 4L19 7" className="transition-[stroke-dashoffset] delay-200 duration-500 [stroke-dasharray:24] [stroke-dashoffset:0] starting:[stroke-dashoffset:24]" />
          </svg>
        </div>
        <h1 className="mt-5 font-display text-3xl text-navy">Order placed</h1>
        <p className="mt-2 text-muted">The seller has been told. Payment isn&apos;t set up yet.</p>
        <Link href="/" className="mt-6 rounded-full bg-[#4c1d7a] px-6 py-3 font-bold text-white transition duration-100 active:scale-95">Continue shopping</Link>
      </main>
    );
  }

  return (
    <main className="mx-auto min-h-screen w-full max-w-xl px-5 py-6">
      <Link href="/cart" className="text-sm font-bold text-navy active:opacity-60">← Back to cart</Link>
      <h1 className="mt-4 font-display text-3xl text-navy">Checkout</h1>

      <form onSubmit={submit} className="mt-4 space-y-4">
        <label className="block text-sm font-bold text-slate-ink">
          Delivery address
          <textarea required rows={3} maxLength={200} autoComplete="street-address" value={address} onChange={(e) => setAddress(e.target.value)} className={field} />
        </label>
        <label className="block text-sm font-bold text-slate-ink">
          Phone number
          <input required type="tel" autoComplete="tel" value={phone} onChange={(e) => setPhone(e.target.value)} className={field} />
        </label>

        <div className="space-y-2 rounded-2xl border border-line bg-card p-4">
          <div className="flex justify-between text-sm text-muted"><span>Items</span><span>{formatNaira(money.items)}</span></div>
          <div className="flex justify-between text-sm text-muted">
            <span>Delivery ({money.stores} {money.stores === 1 ? "store" : "stores"})</span>
            <span>{formatNaira(money.delivery)}</span>
          </div>
          <div className="flex justify-between border-t border-line pt-3 text-lg font-bold text-navy"><span>Total</span><span>{formatNaira(money.total)}</span></div>
        </div>

        {message && <p role="alert" className="text-sm font-semibold text-danger">{message}</p>}
        <button type="submit" disabled={working || !items?.length} className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#4c1d7a] py-4 font-bold text-white transition duration-100 active:scale-[0.98] disabled:opacity-50">
          {working && <span className="size-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />}
          {working ? "Placing order…" : "Place order"}
        </button>
      </form>
    </main>
  );
}