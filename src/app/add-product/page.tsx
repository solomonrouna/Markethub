import { BackLink } from "@/components/BackLink";
import { BrandLockup } from "@/components/BrandLockup";
import { ProductForm } from "./ProductForm";

export default function AddProductPage() {
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-lg flex-col justify-center gap-4 p-4">
      <BackLink fallback="/business" />
      <BrandLockup size={44} />
      <div className="rounded-3xl border border-line bg-card p-6 sm:p-8">
        <h1 className="mb-6 font-display text-3xl text-navy">Add a product</h1>
        <ProductForm />
      </div>
    </main>
  );
}