"use client";
import Link from "next/link";
import { useQuery } from "convex/react";
import { api } from "../../../convex/_generated/api";

type Step = { label: string; done: boolean; href: string };

export function SetupProgress() {
  const store = useQuery(api.stores.getMine);
  const products = useQuery(api.product.listMine);

  if (store === undefined || products === undefined) {
    return <div role="status" aria-label="Loading setup progress" className="h-40 animate-pulse rounded-3xl bg-ivory-deep" />;
  }

  // No store yet: the store bar already tells the seller to create one
  if (store === null) return null;

  const steps: Step[] = [
    { label: "Create your store", done: true, href: "/edit-store" },
    { label: "Add a store description", done: store.description.trim().length > 0, href: "/edit-store" },
    { label: "Add a logo", done: store.logoId !== undefined, href: "/edit-store" },
    { label: "Add your first product", done: products.length > 0, href: "/add-product" },
  ];
  const doneCount = steps.filter((s) => s.done).length;
  const allDone = doneCount === steps.length;

  if (allDone) {
    return (
      <p className="rounded-2xl bg-ivory-deep px-4 py-3 text-sm text-slate-ink">
        <span aria-hidden="true" className="mr-2 font-bold text-gold-text">✓</span>
        Your store is set up. Sharing tools are coming soon.
      </p>
    );
  }

  const percent = Math.round((doneCount / steps.length) * 100);

  return (
    <section className="rounded-3xl border border-line bg-card p-5">
      <div className="flex items-baseline justify-between gap-3">
        <h2 className="font-display text-xl text-navy">Set up your store</h2>
        <p className="text-sm font-bold text-gold-text">{doneCount} of {steps.length} done</p>
      </div>

      <div
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={steps.length}
        aria-valuenow={doneCount}
        aria-label="Store setup progress"
        className="mt-3 h-2 overflow-hidden rounded-full bg-ivory-deep"
      >
        <div className="h-full rounded-full bg-gold" style={{ width: `${percent}%` }} />
      </div>

      <ul className="mt-2 divide-y divide-line">
        {steps.map((step) => (
          <li key={step.label} className="flex items-center justify-between gap-3 py-3">
            <span className="flex items-center gap-3">
              <span
                aria-hidden="true"
                className={`flex size-6 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                  step.done ? "bg-gold text-ivory" : "border border-line text-muted"
                }`}
              >
                {step.done ? "✓" : ""}
              </span>
              <span className="text-slate-ink">{step.label}</span>
            </span>
            {step.done ? (
              <span className="text-sm font-bold text-gold-text">Done</span>
            ) : (
              <Link href={step.href} className="text-sm font-bold text-navy underline">
                Add
              </Link>
            )}
          </li>
        ))}
        <li className="flex items-center justify-between gap-3 py-3">
          <span className="flex items-center gap-3">
            <span aria-hidden="true" className="size-6 shrink-0 rounded-full border border-line" />
            <span className="text-slate-ink">Share your store link</span>
          </span>
          <span className="text-sm text-muted">Soon</span>
        </li>
      </ul>
    </section>
  );
}