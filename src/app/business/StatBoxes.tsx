"use client";
import Link from "next/link";
import { useQuery } from "convex/react";
import { api } from "../../../convex/_generated/api";
import { formatNaira } from "@/lib/format";

export function StatBoxes() {
  const products = useQuery(api.product.listMine);
  const orders = useQuery(api.orders.forStore, {});

  const active = orders?.filter((o) => o.status !== "cancelled") ?? [];
  const waiting = active.filter((o) => o.status === "placed" || o.status === "problem").length;
  const earned = active.filter((o) => o.status === "received").reduce((sum, o) => sum + o.sellerKobo, 0);

  const stats = [
    { label: "Sales", value: orders ? formatNaira(earned) : "–", note: "After fees", href: "/orders" },
    { label: "Orders", value: orders ? String(active.length) : "–", note: waiting > 0 ? `${waiting} need you` : "", href: "/orders" },
    { label: "Products", value: products ? String(products.length) : "–", note: "", href: null },
  ];

  return (
    <div className="mt-4 grid grid-cols-3 gap-2 sm:gap-4">
      {stats.map((item) => {
        const box = (
          <div className="h-full rounded-2xl border border-line bg-card p-3 transition duration-200 hover:shadow-md sm:p-5">
            <p className="text-sm text-muted">{item.label}</p>
            <p className="mt-1 break-words text-lg font-bold text-navy sm:text-2xl">{item.value}</p>
            <p className="mt-1 min-h-4 text-xs text-muted">{item.note}</p>
          </div>
        );
        return item.href ? (
          <Link key={item.label} href={item.href} className="transition active:scale-95">{box}</Link>
        ) : (
          <div key={item.label}>{box}</div>
        );
      })}
    </div>
  );
}