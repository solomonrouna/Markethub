import Link from "next/link";
import { Logo } from "@/components/Logo";
import { Input } from "@/components/Input";
import { Button } from "@/components/Button";
import { GoogleIcon } from "@/components/GoogleIcon";

export default function SignUpPage() {
  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col px-6 py-8">
      <header className="flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <Logo size={36} />
          <span className="text-xl font-bold tracking-tight text-navy">
            MarketHub
          </span>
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
        <p className="mt-2 text-base text-muted">One account to shop and sell.</p>
      </div>

      <div className="mt-8 flex flex-col gap-4">
        <Input label="Full name" type="text" autoComplete="name" placeholder="Your full name" />
        <Input label="Email address" type="email" autoComplete="email" placeholder="you@example.com" />
        <Input label="Password" type="password" autoComplete="new-password" hint="At least 8 characters" />
      </div>

      <label className="mt-5 flex items-start gap-3 text-[13px] leading-5">
        <input type="checkbox" className="mt-0.5 h-5 w-5 shrink-0 accent-navy" />
        <span>
          I agree to the{" "}
          <a href="#" className="font-semibold text-gold-text">Terms of Service</a>{" "}
          and{" "}
          <a href="#" className="font-semibold text-gold-text">Privacy Policy</a>.
        </span>
      </label>

      <Button className="mt-5">Create Account</Button>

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
    </main>
  );
}