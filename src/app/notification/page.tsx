"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useConvexAuth, useMutation, useQuery } from "convex/react";
import { api } from "../../../convex/_generated/api";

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
        <div role="status" aria-label="Loading" className="mt-5 space-y-3">
          {[1, 2, 3].map((row) => (
            <div key={row} className="flex animate-pulse items-center gap-3 rounded-2xl border border-line p-4">
              <div className="size-12 rounded-full bg-ivory-deep" />
              <div className="flex-1 space-y-2">
                <div className="h-3 w-3/4 rounded-full bg-ivory-deep" />
                <div className="h-3 w-1/3 rounded-full bg-ivory-deep" />
              </div>
            </div>
          ))}
        </div>
      ) : notes.length === 0 ? (
        <div className="mt-12 text-center">
          <div className="mx-auto flex size-16 items-center justify-center rounded-full bg-ivory-deep text-navy">
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M18 8a6 6 0 10-12 0c0 7-3 9-3 9h18s-3-2-3-9M13.7 21a2 2 0 01-3.4 0" />
            </svg>
          </div>
          <h2 className="mt-4 font-display text-2xl text-navy">Nothing yet</h2>
          <p className="mt-1 text-muted">Likes and new followers show up here.</p>
          <Link href="/" className="mt-5 inline-block rounded-full bg-[#4c1d7a] px-6 py-3 font-bold text-white transition duration-100 active:scale-95">Explore the feed</Link>
        </div>
      ) : (
        <ul className="mt-5 space-y-3">
          {notes.map((n) => (
            <li key={n._id}>
              <Link
                href={n.type === "follow" ? "/followers" : n.productId ? `/product/${n.productId}` : "/"}
                className={`flex items-center gap-3 rounded-2xl border border-line p-4 transition duration-100 active:scale-[0.98] ${n.read ? "bg-card" : "bg-ivory-deep"}`}
              >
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
                        : "sent you an update"}
                  </span>
                  <span className="block text-xs text-muted">{timeAgo(n.createdAt)}</span>
                </span>
                {!n.read && <span className="size-3 rounded-full bg-[#4c1d7a]" />}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}