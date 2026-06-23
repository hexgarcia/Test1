// Money is handled as integer cents everywhere to avoid float errors.

/** Parse a user-typed amount ("1,250.5", "$30") into integer cents. */
export function parseCents(input: string): number {
  if (!input) return 0;
  const cleaned = input.replace(/[^0-9.-]/g, "");
  if (cleaned === "" || cleaned === "-" || cleaned === ".") return 0;
  const value = Number(cleaned);
  if (!Number.isFinite(value)) return 0;
  return Math.round(value * 100);
}

/** Format integer cents as "1,250.00" (no currency symbol). */
export function formatCents(cents: number): string {
  return (cents / 100).toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

/** Format integer cents as "$1,250.00". */
export function formatUSD(cents: number): string {
  const sign = cents < 0 ? "-" : "";
  return `${sign}$${formatCents(Math.abs(cents))}`;
}
