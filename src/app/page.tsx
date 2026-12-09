import { BrandLockup } from "@/components/BrandLockup";
import { AuthStatus } from "@/components/AuthStatus";
import { ModeSwitch } from "@/components/ModeSwitch";

export default function Home() {
  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col justify-center px-6 py-16">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <BrandLockup size={52} />
        <ModeSwitch active="shop" />
      </div>
      <div className="mb-5 mt-8 h-[3px] w-9 rounded-full bg-gold" />
      <h1 className="font-display text-5xl leading-[1.05] tracking-tight text-navy">
        Shop. Sell. Grow.
      </h1>
      <p className="mt-4 text-base leading-relaxed text-muted">
        One account to shop and sell.
      </p>
      <div className="mt-8 flex flex-col gap-3">
        <AuthStatus />
      </div>
    </main>
  );
}