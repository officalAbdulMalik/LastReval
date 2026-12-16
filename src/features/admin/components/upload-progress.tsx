import { Button } from "@/components/ui/button";
import { ProgressBar } from "@/components/ui/progress-bar";
import type { StreamUploadState } from "@/features/streaming/hooks/use-stream-upload";
import { formatBytes } from "@/features/streaming/format-bytes";

type UploadProgressProps = {
  state: StreamUploadState;
  onCancel: () => void;
  onRetry: (() => void) | null;
};

/** The two upload stages: sending the file (keep the tab open), then processing on the server. */
export function UploadProgress({ state, onCancel, onRetry }: UploadProgressProps) {
  if (state.phase === "uploading") {
    return (
      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between gap-3 text-xs">
          <span className="font-bold">
            Uploading {state.percent}% · {formatBytes(state.loadedBytes)} of{" "}
            {formatBytes(state.totalBytes)}
          </span>
          <Button variant="glass" size="sm" onClick={onCancel}>
            Cancel
          </Button>
        </div>
        <ProgressBar value={state.percent} label="Upload progress" />
        <p className="text-xs text-muted">Keep this tab open until the upload finishes.</p>
      </div>
    );
  }

  if (state.phase === "processing") {
    return (
      <div className="flex flex-col gap-2">
        <p role="status" className="text-xs font-bold">
          Processing {state.percent}%{state.message ? ` · ${state.message}` : ""}
        </p>
        <ProgressBar value={state.percent} label="Processing progress" />
        <p className="text-xs text-muted">
          You can close this page; processing continues on the server.
        </p>
      </div>
    );
  }

  if (state.phase === "failed" || state.phase === "error") {
    return (
      <div className="flex flex-wrap items-center gap-3">
        <p role="alert" className="text-xs text-danger">
          {state.message}
        </p>
        {state.phase === "failed" && onRetry ? (
          <Button variant="glass" size="sm" onClick={onRetry}>
            Retry processing
          </Button>
        ) : null}
      </div>
    );
  }

  if (state.phase === "completed") {
    return (
      <p role="status" className="text-xs font-bold text-accent">
        Ready to stream.
      </p>
    );
  }

  return null;
}
