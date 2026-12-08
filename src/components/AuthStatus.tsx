"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useConvexAuth, useQuery } from "convex/react";
import { useAuthActions } from "@convex-dev/auth/react";
import { api } from "../../convex/_generated/api";
import { Button, ButtonLink } from "@/components/Button";

export function AuthStatus() {
  const router = useRouter();
  const { isLoading, isAuthenticated } = useConvexAuth();
  const { signOut } = useAuthActions();
  const profile = useQuery(api.profiles.getMine, isAuthenticated ? {} : "skip");

  useEffect(() => {
    if (isAuthenticated && profile === null) router.replace("/finish-profile");
  }, [isAuthenticated, profile, router]);

  if (isLoading || (isAuthenticated && !profile)) {
    return <div className="h-12 w-full animate-pulse rounded-full bg-ivory-deep" />;
  }

  if (!isAuthenticated) {
    return (
      <>
        <ButtonLink href="/signup">Create Account</ButtonLink>
        <ButtonLink href="/login" variant="outline">Log In</ButtonLink>
      </>
    );
  }

  return (
    <div>
      <p className="text-sm text-muted">You’re signed in.</p>
      <Button variant="outline" className="mt-3" onClick={() => void signOut()}>
        Sign out
      </Button>
    </div>
  );
}