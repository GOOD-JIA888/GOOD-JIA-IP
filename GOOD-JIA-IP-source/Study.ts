import {
  Group,
  Mesh,
  SkinnedMesh,
  BufferGeometry,
  TorusGeometry,
  BoxGeometry,
  MeshStandardMaterial,
  Points,
  PointsMaterial,
  Float32BufferAttribute,
  Vector3,
  Color,
} from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { MeshSurfaceSampler } from "three/examples/jsm/math/MeshSurfaceSampler.js";
function compass() {
  const mobile = innerWidth < 760,
    r = 0.561,
    h = 0.527,
    wire = mobile ? 0.0026 : 0.00185,
    edge = mobile ? 0.0043 : 0.0031;
  const parts: import("three").BufferGeometry[] = [
    new TorusGeometry(r, wire, 8, 288).translate(0, 0.54, 0.303),
  ];
  for (const s of [-1, 1]) {
    parts.push(
      new BoxGeometry(2 * h, edge, 0.003).translate(0, 0.501 + s * h, 0.295),
    );
    parts.push(
      new BoxGeometry(edge, 2 * h, 0.003).translate(s * h, 0.501, 0.295),
    );
  }
  const g = mergeGeometries(parts);
  parts.forEach((p) => p.dispose());
  return g;
}
export function prepareStudy(scene: Group) {
  if (!scene.getObjectByName("Marionette")) return;
  scene.updateMatrixWorld(true);
  const fragments: BufferGeometry[] = [];
  scene.traverse((o) => {
    if (!(o instanceof SkinnedMesh)) return;
    if (o.material.map) o.material.map.anisotropy = 4;
    const src = o.geometry,
      geo = new BufferGeometry();
    const p = src.attributes.position.clone();
    geo.setAttribute("position", p);
    geo.setIndex(src.index);
    const joints = src.attributes.skinIndex;
    const v = new Vector3();
    for (let i = 0; i < p.count; i++) {
      const name = o.skeleton.bones[joints.getX(i)].name;
      v.fromBufferAttribute(p, i).applyMatrix4(o.matrixWorld);
      const side = Math.sign(v.x),
        arm = /Arm|Forearm|Hand/.test(name),
        leg = /Thigh|Shin|Foot/.test(name);
      if (arm || leg) {
        const a = arm ? 0.72 : 0.59,
          cx = arm ? 0.094 : 0.06,
          cy = arm ? 0.539 : 0.301;
        const x = Math.abs(v.x) - cx,
          y = v.y - cy;
        v.x = side * (cx + x * Math.cos(a) - y * Math.sin(a));
        v.y = cy + x * Math.sin(a) + y * Math.cos(a);
      }
      p.setXYZ(i, v.x, v.y, v.z - 0.334);
    }
    fragments.push(geo);
  });
  const cloud = mergeGeometries(fragments);
  const surface = new Mesh(cloud, new MeshStandardMaterial());
  const sampler = new MeshSurfaceSampler(surface).build();
  const v = new Vector3(),
    pos: number[] = [],
    colors: number[] = [],
    mobile = innerWidth < 760;
  const tint = new Color();
  for (let i = 0; i < (mobile ? 31000 : 59000); i++) {
    sampler.sample(v);
    pos.push(v.x, v.y, v.z);
    const c = tint.set(i % 5 === 0 ? 0xffefd1 : 0xe99b5d).multiplyScalar(
      0.45 + Math.random() * 0.61,
    );
    colors.push(c.r, c.g, c.b);
  }
  surface.material.dispose();
  cloud.dispose();
  fragments.forEach((g) => g.dispose());
  const data = new BufferGeometry();
  data.setAttribute("position", new Float32BufferAttribute(pos, 3));
  data.setAttribute("color", new Float32BufferAttribute(colors, 3));
  const echo = new Points(
    data,
    new PointsMaterial({
      vertexColors: true,
      size: mobile ? 2.1 : 2.8,
      sizeAttenuation: false,
      transparent: true,
      opacity: 0.31,
      depthWrite: false,
    }),
  );
  // Gaussian falloff keeps the halo soft while narrowing the bright core.
  const drift={value:0}
  echo.userData.drift=drift
  echo.material.onBeforeCompile = shader => {
    shader.uniforms.drift=drift
    shader.vertexShader='uniform float drift;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      float seed=dot(position,vec3(723.,537.,431.));
      float phase=drift*1.55+position.y*17.+position.x*9.;
      transformed.xy+=.004*vec2(sin(phase+seed),cos(phase*.73+seed))+.003*vec2(cos(phase),sin(phase));
      vColor.rgb*=.94+.32*sin(phase+seed);
    `)
    shader.fragmentShader = shader.fragmentShader.replace("#include <opaque_fragment>", `
      vec2 offsetFromCenter = gl_PointCoord - vec2(0.5);
      diffuseColor.a *= exp(-14.0 * dot(offsetFromCenter, offsetFromCenter));
      #include <opaque_fragment>
    `);
  };
  echo.name = "Study";
  echo.raycast = () => {};
  const frame = new Mesh(
    compass().scale(1, 1, -1).translate(0, 0, -0.2),
    new MeshStandardMaterial({
      color: 0xf0bf85,
      metalness: 0.63,
      roughness: 0.35,
      side: 2,
    }),
  );
  frame.userData.drift=drift
  frame.material.onBeforeCompile=shader=>{
    shader.uniforms.drift=drift
    shader.vertexShader='uniform float drift; varying float sweep;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      vec2 centered=position.xy-vec2(0.,.52);
      float phase=atan(centered.y,centered.x)-drift*.56;
      sweep=pow(max(0.,cos(phase)),18.);
      transformed.xy+=centered*.008*sin(drift*1.13);
      transformed.z+=.016*centered.x*sin(drift*.79);
    `)
    shader.fragmentShader='varying float sweep;\n'+shader.fragmentShader.replace('#include <opaque_fragment>','outgoingLight+=vec3(.56,.33,.13)*sweep;\n#include <opaque_fragment>')
  }
  frame.name = "Compass";
  frame.raycast = () => {};
  scene.add(echo, frame);
}

