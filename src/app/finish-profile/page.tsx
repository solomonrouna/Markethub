import { BrandLockup } from "@/components/BrandLockup";
import { ProfileForm } from "./ProfileForm";

export default function FinishProfilePage() {
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-lg flex-col justify-center gap-6 px-5 py-8">
      <BrandLockup size={44} />
      <div className="rounded-3xl border border-line bg-card p-6 sm:p-8">
        <ProfileForm />
      </div>
    </main>
  );
}