import { useId } from "react";

import { SceneSvg, Stars, type SceneProps } from "@/features/catalog/scenes/scene-svg";

const COLUMNS = [180, 400, 1130, 1350] as const;

/** A young queen in a dark palace hall, facing a glowing gothic window. */
export function GlassCrownScene({ frame }: SceneProps) {
  const id = useId();
  const hall = `${id}-hall`;
  const glass = `${id}-glass`;
  const ray = `${id}-ray`;
  const blur = `${id}-blur`;

  return (
    <SceneSvg frame={frame} focusX={800}>
      <defs>
        <linearGradient id={hall} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#1E0A1C" />
          <stop offset="1" stopColor="#0A030A" />
        </linearGradient>
        <linearGradient id={glass} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#FFE3F0" />
          <stop offset="0.45" stopColor="#E06AA8" />
          <stop offset="1" stopColor="#5A1A4E" />
        </linearGradient>
        <linearGradient id={ray} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#FF9ACB" stopOpacity="0.45" />
          <stop offset="1" stopColor="#FF9ACB" stopOpacity="0" />
        </linearGradient>
        <filter id={blur} x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="24" />
        </filter>
      </defs>

      <rect width="1600" height="900" fill={`url(#${hall})`} />
      <path
        d="M660 640 L660 300 Q660 140 800 106 Q940 140 940 300 L940 640 Z"
        fill="#E06AA8"
        opacity="0.5"
        filter={`url(#${blur})`}
      />
      <path
        d="M680 620 L680 300 Q680 160 800 130 Q920 160 920 300 L920 620 Z"
        fill={`url(#${glass})`}
      />
      <g stroke="#1E0A1C" strokeWidth="7" fill="none">
        <path d="M740 170 L740 620 M800 130 L800 620 M860 170 L860 620" />
        <path d="M680 320 L920 320 M680 440 L920 440 M680 540 L920 540" />
        <circle cx="800" cy="230" r="38" />
      </g>

      <g fill="#14061A">
        {COLUMNS.map((x) => (
          <rect key={x} x={x} y="0" width="80" height="900" />
        ))}
        <path d="M260 0 Q330 160 400 0 Z M1210 0 Q1280 160 1350 0 Z" />
      </g>

      <polygon
        points="680,620 920,620 1220,900 380,900"
        fill={`url(#${ray})`}
        className="animate-glow"
      />
      <rect y="780" width="1600" height="120" fill="#0A030A" opacity="0.6" />
      <ellipse cx="800" cy="830" rx="280" ry="40" fill="#FF9ACB" opacity="0.16" />
      <Stars count={18} seed={11} maxY={760} color="#FFD1E6" />

      <circle
        cx="800"
        cy="482"
        r="46"
        fill="#FF8AC8"
        opacity="0.5"
        filter={`url(#${blur})`}
        className="animate-glow"
      />
      <g fill="#070208">
        <path d="M630 900 Q690 760 744 702 Q762 642 772 604 L828 604 Q838 642 856 702 Q910 760 970 900 Z" />
        <path d="M758 616 Q768 562 800 554 Q832 562 842 616 Z" />
        <rect x="790" y="530" width="20" height="30" />
        <circle cx="800" cy="518" r="26" />
        <circle cx="800" cy="500" r="15" />
      </g>
      <polygon points="774,498 780,474 790,490 800,462 810,490 820,474 826,498" fill="#FFD1E6" />
    </SceneSvg>
  );
}
