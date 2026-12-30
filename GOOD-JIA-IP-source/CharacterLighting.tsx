import { useLayoutEffect } from "react";
import { useThree } from "@react-three/fiber";
import { PMREMGenerator } from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
export default function CharacterLighting({ lit }: { lit?: boolean }) {
  const { scene, gl } = useThree();
  useLayoutEffect(() => {
    const room = new RoomEnvironment(),
      gen = new PMREMGenerator(gl);
    const target = gen.fromScene(room, 0.035);
    const old = scene.environment,
      strength = scene.environmentIntensity;
    scene.environment = target.texture;
    scene.environmentIntensity = 0.39;
    room.dispose();
    gen.dispose();
    return () => {
      scene.environment = old;
      scene.environmentIntensity = strength;
      target.dispose();
    };
  }, [gl, scene]);
  return (
    <>
      <hemisphereLight args={["#fff7ee", "#9e7766", 0.53]} />
      <directionalLight
        castShadow={false}
        shadow-mapSize={[1024, 1024]}
        shadow-camera-left={-2.4}
        shadow-camera-right={2.4}
        shadow-camera-bottom={-2.4}
        shadow-camera-top={2.4}
        shadow-normalBias={0.012}
        shadow-bias={-0.00018}
        position={[-3, 5, 4]}
        intensity={1.42}
        color="#fff0dc"
      />
      <directionalLight position={[4, 1, 2]} intensity={0.24} color="#eee4d8" />
      <directionalLight
        position={[2, 4, -3]}
        intensity={lit ? 1.45 : 0}
        color="#ffcd86"
      />
    </>
  );
}


