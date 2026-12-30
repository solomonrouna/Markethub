"use client";

import { useEffect, useRef, useState } from "react";
import { useMutation } from "convex/react";
import { api } from "../../convex/_generated/api";

export function SuggestionBox({ onClose }: { onClose: () => void }) {
  const box = useRef<HTMLDialogElement>(null);
  const send = useMutation(api.suggestion.send);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    box.current?.showModal();
  }, []);

  async function handleSend() {
    setBusy(true);
    setError("");
    try {
      const result = await send({ text });
      if (result.error === null) setSent(true);
      else if (result.error === "TOO_MANY") setError("You've sent 3 today. Try again tomorrow.");
      else setError("Could not send. Please try again.");
    } catch {
      setError("Could not send. Check your internet.");
    }
    setBusy(false);
  }

  return (
    <dialog
      ref={box}
      onClose={onClose}
      className="m-auto w-[90vw] max-w-sm rounded-3xl border border-line bg-card p-5 text-slate-ink shadow-xl backdrop:bg-black/40 transition duration-300 starting:translate-y-6 starting:opacity-0"
    >
      {sent ? (
        <div role="status" className="flex flex-col items-center gap-3 py-4 text-center transition duration-500 starting:scale-75 starting:opacity-0">
          <span className="flex size-14 items-center justify-center rounded-full bg-green-600 text-2xl text-white">✓</span>
          <p className="font-bold">Sent. Thank you!</p>
          <button type="button" onClick={() => box.current?.close()} className="h-12 w-full rounded-full bg-gold font-bold text-ivory active:scale-95">
            Done
          </button>
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          <h2 className="font-display text-2xl text-navy">Your suggestion</h2>
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            maxLength={500}
            rows={4}
            placeholder="What would make MarketHub better?"
            className="rounded-xl border border-line bg-card p-3"
          />
          <p className="text-right text-xs text-muted">{text.length}/500</p>
          {error && <p role="alert" className="text-sm text-danger">{error}</p>}
          <button
            type="button"
            onClick={handleSend}
            disabled={busy || text.trim().length < 5}
            className="h-12 rounded-full bg-gold font-bold text-ivory transition active:scale-95 disabled:opacity-50"
          >
            {busy ? "Sending..." : "Send"}
          </button>
          <button type="button" onClick={() => box.current?.close()} className="h-10 text-sm text-muted">
            Cancel
          </button>
        </div>
      )}
    </dialog>
  );
}