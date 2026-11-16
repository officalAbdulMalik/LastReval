import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";

type PreviewLockedOverlayProps = {
  onUnlock: () => void;
};

/** Covers the stopped player once the free preview is used up. */
export function PreviewLockedOverlay({ onUnlock }: PreviewLockedOverlayProps) {
  return (
    <div className="absolute inset-0 z-20 flex flex-col items-center justify-center gap-3 bg-background/80 p-4 text-center backdrop-blur-md">
      <span className="flex size-11 items-center justify-center rounded-full bg-accent/15 text-accent sm:size-14">
        <Icon name="clock" className="size-5 sm:size-7" />
      </span>
      <p className="font-display text-lg font-extrabold sm:text-2xl">Free preview used up</p>
      <Button onClick={onUnlock}>Unlock to keep watching</Button>
    </div>
  );
}
