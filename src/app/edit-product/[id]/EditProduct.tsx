"use client";

import { useConvexAuth, useQuery } from "convex/react";
import { api } from "../../../../convex/_generated/api";
import { ProductForm } from "@/app/add-product/ProductForm";
import { ButtonLink } from "@/components/Button";

export function EditProduct({ id }: { id: string }) {
  const { isLoading, isAuthenticated } = useConvexAuth();
  const product = useQuery(api.product.getMineById, isAuthenticated ? { id } : "skip");

  // Still checking who you are, or still fetching the product
  if (isLoading || (isAuthenticated && product === undefined)) {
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

  if (!isAuthenticated) {
    return (
      <div className="flex flex-col gap-4">
        <p className="text-muted">Please sign in again to edit this product.</p>
        <ButtonLink href="/login">Log in</ButtonLink>
      </div>
    );
  }

  // No product: not a real product id, or not in your store
  if (!product) {
    return (
      <div className="flex flex-col gap-4">
        <p className="text-muted">
          We couldn’t find that product. It may have been removed, or it isn’t in your store.
        </p>
        <ButtonLink href="/business">Back to your products</ButtonLink>
      </div>
    );
  }

  return <ProductForm key={product._id} initial={product} />;
}