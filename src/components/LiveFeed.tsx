"use client";

import { useState } from "react";
import Link from "next/link";
import { Preloaded, useConvexAuth, usePreloadedQuery, useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";
import { ProductCard } from "@/components/ProductCard";

export function LiveFeed(props: {
  preloaded: Preloaded<typeof api.feed.listLatest>;
  now: number;
}) {
  const [tab, setTab] = useState<"forYou" | "following">("forYou");
  const { isAuthenticated, isLoading } = useConvexAuth();
  const forYou = usePreloadedQuery(props.preloaded);
  const following = useQuery(api.following.list, tab === "following" && isAuthenticated ? {} : "skip");

  const needsLogin = tab === "following" && !isLoading && !isAuthenticated;
  const products = tab === "forYou" ? forYou : following;

  return (
    <>
      <div className="mt-4 grid grid-cols-2 gap-1 rounded-full border border-line bg-card p-1">
        {(["forYou", "following"] as const).map((name) => (
          <button
            key={name}
            type="button"
            onClick={() => setTab(name)}
            aria-pressed={tab === name}
            className={`rounded-full py-2.5 text-sm font-bold transition duration-100 active:scale-95 ${tab === name ? "bg-[#4c1d7a] text-white" : "text-muted"}`}
          >
            {name === "forYou" ? "For You" : "Following"}
          </button>
        ))}
      </div>

      {needsLogin ? (
        <p className="mt-4 rounded-3xl border border-dashed border-field p-6 text-center text-muted">
          <Link href="/login" className="font-bold underline">Log in</Link> to see stores you follow.
        </p>
      ) : products === undefined ? (
        <div role="status" aria-label="Loading" className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {[1, 2, 3, 4].map((box) => (
            <div key={box} className="aspect-[3/4] animate-pulse rounded-2xl bg-ivory-deep" />
          ))}
        </div>
      ) : products.length === 0 ? (
        <p className="mt-4 rounded-3xl border border-dashed border-field p-6 text-center text-muted">
          {tab === "following"
            ? "Nothing here yet. Follow a store and its products show up here."
            : "No products yet. When sellers add products, they show up here."}
        </p>
      ) : (
        <ul className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {products.map((p) => (
            <li key={p._id} className="flex">
              <ProductCard product={p} now={props.now} />
            </li>
          ))}
        </ul>
      )}
    </>
  );
}