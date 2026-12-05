import { Logo } from "@/components/Logo";
import { Input } from "@/components/Input";
import { Button } from "@/components/Button";

export default function Home() {
  return (
    <main className="mx-auto max-w-md px-6 py-16">
      <Logo size={48} />
      <div className="mt-8 flex flex-col gap-4">
        <Input label="Email address" type="email" placeholder="you@example.com" />
        <Input label="Password" type="password" hint="At least 8 characters" />
        <Input label="Phone number" type="tel" error="Enter a valid phone number" />
        <Button>Create Account</Button>
      </div>
    </main>
  );
}