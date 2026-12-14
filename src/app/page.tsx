import { Suspense } from "react";
import Link from "next/link";
import { connection } from "next/server";
import { fetchQuery } from "convex/nextjs";
import { api } from "../../convex/_generated/api";
import { TopBar } from "@/components/TopBar";

// Prices are stored in kobo. Show naira, and only show decimals when there are some.
function formatNaira(kobo: number) {
  const hasKobo = kobo % 100 !== 0;
  return `₦${(kobo / 100).toLocaleString("en-NG", {
    minimumFractionDigits: hasKobo ? 2 : 0,
    maximumFractionDigits: 2,
  })}`;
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
        <div key={n} aria-hidden="true" className="rounded-2xl border border-line p-3">
          <div className="aspect-square rounded-xl bg-ivory-deep" />
          <div className="mt-3 h-3 w-3/4 rounded bg-ivory-deep" />
          <div className="mt-2 h-3 w-1/3 rounded bg-ivory-deep" />
        </div>
      ))}
    </div>
  );
}

function StockLabel({ stock }: { stock: number }) {
  if (stock === 0) {
    return <p className="mt-1 text-xs font-bold text-danger">Sold out</p>;
  }
  return (
    <p className="mt-1 text-xs font-bold text-green-700">
      {stock <= 3 ? `Only ${stock} left` : `${stock} left`}
    </p>
  );
}

async function Feed() {
  await connection();
  const products = await fetchQuery(api.feed.listLatest, {});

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
        <li key={p._id}>
          <Link
            href={`/store/${p.storeSlug}`}
            className="block overflow-hidden rounded-2xl border border-line bg-card transition hover:border-gold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
          >
            {p.imageUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={p.imageUrl} alt={p.name} className="aspect-square w-full object-cover" />
            ) : (
              <div aria-hidden="true" className="flex aspect-square w-full items-center justify-center bg-ivory-deep text-sm text-muted">
                No picture
              </div>
            )}
            <div className="p-3">
              <h3 className="line-clamp-2 break-words font-semibold text-slate-ink">{p.name}</h3>
              <p className="mt-0.5 truncate text-xs text-muted">{p.storeName}</p>
              <p className="mt-1 font-bold text-navy">{formatNaira(p.priceKobo)}</p>
              <StockLabel stock={p.stock} />
            </div>
          </Link>
        </li>
      ))}
    </ul>
  );
}