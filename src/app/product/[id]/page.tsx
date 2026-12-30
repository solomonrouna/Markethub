import { cache, Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { fetchQuery } from "convex/nextjs";
import { api } from "../../../../convex/_generated/api";
import { AddToCart } from "@/components/AddToCart";
import { BackLink } from "@/components/BackLink";
import { BrandLockup } from "@/components/BrandLockup";
import { FollowButton } from "@/components/FollowButton";
import { WhatsAppButton } from "@/components/whatsAppButton";
import { formatNaira, initialsOf, isNew, timeAgo } from "@/lib/format";

type Props = { params: Promise<{ id: string }> };

const getProduct = cache(async (id: string) => {
  await connection();
  return fetchQuery(api.catalog.getProduct, { id });
});

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const product = await getProduct(id);
  if (product === null) return { title: "Product not found | MarketHub" };

  const title = `${product.name} | ${product.store.name}`;
  const description =
    product.description || `${formatNaira(product.priceKobo)} from ${product.store.name} on MarketHub`;
  return {
    title,
    description,
    openGraph: { title, description, ...(product.imageUrl ? { images: [product.imageUrl] } : {}) },
  };
}

export default function ProductPage({ params }: Props) {
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-6xl flex-col gap-4 px-4 py-8">
      <BackLink />
      <BrandLockup size={44} />
      <Suspense fallback={<ProductSkeleton />}>
        <ProductDetails params={params} />
      </Suspense>
    </main>
  );
}

function ProductSkeleton() {
  return (
    <div role="status" aria-label="Loading product" className="grid animate-pulse gap-6 md:grid-cols-2 md:gap-10">
      <div className="aspect-square rounded-2xl bg-ivory-deep" />
      <div className="flex flex-col gap-3">
        <div className="h-9 w-3/4 rounded-lg bg-ivory-deep" />
        <div className="h-4 w-1/4 rounded bg-ivory-deep" />
        <div className="mt-2 h-8 w-1/3 rounded-lg bg-ivory-deep" />
        <div className="mt-4 h-20 rounded-lg bg-ivory-deep" />
        <div className="h-16 rounded-2xl bg-ivory-deep" />
      </div>
    </div>
  );
}

async function ProductDetails({ params }: Props) {
  const { id } = await params;
  const product = await getProduct(id);

  if (product === null) {
    return (
      <div className="rounded-3xl border border-line bg-card p-6">
        <h1 className="font-display text-3xl text-navy">Product not found</h1>
        <p className="mt-2 text-muted">It may have been removed, or the seller may have hidden it.</p>
        <Link href="/" className="mt-4 inline-block rounded-full bg-gold px-6 py-3 font-bold text-ivory">
          Back to the feed
        </Link>
      </div>
    );
  }

  // Safe here: getProduct called connection() first, so this runs at request time
  const now = Date.now();
  const soldOut = product.stock === 0;
  const { store } = product;

  return (
    <div className="grid gap-6 md:grid-cols-2 md:gap-10">
      <div className="relative overflow-hidden rounded-2xl bg-ivory-deep">
        {product.imageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={product.imageUrl}
            alt={product.name}
            className={`aspect-square w-full object-cover ${soldOut ? "opacity-50" : ""}`}
          />
        ) : (
          <div aria-hidden="true" className="flex aspect-square w-full items-center justify-center text-muted">
            No picture
          </div>
        )}
        {isNew(product.createdAt, now) && (
          <span className="absolute left-3 top-3 rounded-full bg-gold px-2.5 py-1 text-xs font-bold text-ivory">
            New
          </span>
        )}
      </div>

      <div className="flex flex-col">
        <h1 className="break-words font-display text-3xl text-navy">{product.name}</h1>
        <p className="mt-1 text-sm text-muted">Posted {timeAgo(product.createdAt, now)}</p>

        <p className="mt-4 text-2xl font-semibold text-navy">{formatNaira(product.priceKobo)}</p>
        {soldOut ? (
          <p className="mt-1 text-sm font-semibold text-danger">Sold out</p>
        ) : (
          <p className="mt-1 text-sm font-semibold text-green-700">
            {product.stock <= 3 ? `Only ${product.stock} left` : `${product.stock} left`}
          </p>
        )}

        {product.description && (
          <p className="mt-5 whitespace-pre-line break-words text-slate-ink">{product.description}</p>
        )}

        {/* Store box: the left side opens the store, the right side follows it */}
        <div className="mt-6 flex items-center gap-3 rounded-2xl border border-line bg-card p-3">
          <Link href={`/store/${store.slug}`} className="flex min-w-0 flex-1 items-center gap-3 transition duration-100 active:scale-[0.98]">
            {store.logoUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={store.logoUrl} alt="" className="size-11 shrink-0 rounded-full object-cover" />
            ) : (
              <div aria-hidden="true" className="flex size-11 shrink-0 items-center justify-center rounded-full bg-gold text-sm font-bold text-ivory">
                {initialsOf(store.name)}
              </div>
            )}
            <div className="min-w-0">
              <p className="truncate font-semibold text-slate-ink">{store.name}</p>
              <p className="truncate text-sm text-muted">{store.city}, {store.state}</p>
              <p className="text-sm font-bold text-gold-text">Visit store →</p>
            </div>
          </Link>
          <div className="max-w-32 shrink-0 text-right">
            <FollowButton storeId={store._id} />
          </div>
        </div>

        <AddToCart productId={product._id} soldOut={soldOut} />

        <div className="mt-3 flex flex-col">
          <WhatsAppButton
            storeId={store._id}
            message={`Hello ${store.name}! Is "${product.name}" (${formatNaira(product.priceKobo)}) still available?`}
          />
        </div>
      </div>
    </div>
  );
}