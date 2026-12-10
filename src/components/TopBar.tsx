"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useConvexAuth, useQuery } from "convex/react";
import { useAuthActions } from "@convex-dev/auth/react";
import { api } from "../../convex/_generated/api";
import { BrandLockup } from "@/components/BrandLockup";
import { ModeSwitch } from "@/components/ModeSwitch";

export function TopBar({ active }: { active: "shop" | "sell" }) {
  const router = useRouter();
  const { isLoading, isAuthenticated } = useConvexAuth();
  const { signOut } = useAuthActions();
  const profile = useQuery(api.profiles.getMine, isAuthenticated ? {} : "skip");

  useEffect(() => {
    if (!isAuthenticated || profile === undefined) return;
    if (profile === null) router.replace("/finish-profile");
    else if (profile.intent === "sell" && active === "shop") router.replace("/business");
    else if (profile.intent === "shop" && active === "sell") router.replace("/");
  }, [isAuthenticated, profile, active, router]);

  return (
    <header className="flex flex-wrap items-center justify-between gap-4 border-b border-line pb-5">
      <BrandLockup size={36} />

      <div className="flex items-center gap-3">
        <ModeSwitch active={active} />

        {isLoading ? (
          <div className="h-10 w-24 animate-pulse rounded-full bg-ivory-deep" />
        ) : isAuthenticated ? (
          <details className="relative">
            <summary className="flex h-10 cursor-pointer list-none items-center gap-2 rounded-full border border-line bg-card px-4 text-sm font-bold text-navy">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" aria-hidden="true">
                <path d="M4 7h16M4 12h16M4 17h16" />
              </svg>
              Menu
            </summary>
            <div className="absolute right-0 z-10 mt-2 flex w-52 flex-col rounded-2xl border border-line bg-card p-2 shadow-xl">
              {profile && (
                <p className="p-2 text-sm text-muted">Signed in as @{profile.username}</p>
              )}
              {profile?.intent === "shop" && (
                <Link href="/start-selling" className="rounded-lg p-2 font-bold hover:bg-ivory-deep">
                  Start selling
                </Link>
              )}
              {profile?.intent === "sell" && (
                <Link href="/start-shopping" className="rounded-lg p-2 font-bold hover:bg-ivory-deep">
                  Also shop
                </Link>
              )}
              <Link href="/edit-profile" className="rounded-lg p-2 hover:bg-ivory-deep">
                Edit profile
              </Link>
              <button type="button" onClick={() => void signOut()} className="rounded-lg p-2 text-left hover:bg-ivory-deep">
                Sign out
              </button>
            </div>
          </details>
        ) : (
          <Link href="/login" className="font-bold text-gold-text">Log In</Link>
        )}
      </div>
    </header>
  );
}