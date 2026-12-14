import { Suspense } from "react";
import type { Metadata } from "next";
import Form from "next/form";
import Link from "next/link";
import { connection } from "next/server";
import { fetchQuery } from "convex/nextjs";
import { api } from "../../../convex/_generated/api";
import { BackLink } from "@/components/BackLink";
import { BrandLockup } from "@/components/BrandLockup";
import { ProductCard } from "@/components/ProductCard";
import { initialsOf } from "@/lib/format";

export const metadata: Metadata = { title: "Search | MarketHub" };

type Props = { searchParams: Promise<{ q?: string | string[] }> };

export default function SearchPage({ searchParams }: Props) {
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-6xl flex-col gap-4 px-4 py-8">
      <BackLink />
      <BrandLockup size={44} />
      <Suspense fallback={<ResultsSkeleton />}>
        <SearchContent searchParams={searchParams} />
      </Suspense>
    </main>
  );
}

function SearchBox({ defaultValue }: { defaultValue: string }) {
  return (
    <Form action="/search" role="search" className="flex gap-2">
      <input
        type="search"
        name="q"
        defaultValue={defaultValue}
        aria-label="Search"
        placeholder="Search products and stores"
        className="min-w-0 flex-1 rounded-full border border-line bg-ivory-deep px-5 py-3"
      />
      <button type="submit" className="shrink-0 rounded-full bg-gold px-5 py-3 font-bold text-ivory">
        Search
      </button>
    </Form>
  );
}

function ResultsSkeleton() {
  return (
    <div role="status" aria-label="Loading search" className="flex animate-pulse flex-col gap-4">
      <div className="h-12 rounded-full bg-ivory-deep" />
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        {[1, 2, 3, 4].map((n) => (
          <div key={n} aria-hidden="true" className="overflow-hidden rounded-xl border border-line">
            <div className="aspect-square bg-ivory-deep" />
            <div className="space-y-2 p-3">
              <div className="h-3 w-3/4 rounded bg-ivory-deep" />
              <div className="h-3 w-1/3 rounded bg-ivory-deep" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// Reads what was typed from the web address (/search?q=...), shows the box, then the results
async function SearchContent({ searchParams }: Props) {
  const { q } = await searchParams;
  const text = (Array.isArray(q) ? q[0] : q)?.trim() ?? "";

  return (
    <>
      <SearchBox defaultValue={text} />
      {text === "" ? (
        <p className="rounded-3xl border border-dashed border-field p-6 text-center text-muted">
          Type a product or store name to search.
        </p>
      ) : (
        <Suspense fallback={<ResultsSkeleton />}>
          <Results text={text} />
        </Suspense>
      )}
    </>
  );
}

async function Results({ text }: { text: string }) {
  await connection();
  const { stores, products } = await fetchQuery(api.catalog.search, { text });
  // Safe here: we called connection() first, so this runs at request time
  const now = Date.now();

  if (stores.length === 0 && products.length === 0) {
    return (
      <div className="rounded-3xl border border-line bg-card p-6">
        <h1 className="font-display text-2xl text-navy">No results for “{text}”</h1>
        <p className="mt-2 text-muted">
          Try a shorter word or check the spelling. Search matches product and store names.
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-8">
      <h1 className="font-display text-2xl text-navy">Results for “{text}”</h1>

      {stores.length > 0 && (
        <section aria-labelledby="stores-heading">
          <h2 id="stores-heading" className="font-semibold text-slate-ink">Stores</h2>
          <ul className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {stores.map((s) => (
              <li key={s._id}>
                <Link
                  href={`/store/${s.slug}`}
                  className="flex items-center gap-3 rounded-2xl border border-line bg-card p-3 transition hover:border-gold"
                >
                  {s.logoUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={s.logoUrl} alt="" className="size-11 shrink-0 rounded-full object-cover" />
                  ) : (
                    <div aria-hidden="true" className="flex size-11 shrink-0 items-center justify-center rounded-full bg-gold text-sm font-bold text-ivory">
                      {initialsOf(s.name)}
                    </div>
                  )}
                  <div className="min-w-0">
                    <p className="truncate font-semibold text-slate-ink">{s.name}</p>
                    <p className="truncate text-sm text-muted">{s.city}, {s.state}</p>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      {products.length > 0 && (
        <section aria-labelledby="products-heading">
          <h2 id="products-heading" className="font-semibold text-slate-ink">Products</h2>
          <ul className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {products.map((p) => (
              <li key={p._id} className="flex">
                <ProductCard product={p} now={now} />
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}