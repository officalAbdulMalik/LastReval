const compactFormatter = new Intl.NumberFormat("en", {
  notation: "compact",
  maximumFractionDigits: 1,
});

/** 154000 → "154K", 1250000 → "1.3M". */
export function formatCount(value: number): string {
  return compactFormatter.format(value);
}
