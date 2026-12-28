"use client";

import { useState } from "react";
import Link from "next/link";
import { useConvexAuth, useMutation, useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";
import type { Id } from "../../convex/_generated/dataModel";

export function FollowButton({ storeId }: { storeId: Id<"stores"> }) {
  const { isAuthenticated, isLoading } = useConvexAuth();
  const mine = useQuery(api.follows.mine);
  const myStore = useQuery(api.stores.getMine);
  const [message, setMessage] = useState("");
  const following = mine?.includes(storeId) ?? false;

  // Change the button at once, before the server replies
  const toggle = useMutation(api.follows.toggle).withOptimisticUpdate((localStore, args) => {
    const current = localStore.getQuery(api.follows.mine, {});
    if (current === undefined) return;
    localStore.setQuery(
      api.follows.mine,
      {},
      current.includes(args.storeId)
        ? current.filter((id) => id !== args.storeId)
        : [...current, args.storeId],
    );
  });

  async function handleClick() {
    setMessage("");
    if (!isAuthenticated) return setMessage("LOGIN");
    try {
      const result = await toggle({ storeId });
      if (result.error) setMessage("Couldn't follow. Please try again.");
    } catch {
      setMessage("Couldn't follow. Check your connection.");
    }
  }

  // Nobody follows their own store
  if (myStore === undefined || myStore?._id === storeId) return null;

  return (
    <div>
      <button
        type="button"
        onClick={handleClick}
        disabled={isLoading || mine === undefined}
        aria-pressed={following}
        className={`rounded-full border border-[#4c1d7a] px-6 py-2 text-sm font-bold transition duration-100 active:scale-95 disabled:opacity-50 ${following ? "bg-card text-navy" : "bg-[#4c1d7a] text-white"}`}
      >
        {following ? "Following" : "Follow"}
      </button>
      {message && (
        <p role="status" className="mt-2 text-sm text-muted">
          {message === "LOGIN" ? <Link href="/login" className="font-bold underline">Log in to follow</Link> : message}
        </p>
      )}
    </div>
  );
}