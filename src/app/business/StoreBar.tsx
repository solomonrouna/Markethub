"use client";
import Link from "next/link";
import { useState } from "react";
import { useQuery } from "convex/react";
import { api } from "../../../convex/_generated/api";

export function StoreBar() {
  const profile = useQuery(api.profiles.getMine);
  const store = useQuery(api.stores.getMine);
  const logoUrl = useQuery(api.stores.getMyLogoUrl);
  const [copied, setCopied] = useState(false);
  const [copyError, setCopyError] = useState("");

  const firstName = profile?.fullName.trim().split(" ")[0];

  async function handleCopy(slug: string) {
    const link = `${window.location.origin}/store/${slug}`;
    try {
      await navigator.clipboard.writeText(link);
      setCopyError("");
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopyError(`Couldn’t copy. Copy it by hand: ${link}`);
    }
  }

  const greeting = (
    <h1 className="break-words font-display text-3xl text-navy">
      {firstName ? `Welcome, ${firstName}` : "Welcome"}
    </h1>
  );

  if (store === undefined) {
    return (
      <section className="mt-8">
        {greeting}
        <div role="status" aria-label="Loading your store" className="mt-3 h-32 animate-pulse rounded-3xl bg-ivory-deep" />
      </section>
    );
  }

  if (store === null) {
    return (
      <section className="mt-8">
        {greeting}
        <div className="mt-3 rounded-3xl border border-line bg-card p-5">
          <h2 className="font-display text-2xl text-navy">No store yet</h2>
          <p className="mt-1 text-muted">Create one to start selling.</p>
          <Link href="/create-store" className="mt-4 block rounded-full bg-gold py-3 text-center font-bold text-ivory">
            Create your store
          </Link>
        </div>
      </section>
    );
  }

  const initials = store.name.split(" ").filter(Boolean).slice(0, 2).map((word) => word[0]).join("").toUpperCase();
  const button = "rounded-full py-3 text-center text-sm font-bold";

  return (
    <section className="mt-8">
      {greeting}
      <div className="mt-3 rounded-3xl border border-line bg-card p-4 sm:flex sm:items-center sm:justify-between sm:gap-6 sm:p-5">
        <div className="flex min-w-0 items-center gap-4">
          {logoUrl === undefined ? (
            <div aria-hidden="true" className="size-14 shrink-0 animate-pulse rounded-2xl bg-ivory-deep" />
          ) : logoUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={logoUrl} alt={`${store.name} logo`} className="size-14 shrink-0 rounded-2xl object-cover" />
          ) : (
            <div aria-hidden="true" className="flex size-14 shrink-0 items-center justify-center rounded-2xl bg-navy text-lg font-bold text-brand-lime">
              {initials}
            </div>
          )}
          <div className="min-w-0">
            <h2 className="break-words font-display text-2xl text-navy">{store.name}</h2>
            <p className="text-sm text-muted">{store.city}, {store.state}</p>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-3 gap-2 sm:mt-0 sm:flex sm:shrink-0">
          <Link href={`/store/${store.slug}`} className={`${button} bg-gold text-ivory sm:px-5`}>
            View
          </Link>
          <Link href="/edit-store" className={`${button} border border-navy text-navy sm:px-5`}>
            Edit
          </Link>
          <button type="button" onClick={() => void handleCopy(store.slug)} className={`${button} border border-line text-navy sm:px-5`}>
            {copied ? "Copied" : "Copy link"}
          </button>
        </div>
      </div>
      <p aria-live="polite" className="mt-2 break-all text-center text-sm text-muted">
        {copyError}
      </p>
    </section>
  );
}