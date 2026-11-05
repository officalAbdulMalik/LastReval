import { GlassCrownScene } from "@/features/catalog/scenes/glass-crown-scene";
import { LandscapeScene } from "@/features/catalog/scenes/landscape-scene";
import { LanternKeeperScene } from "@/features/catalog/scenes/lantern-keeper-scene";
import { NeonRainScene } from "@/features/catalog/scenes/neon-rain-scene";
import { OrbitScene } from "@/features/catalog/scenes/orbit-scene";
import type { SceneFrame } from "@/features/catalog/scenes/scene-svg";
import type { ShowArt } from "@/features/catalog/types";

type ShowSceneProps = {
  art: ShowArt;
  frame: SceneFrame;
};

export function ShowScene({ art, frame }: ShowSceneProps) {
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
