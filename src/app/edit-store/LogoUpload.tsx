"use client";
import { useState } from "react";
import { useMutation, useQuery } from "convex/react";
import { api } from "../../../convex/_generated/api";
import type { Id } from "../../../convex/_generated/dataModel";

const MAX_BYTES = 2 * 1024 * 1024; // 2 MB
const ALLOWED = ["image/jpeg", "image/png", "image/webp"];

// Plain words for each answer the backend can give
const errorText: Record<string, string> = {
  NOT_SIGNED_IN: "Please sign in again.",
  NO_STORE: "Create your store first.",
  FILE_IN_USE: "That file can’t be used. Choose a different picture.",
  FILE_MISSING: "The upload didn’t finish. Please try again.",
  TOO_BIG: "That picture is too big. The maximum is 2 MB.",
  WRONG_TYPE: "Use a JPG, PNG or WebP picture.",
};

export function LogoUpload() {
  const logoUrl = useQuery(api.stores.getMyLogoUrl);
  const generateUploadUrl = useMutation(api.stores.generateUploadUrl);
  const saveLogo = useMutation(api.stores.saveLogo);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState<{ text: string; ok: boolean } | null>(null);

  async function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = ""; // lets you choose the same picture again later
    if (!file) return;

    // Quick friendly check on the phone. The backend checks again, and it is the real guard.
    if (!ALLOWED.includes(file.type)) {
      setMessage({ text: errorText.WRONG_TYPE, ok: false });
      return;
    }
    if (file.size > MAX_BYTES) {
      setMessage({ text: errorText.TOO_BIG, ok: false });
      return;
    }

    setUploading(true);
    setMessage(null);
    try {
      const ticket = await generateUploadUrl();
      if (ticket.error !== null || ticket.url === undefined) {
        setMessage({ text: errorText[ticket.error ?? ""] ?? "We couldn’t start the upload.", ok: false });
        return;
      }

      const res = await fetch(ticket.url, {
        method: "POST",
        headers: { "Content-Type": file.type },
        body: file,
      });
      if (!res.ok) {
        setMessage({ text: "The upload failed. Please try again.", ok: false });
        return;
      }

      const { storageId } = (await res.json()) as { storageId: Id<"_storage"> };
      const result = await saveLogo({ storageId });
      if (result.error === null) {
        setMessage({ text: "Logo saved.", ok: true });
      } else {
        setMessage({ text: errorText[result.error] ?? "We couldn’t save your logo.", ok: false });
      }
    } catch {
      setMessage({ text: "Something went wrong. Please try again.", ok: false });
    } finally {
      setUploading(false);
    }
  }

  return (
    <div className="mb-6 flex items-center gap-4">
      <div className="flex size-20 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-ivory-deep">
        {logoUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={logoUrl} alt="Your store logo" className="size-full object-cover" />
        ) : (
          <span className="px-2 text-center text-xs text-muted">No logo yet</span>
        )}
      </div>
      <div className="min-w-0">
        <label className="inline-block cursor-pointer rounded-full border border-navy px-4 py-2 text-sm font-bold text-navy focus-within:outline-2 focus-within:outline-offset-2">
          {uploading ? "Uploading..." : logoUrl ? "Change logo" : "Choose logo"}
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={handleChange}
            disabled={uploading}
            className="sr-only"
          />
        </label>
        <p className="mt-1 text-xs text-muted">JPG, PNG or WebP. Up to 2 MB.</p>
        <p
          role="status"
          aria-live="polite"
          className={`mt-1 text-sm ${message?.ok ? "text-gold-text" : "text-danger"}`}
        >
          {message?.text}
        </p>
      </div>
    </div>
  );
}