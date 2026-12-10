"use client";
import Link from "next/link";
import { useState } from "react";
import { useQuery } from "convex/react";
import { api } from "../../../convex/_generated/api";

export function StoreSection() {
  return (
    <>
      <Greeting />
      <StoreCard />
    </>
  );
}

function Greeting() {
  const profile = useQuery(api.profiles.getMine);
  const firstName = profile?.fullName.trim().split(" ")[0];

  return (
    <div className="mt-8">
      <h1 className="break-words font-display text-3xl text-navy">
        {firstName ? `Welcome, ${firstName}` : "Welcome"}
      </h1>
      <p className="mt-1 text-muted">Here’s your store today.</p>
    </div>
  );
}

function StoreCard() {
  const store = useQuery(api.stores.getMine);
  const logoUrl = useQuery(api.stores.getMyLogoUrl);
  const card = "mt-5 rounded-3xl border border-line bg-card p-5 shadow-sm";

  if (store === undefined) {
    return <section className={`${card} h-48 animate-pulse bg-ivory-deep`} />;
  }

  if (store === null) {
    return (
      <section className={card}>
        <h2 className="font-display text-2xl text-navy">No store yet</h2>
        <p className="mt-1 text-muted">Create one to start selling.</p>
        <Link href="/create-store" className="mt-4 block rounded-full bg-gold py-3 text-center font-bold text-navy">
          Create your store
        </Link>
      </section>
    );
  }

  const initials = store.name.split(" ").filter(Boolean).slice(0, 2).map((word) => word[0]).join("").toUpperCase();

  return (
    <section className={card}>
      <div className="flex items-center gap-4">
        {logoUrl === undefined ? (
          <div aria-hidden="true" className="size-14 shrink-0 animate-pulse rounded-2xl bg-ivory-deep" />
        ) : logoUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={logoUrl} alt={`${store.name} logo`} className="size-14 shrink-0 rounded-2xl object-cover" />
        ) : (
          <div aria-hidden="true" className="flex size-14 shrink-0 items-center justify-center rounded-2xl bg-navy text-lg font-bold text-gold">
            {initials}
          </div>
        )}
        <div className="min-w-0">
          <h2 className="break-words font-display text-2xl text-navy">{store.name}</h2>
          <p className="text-sm text-muted">{store.city}, {store.state}</p>
        </div>
      </div>
      <p className="mt-4 break-words text-slate-ink">{store.description}</p>
      <div className="mt-4 grid grid-cols-2 gap-3 border-t border-line pt-4">
        <Link href={`/store/${store.slug}`} className="rounded-full bg-gold py-3 text-center text-sm font-bold text-navy">
          View my store
        </Link>
        <Link href="/edit-store" className="rounded-full border border-navy py-3 text-center text-sm font-bold text-navy">
          Edit store
        </Link>
      </div>
      <CopyLink slug={store.slug} />
    </section>
  );
}

function CopyLink({ slug }: { slug: string }) {
  const [message, setMessage] = useState("");

  async function handleCopy() {
    const link = `${window.location.origin}/store/${slug}`;
    try {
      await navigator.clipboard.writeText(link);
      setMessage("Copied");
      setTimeout(() => setMessage(""), 2000);
    } catch {
      setMessage(`Couldn’t copy. Copy it by hand: ${link}`);
    }
  }

  return (
    <div className="mt-3">
      <div className="flex items-center justify-between gap-3 rounded-2xl bg-ivory-deep px-4 py-3">
        <div className="min-w-0">
          <p className="text-xs text-muted">Your store link</p>
          <p className="truncate text-sm font-bold text-navy">/store/{slug}</p>
        </div>
        <button type="button" onClick={handleCopy} className="shrink-0 rounded-full border border-navy px-4 py-2 text-sm font-bold text-navy">
          Copy
        </button>
      </div>
      <p aria-live="polite" className="mt-2 break-all text-center text-sm text-muted">
        {message}
      </p>
    </div>
  );
}