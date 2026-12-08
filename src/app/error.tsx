"use client";

import { useEffect } from "react";
import { Button } from "@/components/Button";

export default function ErrorPage({
  error,
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col justify-center px-6">
      <h1 className="font-display text-4xl text-navy">Something went wrong</h1>
      <p className="mt-3 mb-6 text-muted">
        Sorry about that. Please try again.
      </p>
      <Button type="button" onClick={() => retry()}>
        Try again
      </Button>
    </main>
  );
}