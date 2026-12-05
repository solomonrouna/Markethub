import Link from "next/link";
import { Logo } from "@/components/Logo";
import { Input } from "@/components/Input";
import { Button } from "@/components/Button";

function GoogleIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 48 48" aria-hidden="true">
      <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
      <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
      <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
      <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
    </svg>
  );
}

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