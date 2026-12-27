import Link from "next/link";
import { connection } from "next/server";
import { fetchQuery } from "convex/nextjs";
import { api } from "../../convex/_generated/api";
import { initialsOf } from "@/lib/format";

// Grey placeholder circles while the stores load
export function StoresRowSkeleton() {
  return (
    <div role="status" aria-label="Loading stores" className="mt-8 flex animate-pulse gap-4 overflow-hidden">
      {[1, 2, 3, 4, 5].map((n) => (
        <div key={n} aria-hidden="true" className="flex w-20 shrink-0 flex-col items-center gap-2">
          <div className="size-[4.5rem] rounded-full bg-ivory-deep" />
          <div className="h-3 w-14 rounded bg-ivory-deep" />
        </div>
      ))}
    </div>
  );
}

// A row of stores that have fresh products, newest poster first. Swipe sideways.
export async function StoresRow() {
  await connection();
  const stores = await fetchQuery(api.feed.listActiveStores, {});
  if (stores.length === 0) return null;

  return (
    <section aria-labelledby="stores-row-heading" className="mt-8">
      <h2 id="stores-row-heading" className="font-display text-2xl text-navy">Stores</h2>
      <ul className="-mx-5 mt-3 flex snap-x gap-4 overflow-x-auto px-5 pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {stores.map((s) => (
          <li key={s._id} className="w-20 shrink-0 snap-start">
            <Link
              href={`/store/${s.slug}`}
              className="flex flex-col items-center gap-1.5 rounded-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
            >
              <span className="rounded-full border-2 border-gold p-0.5">
                {s.logoUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={s.logoUrl} alt="" className="size-14 rounded-full object-cover" />
                ) : (
                  <span aria-hidden="true" className="flex size-14 items-center justify-center rounded-full bg-gold text-base font-bold text-ivory">
                    {initialsOf(s.name)}
                  </span>
                )}
              </span>
              <span className="w-full truncate text-center text-xs font-medium text-slate-ink">{s.name}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}