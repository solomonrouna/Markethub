export function Logo({ size = 40 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 40 40"
      role="img"
      aria-label="MarketHub logo"
    >
      <rect width="40" height="40" rx="10" fill="#172B45" />
      <path
        d="M15 15V13.5a5 5 0 0 1 10 0V15"
        fill="none"
        stroke="#C5A15A"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <path
        d="M12 30V18l8 8 8-8v12"
        fill="none"
        stroke="#C5A15A"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}