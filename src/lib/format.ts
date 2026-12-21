const number = new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 });

export const formatNumber = (n: number) => number.format(n);
export const formatKwh = (n: number) => `${number.format(n)} kWh`;
export const formatBDT = (n: number) => `BDT ${number.format(n)}`;

/** Short form for headline figures, using lakh and crore. */
export function formatBDTShort(n: number) {
  if (n >= 1e7) return `BDT ${(n / 1e7).toFixed(2)} crore`;
  if (n >= 1e5) return `BDT ${(n / 1e5).toFixed(1)} lakh`;
  return formatBDT(n);
}

export const formatPercent = (ratio: number) => `${(ratio * 100).toFixed(1)}%`;

export const formatChange = (ratio: number | null) =>
  ratio === null ? "n/a" : `${ratio >= 0 ? "+" : ""}${formatPercent(ratio)}`;

// Data times have no timezone, so they are read and shown as UTC to avoid shifting.
export const formatDate = (iso: string) =>
  new Date(`${iso.slice(0, 10)}T00:00:00Z`).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    timeZone: "UTC",
  });

export const formatDateTime = (iso: string) =>
  `${formatDate(iso)}, ${iso.slice(11, 16)}`;
