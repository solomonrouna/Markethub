import { Logo } from "@/components/Logo";

export function BrandLockup({ size = 40 }: { size?: number }) {
  return (
    <div className="flex items-center gap-3">
      <Logo size={size} />
      <span
        className="font-bold tracking-tight text-navy"
        style={{ fontSize: size * 0.55 }}
      >
        MarketHub
      </span>
    </div>
  );
}