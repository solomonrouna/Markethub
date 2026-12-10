"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useConvexAuth, useMutation, useQuery } from "convex/react";
import { api } from "../../../convex/_generated/api";
import { Button } from "@/components/Button";

export function StartSelling() {
  const router = useRouter();
  const { isAuthenticated } = useConvexAuth();
  const profile = useQuery(api.profiles.getMine, isAuthenticated ? {} : "skip");
  const enableBoth = useMutation(api.profiles.enableBoth);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (profile && profile.intent !== "shop" && !done) router.replace("/business");
  }, [profile, done, router]);

  async function start() {
    setBusy(true);
    setMessage("");
    try {
      const { error } = await enableBoth();
      if (error === null) {
        setDone(true);
        router.push("/create-store");
        return;
      }
      setMessage("We couldn’t do that. Please try again.");
    } catch {
      setMessage("Something went wrong. Please try again.");
    }
    setBusy(false);
  }

  if (!profile) {
    return <div className="h-64 animate-pulse rounded-2xl bg-ivory-deep" role="status" aria-label="Loading" />;
  }

  return (
    <div>
      <h1 className="font-display text-3xl text-navy">Open your store</h1>
      <p className="mt-3 text-muted">
        Sell your products on MarketHub. You keep the same account, so you can still shop too.
      </p>
      <ul className="mt-5 flex flex-col gap-2 text-navy">
        <li>Your store gets its own link you can share.</li>
        <li>Switch between Shop and Sell any time from the top bar.</li>
        <li>It takes about two minutes to set up.</li>
      </ul>
      <p role="alert" className="mt-3 text-sm text-danger">{message}</p>
      <div className="mt-4">
        <Button type="button" disabled={busy} onClick={start}>
          {busy ? "Opening..." : "Open my store"}
        </Button>
      </div>
    </div>
  );
}