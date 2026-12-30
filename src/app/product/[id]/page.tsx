import { cache, Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { fetchQuery } from "convex/nextjs";
import { api } from "../../../../convex/_generated/api";
import { AddToCart } from "@/components/AddToCart";
import { BackLink } from "@/components/BackLink";
import { FollowButton } from "@/components/FollowButton";
import { ProductPhoto } from "@/components/ProductPhoto";
import { ShareButton } from "@/components/ShareButton";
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

// Each block fades and rises in; the delay makes them arrive one after another
const rise = "transition duration-500 ease-out starting:translate-y-6 starting:opacity-0 motion-reduce:transition-none";

export default function ProductPage({ params }: Props) {
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-5xl flex-col gap-3 px-4 py-5">
      <BackLink />
      <Suspense
        fallback={
          <div role="status" aria-label="Loading product" className="h-[52vh] animate-pulse rounded-3xl bg-ivory-deep" />
        }
      >
        <ProductDetails params={params} />
      </Suspense>
    </main>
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
    <div className="grid md:grid-cols-2 md:items-start md:gap-8">
      <div className="relative overflow-hidden rounded-3xl bg-ivory-deep md:sticky md:top-5">
        {product.imageUrl ? (
          <ProductPhoto src={product.imageUrl} alt={product.name} faded={soldOut} />
        ) : (
          <div className="flex h-[52vh] items-center justify-center text-muted md:h-[32rem]">No picture</div>
        )}
        {isNew(product.createdAt, now) && (
          <span className="pointer-events-none absolute left-3 top-3 rounded-full bg-gold px-3 py-1 text-xs font-bold text-ivory">
            New
          </span>
        )}
        <div className="absolute right-3 top-3">
          <ShareButton title={product.name} path={`/product/${product._id}`} />
        </div>
      </div>

      <div className="relative -mt-8 flex flex-col rounded-3xl border border-line bg-card p-5 shadow-xl md:mt-0 md:shadow-none">
        <div className={rise}>
          <p className="text-3xl font-bold text-navy">{formatNaira(product.priceKobo)}</p>
          <h1 className="mt-1 break-words font-display text-2xl text-slate-ink">{product.name}</h1>
          <p className="mt-2 text-sm text-muted">
            <span className={`font-semibold ${soldOut ? "text-danger" : "text-green-700"}`}>
              {soldOut ? "Sold out" : product.stock <= 3 ? `Only ${product.stock} left` : `${product.stock} left`}
            </span>
            {" · "}Posted {timeAgo(product.createdAt, now)}
          </p>
          {product.description && (
            <p className="mt-4 whitespace-pre-line break-words text-slate-ink">{product.description}</p>
          )}
        </div>

        <div className={`${rise} delay-100`}>
          <AddToCart productId={product._id} soldOut={soldOut} />
        </div>

        <div className={`${rise} mt-5 flex items-center gap-3 border-t border-line pt-4 delay-200`}>
          <Link href={`/store/${store.slug}`} className="flex min-w-0 flex-1 items-center gap-3 transition active:scale-[0.97]">
            {store.logoUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={store.logoUrl} alt="" className="size-11 shrink-0 rounded-full object-cover" />
            ) : (
              <div aria-hidden="true" className="flex size-11 shrink-0 items-center justify-center rounded-full bg-gold text-sm font-bold text-ivory">
                {initialsOf(store.name)}
              </div>
            )}
            <div className="min-w-0">
              <p className="truncate font-semibold text-slate-ink">{store.name} →</p>
              <p className="truncate text-sm text-muted">{store.city}, {store.state}</p>
            </div>
          </Link>
          <div className="max-w-32 shrink-0 text-right">
            <FollowButton storeId={store._id} />
          </div>
        </div>

        <div className={`${rise} mt-4 flex flex-col delay-300`}>
          <WhatsAppButton
            storeId={store._id}
            message={`Hello ${store.name}! Is "${product.name}" (${formatNaira(product.priceKobo)}) still available?`}
          />
        </div>
      </div>
    </div>
  );
}