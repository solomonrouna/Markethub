
import { Suspense } from "react";
import Link from "next/link";
import { BrandLockup } from "@/components/BrandLockup";
import { ResetPassword } from "./ResetPassword";

export default function ResetPasswordPage() {
  return (
    <div className="flex flex-1 flex-col">
      <header className="flex items-center justify-between lg:justify-end">
        <div className="lg:hidden">
          <BrandLockup size={36} />
        </div>
        <Link
          href="/login"
          className="flex min-h-11 items-center text-sm font-bold text-gold-text"
        >
          Log In
        </Link>
      </header>

      <Suspense
        fallback={
          <div className="mt-10">
            <div className="h-6 w-48 animate-pulse rounded bg-ivory-deep" />
          </div>
        }
      >
        <ResetPassword />
      </Suspense>

      <p className="mt-auto pt-8 text-center text-sm">
        Remembered your password?{" "}
        <Link href="/login" className="font-bold text-gold-text">
          Log In
        </Link>
      </p>
    </div>
  );
}