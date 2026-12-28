"use client";

import { useState } from "react";
import Link from "next/link";
import { useConvexAuth, useMutation, useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";
import type { Id } from "../../convex/_generated/dataModel";

const MESSAGES: Record<string, string> = {
  OWN_PRODUCT: "This is your own product.",
  NOT_ENOUGH_STOCK: "There isn't enough stock.",
  CART_FULL: "Your cart is full.",
  NO_PRODUCT: "This product is no longer available.",
};

export function AddToCart({ productId, soldOut }: { productId: Id<"products">; soldOut: boolean }) {
  const { isAuthenticated, isLoading } = useConvexAuth();
  const cart = useQuery(api.cart.list);
  const isMine = useQuery(api.owner.isMyProduct, { productId });
  const setQuantity = useMutation(api.cart.setQuantity);
  const [working, setWorking] = useState(false);
  const [message, setMessage] = useState("");
  const inCart = cart?.some((item) => item.productId === productId) ?? false;

  async function add() {
    setMessage("");
    if (!isAuthenticated) return setMessage("LOGIN");
    setWorking(true);
    try {
      const result = await setQuantity({ productId, quantity: 1 });
      if (result.error) setMessage(MESSAGES[result.error] ?? "Couldn't add it. Please try again.");
    } catch {
      setMessage("Couldn't add it. Check your connection.");
    }
    setWorking(false);
  }

  const style = "flex w-full items-center justify-center gap-2 rounded-full bg-[#4c1d7a] py-4 font-bold text-white transition duration-100 active:scale-[0.98] disabled:opacity-50";

  // Still checking whose product this is: show a placeholder, not the wrong button
  if (isMine === undefined) return <div className="mt-6 h-14 animate-pulse rounded-full bg-ivory-deep" />;

  if (isMine) {
    return (
      <div className="mt-6">
        <Link href="/business" className={style}>Manage in Business</Link>
      </div>
    );
  }

  return (
    <div className="mt-6">
      {inCart ? (
        <Link href="/cart" className={style}>✓ In your cart · View cart</Link>
      ) : (
        <button type="button" onClick={add} disabled={soldOut || working || isLoading} className={style}>
          {working && <span className="size-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />}
          {soldOut ? "Sold out" : working ? "Adding…" : "Add to cart"}
        </button>
      )}
      {message && (
        <p role="status" className="mt-2 text-center text-sm text-muted">
          {message === "LOGIN" ? <Link href="/login" className="font-bold underline">Log in to add to cart</Link> : message}
        </p>
      )}
    </div>
  );
}