"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useConvexAuth, useQuery } from "convex/react";
import { api } from "../../../convex/_generated/api";
import { ProfileForm } from "../finish-profile/ProfileForm";

export function EditProfile() {
  const router = useRouter();
  const { isAuthenticated } = useConvexAuth();
  const profile = useQuery(api.profiles.getMine, isAuthenticated ? {} : "skip");

  useEffect(() => {
    if (profile === null) router.replace("/finish-profile");
  }, [profile, router]);

  if (!profile) {
    return (
      <div className="animate-pulse" role="status" aria-label="Loading your profile">
        <div className="flex gap-2">
          {[1, 2, 3].map((n) => (
            <div key={n} className="h-1.5 flex-1 rounded-full bg-ivory-deep" />
          ))}
        </div>
        <div className="mt-4 h-4 w-20 rounded bg-ivory-deep" />
        <div className="mb-6 mt-3 h-8 w-4/5 rounded bg-ivory-deep" />
        <div className="flex flex-col gap-3">
          {[1, 2, 3].map((n) => (
            <div key={n} className="rounded-2xl border border-line p-4">
              <div className="h-5 w-16 rounded bg-ivory-deep" />
              <div className="mt-2 h-4 w-40 rounded bg-ivory-deep" />
            </div>
          ))}
        </div>
        <div className="mt-7 h-14 rounded-full bg-ivory-deep" />
      </div>
    );
  }

  const { intent, fullName, username, phone, state, city } = profile;
  return <ProfileForm initial={{ intent, fullName, username, phone, state, city }} />;
}