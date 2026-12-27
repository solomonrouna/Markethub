import { Suspense } from "react";
import Form from "next/form";
import { connection } from "next/server";
import { preloadQuery } from "convex/nextjs";
import { api } from "../../convex/_generated/api";
import { TopBar } from "@/components/TopBar";
import { LiveFeed } from "@/components/LiveFeed";
import { StoresRow, StoresRowSkeleton } from "@/components/StoresRow";

export default function Home() {
  return (
    <main className="mx-auto min-h-screen w-full max-w-6xl px-5 py-8">
      <TopBar active="shop" />

      <Form action="/search" role="search" className="mt-6">
        <input
          type="search"
          name="q"
          aria-label="Search"
          enterKeyHint="search"
          placeholder="Search products and stores"
          className="w-full rounded-full border border-line bg-ivory-deep px-5 py-3"
        />
      </Form>

      <section className="mt-4 rounded-3xl bg-gold p-4 sm:flex sm:items-center sm:justify-between sm:gap-6 sm:px-6 sm:py-4">
        <h1 className="font-display text-2xl text-ivory sm:text-3xl">Shop. Sell. Grow.</h1>
        <p className="mt-1 text-sm text-ivory sm:mt-0 sm:text-base">One account to shop and sell.</p>
      </section>

      <Suspense fallback={<StoresRowSkeleton />}>
        <StoresRow />
      </Suspense>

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

async function Feed() {
  await connection();
  const preloaded = await preloadQuery(api.feed.listLatest, {});
  // Safe here: we called connection() first, so this runs at request time
  const now = Date.now();

  return <LiveFeed preloaded={preloaded} now={now} />;
}