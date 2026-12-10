"use client";
import Link from "next/link";
import { useQuery } from "convex/react";
import { api } from "../../../convex/_generated/api";

export function StoreSection() {
  const store = useQuery(api.stores.getMine);
  const box = "mt-6 rounded-3xl bg-ivory-deep p-6 text-center";

  if (store === undefined) {
    return <section className={`${box} h-36 animate-pulse`} />;
  }

  if (store === null) {
    return (
      <section className={box}>
        <h2 className="font-display text-2xl text-navy">No store yet</h2>
        <Link href="/create-store" className="mt-4 inline-block rounded-full bg-gold px-6 py-3 font-bold text-navy">
          Create your store
        </Link>
      </section>
    );
  }

  return (
    <section className={box}>
      <h2 className="font-display text-2xl text-navy">{store.name}</h2>
      <p className="mt-2 text-muted">{store.description}</p>
      <p className="mt-2 text-sm text-muted">{store.city}, {store.state}</p>
      <Link href={`/store/${store.slug}`} className="mt-4 inline-block rounded-full bg-gold px-6 py-3 font-bold text-navy">
        View my store
      </Link>
    </section>
  );
}