"use client";
import Link from "next/link";
import { useQuery } from "convex/react";
import { api } from "../../../convex/_generated/api";
import { CreateStoreForm } from "../create-store/CreateStoreForm";
import { LogoUpload } from "./LogoUpload";
import { WhatsAppBox } from "./whatsAppBox";

export function EditStore() {
  const store = useQuery(api.stores.getMine);

  if (store === undefined) {
    return (
      <div role="status" aria-label="Loading your store" className="flex animate-pulse flex-col gap-4">
        <div className="h-12 rounded-xl bg-ivory-deep" />
        <div className="h-12 rounded-xl bg-ivory-deep" />
        <div className="h-28 rounded-xl bg-ivory-deep" />
        <div className="h-12 rounded-full bg-ivory-deep" />
      </div>
    );
  }

  if (store === null) {
    return (
      <div className="text-center">
        <p className="text-muted">You don’t have a store yet.</p>
        <Link href="/create-store" className="mt-4 inline-block rounded-full bg-gold px-6 py-3 font-bold text-ivory">
          Create your store
        </Link>
      </div>
    );
  }

  const { name, slug, description, state, city } = store;
  return (
    <>
      <LogoUpload />
      <WhatsAppBox />
      <CreateStoreForm initial={{ name, slug, description, state, city }} />
    </>
  );
}