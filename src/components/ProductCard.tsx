import Link from "next/link";
import { LikeButton } from "@/components/LikeButton";
import { LinkSpinner } from "@/components/LinkSpinner";
import { formatNaira, initialsOf, isNew, timeAgo } from "@/lib/format";
import type { Id } from "../../convex/_generated/dataModel";

export type ProductCardData = {
  _id: string;
  name: string;
  priceKobo: number;
  stock: number;
  createdAt: number;
  imageUrl: string | null;
  storeName: string;
  storeLogoUrl: string | null;
  likeCount?: number;
};

function stockText(stock: number) {
  if (stock === 0) return "Sold out";
  return stock <= 3 ? `Only ${stock} left` : `${stock} left`;
}

// One product card. "now" comes from the page, so every card agrees on the time.
export function ProductCard({ product: p, now }: { product: ProductCardData; now: number }) {
  return (
    <div className="reveal relative flex w-full">
      <Link
        href={`/product/${p._id}`}
        className="group flex w-full flex-col overflow-hidden rounded-2xl bg-card shadow-sm transition duration-300 ease-out hover:-translate-y-1 hover:shadow-lg active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-gold motion-reduce:transition-none"
      >
        <div className="relative overflow-hidden">
          {p.imageUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={p.imageUrl}
              alt={p.name}
              className={`aspect-[4/5] w-full object-cover transition duration-700 ease-out motion-safe:group-hover:scale-105 ${p.stock === 0 ? "opacity-50" : ""}`}
            />
          ) : (
            <div aria-hidden="true" className="flex aspect-[4/5] w-full items-center justify-center bg-ivory-deep text-sm text-muted">
              No picture
            </div>
          )}
          {isNew(p.createdAt, now) && (
            <span className="absolute left-2 top-2 rounded-full bg-gold px-2.5 py-1 text-xs font-bold text-ivory">
              New
            </span>
          )}
          <LinkSpinner />
        </div>

        <div className="flex flex-1 flex-col gap-1 p-3">
          <p className="text-lg font-bold text-navy">{formatNaira(p.priceKobo)}</p>
          <h3 className="truncate text-sm text-slate-ink">{p.name}</h3>
          <p className={`text-xs font-semibold ${p.stock === 0 ? "text-danger" : "text-green-700"}`}>
            {stockText(p.stock)}
          </p>

          <div className="mt-2 flex items-center gap-2 border-t border-line pt-2">
            {p.storeLogoUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={p.storeLogoUrl} alt="" className="size-6 shrink-0 rounded-full object-cover" />
            ) : (
              <div aria-hidden="true" className="flex size-6 shrink-0 items-center justify-center rounded-full bg-gold text-[9px] font-bold text-ivory">
                {initialsOf(p.storeName)}
              </div>
            )}
            <p className="min-w-0 flex-1 truncate text-xs text-muted">{p.storeName}</p>
            <time dateTime={new Date(p.createdAt).toISOString()} className="shrink-0 text-xs text-muted">
              {timeAgo(p.createdAt, now)}
            </time>
          </div>
        </div>
      </Link>

      {p.likeCount !== undefined && (
        <div className="pointer-events-none absolute inset-x-0 top-0 flex justify-end p-2">
          <div className="pointer-events-auto">
            <LikeButton productId={p._id as Id<"products">} count={p.likeCount} />
          </div>
        </div>
      )}
    </div>
  );
}