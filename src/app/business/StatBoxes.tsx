"use client";
import { useQuery } from "convex/react";
import { api } from "../../../convex/_generated/api";

export function StatBoxes() {
  const products = useQuery(api.product.listMine);

  const stats = [
    { label: "Sales", value: "₦0", note: "Coming soon" },
    { label: "Orders", value: "0", note: "Coming soon" },
    { label: "Products", value: products === undefined ? "–" : String(products.length), note: "" },
  ];

  return (
    <div className="mt-4 grid grid-cols-3 gap-2 sm:gap-4">
      {stats.map((item) => (
        <div key={item.label} className="rounded-2xl border border-line bg-card p-3 sm:p-5">
          <p className="text-sm text-muted">{item.label}</p>
          <p className="mt-1 text-2xl font-bold text-navy">{item.value}</p>
          <p className="mt-1 h-4 text-xs text-muted">{item.note}</p>
        </div>
      ))}
    </div>
  );
}