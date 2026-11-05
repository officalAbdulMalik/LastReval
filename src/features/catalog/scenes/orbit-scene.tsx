import { useId } from "react";

import { SceneSvg, Stars, type SceneProps } from "@/features/catalog/scenes/scene-svg";

const PLANET = { x: 1150, y: 430, r: 300 };

/** A lone astronaut drifting beside a ringed violet planet. */
export function OrbitScene({ frame }: SceneProps) {
  const id = useId();
  const space = `${id}-space`;
  const planet = `${id}-planet`;
  const clip = `${id}-clip`;
  const blur = `${id}-blur`;

  return (
    <SceneSvg frame={frame} focusX={900}>
      <defs>
        <radialGradient id={space} cx="1150" cy="420" r="1100" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#2A1B6E" />
          <stop offset="0.6" stopColor="#0E0A2A" />
          <stop offset="1" stopColor="#05040F" />
        </radialGradient>
        <radialGradient id={planet} cx="1040" cy="300" r="460" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#E4DCFF" />
          <stop offset="0.3" stopColor="#9B85FF" />
          <stop offset="0.75" stopColor="#3A2590" />
          <stop offset="1" stopColor="#140D3A" />
        </radialGradient>
        <clipPath id={clip}>
          <circle cx={PLANET.x} cy={PLANET.y} r={PLANET.r} />
        </clipPath>
        <filter id={blur} x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="40" />
        </filter>
      </defs>

      <rect width="1600" height="900" fill={`url(#${space})`} />
      <ellipse
        cx="380"
        cy="220"
        rx="360"
        ry="140"
        fill="#7B61FF"
        opacity="0.22"
        filter={`url(#${blur})`}
      />
      <Stars count={80} seed={5} color="#E4DCFF" />

      <g transform={`rotate(-14 ${PLANET.x} ${PLANET.y})`}>
        <path
          d="M600 430 A550 96 0 0 1 1700 430"
          fill="none"
          stroke="#B9A8FF"
          strokeWidth="16"
          opacity="0.35"
        />
      </g>
      <circle
        cx={PLANET.x}
        cy={PLANET.y}
        r={PLANET.r + 18}
        fill="#9B85FF"
        opacity="0.18"
        filter={`url(#${blur})`}
      />
      <circle cx={PLANET.x} cy={PLANET.y} r={PLANET.r} fill={`url(#${planet})`} />
      <g clipPath={`url(#${clip})`}>
        <g className="animate-drift" fill="#2A1B6E">
          <ellipse cx="1150" cy="330" rx="420" ry="16" opacity="0.35" />
          <ellipse cx="1120" cy="420" rx="420" ry="26" opacity="0.25" />
          <ellipse cx="1180" cy="520" rx="420" ry="12" opacity="0.4" />
        </g>
      </g>
      <g transform={`rotate(-14 ${PLANET.x} ${PLANET.y})`}>
        <path
          d="M600 430 A550 96 0 0 0 1700 430"
          fill="none"
          stroke="#D9CEFF"
          strokeWidth="16"
          opacity="0.65"
        />
      </g>

      <g fill="#1C1640" stroke="#6E5BD6" strokeWidth="2">
        <rect x="430" y="270" width="90" height="34" rx="6" />
        <rect x="350" y="280" width="70" height="14" />
        <rect x="530" y="280" width="70" height="14" />
      </g>
      <path
        d="M520 300 Q640 460 770 520"
        fill="none"
        stroke="#CFC4FF"
        strokeWidth="2"
        opacity="0.5"
        strokeDasharray="6 8"
      />

      <g className="animate-float" style={{ transformOrigin: "780px 540px" }}>
        <g fill="#0A0820" stroke="#9B85FF" strokeWidth="2">
          <rect x="752" y="514" width="16" height="44" rx="5" />
          <rect x="764" y="510" width="40" height="54" rx="15" />
          <path d="M770 560 L758 600 M796 560 L808 600" strokeWidth="12" strokeLinecap="round" />
          <path d="M768 526 L742 548 M800 526 L828 506" strokeWidth="10" strokeLinecap="round" />
          <circle cx="784" cy="492" r="22" />
        </g>
        <ellipse cx="789" cy="490" rx="12" ry="9" fill="#E4DCFF" opacity="0.85" />
      </g>
    </SceneSvg>
  );
}
