import { TopBar } from "@/components/TopBar";
import { StoreSection } from "./StoreSection";
import { ReadyChecklist } from "./ReadyCheckList";

const summary = [
  { label: "Sales", value: "₦0" },
  { label: "Orders", value: "0" },
  { label: "Products", value: "0" },
];

export default function BusinessPage() {
  return (
    <main className="mx-auto min-h-screen w-full max-w-4xl px-5 py-8">
      <TopBar active="sell" />

      <StoreSection />

      <ReadyChecklist />

      <div className="mt-4 grid grid-cols-3 gap-2 sm:gap-4">
        {summary.map((item) => (
          <div key={item.label} className="rounded-2xl border border-line bg-card p-3 sm:p-5">
            <p className="text-sm text-muted">{item.label}</p>
            <p className="mt-1 text-2xl font-bold text-navy">{item.value}</p>
          </div>
        ))}
      </div>
    </main>
  );
}