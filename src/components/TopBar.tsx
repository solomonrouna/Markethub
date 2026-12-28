"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useConvexAuth, useQuery } from "convex/react";
import { useAuthActions } from "@convex-dev/auth/react";
import { api } from "../../convex/_generated/api";
import { BrandLockup } from "@/components/BrandLockup";
import { ModeSwitch } from "@/components/ModeSwitch";
import { NotificationBell } from "@/components/NotificationBell";

export function TopBar({ active }: { active: "shop" | "sell" }) {
  const router = useRouter();
  const { isLoading, isAuthenticated } = useConvexAuth();
  const { signOut } = useAuthActions();
  const profile = useQuery(api.profiles.getMine, isAuthenticated ? {} : "skip");
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    if (!isAuthenticated || profile === undefined) return;
    if (profile === null) router.replace("/finish-profile");
    else if (profile.intent === "shop" && active === "sell") router.replace("/");
  }, [isAuthenticated, profile, active, router]);

  // While the menu is open, the Esc key closes it
  useEffect(() => {
    if (!menuOpen) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setMenuOpen(false);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [menuOpen]);

  // On phones, stop the page behind the open menu from scrolling
  useEffect(() => {
    if (!menuOpen) return;
    if (!window.matchMedia("(max-width: 639px)").matches) return;
    const before = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = before;
    };
  }, [menuOpen]);

  function close() {
    setMenuOpen(false);
  }

  // The Shop/Sell switch only exists for people who use both sides.
  // While we are still finding out who you are, we hold its space.
  const showSwitch = isAuthenticated
    ? profile === undefined || profile?.intent === "both"
    : isLoading;

  const row = "flex min-h-12 w-full items-center rounded-xl px-3 text-left text-base hover:bg-ivory-deep";
  const panelState = menuOpen ? "translate-x-0" : "invisible translate-x-full sm:hidden";

  return (
    <header className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3 border-b border-line pb-5 sm:grid sm:grid-cols-[1fr_auto_1fr]">
      <div className="order-1">
        <BrandLockup size={36} />
      </div>

      <div className="order-2 sm:order-3 sm:col-start-3 sm:justify-self-end">
        {isLoading ? (
          <div className="size-10 animate-pulse rounded-full bg-ivory-deep" />
        ) : isAuthenticated ? (
          <div className="relative z-50 flex items-center gap-2">
            <NotificationBell />

            {menuOpen && (
              <button
                type="button"
                aria-label="Close menu"
                onClick={close}
                className="fixed inset-0 z-0 cursor-default bg-black/40 sm:bg-transparent"
              />
            )}

            <button
              type="button"
              aria-label={menuOpen ? "Close menu" : "Open menu"}
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen((open) => !open)}
              className="relative flex size-10 items-center justify-center rounded-full border border-line bg-card text-navy"
            >
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" aria-hidden="true">
                {menuOpen ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
              </svg>
            </button>

            <div
              className={`${panelState} fixed inset-y-0 right-0 z-10 flex w-[85vw] max-w-xs flex-col overflow-y-auto rounded-l-3xl border border-line bg-card p-3 pb-[calc(0.75rem_+_env(safe-area-inset-bottom))] pt-[calc(0.75rem_+_env(safe-area-inset-top))] shadow-xl transition-transform duration-200 sm:absolute sm:bottom-auto sm:top-full sm:mt-2 sm:w-64 sm:rounded-2xl sm:p-2 sm:transition-none`}
            >
              <div className="flex items-start justify-between gap-3">
                <p className="px-3 py-2 text-sm text-muted">
                  {profile ? `Signed in as @${profile.username}` : "Signed in"}
                </p>
                <button
                  type="button"
                  aria-label="Close menu"
                  onClick={close}
                  className="flex size-10 shrink-0 items-center justify-center rounded-full border border-line text-navy sm:hidden"
                >
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" aria-hidden="true">
                    <path d="M6 6l12 12M18 6L6 18" />
                  </svg>
                </button>
              </div>

              <div className="mt-2 flex flex-col sm:mt-0">
                {profile?.intent === "shop" && (
                  <Link href="/start-selling" onClick={close} className={`${row} font-bold`}>
                    Start selling
                  </Link>
                )}
                {profile?.intent === "sell" && (
                  <>
                    {active === "sell" ? (
                      <Link href="/" onClick={close} className={`${row} font-bold`}>
                        Browse the marketplace
                      </Link>
                    ) : (
                      <Link href="/business" onClick={close} className={`${row} font-bold`}>
                        My store
                      </Link>
                    )}
                    <Link href="/start-shopping" onClick={close} className={row}>
                      Also shop
                    </Link>
                  </>
                )}
                <Link href="/edit-profile" onClick={close} className={row}>
                  Edit profile
                </Link>
              </div>

              <div className="mt-2 border-t border-line pt-2 sm:mt-1">
                <button
                  type="button"
                  onClick={() => {
                    close();
                    void signOut();
                  }}
                  className={row}
                >
                  Sign out
                </button>
              </div>
            </div>
          </div>
        ) : (
          <Link href="/login" className="font-bold text-gold-text">Log In</Link>
        )}
      </div>

      {showSwitch && (
        <div className="order-3 w-full sm:order-2 sm:w-auto">
          <ModeSwitch active={active} />
        </div>
      )}
    </header>
  );
}