import Image from "next/image";

import { GlassCrownScene } from "@/features/catalog/scenes/glass-crown-scene";
import { LandscapeScene } from "@/features/catalog/scenes/landscape-scene";
import { LanternKeeperScene } from "@/features/catalog/scenes/lantern-keeper-scene";
import { NeonRainScene } from "@/features/catalog/scenes/neon-rain-scene";
import { OrbitScene } from "@/features/catalog/scenes/orbit-scene";
import type { SceneFrame } from "@/features/catalog/scenes/scene-svg";
import type { ShowArt } from "@/features/catalog/types";
import { bunnyConfig } from "@/lib/env";

type ShowSceneProps = {
  art: ShowArt;
  frame: SceneFrame;
  /** Uploaded backdrop; when set it replaces the drawn artwork. */
  imageUrl?: string;
};

// Wide frames span the viewport; tall frames are poster-sized.
const IMAGE_SIZES = { wide: "100vw", tall: "(min-width: 640px) 240px, 45vw" } as const;

/**
 * Bunny Stream refuses requests that carry no Referer, and the image optimiser fetches without
 * one, so video thumbnails load straight from the CDN in the browser instead.
 */
function isStreamThumbnail(url: string): boolean {
  return bunnyConfig !== null && new URL(url).hostname === bunnyConfig.streamCdnHostname;
}

export function ShowScene({ art, frame, imageUrl }: ShowSceneProps) {
  if (imageUrl) {
    return (
      <Image
        src={imageUrl}
        alt=""
        fill
        sizes={IMAGE_SIZES[frame]}
        unoptimized={isStreamThumbnail(imageUrl)}
        className="object-cover"
      />
    );
  }

  switch (art.scene) {
    case "lantern-keeper":
      return <LanternKeeperScene frame={frame} />;
    case "neon-rain":
      return <NeonRainScene frame={frame} />;
    case "glass-crown":
      return <GlassCrownScene frame={frame} />;
    case "orbit":
      return <OrbitScene frame={frame} />;
    case "landscape":
      return <LandscapeScene frame={frame} landscape={art.landscape} palette={art.palette} />;
  }
}
