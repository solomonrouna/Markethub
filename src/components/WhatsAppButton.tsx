"use client";

import { useState } from "react";
import { useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";
import type { Id } from "../../convex/_generated/dataModel";

const QUESTIONS = ["Can you deliver to me?", "How long is delivery?", "Do you have other options?"];

export function WhatsAppButton({ storeId, message }: { storeId: Id<"stores">; message: string }) {
  const number = useQuery(api.whatsapp.forStore, { storeId });
  const mine = useQuery(api.stores.getMine);
  const [picked, setPicked] = useState<string[]>([]);

  // Nothing while loading, with no number, or on my own store
  if (!number || mine === undefined || mine?._id === storeId) return null;

  const fullMessage = [message, ...picked].join(" ");

  function toggle(question: string) {
    setPicked((list) =>
      list.includes(question) ? list.filter((q) => q !== question) : [...list, question],
    );
  }

  return (
    <div className="flex w-full flex-col gap-3 rounded-2xl border border-line bg-card p-4 transition duration-300 starting:translate-y-2 starting:opacity-0">
      <p className="font-bold text-slate-ink">Ask the seller</p>

      <div className="flex flex-wrap gap-2">
        {QUESTIONS.map((question) => {
          const on = picked.includes(question);
          return (
            <button
              key={question}
              type="button"
              aria-pressed={on}
              onClick={() => toggle(question)}
              className={`min-h-10 rounded-full border px-4 text-sm transition active:scale-95 ${on ? "border-green-700 bg-green-700 text-white" : "border-line text-slate-ink"}`}
            >
              {on ? "✓ " : "+ "}
              {question}
            </button>
          );
        })}
      </div>

      <p aria-live="polite" className="break-words rounded-2xl rounded-br-sm bg-ivory-deep p-3 text-sm text-slate-ink">
        {fullMessage}
      </p>

      <a
        href={`https://wa.me/${number}?text=${encodeURIComponent(fullMessage)}`}
        target="_blank"
        rel="noreferrer"
        className="flex min-h-12 items-center justify-center rounded-full bg-green-700 px-6 font-bold text-white transition active:scale-95"
      >
        Send on WhatsApp ↗
      </a>
    </div>
  );
}