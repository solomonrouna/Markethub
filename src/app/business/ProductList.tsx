"use client";
import { useState } from "react";
import Link from "next/link";
import { useMutation, useQuery } from "convex/react";
import { api } from "../../../convex/_generated/api";
import type { Id } from "../../../convex/_generated/dataModel";

const LOW_STOCK = 3;

// Plain words for each answer the backend can give
const statusErrors: Record<string, string> = {
  NOT_SIGNED_IN: "Please sign in again.",
  NO_STORE: "Create your store first.",
  NOT_YOUR_PRODUCT: "That product isn’t in your store.",
};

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
  const setStatus = useMutation(api.product.setStatus);
  const [busyId, setBusyId] = useState<Id<"products"> | null>(null);
  const [statusMessage, setStatusMessage] = useState("");
  const count = products?.length ?? 0;

  async function toggle(id: Id<"products">, current: "active" | "hidden", name: string) {
    const next = current === "active" ? "hidden" : "active";
    setBusyId(id);
    setStatusMessage("");
    try {
      const result = await setStatus({ productId: id, status: next });
      if (result.error !== null) {
        setStatusMessage(statusErrors[result.error] ?? "We couldn’t update that product.");
      } else {
        setStatusMessage(
          next === "hidden" ? `${name} is now hidden from shoppers.` : `${name} is now visible to shoppers.`,
        );
      }
    } catch {
      setStatusMessage("Something went wrong. Please try again.");
    } finally {
      setBusyId(null);
    }
  }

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

      <p role="status" aria-live="polite" className="mt-3 text-sm text-slate-ink empty:hidden">
        {statusMessage}
      </p>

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
                <div className="mt-3 grid grid-cols-2 gap-2">
                  <Link
                    href={`/edit-product/${p._id}`}
                    aria-label={`Edit ${p.name}`}
                    className="rounded-full border border-navy py-2 text-center text-sm font-bold text-navy hover:bg-ivory-deep"
                  >
                    Edit
                  </Link>
                  <button
                    type="button"
                    disabled={busyId === p._id}
                    onClick={() => void toggle(p._id, p.status, p.name)}
                    aria-label={`${p.status === "hidden" ? "Show" : "Hide"} ${p.name}`}
                    className="rounded-full border border-line py-2 text-sm font-bold text-navy hover:bg-ivory-deep disabled:opacity-50"
                  >
                    {busyId === p._id ? "Saving..." : p.status === "hidden" ? "Show" : "Hide"}
                  </button>
                </div>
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