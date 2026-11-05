import { useId } from "react";

import { SceneSvg, scatter, type SceneProps } from "@/features/catalog/scenes/scene-svg";

const GROUND = 760;
const BACK_TOWERS = [
  [0, 180, 520],
  [160, 140, 640],
  [290, 200, 480],
  [470, 160, 700],
  [1050, 180, 620],
  [1210, 150, 520],
  [1350, 250, 690],
] as const;
const FRONT_TOWERS = [
  [0, 250, 430],
  [220, 200, 560],
  [1120, 230, 600],
  [1330, 270, 470],
] as const;

function towerWindows([x, w, h]: readonly [number, number, number]) {
  const lit = [];
  for (let row = 0; row < Math.floor((h - 40) / 34); row++) {
    for (let col = 0; col < Math.floor((w - 20) / 30); col++) {
      if ((row * 7 + col * 3 + x) % 5 === 0) {
        lit.push({
          x: x + 16 + col * 30,
          y: GROUND - h + 24 + row * 34,
          flicker: (row + col) % 4 === 0,
        });
      }
    }
  }
  return lit;
}

/** A detective on a rain-soaked street under flickering neon. */
export function NeonRainScene({ frame }: SceneProps) {
  const id = useId();
  const sky = `${id}-sky`;
  const blur = `${id}-blur`;
  const drops = scatter(70, 7);

  return (
    <SceneSvg frame={frame} focusX={820}>
      <defs>
        <linearGradient id={sky} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#03070C" />
          <stop offset="0.8" stopColor="#0B3A55" />
        </linearGradient>
        <filter id={blur} x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="10" />
        </filter>
      </defs>

      <rect width="1600" height="900" fill={`url(#${sky})`} />
      <g fill="#0A1A26">
        {BACK_TOWERS.map(([x, w, h]) => (
          <rect key={x} x={x} y={GROUND - h} width={w} height={h} />
        ))}
      </g>
      <ellipse
        cx="820"
        cy="720"
        rx="520"
        ry="160"
        fill="#1A9BC0"
        opacity="0.25"
        filter={`url(#${blur})`}
      />

      <g fill="#04080D">
        {FRONT_TOWERS.map(([x, w, h]) => (
          <rect key={x} x={x} y={GROUND - h} width={w} height={h} />
        ))}
      </g>
      <g fill="#7CF7FF">
        {FRONT_TOWERS.flatMap((tower) =>
          towerWindows(tower).map((win) => (
            <rect
              key={`${win.x}-${win.y}`}
              x={win.x}
              y={win.y}
              width="12"
              height="16"
              opacity="0.55"
              className={win.flicker ? "animate-flicker" : undefined}
            />
          )),
        )}
      </g>

      <g className="animate-flicker">
        <rect
          x="520"
          y="300"
          width="46"
          height="220"
          rx="10"
          fill="none"
          stroke="#7CF7FF"
          strokeWidth="14"
          opacity="0.6"
          filter={`url(#${blur})`}
        />
        <rect
          x="520"
          y="300"
          width="46"
          height="220"
          rx="10"
          fill="none"
          stroke="#C9FCFF"
          strokeWidth="5"
        />
      </g>
      <rect
        x="1180"
        y="380"
        width="170"
        height="44"
        rx="10"
        fill="none"
        stroke="#FF4FD8"
        strokeWidth="12"
        opacity="0.6"
        filter={`url(#${blur})`}
      />
      <rect
        x="1180"
        y="380"
        width="170"
        height="44"
        rx="10"
        fill="none"
        stroke="#FFC2F2"
        strokeWidth="4"
      />

      <rect y={GROUND} width="1600" height="140" fill="#02060A" />
      <g filter={`url(#${blur})`}>
        <rect x="528" y="770" width="30" height="120" fill="#7CF7FF" opacity="0.4" />
        <rect x="1190" y="770" width="150" height="80" fill="#FF4FD8" opacity="0.25" />
        <rect x="700" y="790" width="240" height="70" fill="#1A9BC0" opacity="0.3" />
      </g>

      <ellipse cx="822" cy="866" rx="70" ry="8" fill="#000" opacity="0.7" />
      <g fill="#010203">
        <path d="M780 864 L790 702 Q792 662 820 657 Q848 662 852 702 L866 864 Z" />
        <circle cx="820" cy="632" r="18" />
        <ellipse cx="820" cy="618" rx="36" ry="6" />
        <rect x="803" y="590" width="34" height="30" rx="5" />
      </g>

      <g className="animate-rain" stroke="#9FE9FF" strokeWidth="1.5" opacity="0.4">
        {[0, -900].flatMap((offset) =>
          drops.map((drop, i) => (
            <line
              key={`${offset}-${i}`}
              x1={drop.x}
              y1={drop.y + offset}
              x2={drop.x - 8}
              y2={drop.y + offset + 34}
            />
          )),
        )}
      </g>
    </SceneSvg>
  );
}
