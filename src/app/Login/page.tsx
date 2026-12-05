import Link from "next/link";
import { Logo } from "@/components/Logo";
import { Input } from "@/components/Input";
import { Button } from "@/components/Button";
import { GoogleIcon } from "@/components/GoogleIcon";

export default function LoginPage() {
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
          href="/signup"
          className="flex min-h-11 items-center text-sm font-bold text-gold-text"
        >
          Sign Up
        </Link>
      </header>

      <div className="mt-10">
        <div className="mb-4 h-[3px] w-9 rounded-full bg-gold" />
        <h1 className="font-display text-4xl leading-[1.1] tracking-tight text-navy">
          Welcome to Market<span className="text-gold-text">Hub</span>
        </h1>
        <p className="mt-2 text-base text-muted">Shop. Sell. Grow.</p>
      </div>

      <div className="mt-8 flex flex-col gap-4">
        <Input label="Email address" type="email" autoComplete="email" placeholder="you@example.com" />
        <Input label="Password" type="password" autoComplete="current-password" />
      </div>

      <div className="mt-4 flex items-center justify-between text-[13px]">
        <label className="flex min-h-11 items-center gap-2.5">
          <input type="checkbox" className="h-5 w-5 accent-navy" />
          Remember me
        </label>
        <Link href="#" className="flex min-h-11 items-center font-semibold text-gold-text">
          Forgot password?
        </Link>
      </div>

      <Button className="mt-2">Log In</Button>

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
        Don’t have an account?{" "}
        <Link href="/signup" className="font-bold text-gold-text">
          Sign Up
        </Link>
      </p>
    </main>
  );
}