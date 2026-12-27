"use client";

import { Preloaded, usePreloadedQuery } from "convex/react";
import { api } from "../../convex/_generated/api";
import { ProductCard } from "@/components/ProductCard";

export function LiveFeed(props: {
  preloaded: Preloaded<typeof api.feed.listLatest>;
  now: number;
}) {
  const products = usePreloadedQuery(props.preloaded);

  if (products.length === 0) {
    return (
      <p className="mt-4 rounded-3xl border border-dashed border-field p-6 text-center text-muted">
        No products yet. When sellers add products, they show up here.
      </p>
    );
  }

  return (
    <ul className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
      {products.map((p) => (
        <li key={p._id} className="flex">
          <ProductCard product={p} now={props.now} />
        </li>
      ))}
    </ul>
  );
}