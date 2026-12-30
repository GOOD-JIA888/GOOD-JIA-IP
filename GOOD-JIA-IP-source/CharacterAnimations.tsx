export function blinkClock() {
  let next = 2 + Math.random() * 3;
  return (t: number) => {
    if (t > next + 0.21) next = t + 2.6 + Math.random() * 4;
    return Math.max(0, Math.sin((Math.PI * Math.max(0, t - next)) / 0.21)) ** 2;
  };
}
import { BufferAttribute, MathUtils, Mesh } from "three";
export function toyFace(mesh: Mesh) {
  const g = mesh.geometry,
    p = g.attributes.position;
  if (g.morphAttributes.position) return;
  g.morphTargetsRelative = true;
  g.morphAttributes.position = [
    "turn",
    "nod",
    "gazeX",
    "gazeY",
    "blink",
    "jawOpen",
    "browLift",
    "headTilt",
  ].map((name, k) => {
    const data = new Float32Array(p.count * 3);
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i),
        y = p.getY(i),
        z = p.getZ(i);
      const h = MathUtils.smoothstep(y, 0.574, 0.634),
        dy = y - 0.762;
      const eye =
        (1 -
          MathUtils.smoothstep(
            Math.hypot(Math.abs(x) - 0.042, dy * 1.12),
            0.012,
            0.023,
          )) *
        MathUtils.smoothstep(-z, 0.158, 0.19);
      const j = i * 3;
      const u = Math.abs(x);
      if (k === 5) {
        const mask =
          (1 - MathUtils.smoothstep(u, 0.021, 0.045)) *
          MathUtils.smoothstep(-z, 0.17, 0.194);
        const jaw =
          mask *
          MathUtils.smoothstep(y, 0.62, 0.663) *
          (1 - MathUtils.smoothstep(y, 0.663, 0.697));
        data[j + 1] = -0.019 * jaw;
        data[j + 2] = 0.003 * jaw;
      }
      if (k === 6) {
        const brow =
          MathUtils.smoothstep(y, 0.801, 0.811) *
          (1 - MathUtils.smoothstep(y, 0.824, 0.847)) *
          MathUtils.smoothstep(-z, 0.157, 0.191) *
          (1 - MathUtils.smoothstep(u, 0.067, 0.087));
        data[j + 1] = 0.011 * brow * (x > 0 ? 0.78 : 1);
      }
      if (k === 7) {
        data[j] = -(y - 0.616) * 0.16 * h;
        data[j + 1] = x * 0.16 * h;
      }
      if (k === 0) {
        data[j] = (z + 0.076) * 0.13 * h;
        data[j + 2] = -x * 0.13 * h;
      }
      if (k === 1) {
        data[j + 1] = (z + 0.076) * 0.085 * h;
        data[j + 2] = -(y - 0.605) * 0.085 * h;
      }
      if (k === 2) data[j] = -0.004 * eye;
      if (k === 3) data[j + 1] = 0.003 * eye;
      if (k === 4) data[j + 1] = -dy * 0.86 * eye;
    }
    const attr = new BufferAttribute(data, 3);
    attr.name = name;
    return attr;
  });
  mesh.updateMorphTargets();
}

