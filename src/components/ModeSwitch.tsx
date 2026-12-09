"use client";

import Link from "next/link";
import { useConvexAuth, useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";

export function ModeSwitch({ active }: { active: "shop" | "sell" }) {
  const { isAuthenticated } = useConvexAuth();
  const profile = useQuery(api.profiles.getMine, isAuthenticated ? {} : "skip");

  if (!isAuthenticated || !profile) return null;

  if (profile.intent === "shop") {
    return (
      <Link href="/edit-profile" className="font-bold text-gold-text">
        Start selling
      </Link>
    );
  }

  const tab = "rounded-full px-5 py-2 text-sm font-bold";
  const on = "bg-navy text-ivory";

  return (
    <nav aria-label="Switch mode" className="inline-flex rounded-full bg-ivory-deep p-1">
      <Link href="/" className={`${tab} ${active === "shop" ? on : "text-navy"}`}>
        Shop
      </Link>
      <Link href="/business" className={`${tab} ${active === "sell" ? on : "text-navy"}`}>
        Sell
      </Link>
    </nav>
  );
}