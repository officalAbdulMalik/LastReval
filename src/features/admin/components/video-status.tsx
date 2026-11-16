import type { VideoDoc } from "@/features/catalog/schemas/catalog.schema";
import { cn } from "@/lib/utils";

const LABELS: Record<VideoDoc["status"] | "none", string> = {
  none: "No video",
  uploading: "Uploading",
  processing: "Encoding",
  ready: "Ready",
  failed: "Failed",
};

/** Small status label for a video slot. */
export function VideoStatus({ video }: { video: VideoDoc | null | undefined }) {
  const status = video?.status ?? "none";
  return (
    <span
      className={cn(
        "inline-flex rounded-full px-2.5 py-1 text-xs font-bold",
        status === "ready" && "bg-accent/15 text-accent",
        status === "failed" && "bg-danger/15 text-danger",
        (status === "uploading" || status === "processing") && "bg-foreground/10 text-bright",
        status === "none" && "bg-foreground/5 text-muted",
      )}
    >
      {LABELS[status]}
    </span>
  );
}
