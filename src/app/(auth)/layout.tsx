import { BrandLockup } from "@/components/BrandLockup";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen lg:grid lg:grid-cols-2">
      <aside className="relative hidden overflow-hidden bg-ivory-deep lg:sticky lg:top-0 lg:flex lg:h-screen lg:flex-col lg:justify-between lg:self-start lg:p-14">
        <div
          aria-hidden="true"
          className="absolute -right-32 -top-32 h-[28rem] w-[28rem] rounded-full bg-ivory/60"
        />
        <div
          aria-hidden="true"
          className="absolute -bottom-40 -left-24 h-[24rem] w-[24rem] rounded-full bg-gold/15"
        />
        <div className="relative">
          <BrandLockup size={44} />
        </div>
        <div className="relative">
          <div className="mb-5 h-[3px] w-9 rounded-full bg-gold" />
          <p className="font-display text-6xl leading-[1.02] tracking-tight text-navy">
            Shop. Sell. Grow.
          </p>
          <p className="mt-5 max-w-sm text-lg leading-relaxed text-muted">
            Discover amazing products or grow your business with us.
          </p>
        </div>
      </aside>
      <main className="mx-auto flex min-h-screen w-full max-w-md flex-col px-6 py-8 lg:max-w-lg lg:px-12">
        {children}
      </main>
    </div>
  );
}