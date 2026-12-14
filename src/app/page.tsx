
import { Suspense } from "react";
import Link from "next/link";
import { connection } from "next/server";
import { fetchQuery } from "convex/nextjs";
import { api } from "../../convex/_generated/api";
import { TopBar } from "@/components/TopBar";

const NEW_FOR_MS = 3 * 24 * 60 * 60 * 1000; // products under 3 days old get a "New" badge

// Prices are stored in kobo. Show naira, and only show decimals when there are some.
function formatNaira(kobo: number) {
  const hasKobo = kobo % 100 !== 0;
  return `₦${(kobo / 100).toLocaleString("en-NG", {
    minimumFractionDigits: hasKobo ? 2 : 0,
    maximumFractionDigits: 2,
  })}`;
}

// "Just now", "5m ago", "2h ago", "3d ago", or a short date for older products
function timeAgo(createdAt: number, now: number) {
  const minutes = Math.floor((now - createdAt) / 60000);
  if (minutes < 1) return "Just now";
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d ago`;
  return new Date(createdAt).toLocaleDateString("en-NG", { day: "numeric", month: "short" });
}

function initialsOf(name: string) {
  return name.split(" ").filter(Boolean).slice(0, 2).map((word) => word[0]).join("").toUpperCase();
}

export default function Home() {
  return (
    <main className="mx-auto min-h-screen w-full max-w-6xl px-5 py-8">
      <TopBar active="shop" />

      <input
        type="search"
        disabled
        aria-label="Search"
        placeholder="Search products and stores (coming soon)"
        className="mt-6 w-full rounded-full border border-line bg-ivory-deep px-5 py-3"
      />

      <section className="mt-4 rounded-3xl bg-gold p-4 sm:p-6">
        <h1 className="font-display text-2xl text-ivory sm:text-4xl">Shop. Sell. Grow.</h1>
        <p className="mt-1 text-sm text-ivory sm:text-base">One account to shop and sell.</p>
      </section>

      <section className="mt-10">
        <h2 className="font-display text-2xl text-navy">For you</h2>
        <Suspense fallback={<FeedSkeleton />}>
          <Feed />
        </Suspense>
      </section>
    </main>
  );
}

function FeedSkeleton() {
  return (
    <div role="status" aria-label="Loading products" className="mt-4 grid animate-pulse grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
      {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
        <div key={n} aria-hidden="true" className="overflow-hidden rounded-xl border border-line">
          <div className="aspect-square bg-ivory-deep" />
          <div className="space-y-2 p-3">
            <div className="h-3 w-3/4 rounded bg-ivory-deep" />
            <div className="h-3 w-1/2 rounded bg-ivory-deep" />
            <div className="h-3 w-1/3 rounded bg-ivory-deep" />
          </div>
        </div>
      ))}
    </div>
  );
}

function StockLabel({ stock }: { stock: number }) {
  if (stock === 0) {
    return <p className="shrink-0 text-xs font-semibold text-danger">Sold out</p>;
  }
  return (
    <p className="shrink-0 text-xs font-semibold text-green-700">
      {stock <= 3 ? `Only ${stock} left` : `${stock} left`}
    </p>
  );
}

async function Feed() {
  await connection();
  const products = await fetchQuery(api.feed.listLatest, {});
  // Safe here: we called connection() first, so this runs at request time
  const now = Date.now();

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
          <Link
            href={`/store/${p.storeSlug}`}
            className="flex w-full flex-col overflow-hidden rounded-xl border border-line bg-card transition hover:border-gold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
          >
            <div className="relative">
              {p.imageUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={p.imageUrl}
                  alt={p.name}
                  className={`aspect-square w-full object-cover ${p.stock === 0 ? "opacity-50" : ""}`}
                />
              ) : (
                <div aria-hidden="true" className="flex aspect-square w-full items-center justify-center bg-ivory-deep text-sm text-muted">
                  No picture
                </div>
              )}
              {now - p.createdAt < NEW_FOR_MS && (
                <span className="absolute left-2 top-2 rounded-full bg-gold px-2 py-0.5 text-xs font-bold text-ivory">
                  New
                </span>
              )}
            </div>

            <div className="flex flex-1 flex-col p-3">
              <h3 className="line-clamp-2 break-words text-sm font-medium text-slate-ink sm:text-base">{p.name}</h3>

              <div className="mt-2 flex items-center gap-2">
                {p.storeLogoUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={p.storeLogoUrl} alt="" className="size-5 shrink-0 rounded-full object-cover" />
                ) : (
                  <div aria-hidden="true" className="flex size-5 shrink-0 items-center justify-center rounded-full bg-gold text-[9px] font-bold text-ivory">
                    {initialsOf(p.storeName)}
                  </div>
                )}
                <p className="min-w-0 flex-1 truncate text-xs font-medium text-slate-ink">{p.storeName}</p>
                <time dateTime={new Date(p.createdAt).toISOString()} className="shrink-0 text-xs text-muted">
                  {timeAgo(p.createdAt, now)}
                </time>
              </div>

              <div className="mt-auto flex flex-wrap items-baseline justify-between gap-x-2 pt-2">
                <p className="font-semibold text-navy">{formatNaira(p.priceKobo)}</p>
                <StockLabel stock={p.stock} />
              </div>
            </div>
          </Link>
        </li>
      ))}
    </ul>
  );
}