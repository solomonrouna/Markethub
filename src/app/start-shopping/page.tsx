import { BrandLockup } from "@/components/BrandLockup";
import { BackLink } from "@/components/BackLink";
import { StartShopping } from "./StartShopping";

export default function StartShoppingPage() {
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-lg flex-col justify-center gap-4 px-5 py-8">
      <BackLink />
      <BrandLockup size={44} />
      <div className="rounded-3xl border border-line bg-card p-6 sm:p-8">
        <StartShopping />
      </div>
    </main>
  );
}