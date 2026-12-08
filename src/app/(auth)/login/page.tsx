import Link from "next/link";
import { BrandLockup } from "@/components/BrandLockup";
import { Button } from "@/components/Button";
import { GoogleIcon } from "@/components/GoogleIcon";
import { LoginForm } from "./LoginForm";

export default function LoginPage() {
  return (
    <div className="flex flex-1 flex-col">
      <div className="lg:hidden">
        <BrandLockup size={36} />
      </div>

      <div className="mt-6 lg:mt-0">
        <div className="mb-4 h-[3px] w-9 rounded-full bg-gold" />
        <h1 className="font-display text-4xl leading-[1.1] tracking-tight text-navy">
          Welcome to Market<span className="text-gold-text">Hub</span>
        </h1>
        <p className="mt-2 text-base text-muted">Shop. Sell. Grow.</p>
      </div>

      <LoginForm />

      <div className="my-5 flex items-center gap-3 text-[13px] text-muted">
        <div className="h-px flex-1 bg-line" />
        or
        <div className="h-px flex-1 bg-line" />
      </div>

      <Button variant="outline">
        <GoogleIcon />
        Continue with Google
      </Button>

      <p className="pt-6 text-center text-sm">
        Don’t have an account?{" "}
        <Link href="/signup" className="font-bold text-gold-text">
          Sign Up
        </Link>
      </p>
    </div>
  );
}