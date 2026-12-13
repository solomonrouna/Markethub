"use client";

import Link from "next/link";
import { useConvexAuth, useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";

export function ModeSwitch({ active }: { active: "shop" | "sell" }) {
  const { isLoading, isAuthenticated } = useConvexAuth();
  const profile = useQuery(api.profiles.getMine, isAuthenticated ? {} : "skip");

  // Still checking who you are: hold the space so the header does not jump
  if (isLoading || (isAuthenticated && profile === undefined)) {
    return <div aria-hidden="true" className="h-11 w-full animate-pulse rounded-full bg-ivory-deep sm:w-40" />;
  }

  // Only people who use both sides get a switch. Everyone else has nothing to switch between.
  if (!isAuthenticated || !profile || profile.intent !== "both") return null;

  const tab = "flex-1 rounded-full px-5 py-2 text-center text-sm font-bold sm:flex-none";
  const on = "bg-gold text-ivory";

  return (
    <nav aria-label="Mode" className="flex w-full rounded-full bg-ivory-deep p-1 sm:inline-flex sm:w-auto">
      <Link href="/" className={`${tab} ${active === "shop" ? on : "text-navy"}`}>
        Shop
      </Link>
      <Link href="/business" className={`${tab} ${active === "sell" ? on : "text-navy"}`}>
        Sell
      </Link>
    </nav>
  );
}