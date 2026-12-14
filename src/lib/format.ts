const NEW_FOR_MS = 3 * 24 * 60 * 60 * 1000; // products under 3 days old count as new

// Prices are stored in kobo. Show naira, and only show decimals when there are some.
export function formatNaira(kobo: number) {
  const hasKobo = kobo % 100 !== 0;
  return `₦${(kobo / 100).toLocaleString("en-NG", {
    minimumFractionDigits: hasKobo ? 2 : 0,
    maximumFractionDigits: 2,
  })}`;
}

// "Just now", "5m ago", "2h ago", "3d ago", or a short date for older things
export function timeAgo(createdAt: number, now: number) {
  const minutes = Math.floor((now - createdAt) / 60000);
  if (minutes < 1) return "Just now";
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d ago`;
  return new Date(createdAt).toLocaleDateString("en-NG", { day: "numeric", month: "short" });
}

export function isNew(createdAt: number, now: number) {
  return now - createdAt < NEW_FOR_MS;
}

// "Tweezy Gadgets" becomes "TG"
export function initialsOf(name: string) {
  return name.split(" ").filter(Boolean).slice(0, 2).map((word) => word[0]).join("").toUpperCase();
}