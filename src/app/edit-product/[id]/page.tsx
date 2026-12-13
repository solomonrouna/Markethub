import { Suspense } from "react";
import { BackLink } from "@/components/BackLink";
import { BrandLockup } from "@/components/BrandLockup";
import { EditProduct } from "./EditProduct";

type Props = { params: Promise<{ id: string }> };

export default function EditProductPage({ params }: Props) {
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-lg flex-col justify-center gap-4 p-4">
      <BackLink fallback="/business" />
      <BrandLockup size={44} />
      <div className="rounded-3xl border border-line bg-card p-6 sm:p-8">
        <h1 className="mb-6 font-display text-3xl text-navy">Edit product</h1>
        <Suspense fallback={<FormSkeleton />}>
          <EditProductLoader params={params} />
        </Suspense>
      </div>
    </main>
  );
}

// Reads the product id from the web address, then hands it to the form loader
async function EditProductLoader({ params }: Props) {
  const { id } = await params;
  return <EditProduct id={id} />;
}

export function FormSkeleton() {
  return (
    <div role="status" aria-label="Loading product" className="flex animate-pulse flex-col gap-4">
      <div className="h-12 rounded-xl bg-ivory-deep" />
      <div className="h-24 rounded-xl bg-ivory-deep" />
      <div className="h-12 rounded-xl bg-ivory-deep" />
      <div className="h-12 rounded-xl bg-ivory-deep" />
      <div className="h-12 rounded-full bg-ivory-deep" />
    </div>
  );
}