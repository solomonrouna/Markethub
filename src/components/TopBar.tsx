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
    if (isAuthenticated && profile === null) router.replace("/finish-profile");
  }, [isAuthenticated, profile, router]);

    return (
    <header className="flex flex-wrap items-center justify-between gap-4 border-b border-line pb-5">
      <BrandLockup size={36} />

      <div className="flex items-center gap-4">
        <ModeSwitch active={active} />

        {isLoading ? (
          <div className="h-10 w-10 animate-pulse rounded-full bg-ivory-deep" />
        ) : isAuthenticated ? (
          <details className="relative">
            <summary className="flex h-10 w-10 cursor-pointer list-none items-center justify-center rounded-full bg-navy font-bold uppercase text-gold">
              {profile?.username?.[0] ?? "?"}
            </summary>
            <div className="absolute right-0 z-10 mt-2 flex w-44 flex-col rounded-2xl border border-line bg-card p-2 shadow-xl">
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