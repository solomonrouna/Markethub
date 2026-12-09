import { BrandLockup } from "@/components/BrandLockup";
import { ModeSwitch } from "@/components/ModeSwitch";

const comingSoon = ["Your store", "Products", "Orders"];

export default function BusinessPage() {
  return (
    <main className="mx-auto min-h-screen w-full max-w-2xl px-5 py-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <BrandLockup size={40} />
        <ModeSwitch active="sell" />
      </div>
      <div className="mb-4 mt-10 h-[3px] w-9 rounded-full bg-gold" />
      <h1 className="font-display text-4xl text-navy">Your business</h1>
      <p className="mt-2 text-muted">This is where you’ll run your store.</p>

      <div className="mt-8 grid grid-cols-3 gap-2 sm:gap-4">
        {comingSoon.map((item) => (
          <div key={item} className="rounded-2xl border border-line bg-card p-3 sm:p-5">
            <p className="text-sm font-bold text-navy sm:text-base">{item}</p>
            <p className="mt-1 text-xs text-muted sm:text-sm">Coming soon</p>
          </div>
        ))}
      </div>
    </main>
  );
}