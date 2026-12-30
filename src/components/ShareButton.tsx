"use client";

import { useState } from "react";

export function ShareButton({ title, path }: { title: string; path: string }) {
  const [note, setNote] = useState("");

  async function share() {
    const url = window.location.origin + path;
    try {
      if (navigator.share) {
        await navigator.share({ title, url });
        return;
      }
      await navigator.clipboard.writeText(url);
      setNote("Link copied ✓");
    } catch (error) {
      if (error instanceof Error && error.name === "AbortError") return;
      setNote("Could not share");
    }
    setTimeout(() => setNote(""), 2500);
  }

  return (
    <div className="relative">
      <button
        type="button"
        onClick={share}
        aria-label="Share"
        className="flex size-11 items-center justify-center rounded-full border border-line bg-card/90 text-navy shadow-md backdrop-blur transition duration-150 hover:scale-105 active:scale-90"
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M12 15V3M7 8l5-5 5 5M5 13v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6" />
        </svg>
      </button>
      <span aria-live="polite" className="absolute right-0 top-full mt-2 whitespace-nowrap">
        {note && <span className="rounded-full bg-navy px-3 py-1 text-xs font-bold text-ivory transition starting:opacity-0">{note}</span>}
      </span>
    </div>
  );
}