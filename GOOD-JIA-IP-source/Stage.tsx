import Environment from "./CharacterEnvironment";
import { Canvas } from "@react-three/fiber";
import { Suspense, useState, useEffect } from "react";
import CharacterModel from "./CharacterModel";
import Loading from "./CharacterLoading";
import Fallback from "./CharacterFallback";
import type { Options } from "./CharacterViewer";
export default function Stage({
  active,
  ...options
}: Options & { active: boolean }) {
  const low = innerWidth < 760 || navigator.hardwareConcurrency <= 4;
  const [percent, progress] = useState(0);
  useEffect(()=>progress(0),[options.src]);
  return (
    <>
      <Canvas
        camera={{ position: [0, 0, 23], fov: 10.4 }}
        dpr={[1, low ? 1.2 : 1.65]}
        shadows={false}
        gl={{ antialias: true }}
        onCreated={({ gl }) => {
          gl.transmissionResolutionScale = low ? 0.35 : 0.65;
        }}
        frameloop={active ? "always" : "never"}
        fallback={<Fallback />}
      >
        <Environment paused={options.paused} low={low} lit={options.lit} />
        <Suspense fallback={null}>
          <CharacterModel key={options.src || "toy"}
            progress={progress}
            {...options}
            src={
              options.src ||
              "/models/" +
                "maple" +
                (low ? "-mobile" : "") +
                ".glb"
            }
          />
        </Suspense>
      </Canvas>
      {percent <= 100 && <Loading percent={percent} />}
    </>
  );
}



