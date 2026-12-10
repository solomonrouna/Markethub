import { TopBar } from "@/components/TopBar";
import {StoreSection} from "./StoreSection";

const summary = ["Sales", "Orders", "Products"];

export default function BusinessPage() {
  return (
    <main className="mx-auto min-h-screen w-full max-w-4xl px-5 py-8">
      <TopBar active="sell" />
      <div className="mb-4 mt-10 h-[3px] w-9 rounded-full bg-gold" />
      <h1 className="font-display text-4xl text-navy">Your business</h1>
      <p className="mt-2 text-muted">This is where you’ll run your store.</p>

      <div className="mt-8 grid grid-cols-3 gap-2 sm:gap-4">
        {summary.map((label) => (
          <div key={label} className="rounded-2xl border border-line bg-card p-3 sm:p-5">
            <p className="text-sm text-muted">{label}</p>
            <p className="mt-1 text-2xl font-bold text-navy">—</p>
          </div>
        ))}
      </div>

     <StoreSection/>
    </main>
  );
}