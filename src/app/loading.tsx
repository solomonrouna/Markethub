export default function Loading() {
  return (
    <div role="status" className="flex min-h-screen flex-col items-center justify-center gap-3">
      <div className="size-9 animate-spin rounded-full border-4 border-[#4c1d7a]/20 border-t-[#4c1d7a]" />
      <p className="text-sm font-bold text-muted">Loading…</p>
    </div>
  );
}