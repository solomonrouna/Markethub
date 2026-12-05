import { ConvexStatus } from "./ConvexStatus";

export default function Home() {
  return (
    <main className="mx-auto max-w-md px-6 py-16">
      <div className="mb-5 h-[3px] w-9 rounded-full bg-gold" />
      <h1 className="font-display text-5xl leading-[1.05] tracking-tight text-navy">
        Shop. Sell. Grow.
      </h1>
      <p className="mt-4 text-base leading-relaxed text-muted">
        One account to shop and sell.
      </p>
      <ConvexStatus />
    </main>
  );
}