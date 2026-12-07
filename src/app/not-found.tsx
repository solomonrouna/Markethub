import { BrandLockup } from "@/components/BrandLockup";
import { ButtonLink } from "@/components/Button";

export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col justify-center px-6 py-16">
      <BrandLockup size={40} />
      <div className="mb-5 mt-8 h-[3px] w-9 rounded-full bg-gold" />
      <p className="text-sm font-bold text-gold-text">Error 404</p>
      <h1 className="mt-2 font-display text-5xl leading-[1.05] tracking-tight text-navy">
        Page not found
      </h1>
      <p className="mt-4 text-base leading-relaxed text-muted">
        The page you’re looking for doesn’t exist or may have moved.
      </p>
      <ButtonLink href="/" className="mt-8">
        Back to home
      </ButtonLink>
    </main>
  );
}