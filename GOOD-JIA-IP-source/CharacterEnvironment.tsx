import {useRef,useLayoutEffect, type ComponentRef} from "react";
import { OrbitControls, Sparkles } from "@react-three/drei";
import Lighting from "./CharacterLighting";
export default function CharacterEnvironment({
  paused, low,
  lit,
}: {
  paused?:boolean; low: boolean;
  lit?: boolean;
}) {
  const orbit=useRef<ComponentRef<typeof OrbitControls>>(null)
  useLayoutEffect(()=>{if(paused)orbit.current?.reset()},[paused])
  return (
    <>
      <Lighting lit={lit} />
      <Sparkles
        count={low ? 12 : 45}
        scale={[6, 4, 2]}
        color="#607a96"
        size={2}
        opacity={0.35}
        speed={0.12}
      />
      <OrbitControls ref={orbit}
        enablePan={false}
        enableDamping
        minDistance={12}
        maxDistance={36}
        minPolarAngle={1}
        maxPolarAngle={2}
        rotateSpeed={0.55}
      />
    </>
  );
}

