"use client";

import { useRef } from "react";

export function ProductPhoto({ src, alt, faded }: { src: string; alt: string; faded: boolean }) {
  const viewer = useRef<HTMLDialogElement>(null);

  return (
    <>
      <button
        type="button"
        onClick={() => viewer.current?.showModal()}
        aria-label="View full photo"
        className="group relative block h-[52vh] w-full cursor-zoom-in overflow-hidden md:h-[32rem]"
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={src} alt="" className="absolute inset-0 size-full scale-125 object-cover opacity-50 blur-2xl" />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={src}
          alt={alt}
          className={`relative size-full object-contain transition duration-700 group-hover:scale-105 group-active:scale-95 starting:scale-110 starting:opacity-0 ${faded ? "grayscale" : ""}`}
        />
      </button>

      <dialog
        ref={viewer}
        onClick={() => viewer.current?.close()}
        className="m-0 h-dvh max-h-none w-screen max-w-none items-center justify-center bg-black/95 p-4 transition duration-300 open:flex starting:open:opacity-0"
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={src} alt={alt} className="max-h-full max-w-full object-contain" />
        <button type="button" className="absolute right-4 top-4 rounded-full bg-white/20 px-4 py-2 font-bold text-white">
          Close
        </button>
      </dialog>
    </>
  );
}