import {ritual} from "./ritual";
import {
  AnimationClip,
  AnimationMixer,
  LoopOnce,
  Quaternion,
  Euler,
} from "three";
import { useMemo, useRef, useEffect } from "react";
import { useFrame } from "@react-three/fiber";
import { Box3, Group, MathUtils, Vector3, Mesh } from "three";
import type { VRM } from "@pixiv/three-vrm";
import type { Options } from "./CharacterViewer";
import { blinkClock } from "./CharacterAnimations";

export default function CharacterController({
  scene,
  clips,
  vrm,
  ghost = true,
  size = 1,
  position = [0, 0, 0],
  motion = 1,
  expression = {},
}: Options & { scene: Group; clips: AnimationClip[]; vrm?: VRM }) {

  const root = useRef<Group>(null),
    hover = useRef(false),
    light = useRef<import("three").PointLight>(null);
  const state = useMemo(() => {
    const box = new Box3().setFromObject(scene),
      dims = box.getSize(new Vector3());
    const head =
      vrm?.humanoid.getNormalizedBoneNode("head") ||
      scene.getObjectByName("Head");
    const eyes = ["EyeL", "EyeR"].map((name, i) => {
      const node =
        vrm?.humanoid.getNormalizedBoneNode(i ? "rightEye" : "leftEye") ||
        scene.getObjectByName(name);
      return (
        node && {
          node,
          p: node.position.clone(),
          s: node.scale.clone(),
          r: node.rotation.clone(),
        }
      );
    });
    // Leaf and raised veins are separate primitives bound to the same pelvis.
    const leaves: {position:Mesh["geometry"]["attributes"][string],rest:Float32Array}[]=[]
    scene.traverse(o=>{
      if(o instanceof Mesh && /^(Enamel leaf|Vein)$/.test(o.material.name)){
        const position=o.geometry.attributes.position
        leaves.push({position,rest:new Float32Array(position.array)})
      }
    })
    const faces: Mesh[] = [];
    scene.traverse((o) => {
      if (o instanceof Mesh && o.morphTargetDictionary) faces.push(o);
    });
    const cast=ritual(scene) ?? scene.userData.paint;
    const mixer = new AnimationMixer(scene);
    const clip = clips.find((c) => c.name === "Wave");
    const wave = clip ? mixer.clipAction(clip).setLoop(LoopOnce, 1) : null;
    return {
      mixer, cast, leaves, leafActive:false,
      wave,
      bind: head?.quaternion.clone(),
      look: new Quaternion(),
      angles: new Euler(),
      echo: scene.getObjectByName("Study"),
      head,
      r: head?.rotation.clone(),
      eyes,
      faces,
      center: box.getCenter(new Vector3()).negate(),
      dims,
      x: 0,
      y: 0,
      t: 0,
      blink: blinkClock(),

      touch: -10,
    };
  }, [scene, vrm]);
  useEffect(
    () => () => {
      state.mixer.stopAllAction();
      state.mixer.uncacheRoot(scene);
    },
    [state, scene],
  );
  useFrame(({ pointer, camera }, delta) => {
    const dt = Math.min(0.10, delta),
      a = MathUtils.clamp(motion, 0, 1);
    const damp = (v: number, target: number) =>
      MathUtils.damp(v, target, 5, dt);
    const s = state;
    s.t += dt;
    if (s.echo) {
      s.echo.visible = ghost;
      s.echo.userData.drift.value=s.t*a;
      (
        s.echo as import("three").Points<
          import("three").BufferGeometry,
          import("three").PointsMaterial
        >
      ).material.opacity = 0.31 + 0.028 * a * Math.sin(s.t * 1.6);
      s.echo.position.y = 0.005 * a * Math.sin(s.t * 1.3);
      s.echo.rotation.y = s.x * 0.019;
    }
    s.x = damp(s.x, pointer.x * a);
    s.y = damp(s.y, pointer.y * a);
    if (s.head && s.bind && !vrm) s.head.quaternion.copy(s.bind);
    s.mixer.update(dt);
    const playing = !!s.wave?.isRunning();
    const duration=s.wave?.getClip().duration ?? 3.4
    const age=s.wave ? (playing ? s.wave.time : duration) : s.t-s.touch
    const phase=Math.min(1,age/duration)
    const pulse=a*Math.sin(Math.PI*phase)**2
    const beat=Math.sin(2*Math.PI*(age-.25))
    if(s.leafActive){
      // The wrists are offset by 0.245 s per joint, in clip time.
      const env=playing ? a*Math.sin(Math.PI*phase)**1.4 : 0
      const angle=.16*env*Math.sin(2*Math.PI*(age-.57)/.98),k=1+.13*env
      const c=k*Math.cos(angle),v=k*Math.sin(angle)
      for(const {position,rest} of s.leaves){
        for(let i=0;i<position.count;i++){
          const x=rest[3*i],y=rest[3*i+1]-.307
          position.setXYZ(i,x*c-y*v,.307+x*v+y*c,rest[3*i+2]+env*.004)
        }
        position.needsUpdate=true
      }
      if(!playing)s.leafActive=false
    }
    s.cast?.(s.t,age,a)
    const b = s.blink(s.t) * a;
    const body = root.current!;
    body.rotation.z = 0.003 * a * Math.sin(s.t * 0.87);
    body.position.y = damp(
      body.position.y,
      a *
        (pulse * (0.019 + 0.012 * beat) +
          0.022 * Math.sin(s.t * 1.65) +
          0.13 * Math.min(1, window.scrollY / innerHeight)),
    );
    const aspect = "aspect" in camera ? Number(camera.aspect) : 1;
    body.scale.setScalar(
      size *
        Math.min(
          (s.echo ? 3.58 : 3.04) / s.dims.y,
          ((s.echo ? 3.77 : s.cast && !scene.userData.paint ? 3.04 : 3.24) * aspect) / s.dims.x,
        ),
    );

    light.current!.intensity = damp(
      light.current!.intensity,
      hover.current ? 1.8 : 0,
    );
    if (s.head && (s.wave || s.cast)) {
      const follow = playing ? 1 - pulse * 0.83 : 1;
      s.angles.set(-s.y * (s.cast ? .04 : .095) * follow, s.x * (s.cast ? .045 : .15) * follow, 0);
      s.head.quaternion.multiply(s.look.setFromEuler(s.angles));
    } else if (s.head && s.r) {
      s.head.rotation.y = s.r.y + s.x * 0.19;
      s.head.rotation.x = s.r.x - s.y * 0.1;
    }
    for (const eye of s.eyes) {
      if (!eye) continue;
      const { node, p, r } = eye;
      if (vrm || "isBone" in node) {
        node.rotation.y = r.y + s.x * 0.14;
        node.rotation.x = r.x - s.y * 0.09;
      } else {
        node.position.x = p.x + s.x * s.dims.y * 0.009;
        node.position.y = p.y + s.y * s.dims.y * 0.006;
        node.scale.y = eye.s.y * (1 - 0.94 * b);
      }
    }
    for (const mesh of s.faces) {
      const m = mesh.morphTargetInfluences,
        keys = mesh.morphTargetDictionary;
      if (!m || !keys || keys.jawClose === undefined) continue;
      m[keys.jawClose] = MathUtils.clamp(
        0.78 - 0.28 * a * Math.sin(2.4 * s.t) - pulse * (0.64 - 0.25 * beat),
        0,
        1,
      );
      m[keys.browLift] =
        0.12 * a * (1 + Math.sin(s.t * 1.86)) + pulse * (0.48 + 0.24 * beat);
      m[keys.gazeRight] = s.x;
      m[keys.gazeUp] = s.y;
    }
    for (const [name, value] of Object.entries({ blink: b, ...expression })) {
      const v = MathUtils.clamp(value, 0, 1);
      vrm?.expressionManager?.setValue(name, v);
      if (!vrm)
        for (const mesh of s.faces) {
          const i = mesh.morphTargetDictionary?.[name];
          if (i !== undefined && mesh.morphTargetInfluences)
            mesh.morphTargetInfluences[i] = v;
        }
    }
    vrm?.update(dt * a);
  });
  return (
    <group position={position}>
      <pointLight
        ref={light}
        position={[1, 1, 2]}
        color="#ffe5c7"
        intensity={0}
      />
      <group
        ref={root}
        onClick={(e) => {
          if(state.cast && e.delta<5 && motion>0)state.touch=state.t;
          if (
            e.delta < 5 &&
            motion > 0 &&
            state.wave &&
            !state.wave.isRunning()
          ) {
            state.touch = state.t;
            state.leafActive=true;
            state.wave.reset().setEffectiveTimeScale(1.18).play();
          }
        }}
        onPointerOver={() => (hover.current = true)}
        onPointerOut={() => (hover.current = false)}
      >
        <group position={state.center}>
          <primitive object={scene} />

        </group>
      </group>
    </group>
  );
}

