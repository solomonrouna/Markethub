import { cache, Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { fetchQuery } from "convex/nextjs";
import { api } from "../../../../convex/_generated/api";
import { BackLink } from "@/components/BackLink";
import { BrandLockup } from "@/components/BrandLockup";
import { FollowButton } from "@/components/FollowButton";
import { WhatsAppButton } from "@/components/whatsAppButton";
import { formatNaira } from "@/lib/format";

type Props = { params: Promise<{ slug: string }> };

const getStore = cache(async (slug: string) => {
  await connection();
  return fetchQuery(api.stores.getBySlug, { slug });
});

const getProducts = cache(async (slug: string) => {
  await connection();
  return fetchQuery(api.product.listByStoreSlug, { slug });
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
    <main className="mx-auto flex min-h-screen w-full max-w-6xl flex-col gap-4 px-4 py-8">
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

  const products = await getProducts(slug);

  const initials = store.name.split(" ").filter(Boolean).slice(0, 2).map((word) => word[0]).join("").toUpperCase();

  return (
    <>
      <div className="rounded-3xl border border-line bg-card p-6">
        <div className="flex items-center gap-4">
          {store.logoUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={store.logoUrl} alt={`${store.name} logo`} className="size-16 shrink-0 rounded-2xl object-cover" />
          ) : (
            <div aria-hidden="true" className="flex size-16 shrink-0 items-center justify-center rounded-2xl bg-navy text-xl font-bold text-brand-lime">
              {initials}
            </div>
          )}
          <div className="min-w-0">
            <h1 className="break-words font-display text-3xl text-navy">{store.name}</h1>
            <p className="mt-1 text-sm text-muted">{store.city}, {store.state}</p>
          </div>
        </div>
        <p className="mt-4 break-words text-slate-ink">{store.description}</p>
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <FollowButton storeId={store._id} />
          <WhatsAppButton storeId={store._id} message={`Hello ${store.name}! I found your store on MarketHub.`} />
        </div>
      </div>

      {products.length === 0 ? (
        <p className="rounded-3xl border border-dashed border-field p-6 text-center text-muted">
          No products yet.
        </p>
      ) : (
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {products.map((product) => (
            <li key={product._id} className="flex">
              <Link
                href={`/product/${product._id}`}
                className="flex w-full flex-col overflow-hidden rounded-xl border border-line bg-card transition hover:border-gold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
              >
                {product.imageUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={product.imageUrl}
                    alt={product.name}
                    className={`aspect-square w-full object-cover ${product.stock === 0 ? "opacity-50" : ""}`}
                  />
                ) : (
                  <div aria-hidden="true" className="flex aspect-square w-full items-center justify-center bg-ivory-deep text-sm text-muted">
                    No picture
                  </div>
                )}
                <div className="flex flex-1 flex-col p-3">
                  <h2 className="line-clamp-2 break-words text-sm font-medium text-slate-ink sm:text-base">{product.name}</h2>
                  <div className="mt-auto flex flex-wrap items-baseline justify-between gap-x-2 pt-2">
                    <p className="font-semibold text-navy">{formatNaira(product.priceKobo)}</p>
                    <StockLabel stock={product.stock} />
                  </div>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}