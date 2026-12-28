"use client";

import Link from "next/link";
import { useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";

export function NotificationBell() {
  // Live: the number changes by itself
  const count = useQuery(api.notification.unreadCount) ?? 0;

  return (
    <Link
      href="/notification"
      aria-label={`Notifications, ${count} unread`}
      className="relative flex size-10 items-center justify-center rounded-full border border-line bg-card text-navy transition-transform active:scale-90"
    >
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M18 8a6 6 0 10-12 0c0 7-3 9-3 9h18s-3-2-3-9M13.7 21a2 2 0 01-3.4 0" />
      </svg>
      {count > 0 && (
        <span key={count} className="absolute -right-1 -top-1 min-w-5 rounded-full bg-danger px-1 text-center text-xs font-bold text-ivory transition duration-300 starting:scale-150">
          {count > 99 ? "99+" : count}
        </span>
      )}
    </Link>
  );
}