import { useId } from "react";

import { SceneSvg, Stars, type SceneProps } from "@/features/catalog/scenes/scene-svg";
import type { Landscape, ScenePalette } from "@/features/catalog/types";

const PINES = Array.from({ length: 17 }, (_, i) => {
  const x = i * 100 - 20;
  const height = 240 + ((i * 37) % 5) * 45;
  return `${x},830 ${x + 55},${830 - height} ${x + 110},830`;
}).join(" ");

const SILHOUETTES: Record<Landscape, string> = {
  city: "M0 900 L0 640 L90 640 L90 560 L170 560 L170 680 L240 680 L240 470 L330 470 L330 610 L410 610 L410 520 L480 520 L480 420 L560 420 L560 600 L640 600 L640 500 L720 500 L720 380 L760 340 L800 380 L800 560 L880 560 L880 460 L960 460 L960 620 L1040 620 L1040 520 L1120 520 L1120 440 L1200 440 L1200 640 L1290 640 L1290 540 L1380 540 L1380 660 L1460 660 L1460 580 L1600 580 L1600 900 Z",
  hills: "M0 900 L0 700 Q200 600 420 660 T820 620 Q1040 560 1260 640 T1600 620 L1600 900 Z",
  house:
    "M0 900 L0 770 L560 750 L620 600 L660 600 L660 470 L700 470 L700 540 L800 400 L1000 560 L940 560 L940 620 L1010 620 L1050 760 L1600 780 L1600 900 Z",
  tower:
    "M0 900 L0 790 L700 770 L736 380 L770 330 L800 250 L830 330 L864 380 L900 770 L1600 800 L1600 900 Z",
  trees: "M0 900 L0 820 L1600 820 L1600 900 Z",
};

/** Where the one lit window sits, if the landscape has one. */
const WINDOWS: Partial<Record<Landscape, { x: number; y: number; w: number; h: number }>> = {
  house: { x: 790, y: 560, w: 56, h: 70 },
  tower: { x: 790, y: 430, w: 20, h: 36 },
  city: { x: 750, y: 420, w: 18, h: 28 },
};

type LandscapeSceneProps = SceneProps & {
  landscape: Landscape;
  palette: ScenePalette;
};

/** A moody silhouette under a glowing sky, tinted by the show's palette. */
export function LandscapeScene({ frame, landscape, palette }: LandscapeSceneProps) {
  const id = useId();
  const sky = `${id}-sky`;
  const blur = `${id}-blur`;
  const lit = WINDOWS[landscape];

  return (
    <SceneSvg frame={frame} focusX={800}>
      <defs>
        <radialGradient id={sky} cx="1000" cy="300" r="1000" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor={palette.light} />
          <stop offset="0.14" stopColor={palette.mid} />
          <stop offset="0.5" stopColor={palette.deep} />
          <stop offset="1" stopColor="#050507" />
        </radialGradient>
        <filter id={blur} x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="30" />
        </filter>
      </defs>

      <rect width="1600" height="900" fill={`url(#${sky})`} />
      <Stars count={30} seed={13} maxY={420} color={palette.light} />
      <circle
        cx="1000"
        cy="300"
        r="170"
        fill={palette.light}
        opacity="0.3"
        filter={`url(#${blur})`}
        className="animate-glow"
      />
      <circle cx="1000" cy="300" r="56" fill={palette.light} opacity="0.9" />

      <g className="animate-drift" fill={palette.mid} filter={`url(#${blur})`}>
        <ellipse cx="500" cy="690" rx="520" ry="50" opacity="0.35" />
        <ellipse cx="1200" cy="730" rx="460" ry="40" opacity="0.3" />
      </g>

      <path d={SILHOUETTES[landscape]} fill="#040406" />
      {landscape === "trees" ? <polygon points={PINES} fill="#040406" /> : null}
      {lit ? (
        <>
          <rect
            x={lit.x - 20}
            y={lit.y - 20}
            width={lit.w + 40}
            height={lit.h + 40}
            fill={palette.light}
            opacity="0.35"
            filter={`url(#${blur})`}
          />
          <rect
            x={lit.x}
            y={lit.y}
            width={lit.w}
            height={lit.h}
            fill={palette.light}
            className="animate-flicker"
          />
        </>
      ) : null}
    </SceneSvg>
  );
}
