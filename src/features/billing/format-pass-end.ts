/** "12 Nov, 3:45 PM": when a pass ends, in the viewer's own time zone. */
export function formatPassEnd(date: Date): string {
  return date.toLocaleString("en", {
    day: "numeric",
    month: "short",
    hour: "numeric",
    minute: "2-digit",
  });
}
