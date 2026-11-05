import { useId } from "react";

import { SceneSvg, Stars, type SceneProps } from "@/features/catalog/scenes/scene-svg";

const LAMP = { x: 1180, y: 271 };

/** A lighthouse keeper on a cliff at sunset, the lighthouse beam sweeping the sea. */
export function LanternKeeperScene({ frame }: SceneProps) {
  const id = useId();
  const sky = `${id}-sky`;
  const sun = `${id}-sun`;
  const sea = `${id}-sea`;
  const beam = `${id}-beam`;
  const blur = `${id}-blur`;

  return (
    <SceneSvg frame={frame} focusX={1150}>
      <defs>
        <linearGradient id={sky} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#0B1024" />
          <stop offset="0.42" stopColor="#3B2A3A" />
          <stop offset="0.64" stopColor="#B9713A" />
          <stop offset="0.72" stopColor="#E9C77A" />
        </linearGradient>
        <radialGradient id={sun} cx="1350" cy="620" r="560" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#FFF3D0" stopOpacity="0.95" />
          <stop offset="0.22" stopColor="#F2B04A" stopOpacity="0.55" />
          <stop offset="1" stopColor="#F2B04A" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={sea} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#3A2A36" />
          <stop offset="1" stopColor="#07070A" />
        </linearGradient>
        <linearGradient id={beam} x1="1" y1="0" x2="0" y2="0">
          <stop offset="0" stopColor="#FFE7A8" stopOpacity="0.75" />
          <stop offset="1" stopColor="#FFE7A8" stopOpacity="0" />
        </linearGradient>
        <filter id={blur} x="-100%" y="-100%" width="300%" height="300%">
          <feGaussianBlur stdDeviation="18" />
        </filter>
      </defs>

      <rect width="1600" height="900" fill={`url(#${sky})`} />
      <Stars count={28} seed={3} maxY={300} color="#FFF3D0" />
      <rect width="1600" height="900" fill={`url(#${sun})`} />
      <circle cx="1350" cy="626" r="50" fill="#FFE7A8" />

      <g className="animate-drift" fill="#F6D9A0">
        <ellipse cx="460" cy="400" rx="300" ry="12" opacity="0.22" />
        <ellipse cx="900" cy="450" rx="340" ry="9" opacity="0.18" />
        <ellipse cx="1240" cy="500" rx="220" ry="7" opacity="0.3" />
      </g>

      <path
        d="M0 610 L160 570 L340 600 L520 550 L720 595 L900 560 L1040 590 L1600 610 L1600 650 L0 650 Z"
        fill="#2A1F2E"
      />
      <rect y="640" width="1600" height="260" fill={`url(#${sea})`} />
      <g className="animate-glow" fill="#F2B04A">
        <ellipse cx="1350" cy="668" rx="130" ry="5" />
        <ellipse cx="1335" cy="700" rx="95" ry="4" />
        <ellipse cx="1362" cy="734" rx="150" ry="5" />
        <ellipse cx="1342" cy="776" rx="70" ry="3" />
      </g>

      <g className="animate-beam" style={{ transformOrigin: `${LAMP.x}px ${LAMP.y}px` }}>
        <polygon
          points={`${LAMP.x},${LAMP.y} -400,110 -400,430`}
          fill={`url(#${beam})`}
          opacity="0.55"
        />
      </g>

      <path
        d="M760 900 L760 650 Q820 606 900 600 L1010 594 Q1060 566 1120 576 L1260 582 Q1380 594 1460 644 L1600 664 L1600 900 Z"
        fill="#07070A"
      />

      <g fill="#12121A">
        <polygon points="1150,582 1210,582 1198,300 1162,300" />
        <rect x="1150" y="292" width="60" height="10" fill="#0B0B10" />
        <polygon points="1158,254 1202,254 1180,226" fill="#0B0B10" />
      </g>
      <g fill="#1E1E2A">
        <polygon points="1157,505 1203,505 1201,474 1159,474" />
        <polygon points="1161,405 1199,405 1198,376 1162,376" />
      </g>
      <circle
        cx={LAMP.x}
        cy={LAMP.y}
        r="60"
        fill="#FFE7A8"
        opacity="0.6"
        filter={`url(#${blur})`}
        className="animate-glow"
      />
      <rect x="1164" y="254" width="32" height="38" fill="#FFE7A8" />

      <g fill="#05060A">
        <circle cx="1062" cy="494" r="13" />
        <path d="M1046 590 L1050 522 Q1052 508 1062 507 Q1072 508 1075 522 L1084 590 Z" />
        <path d="M1050 498 Q1046 516 1044 540 L1052 530 Z" />
      </g>
      <path d="M1072 528 L1090 552" stroke="#05060A" strokeWidth="6" strokeLinecap="round" />
      <circle
        cx="1092"
        cy="560"
        r="26"
        fill="#FFD27A"
        opacity="0.8"
        filter={`url(#${blur})`}
        className="animate-glow"
      />
      <rect x="1087" y="552" width="10" height="15" rx="2" fill="#FFD27A" />
    </SceneSvg>
  );
}
