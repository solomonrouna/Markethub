"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useConvexAuth, useMutation, useQuery } from "convex/react";
import { api } from "../../../convex/_generated/api";
import type { Doc, Id } from "../../../convex/_generated/dataModel";
import { formatNaira } from "@/lib/format";

type Row = Doc<"orders"> & { who: string };
type Action = "next" | "cancel" | "received" | "problem" | "solved";

const STEPS = ["placed", "preparing", "on_the_way", "delivered"];
const FINISHED = ["received", "cancelled"];
const LABELS: Record<string, string> = {
  placed: "Placed", preparing: "Preparing", on_the_way: "On the way", delivered: "Delivered",
  received: "Received", problem: "Problem reported", cancelled: "Cancelled",
};
const NEXT: Record<string, string> = {
  placed: "Start preparing", preparing: "Send it out", on_the_way: "Mark delivered",
};
const SELLER_NOTE: Record<string, string> = {
  placed: "New order. Start preparing it.", preparing: "Pack it, then send it out.",
  on_the_way: "Mark it delivered when it arrives.", delivered: "Waiting for the buyer to confirm.",
  received: "The buyer has received it.", problem: "Call the buyer to sort it out.", cancelled: "This order was cancelled.",
};
const BUYER_NOTE: Record<string, string> = {
  placed: "Waiting for the seller to start.", preparing: "The seller is preparing your order.",
  on_the_way: "Your order is on its way.", delivered: "Has it arrived? Please confirm.",
  received: "Completed. Enjoy!", problem: "The seller has been told. Tap below once it's sorted.", cancelled: "This order was cancelled.",
};
const DONE: Record<Action, string> = {
  next: "Order updated", cancel: "Order cancelled", received: "Marked as received",
  problem: "Problem reported", solved: "Glad it's sorted",
};

function Tick() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M5 13l4 4L19 7" />
    </svg>
  );
}

function Tracker({ status }: { status: string }) {
  const at = status === "received" ? 3 : STEPS.indexOf(status);
  if (at < 0) return null;
  return (
    <ol className="mt-4 grid grid-cols-4" aria-label={`Progress: ${LABELS[status]}`}>
      {STEPS.map((step, i) => {
        const done = i < at || (i === at && at === 3);
        return (
          <li key={step} className="relative flex flex-col items-center gap-1">
            {i > 0 && <span className={`absolute right-1/2 top-3 h-0.5 w-full transition-colors duration-500 ${i <= at ? "bg-[#4c1d7a]" : "bg-ivory-deep"}`} />}
            <span className={`relative flex size-6 items-center justify-center rounded-full text-white transition-colors duration-500 ${i <= at ? "bg-[#4c1d7a]" : "bg-ivory-deep"} ${i === at && !done ? "ring-4 ring-[#4c1d7a]/20" : ""}`}>
              {done ? <Tick /> : i === at && <span className="size-2 animate-pulse rounded-full bg-white" />}
            </span>
            <span className={`text-[11px] ${i <= at ? "font-bold text-navy" : "text-muted"}`}>{LABELS[step]}</span>
          </li>
        );
      })}
    </ol>
  );
}

