"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useConvexAuth, useMutation, useQuery } from "convex/react";
import { api } from "../../../convex/_generated/api";

// What each order alert says, after the person's name
const ORDER_TEXT: Record<string, string> = {
  order_placed: "placed an order. Tap to see it",
  order_paid: "paid for an order",
  order_on_the_way: "sent your order. It's on the way",
  order_delivered: "marked your order delivered. Please confirm",
};

// Turns a date into "5m ago", "2h ago", "3d ago"
function timeAgo(time: number) {
  const minutes = Math.floor((Date.now() - time) / 60000);
  if (minutes < 1) return "just now";
  if (minutes < 60) return `${minutes}m ago`;
  if (minutes < 1440) return `${Math.floor(minutes / 60)}h ago`;
  return `${Math.floor(minutes / 1440)}d ago`;
}

export default function NotificationPage() {
  const { isAuthenticated, isLoading } = useConvexAuth();
  const notes = useQuery(api.notification.list, isAuthenticated ? {} : "skip");
  const markAllRead = useMutation(api.notification.markAllRead);
  const unread = notes?.filter((n) => !n.read).length ?? 0;

  // Wait 2 seconds so you can see what's new, then mark it read
  useEffect(() => {
    if (!isAuthenticated) return;
    const timer = setTimeout(() => void markAllRead(), 2000);
    return () => clearTimeout(timer);
  }, [isAuthenticated, markAllRead]);

  return (
    <main className="mx-auto min-h-screen w-full max-w-xl px-5 py-6">
      <Link href="/" className="inline-block rounded-full border border-line bg-card px-4 py-2 text-sm font-bold text-navy transition duration-100 active:scale-95">← Back</Link>

      <header className="mt-4 rounded-3xl bg-[#4c1d7a] p-6 text-white">
        <h1 className="font-display text-4xl">Notifications</h1>
        <p className="mt-1 text-sm text-white/80">
          {notes === undefined ? "Your shop activity" : unread > 0 ? `${unread} new for you` : "You're all caught up"}
        </p>
      </header>

      {!isLoading && !isAuthenticated ? (
        <p className="mt-6 text-muted">
          <Link href="/login" className="font-bold underline">Log in</Link> to see your notifications.
        </p>
      ) : notes === undefined ? (
        <div role="status" aria-label="Loading" className="mt-5 h-24 animate-pulse rounded-2xl bg-ivory-deep" />
      ) : notes.length === 0 ? (
        <p className="mt-10 text-center text-muted">Nothing yet. Likes, followers and orders show up here.</p>
      ) : (
        <ul className="mt-5 space-y-3">
          {notes.map((n) => {
            const isOrder = n.type in ORDER_TEXT;
            const href = isOrder ? "/orders" : n.type === "follow" ? "/followers" : n.productId ? `/product/${n.productId}` : "/";
            return (
              <li key={n._id}>
                <Link href={href} className={`flex items-center gap-3 rounded-2xl border border-line p-4 transition duration-100 active:scale-[0.98] ${n.read ? "bg-card" : "bg-ivory-deep"}`}>
                  <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-brand-lime text-lg font-bold text-black">
                    {n.username?.[0]?.toUpperCase() ?? "?"}
                  </span>
                  <span className="flex-1">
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
                  {!n.read && <span className="size-3 rounded-full bg-[#4c1d7a]" />}
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </main>
  );
}