"use client";

import Link from "next/link";
import { useQuery } from "convex/react";
import { api } from "../../../convex/_generated/api";
import { CreateStoreForm } from "./CreateStoreForm";

export function CreateStoreGate() {
  const store = useQuery(api.stores.getMine);

  if (store === undefined) {
    return <div className="h-64 animate-pulse rounded-2xl bg-ivory-deep" role="status" aria-label="Loading" />;
  }

  if (store) {
    return (
      <div>
        <h1 className="font-display text-3xl text-navy">You already have a store</h1>
        <p className="mt-3 text-muted">
          {store.name} is your store. Each account can have one store for now.
        </p>
        <Link href="/business" className="mt-5 inline-block rounded-full bg-navy px-6 py-3 font-bold text-ivory">
          Go to my dashboard
        </Link>
      </div>
    );
  }

  return (
    <div>
      <h1 className="mb-6 font-display text-3xl text-navy">Create your store</h1>
      <CreateStoreForm />
    </div>
  );
}