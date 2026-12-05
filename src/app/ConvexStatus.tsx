"use client";

import { useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";

export function ConvexStatus() {
  const result = useQuery(api.health.ping);

  if (result === undefined) {
    return <div className="mt-8 h-5 w-48 animate-pulse rounded bg-ivory-deep" />;
  }

  return (
    <p className="mt-8 text-sm font-semibold text-gold-text">
      {result.message}
    </p>
  );
}