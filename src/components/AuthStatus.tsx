"use client";

import { useConvexAuth } from "convex/react";
import { useAuthActions } from "@convex-dev/auth/react";
import { Button } from "@/components/Button";

export function AuthStatus() {
  const { isLoading, isAuthenticated } = useConvexAuth();
  const { signOut } = useAuthActions();

  if (isLoading) {
    return (
      <div className="mt-6 h-12 w-full animate-pulse rounded-full bg-ivory-deep" />
    );
  }

  if (!isAuthenticated) {
    return null;
  }

  return (
    <div className="mt-6">
      <p className="text-sm text-muted">You’re signed in.</p>
      <Button variant="outline" className="mt-3" onClick={() => void signOut()}>
        Sign out
      </Button>
    </div>
  );
}