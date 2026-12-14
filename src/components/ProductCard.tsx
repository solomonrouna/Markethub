import Link from "next/link";
import { formatNaira, initialsOf, isNew, timeAgo } from "@/lib/format";

export type ProductCardData = {
  _id: string;
  name: string;
  priceKobo: number;
  stock: number;
  createdAt: number;
  imageUrl: string | null;
  storeName: string;
  storeLogoUrl: string | null;
};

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

// One product card. "now" comes from the page, so every card agrees on the time.
export function ProductCard({ product: p, now }: { product: ProductCardData; now: number }) {
  return (
    <Link
      href={`/product/${p._id}`}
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
        {isNew(p.createdAt, now) && (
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
  );
}