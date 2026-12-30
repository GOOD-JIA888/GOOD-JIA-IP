import {hoop} from "./Hoop"
import { MeshoptDecoder } from "three/examples/jsm/libs/meshopt_decoder.module.js";
import { prepareStudy } from "./Study";
import { useEffect, useState } from "react";
import {
  GLTFLoader,
  type GLTF,
} from "three/examples/jsm/loaders/GLTFLoader.js";
import { prepareDao } from "./DaoRig";
import { Mesh, Texture, Points } from "three";
import Controller from "./CharacterController";

import type { Options } from "./CharacterViewer";

function release(asset: GLTF) {
  asset.scene.traverse((o) => {
    if (o instanceof Points) {
      o.geometry.dispose();
      o.material.dispose();
      return;
    }
    if (!(o instanceof Mesh)) return;
    o.geometry.dispose();
    for (const m of [o.material].flat()) {
      for (const t of Object.values(m))
        if (t instanceof Texture) {
          t.dispose();
          if (
            typeof ImageBitmap !== "undefined" &&
            t.image instanceof ImageBitmap
          )
            t.image.close();
        }
      m.dispose();
    }
    if ("skeleton" in o) (o as import("three").SkinnedMesh).skeleton.dispose();
  });
}
export default function CharacterModel({
  progress,
  ...props
}: Options & { progress: (n: number) => void }) {
  const src = props.src || "/models/character.glb";
  const [asset, set] = useState<GLTF>(),
    [error, fail] = useState<Error>();
  useEffect(() => {
    let dead = false,
      current: GLTF | undefined;
    async function load() {
      const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
      if (/\.vrm($|[?#])/i.test(src)) {
        const { VRMLoaderPlugin, VRMUtils } = await import("@pixiv/three-vrm");
        if (dead) return;
        loader.register((p) => new VRMLoaderPlugin(p));
        current = await loader.loadAsync(src, report);
        if (current.userData.vrm) VRMUtils.rotateVRM0(current.userData.vrm);
      } else current = await loader.loadAsync(src, report);
      if (!dead) hoop(current.scene)
      if (!dead && src.endsWith("painter.glb")) {
        const { easel } = await import("./Painter");
        if (!dead) await easel(current.scene);
      }
      if (dead) release(current);
      else {
        prepareStudy(current.scene);
        current.scene.traverse((o) => {
          if (o instanceof Mesh) {
            prepareDao(o);
            if (o.material.name === 'Portrait' && o.material.map) {
              o.material.map.anisotropy = 4;
            }
          }
        });
        set(current);
        progress(101);
        requestAnimationFrame(()=>requestAnimationFrame(()=>{if(!dead)props.onReady?.()}));
      }
    }
    function report(e: ProgressEvent) {
      if (!dead && e.total) progress(Math.round((100 * e.loaded) / e.total));
    }
    load().catch((e) => {
      if(!dead)props.onFailure?.();
      if (!dead) fail(new Error(String(e)));
    });
    return () => {
      dead = true;
      if (current) release(current);
    };
  }, [src]);
  if (error) throw error;
  return asset ? (
    <Controller
      {...props}
      clips={asset.animations}
      scene={asset.scene}
      vrm={asset.userData.vrm}
    />
  ) : null;
}
