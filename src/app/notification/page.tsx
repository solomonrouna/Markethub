"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useConvexAuth, useMutation, useQuery } from "convex/react";
import { api } from "../../../convex/_generated/api";
import type { Id } from "../../../convex/_generated/dataModel";

// What each order alert says, after the person's name
const ORDER_TEXT: Record<string, string> = {
  order_placed: "placed an order. Tap to see it",
  order_paid: "paid for an order",
  order_on_the_way: "sent your order. It's on the way",
  order_delivered: "marked your order delivered. Please confirm",
  order_problem: "reported a problem with an order. Please call them",
};

// Drawing lines for the small icons
const ICONS = {
  like: "M12 20s-7-4.4-7-10a4 4 0 017-2.6A4 4 0 0119 10c0 5.6-7 10-7 10z",
  follow: "M10 11a4 4 0 100-8 4 4 0 000 8zM3 21a7 7 0 0114 0M19 8v6M16 11h6",
  order: "M21 8l-9-5-9 5v8l9 5 9-5V8zM3 8l9 5 9-5M12 13v8",
};

// Turns a date into "5m ago", "2h ago", "3d ago"
function timeAgo(time: number) {
  const minutes = Math.floor((Date.now() - time) / 60000);
  if (minutes < 1) return "just now";
  if (minutes < 60) return `${minutes}m ago`;
  if (minutes < 1440) return `${Math.floor(minutes / 60)}h ago`;
  return `${Math.floor(minutes / 1440)}d ago`;
}

const pause = (ms: number) => new Promise((done) => setTimeout(done, ms));

export default function NotificationPage() {
  const { isAuthenticated, isLoading } = useConvexAuth();
  const notes = useQuery(api.notification.list, isAuthenticated ? {} : "skip");
  const markAllRead = useMutation(api.notification.markAllRead);
  const remove = useMutation(api.notification.remove);
  const clearAll = useMutation(api.notification.clearAll);
  const [confirm, setConfirm] = useState(false);
  const [leaving, setLeaving] = useState<string[]>([]);
  const unread = notes?.filter((n) => !n.read).length ?? 0;

  // Wait 2 seconds so you can see what's new, then mark it read
  useEffect(() => {
    if (!isAuthenticated) return;
    const timer = setTimeout(() => void markAllRead(), 2000);
    return () => clearTimeout(timer);
  }, [isAuthenticated, markAllRead]);

  // Slide it out first, then delete it
  async function removeOne(id: Id<"notifications">) {
    setLeaving((ids) => [...ids, id]);
    await pause(250);
    try {
      await remove({ id });
    } finally {
      setLeaving((ids) => ids.filter((x) => x !== id));
    }
  }

  async function removeAll() {
    if (!confirm) return setConfirm(true);
    setConfirm(false);
    setLeaving(notes?.map((n) => n._id) ?? []);
    await pause(600);
    try {
      await clearAll();
    } finally {
      setLeaving([]);
    }
  }

  const groups = [
    { title: "New", rows: notes?.filter((n) => !n.read) ?? [] },
    { title: "Earlier", rows: notes?.filter((n) => n.read) ?? [] },
  ];

  return (
    <main className="mx-auto min-h-screen w-full max-w-xl overflow-x-hidden px-5 py-6">
      <Link href="/" className="inline-block rounded-full border border-line bg-card px-4 py-2 text-sm font-bold text-navy transition duration-100 active:scale-95">← Back</Link>

      <header className="mt-4 flex items-end justify-between gap-3 rounded-3xl bg-[#4c1d7a] p-6 text-white transition duration-300 starting:-translate-y-2 starting:opacity-0">
        <div>
          <h1 className="font-display text-3xl">Notifications</h1>
          <p className="mt-1 text-sm text-white/80">
            {notes === undefined ? "Your shop activity" : unread > 0 ? `${unread} new for you` : "You're all caught up"}
          </p>
        </div>
        {!!notes?.length && (
          <button type="button" onClick={removeAll} className="shrink-0 rounded-full bg-white/15 px-4 py-2 text-xs font-bold transition duration-100 active:scale-95">
            {confirm ? "Tap again" : "Clear all"}
          </button>
        )}
      </header>

      {!isLoading && !isAuthenticated ? (
        <p className="mt-6 text-muted">
          <Link href="/login" className="font-bold underline">Log in</Link> to see your notifications.
        </p>
      ) : notes === undefined ? (
        <div role="status" aria-label="Loading" className="mt-5 h-24 animate-pulse rounded-2xl bg-ivory-deep" />
      ) : notes.length === 0 ? (
        <p className="mt-10 text-center text-muted transition duration-500 starting:translate-y-2 starting:opacity-0">Nothing here. Likes, followers and orders show up here.</p>
      ) : (
        groups.map((group) =>
          group.rows.length === 0 ? null : (
            <section key={group.title} className="mt-6">
              <h2 className="mb-2 text-xs font-bold uppercase tracking-wide text-muted">{group.title}</h2>
              <ul className="space-y-2">
                {group.rows.map((n, index) => {
                  const kind = n.type === "like" ? "like" : n.type === "follow" ? "follow" : "order";
                  const href = kind === "order" ? "/orders" : kind === "follow" ? "/followers" : n.productId ? `/product/${n.productId}` : "/";
                  const gone = leaving.includes(n._id);
                  return (
                    <li key={n._id} style={{ transitionDelay: `${Math.min(index, 7) * 45}ms` }}
                      className={`flex items-center rounded-2xl border transition duration-200 starting:translate-y-3 starting:opacity-0 ${n.read ? "border-line bg-card" : "border-[#4c1d7a]/30 bg-ivory-deep"} ${gone ? "translate-x-full opacity-0" : ""}`}>
                      <Link href={href} className="flex min-w-0 flex-1 items-center gap-3 p-4 transition duration-100 active:scale-[0.98]">
                        <span className="relative flex size-12 shrink-0 items-center justify-center rounded-full bg-brand-lime text-lg font-bold text-black">
                          {n.username?.[0]?.toUpperCase() ?? "?"}
                          <span className="absolute -bottom-1 -right-1 flex size-6 items-center justify-center rounded-full bg-[#4c1d7a] text-white ring-2 ring-white">
                            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                              <path d={ICONS[kind]} />
                            </svg>
                          </span>
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block text-slate-ink">
                            <strong>@{n.username}</strong>{" "}
                            {n.type === "like"
                              ? `liked your ${n.productName ?? "product"}`
                              : n.type === "follow"
                                ? "followed your store"
                                : ORDER_TEXT[n.type] ?? "sent you an update"}
                          </span>
                          <span className="block text-xs text-muted">{timeAgo(n.createdAt)}</span>
                        </span>
                      </Link>
                      <button type="button" aria-label="Remove notification" onClick={() => void removeOne(n._id)}
                        className="mr-2 flex size-10 shrink-0 items-center justify-center rounded-full text-muted transition duration-100 active:scale-90">
                        ✕
                      </button>
                    </li>
                  );
                })}
              </ul>
            </section>
          ),
        )
      )}
    </main>
  );
}