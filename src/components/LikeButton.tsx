"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useConvexAuth, useMutation, useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";
import type { Id } from "../../convex/_generated/dataModel";

export function LikeButton({ productId, count }: { productId: Id<"products">; count: number }) {
  const { isAuthenticated, isLoading } = useConvexAuth();
  const myLikes = useQuery(api.likes.mine);
  const liked = myLikes?.includes(productId) ?? false;
  const [message, setMessage] = useState("");

  // The bubble closes itself after 4 seconds
  useEffect(() => {
    if (!message) return;
    const timer = setTimeout(() => setMessage(""), 4000);
    return () => clearTimeout(timer);
  }, [message]);

  const toggle = useMutation(api.likes.toggle).withOptimisticUpdate((store, args) => {
    const mine = store.getQuery(api.likes.mine);
    if (mine === undefined) return;
    store.setQuery(
      api.likes.mine,
      {},
      mine.includes(args.productId)
        ? mine.filter((id) => id !== args.productId)
        : [args.productId, ...mine],
    );
  });

  async function handleTap() {
    if (isLoading) return;
    if (!isAuthenticated) {
      setMessage("Log in to like");
      return;
    }
    try {
      const result = await toggle({ productId });
      if (result.error === "NO_PROFILE") setMessage("Finish your profile first");
      else if (result.error) setMessage("Try again");
    } catch {
      setMessage("Try again");
    }
  }

  return (
    <div className="relative">
      <button
        type="button"
        onClick={handleTap}
        aria-pressed={liked}
        aria-label="Like"
        className="flex items-center gap-1 rounded-full bg-card px-3 py-1.5 text-sm shadow transition-transform active:scale-75 motion-reduce:transition-none"
      >
        <span
          key={String(liked)}
          aria-hidden="true"
          className={`inline-block text-lg transition-transform duration-300 starting:scale-[1.8] motion-reduce:transition-none ${liked ? "text-danger" : "text-muted"}`}
        >
          {liked ? "♥" : "♡"}
        </span>
        <span className="text-slate-ink">{count}</span>
      </button>

      {message && (
        <div
          role="status"
          className="absolute right-0 top-full z-20 mt-2 w-max max-w-40 rounded-xl bg-navy px-3 py-2 text-right text-xs text-ivory shadow-lg transition duration-200 starting:-translate-y-2 starting:opacity-0 motion-reduce:transition-none"
        >
          <p>{message}</p>
          {!isAuthenticated && (
            <Link href="/login" className="mt-1 inline-block font-bold underline">
              Log in
            </Link>
          )}
        </div>
      )}
    </div>
  );
}