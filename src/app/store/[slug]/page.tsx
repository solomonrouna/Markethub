import { cache, Suspense } from "react";
import type { Metadata } from "next";
import { connection } from "next/server";
import { fetchQuery } from "convex/nextjs";
import { api } from "../../../../convex/_generated/api";
import { BackLink } from "@/components/BackLink";
import { BrandLockup } from "@/components/BrandLockup";

type Props = { params: Promise<{ slug: string }> };

const getStore = cache(async (slug: string) => {
  await connection();
  return fetchQuery(api.stores.getBySlug, { slug });
});

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const store = await getStore(slug);
  if (store === null) return { title: "Store not found | MarketHub" };

  const title = `${store.name} | MarketHub`;
  return {
    title,
    description: store.description,
    openGraph: { title, description: store.description },
  };
}

export default function StorePage({ params }: Props) {
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-4xl flex-col gap-4 p-4">
      <BackLink />
      <BrandLockup size={44} />
      <Suspense fallback={<StoreSkeleton />}>
        <StoreDetails params={params} />
      </Suspense>
    </main>
  );
}

function StoreSkeleton() {
  return (
    <div role="status" aria-label="Loading store" className="flex animate-pulse flex-col gap-4">
      <div className="rounded-3xl border border-line bg-card p-6">
        <div className="h-8 w-2/3 rounded-lg bg-ivory-deep" />
        <div className="mt-3 h-4 w-1/3 rounded bg-ivory-deep" />
        <div className="mt-6 h-4 w-full rounded bg-ivory-deep" />
        <div className="mt-2 h-4 w-4/5 rounded bg-ivory-deep" />
      </div>
      <div className="flex justify-center rounded-3xl border border-dashed border-line p-6">
        <div className="h-4 w-32 rounded bg-ivory-deep" />
      </div>
    </div>
  );
}

async function StoreDetails({ params }: Props) {
  const { slug } = await params;
  const store = await getStore(slug);

  if (store === null) {
    return (
      <div className="rounded-3xl border border-line bg-card p-6">
        <h1 className="font-display text-3xl text-navy">Store not found</h1>
        <p className="mt-2 text-muted">Check the link and try again.</p>
      </div>
    );
  }

  return (
    <>
      <div className="rounded-3xl border border-line bg-card p-6">
        <h1 className="font-display text-3xl text-navy">{store.name}</h1>
        <p className="mt-1 text-sm text-muted">{store.city}, {store.state}</p>
        <p className="mt-4 text-slate-ink">{store.description}</p>
      </div>
      <p className="rounded-3xl border border-dashed border-field p-6 text-center text-muted">
        No products yet.
      </p>
    </>
  );
}