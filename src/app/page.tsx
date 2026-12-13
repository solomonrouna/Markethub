import { TopBar } from "@/components/TopBar";

export default function Home() {
  return (
    <main className="mx-auto min-h-screen w-full max-w-6xl px-5 py-8">
      <TopBar active="shop" />

      <input
        type="search"
        disabled
        aria-label="Search"
        placeholder="Search products and stores (coming soon)"
        className="mt-6 w-full rounded-full border border-line bg-ivory-deep px-5 py-3"
      />

      <section className="mt-4 rounded-3xl bg-gold p-4 sm:p-6">
        <h1 className="font-display text-2xl text-ivory sm:text-4xl">Shop. Sell. Grow.</h1>
        <p className="mt-1 text-sm text-ivory sm:text-base">One account to shop and sell.</p>
      </section>

      <section className="mt-10">
        <h2 className="font-display text-2xl text-navy">For you</h2>
        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <div key={n} aria-hidden="true" className="rounded-2xl border border-dashed border-line p-3">
              <div className="aspect-square rounded-xl bg-ivory-deep" />
              <div className="mt-3 h-3 w-3/4 rounded bg-ivory-deep" />
              <div className="mt-2 h-3 w-1/3 rounded bg-ivory-deep" />
            </div>
          ))}
        </div>
        <p className="mt-4 text-center text-muted">No products yet. Stores are coming soon.</p>
      </section>
    </main>
  );
}