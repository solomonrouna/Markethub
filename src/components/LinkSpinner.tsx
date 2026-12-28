"use client";

import { useLinkStatus } from "next/link";

// Shows a spinner over a link while its page is opening
export function LinkSpinner() {
  const { pending } = useLinkStatus();

  return (
    <span
      aria-hidden="true"
      className={`absolute inset-0 flex items-center justify-center bg-black/30 transition-opacity duration-150 ${pending ? "opacity-100" : "opacity-0"}`}
    >
      <span className="size-8 animate-spin rounded-full border-4 border-white/40 border-t-white" />
    </span>
  );
}