export default function OrdersPage() {
  const { isAuthenticated, isLoading } = useConvexAuth();
  const selling = useQuery(api.orders.forStore, isAuthenticated ? {} : "skip");
  const buying = useQuery(api.orders.mine, isAuthenticated ? {} : "skip");
  const act = useMutation(api.orders.act);
  const [tab, setTab] = useState<"selling" | "buying" | null>(null);
  const [history, setHistory] = useState(false);
  const [busy, setBusy] = useState("");
  const [confirm, setConfirm] = useState("");
  const [toast, setToast] = useState({ text: "", ok: true });

  // Hide the confirmation after 3 seconds
  useEffect(() => {
    if (!toast.text) return;
    const timer = setTimeout(() => setToast((t) => ({ ...t, text: "" })), 3000);
    return () => clearTimeout(timer);
  }, [toast]);

  const active = tab ?? (selling?.length ? "selling" : "buying");
  const all: Row[] | undefined =
    active === "selling"
      ? selling?.map((o) => ({ ...o, who: o.buyerName }))
      : buying?.map((o) => ({ ...o, who: o.storeName }));
  const list = all?.filter((o) => FINISHED.includes(o.status) === history);

  async function run(orderId: Id<"orders">, action: Action) {
    setBusy(orderId);
    setConfirm("");
    try {
      const result = await act({ orderId, action });
      setToast(result.error ? { text: "That can't be done now", ok: false } : { text: DONE[action], ok: true });
    } catch {
      setToast({ text: "Check your connection and try again", ok: false });
    }
    setBusy("");
  }

  const main = "flex w-full items-center justify-center gap-2 rounded-xl bg-[#4c1d7a] py-3 text-sm font-bold text-white transition duration-100 active:scale-[0.98] disabled:opacity-60";
  const quiet = "w-full rounded-xl border border-line py-3 text-sm font-bold text-navy transition duration-100 active:scale-[0.98] disabled:opacity-60";

  return (
    <main className="mx-auto min-h-screen w-full max-w-xl px-5 py-6 pb-24">
      <Link href="/" className="text-sm font-bold text-navy active:opacity-60">← Back</Link>
      <h1 className="mt-4 font-display text-3xl text-navy">Orders</h1>

      <div className="mt-4 grid grid-cols-2 gap-1 rounded-full border border-line bg-card p-1">
        {(["selling", "buying"] as const).map((name) => (
          <button key={name} type="button" onClick={() => setTab(name)} aria-pressed={active === name}
            className={`rounded-full py-2.5 text-sm font-bold transition duration-100 active:scale-95 ${active === name ? "bg-[#4c1d7a] text-white" : "text-muted"}`}>
            {name === "selling" ? "To deliver" : "My purchases"}
          </button>
        ))}
      </div>

      <div className="mt-3 flex gap-5 border-b border-line">
        {[false, true].map((old) => (
          <button key={String(old)} type="button" onClick={() => setHistory(old)} aria-pressed={history === old}
            className={`-mb-px border-b-2 pb-2 text-sm font-bold transition duration-200 ${history === old ? "border-[#4c1d7a] text-navy" : "border-transparent text-muted"}`}>
            {old ? "History" : "Active"} ({all?.filter((o) => FINISHED.includes(o.status) === old).length ?? 0})
          </button>
        ))}
      </div>

      {!isLoading && !isAuthenticated ? (
        <p className="mt-6 text-muted"><Link href="/login" className="font-bold underline">Log in</Link> to see your orders.</p>
      ) : list === undefined ? (
        <div role="status" aria-label="Loading" className="mt-5 h-40 animate-pulse rounded-2xl bg-ivory-deep" />
      ) : list.length === 0 ? (
        <p className="mt-10 text-center text-muted">{history ? "Finished orders will appear here." : "Nothing active right now."}</p>
      ) : (
        <ul className="mt-4 space-y-4">
          {list.map((o) => {
            const seller = active === "selling";
            const working = busy === o._id;
            const canCancel = seller ? o.status === "placed" || o.status === "preparing" : o.status === "placed";
            const bad = o.status === "cancelled" || o.status === "problem";
            return (
              <li key={o._id} className="rounded-2xl border border-line bg-card p-4 transition duration-200 starting:translate-y-2 starting:opacity-0">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="truncate font-bold text-slate-ink">{o.who}</p>
                    <p className="text-xs text-muted">{new Date(o._creationTime).toLocaleString("en-NG", { dateStyle: "medium", timeStyle: "short" })}</p>
                  </div>
                  <span className={`shrink-0 rounded-full px-3 py-1 text-xs font-bold ${bad ? "bg-ivory-deep text-danger" : "bg-brand-lime text-black"}`}>{LABELS[o.status]}</span>
                </div>

                <Tracker status={o.status} />
                <p className="mt-3 rounded-xl bg-ivory-deep px-3 py-2 text-sm font-semibold text-navy">{(seller ? SELLER_NOTE : BUYER_NOTE)[o.status]}</p>

                <ul className="mt-3 space-y-1 text-sm text-slate-ink">
                  {o.items.map((item) => (
                    <li key={item.productId} className="flex justify-between gap-3">
                      <span className="truncate">{item.quantity} × {item.name}</span>
                      <span>{formatNaira(item.priceKobo * item.quantity)}</span>
                    </li>
                  ))}
                </ul>

                <div className="mt-3 space-y-1 border-t border-line pt-3 text-sm">
                  <p className="flex justify-between text-muted"><span>Delivery</span><span>{formatNaira(o.deliveryKobo)}</span></p>
                  <p className="flex justify-between font-bold text-navy"><span>Total</span><span>{formatNaira(o.totalKobo)}</span></p>
                  {seller && (
                    <>
                      <p className="flex justify-between text-muted"><span>MarketHub and Paystack fees</span><span>−{formatNaira(o.commissionKobo + o.paystackKobo)}</span></p>
                      <p className="flex justify-between font-bold text-navy"><span>You get</span><span>{formatNaira(o.sellerKobo)}</span></p>
                    </>
                  )}
                </div>

                <p className="mt-3 break-words text-sm text-muted">
                  {o.address}
                  {seller && <> · <a href={`tel:${o.phone}`} className="font-bold text-navy underline">{o.phone}</a></>}
                </p>

                <div className="mt-3 space-y-2">
                  {seller && NEXT[o.status] && (
                    <button type="button" disabled={working} className={main} onClick={() => run(o._id, "next")}>
                      {working && <span className="size-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />}
                      {working ? "Updating…" : NEXT[o.status]}
                    </button>
                  )}
                  {!seller && (o.status === "on_the_way" || o.status === "delivered") && (
                    <>
                      <button type="button" disabled={working} className={main} onClick={() => run(o._id, "received")}>I received it</button>
                      <button type="button" disabled={working} className={quiet} onClick={() => run(o._id, "problem")}>Report a problem</button>
                    </>
                  )}
                  {!seller && o.status === "problem" && (
                    <button type="button" disabled={working} className={main} onClick={() => run(o._id, "solved")}>Problem solved</button>
                  )}
                  {canCancel && (
                    <button type="button" disabled={working} className={quiet}
                      onClick={() => (confirm === o._id ? run(o._id, "cancel") : setConfirm(o._id))}>
                      {confirm === o._id ? "Tap again to cancel this order" : "Cancel order"}
                    </button>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}

      <div role="status" className={`pointer-events-none fixed inset-x-0 bottom-5 flex justify-center px-5 transition duration-200 ${toast.text ? "translate-y-0 opacity-100" : "translate-y-4 opacity-0"}`}>
        {toast.text && (
          <p className={`flex items-center gap-2 rounded-full px-5 py-3 text-sm font-bold text-white shadow-md ${toast.ok ? "bg-[#4c1d7a]" : "bg-danger"}`}>
            {toast.ok && <Tick />}
            {toast.text}
          </p>
        )}
      </div>
    </main>
  );
}