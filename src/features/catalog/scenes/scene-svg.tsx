import type { ReactNode } from "react";

/** Every scene is drawn on a 1600×900 canvas. */
export const SCENE_WIDTH = 1600;
export const SCENE_HEIGHT = 900;
/** A tall (2:3) poster crops a 600px-wide window around the scene's subject. */
const TALL_WIDTH = 600;

export type SceneFrame = "wide" | "tall";

export type SceneProps = {
  frame: SceneFrame;
};

type SceneSvgProps = {
  frame: SceneFrame;
  /** X coordinate of the subject, kept centered when cropped to a tall poster. */
  focusX: number;
  children: ReactNode;
};

export function SceneSvg({ frame, focusX, children }: SceneSvgProps) {
  const left = Math.min(Math.max(focusX - TALL_WIDTH / 2, 0), SCENE_WIDTH - TALL_WIDTH);
  const viewBox =
    frame === "wide"
      ? `0 0 ${SCENE_WIDTH} ${SCENE_HEIGHT}`
      : `${left} 0 ${TALL_WIDTH} ${SCENE_HEIGHT}`;

  return (
    <svg
      viewBox={viewBox}
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
      className="scene absolute inset-0 size-full"
    >
      {children}
    </svg>
  );
}

export type Point = { x: number; y: number; r: number };

/** Deterministic scatter (stars, dust, rain) so server and client render identically. */
export function scatter(count: number, seed: number, maxY = SCENE_HEIGHT): Point[] {
  return Array.from({ length: count }, (_, i) => ({
    x: (i * 211 * seed + 37) % SCENE_WIDTH,
    y: (i * 97 * seed + 11) % maxY,
    r: 1 + ((i * seed) % 3) * 0.6,
  }));
}

type StarsProps = {
  count: number;
  seed: number;
  maxY?: number;
  color: string;
};

export function Stars({ count, seed, maxY, color }: StarsProps) {
  return (
    <g fill={color}>
      {scatter(count, seed, maxY).map((star, i) => (
        <circle
          key={i}
          cx={star.x}
          cy={star.y}
          r={star.r}
          className={i % 3 === 0 ? "animate-twinkle" : i % 3 === 1 ? "animate-twinkle-slow" : ""}
        />
      ))}
    </g>
  );
}
