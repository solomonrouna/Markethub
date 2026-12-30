"use client";
import Link from "next/link";
import { useQuery } from "convex/react";
import { api } from "../../../convex/_generated/api";
import { ShareButton } from "@/components/ShareButton";

export function BusinessExtras() {
  const store = useQuery(api.stores.getMine);
  const orders = useQuery(api.orders.forStore, {});
  const products = useQuery(api.product.listMine);

  const todo = orders?.filter((o) => o.status === "placed" || o.status === "problem") ?? [];
  const low = products?.filter((p) => p.status === "active" && p.stock <= 3) ?? [];
  const card = "rounded-2xl border border-line bg-card p-4 transition duration-300 starting:translate-y-3 starting:opacity-0";
  const row = "flex min-h-11 items-center justify-between gap-3 border-t border-line text-sm transition active:scale-[0.98]";

  return (
    <div className="mt-4 flex flex-col gap-3">
      {todo.length > 0 && (
        <section className={card}>
          <h2 className="mb-2 font-bold text-navy">Needs your action ({todo.length})</h2>
          {todo.slice(0, 3).map((o) => (
            <Link key={o._id} href="/orders" className={row}>
              <span className="truncate">{o.items.map((i) => i.name).join(", ")}</span>
              <span className={`shrink-0 font-bold ${o.status === "problem" ? "text-danger" : "text-gold-text"}`}>
                {o.status === "problem" ? "Problem" : "New order"} →
              </span>
            </Link>
          ))}
        </section>
      )}

      {low.length > 0 && (
        <section className={card}>
          <h2 className="mb-2 font-bold text-navy">Running low</h2>
          {low.map((p) => (
            <Link key={p._id} href={`/edit-product/${p._id}`} className={row}>
              <span className="truncate">{p.name}</span>
              <span className="shrink-0 font-bold text-danger">{p.stock === 0 ? "Sold out" : `${p.stock} left`} →</span>
            </Link>
          ))}
        </section>
      )}

      {store && (
        <section className={`${card} flex items-center justify-between gap-3`}>
          <p className="font-bold text-navy">Share your store</p>
          <ShareButton title={store.name} path={`/store/${store.slug}`} />
        </section>
      )}
    </div>
  );
}