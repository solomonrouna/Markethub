import { BrandLockup } from "@/components/BrandLockup";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden px-4 py-10">
      <div
        aria-hidden="true"
        className="absolute -left-32 -top-32 h-[26rem] w-[26rem] rounded-full bg-gold"
      />
      <div
        aria-hidden="true"
        className="absolute -bottom-40 -right-24 h-[30rem] w-[30rem] rounded-full bg-gold"
      />
      <div
        aria-hidden="true"
        className="absolute -bottom-20 -left-20 h-56 w-56 rounded-full bg-navy"
      />

      <div className="relative mb-6 hidden lg:block">
        <BrandLockup size={44} />
      </div>

      <main className="relative flex w-full max-w-md flex-col rounded-3xl border border-line bg-card p-6 shadow-xl sm:p-8">
        {children}
      </main>
    </div>
  );
}