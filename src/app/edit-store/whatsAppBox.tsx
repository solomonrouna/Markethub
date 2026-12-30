"use client";

import { useState } from "react";
import { useMutation, useQuery } from "convex/react";
import { api } from "../../../convex/_generated/api";

// Same rule as the server, so feedback is instant
function clean(input: string) {
  let digits = input.replace(/[\s\-()+]/g, "");
  if (digits.startsWith("0")) digits = "234" + digits.slice(1);
  return /^234[789]\d{9}$/.test(digits) ? digits : null;
}

export function WhatsAppBox() {
  const saved = useQuery(api.whatsapp.getMine);
  const save = useMutation(api.whatsapp.save);
  const [draft, setDraft] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState("");
  const [error, setError] = useState("");

  const text = draft ?? saved ?? "";
  const empty = text.trim() === "";
  const number = clean(text);
  const removing = empty && Boolean(saved);
  const changed = draft !== null && (removing || (number !== null && number !== saved));

  async function handleSave() {
    setBusy(true);
    setError("");
    try {
      const result = await save({ number: text });
      if (result.error === null) {
        setDraft(null);
        setDone(removing ? "Chat button removed" : "Saved! Shoppers can chat with you");
      } else {
        setError("Could not save. Please try again.");
      }
    } catch {
      setError("Could not save. Check your internet.");
    }
    setBusy(false);
  }

  const border = empty ? "border-line" : number ? "border-green-600" : "border-danger";

  return (
    <div className="mb-6 flex flex-col gap-3 rounded-2xl border border-line bg-card p-4">
      <label htmlFor="whatsapp" className="font-bold">WhatsApp chat (optional)</label>

      <input
        id="whatsapp"
        type="tel"
        value={text}
        onChange={(e) => {
          setDraft(e.target.value);
          setDone("");
          setError("");
        }}
        disabled={saved === undefined || busy}
        placeholder="0801 234 5678"
        className={`h-12 rounded-xl border-2 bg-card px-3 transition-colors ${border}`}
      />

      <p aria-live="polite" className={`text-sm ${!empty && !number ? "text-danger" : "text-muted"}`}>
        {empty
          ? "Add your number to get a chat button on your store."
          : number
            ? `✓ Looks good: +${number}`
            : "Keep typing: a Nigerian number, 11 digits starting with 0."}
      </p>

      {number && (
        <a
          href={`https://wa.me/${number}?text=${encodeURIComponent("Hello! Testing my MarketHub chat.")}`}
          target="_blank"
          rel="noreferrer"
          className="flex h-12 items-center justify-center rounded-full border border-line font-bold text-navy transition-transform active:scale-95"
        >
          Test this number on WhatsApp ↗
        </a>
      )}

      {changed && (
        <button
          type="button"
          onClick={handleSave}
          disabled={busy}
          className="flex h-12 items-center justify-center gap-2 rounded-full bg-gold font-bold text-ivory transition active:scale-95 disabled:opacity-70 starting:opacity-0"
        >
          {busy && <span className="size-4 animate-spin rounded-full border-2 border-ivory border-t-transparent" />}
          {busy ? "Saving..." : removing ? "Remove number" : "Save number"}
        </button>
      )}

      {done && (
        <p role="status" className="flex items-center gap-2 font-bold text-green-700 transition duration-300 starting:scale-90 starting:opacity-0">
          <span className="flex size-6 items-center justify-center rounded-full bg-green-600 text-white">✓</span>
          {done}
        </p>
      )}
      {error && <p role="alert" className="text-sm text-danger">{error}</p>}
    </div>
  );
}