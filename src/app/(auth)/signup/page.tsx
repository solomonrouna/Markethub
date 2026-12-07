import Link from "next/link";
import { BrandLockup } from "@/components/BrandLockup";
import { Button } from "@/components/Button";
import { GoogleIcon } from "@/components/GoogleIcon";
import { SignupForm } from "./SignupForm";

export default function SignUpPage() {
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

      <div className="mt-10">
        <div className="mb-4 h-[3px] w-9 rounded-full bg-gold" />
        <h1 className="font-display text-4xl leading-[1.1] tracking-tight text-navy">
          Create your account
        </h1>
        <p className="mt-2 text-base text-muted">
          One account to shop and sell.
        </p>
      </div>

      <SignupForm />

      <div className="my-5 flex items-center gap-3 text-[13px] text-muted">
        <div className="h-px flex-1 bg-line" />
        or
        <div className="h-px flex-1 bg-line" />
      </div>

      <Button variant="outline">
        <GoogleIcon />
        Continue with Google
      </Button>

      <p className="mt-auto pt-8 text-center text-sm">
        Already have an account?{" "}
        <Link href="/login" className="font-bold text-gold-text">
          Log In
        </Link>
      </p>
    </div>
  );
}