import Link from "next/link";

import { Icon, type IconName } from "@/components/ui/icon";
import { AUTO_QUALITY, type QualityLevel } from "@/features/catalog/hooks/use-video-source";
import { formatClock } from "@/lib/format-duration";
import { cn } from "@/lib/utils";

type PlayerControlsProps = {
  visible: boolean;
  title: string;
  subtitle?: string;
  isPlaying: boolean;
  currentTime: number;
  durationSeconds: number;
  isMuted: boolean;
  isFullscreen: boolean;
  nextHref?: string;
  onToggle: () => void;
  onSeek: (seconds: number) => void;
  /** -1 skips back, +1 skips forward. */
  onSkip: (direction: -1 | 1) => void;
  onToggleMute: () => void;
  onToggleFullscreen: () => void;
  /** Manual quality choice; omitted where the browser adapts on its own (Safari). */
  quality?: { levels: QualityLevel[]; current: number; onChange: (index: number) => void };
};

const CONTROL =
  "flex size-11 items-center justify-center rounded-full transition-colors hover:bg-foreground/15 focus-visible:outline-2 focus-visible:outline-accent";

function ControlButton(props: { label: string; icon: IconName; onClick: () => void }) {
  return (
    <button type="button" aria-label={props.label} onClick={props.onClick} className={CONTROL}>
      <Icon name={props.icon} className="size-5" />
    </button>
  );
}

/** Bottom control bar: seek bar, transport buttons, time and window controls. */
export function PlayerControls(props: PlayerControlsProps) {
  const progress =
    props.durationSeconds > 0 ? (props.currentTime / props.durationSeconds) * 100 : 0;

  return (
    <div
      className={cn(
        "absolute inset-x-0 bottom-0 flex flex-col gap-2 bg-linear-to-t from-black/90 via-black/50 to-transparent px-4 pt-16 pb-3 transition-opacity duration-300 sm:px-6",
        props.visible ? "opacity-100" : "pointer-events-none opacity-0",
      )}
    >
      <div className="flex flex-col gap-0.5">
        <p className="font-display text-lg font-extrabold sm:text-xl">{props.title}</p>
        {props.subtitle ? <p className="text-sm text-bright">{props.subtitle}</p> : null}
      </div>

      <label className="relative flex h-8 items-center">
        <span className="sr-only">Seek</span>
        <span className="absolute inset-x-0 h-1 rounded-full bg-foreground/25" />
        <span
          className="absolute left-0 h-1 rounded-full bg-accent"
          style={{ width: `${progress}%` }}
        />
        <input
          type="range"
          min={0}
          max={props.durationSeconds}
          step={1}
          value={Math.floor(props.currentTime)}
          onChange={(event) => props.onSeek(Number(event.target.value))}
          aria-valuetext={`${formatClock(props.currentTime)} of ${formatClock(props.durationSeconds)}`}
          className="relative range-thumb h-8 w-full cursor-pointer appearance-none bg-transparent focus-visible:outline-2 focus-visible:outline-accent"
        />
      </label>

      <div className="flex items-center gap-1">
        <ControlButton
          label={props.isPlaying ? "Pause" : "Play"}
          icon={props.isPlaying ? "pause" : "play"}
          onClick={props.onToggle}
        />
        <span className="hidden items-center gap-1 sm:flex">
          <ControlButton
            label="Back 10 seconds"
            icon="rotate-ccw"
            onClick={() => props.onSkip(-1)}
          />
          <ControlButton
            label="Forward 10 seconds"
            icon="rotate-cw"
            onClick={() => props.onSkip(1)}
          />
        </span>
        <ControlButton
          label={props.isMuted ? "Unmute" : "Mute"}
          icon={props.isMuted ? "volume-off" : "volume"}
          onClick={props.onToggleMute}
        />
        <span className="ml-2 text-sm font-semibold whitespace-nowrap text-bright tabular-nums">
          {formatClock(props.currentTime)} / {formatClock(props.durationSeconds)}
        </span>

        <span className="ml-auto flex items-center gap-1">
          {props.quality ? (
            <label className="flex items-center">
              <span className="sr-only">Quality</span>
              <select
                value={props.quality.current}
                onChange={(event) => props.quality?.onChange(Number(event.target.value))}
                className="h-9 rounded-full bg-foreground/10 px-3 text-xs font-bold text-foreground focus-visible:outline-2 focus-visible:outline-accent"
              >
                <option value={AUTO_QUALITY}>Auto</option>
                {props.quality.levels.map((level) => (
                  <option key={level.index} value={level.index}>
                    {level.label}
                  </option>
                ))}
              </select>
            </label>
          ) : null}
          {props.nextHref ? (
            <Link href={props.nextHref} aria-label="Next episode" className={CONTROL}>
              <Icon name="skip-next" className="size-5" />
            </Link>
          ) : null}
          <ControlButton
            label={props.isFullscreen ? "Exit full screen" : "Full screen"}
            icon={props.isFullscreen ? "minimize" : "maximize"}
            onClick={props.onToggleFullscreen}
          />
        </span>
      </div>
    </div>
  );
}
