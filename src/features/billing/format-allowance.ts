const SECONDS_PER_MINUTE = 60;

/** "3 free minutes", or "30 free seconds" for short test allowances. */
export function formatAllowance(seconds: number): string {
  if (seconds < SECONDS_PER_MINUTE) return `${seconds} free seconds`;
  const minutes = Math.round(seconds / SECONDS_PER_MINUTE);
  return minutes === 1 ? "1 free minute" : `${minutes} free minutes`;
}
