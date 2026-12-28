"use client";

import { useState } from "react";
import Link from "next/link";
import { useConvexAuth, useQuery } from "convex/react";
import { api } from "../../../convex/_generated/api";

export default function FollowersPage() {
  const { isAuthenticated, isLoading } = useConvexAuth();
  const data = useQuery(api.social.mine, isAuthenticated ? {} : "skip");
  const store = useQuery(api.stores.getMine, isAuthenticated ? {} : "skip");
  const logoUrl = useQuery(api.stores.getMyLogoUrl, isAuthenticated ? {} : "skip");
  const [copied, setCopied] = useState(false);

  async function copyLink() {
    if (!store) return;
    await navigator.clipboard.writeText(`${window.location.origin}/store/${store.slug}`);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <main className="mx-auto min-h-screen w-full max-w-xl px-5 py-6">
      <Link href="/" className="text-sm font-bold text-navy transition duration-100 active:opacity-60">← Back</Link>

      {!isLoading && !isAuthenticated ? (
        <p className="mt-6 text-muted">
          <Link href="/login" className="font-bold underline">Log in</Link> to see your followers.
        </p>
      ) : !data || store === undefined ? (
        <div role="status" aria-label="Loading" className="mt-5 h-44 animate-pulse rounded-2xl bg-ivory-deep" />
      ) : (
        <>
          <section className="mt-5 rounded-2xl border border-line bg-card">
            <div className="flex items-center gap-3 p-4">
              {logoUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={logoUrl} alt="" className="size-14 shrink-0 rounded-full object-cover" />
              ) : (
                <span className="flex size-14 shrink-0 items-center justify-center rounded-full bg-[#4c1d7a] text-xl font-bold text-white">
                  {store?.name[0]?.toUpperCase() ?? "?"}
                </span>
              )}
              <div className="min-w-0 flex-1">
                <h1 className="truncate font-display text-2xl text-navy">{store?.name ?? "Your network"}</h1>
                {store && <p className="truncate text-sm text-muted">{store.city}, {store.state}</p>}
              </div>
            </div>

            <div className="grid grid-cols-2 divide-x divide-line border-t border-line">
              <p className="p-3 text-center text-sm text-muted">
                <span className="block text-2xl font-bold text-navy">{data.followerCount}</span>
                Followers
              </p>
              <p className="p-3 text-center text-sm text-muted">
                <span className="block text-2xl font-bold text-navy">{data.followingCount}</span>
                Following
              </p>
            </div>

            {store && (
              <div className="border-t border-line p-3">
                <button type="button" onClick={copyLink} className="w-full rounded-xl bg-[#4c1d7a] py-3 text-sm font-bold text-white transition duration-100 active:scale-[0.98]">
                  {copied ? "Link copied" : "Copy store link"}
                </button>
              </div>
            )}
          </section>

          <h2 className="mb-2 mt-6 text-xs font-bold uppercase tracking-wide text-muted">Your followers</h2>
          {data.followers.length === 0 ? (
            <p className="rounded-2xl border border-line bg-card p-5 text-sm text-muted">No followers yet. Share your store link to get some.</p>
          ) : (
            <ul className="divide-y divide-line rounded-2xl border border-line bg-card">
              {data.followers.map((person) => (
                <li key={person._id} className="flex items-center gap-3 px-4 py-3">
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-ivory-deep font-bold text-navy">
                    {person.username[0]?.toUpperCase()}
                  </span>
                  <span className="min-w-0">
                    <span className="block truncate font-semibold text-slate-ink">{person.name}</span>
                    <span className="block truncate text-sm text-muted">@{person.username} · {person.city}</span>
                  </span>
                </li>
              ))}
            </ul>
          )}
        </>
      )}
    </main>
  );
}