"use client";
import Link from "next/link";
import { useQuery } from "convex/react";
import { api } from "../../../convex/_generated/api";

const LOW_STOCK = 3;

// Prices are stored in kobo. Show naira, and only show decimals when there are some.
function formatNaira(kobo: number) {
  const hasKobo = kobo % 100 !== 0;
  return `₦${(kobo / 100).toLocaleString("en-NG", {
    minimumFractionDigits: hasKobo ? 2 : 0,
    maximumFractionDigits: 2,
  })}`;
}

export function ProductList() {
  const products = useQuery(api.product.listMine);
  const count = products?.length ?? 0;

  return (
    <section className="mt-4 rounded-3xl border border-line bg-card p-5">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-xl text-navy">Your products</h2>
          {count > 0 && (
            <p className="text-sm text-muted">
              {count} {count === 1 ? "product" : "products"} on your shelf
            </p>
          )}
        </div>
        <Link href="/add-product" className="rounded-full bg-gold px-4 py-2 text-sm font-bold text-ivory">
          Add product
        </Link>
      </div>

      {products === undefined ? (
        <>
          <p role="status" className="sr-only">Loading your products</p>
          <div aria-hidden="true" className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
            {[1, 2, 3].map((n) => (
              <div key={n} className="animate-pulse overflow-hidden rounded-2xl border border-line">
                <div className="aspect-square bg-ivory-deep" />
                <div className="space-y-2 p-3">
                  <div className="h-4 w-3/4 rounded bg-ivory-deep" />
                  <div className="h-4 w-1/3 rounded bg-ivory-deep" />
                </div>
              </div>
            ))}
          </div>
        </>
      ) : (
        <ul className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
          {products.map((p) => (
            <li key={p._id} className="overflow-hidden rounded-2xl border border-line bg-card">
              <div className="relative aspect-square bg-ivory-deep">
                {p.imageUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={p.imageUrl}
                    alt={p.name}
                    className={`size-full object-cover ${p.status === "hidden" ? "opacity-50" : ""}`}
                  />
                ) : (
                  <div className="flex size-full items-center justify-center text-sm text-muted">No picture</div>
                )}
                {p.status === "hidden" && (
                  <span className="absolute left-2 top-2 rounded-full bg-navy px-2.5 py-1 text-xs font-bold text-ivory">
                    Hidden
                  </span>
                )}
              </div>
              <div className="p-3">
                <p className="line-clamp-2 break-words font-bold text-navy">{p.name}</p>
                <p className="mt-1 font-bold text-navy">{formatNaira(p.priceKobo)}</p>
                {p.stock === 0 ? (
                  <p className="mt-1 text-xs font-bold text-danger">Out of stock</p>
                ) : p.stock <= LOW_STOCK ? (
                  <p className="mt-1 text-xs font-bold text-danger">Only {p.stock} left</p>
                ) : (
                  <p className="mt-1 text-xs text-muted">{p.stock} in stock</p>
                )}
              </div>
            </li>
          ))}

          <li className="flex">
            <Link
              href="/add-product"
              className="group flex min-h-48 flex-1 flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-line p-4 text-center text-muted transition hover:border-navy hover:bg-ivory-deep hover:text-navy motion-reduce:transition-none"
            >
              <span
                aria-hidden="true"
                className="flex size-10 items-center justify-center rounded-full bg-gold text-2xl font-bold text-ivory transition-transform group-hover:scale-110 motion-reduce:transition-none motion-reduce:group-hover:scale-100"
              >
                +
              </span>
              <span className="text-sm font-bold">{count === 0 ? "Add your first product" : "Add product"}</span>
            </Link>
          </li>
        </ul>
      )}
    </section>
  );
}