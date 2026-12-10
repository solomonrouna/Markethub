"use client";
import Link from "next/link";
import { useQuery } from "convex/react";
import { api } from "../../../convex/_generated/api";

type Step = { label: string; status: "done" | "todo" | "soon" };

export function ReadyChecklist() {
  const store = useQuery(api.stores.getMine);

  // Loading, or no store yet: show nothing. The store card already handles those cases.
  if (!store) return null;

  const steps: Step[] = [
    { label: "Create your store", status: "done" },
    { label: "Add a store description", status: store.description?.trim() ? "done" : "todo" },
    { label: "Add a logo", status: "soon" },
    { label: "Add your first product", status: "soon" },
    { label: "Share your store link", status: "soon" },
  ];

  return (
    <section className="mt-4 rounded-3xl border border-line bg-card p-5">
      <h2 className="font-display text-xl text-navy">Get your store ready</h2>
      <ul className="mt-3 divide-y divide-line">
        {steps.map((step) => (
          <li key={step.label} className="flex items-center justify-between gap-3 py-3">
            <span className="flex items-center gap-3">
              <span
                aria-hidden="true"
                className={`flex size-6 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                  step.status === "done" ? "bg-gold text-navy" : "border border-line text-muted"
                }`}
              >
                {step.status === "done" ? "✓" : ""}
              </span>
              <span className="text-slate-ink">{step.label}</span>
            </span>
            {step.status === "done" && <span className="text-sm font-bold text-gold-text">Done</span>}
            {step.status === "todo" && (
              <Link href="/edit-store" className="text-sm font-bold text-navy underline">
                Add
              </Link>
            )}
            {step.status === "soon" && <span className="text-sm text-muted">Soon</span>}
          </li>
        ))}
      </ul>
    </section>
  );
}