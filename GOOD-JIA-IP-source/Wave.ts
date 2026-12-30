import { Mesh, MathUtils, BufferAttribute } from "three";

// Cumulative rotations about the shoulder, elbow and wrist in the rest pose.
export function armRig(mesh: Mesh) {
  const g = mesh.geometry,
    p = g.attributes.position,
    n = g.attributes.normal;
  const rest = p.array.slice(),
    normals = n.array.slice();
  const joints = [0.094, 0.195, 0.275];
  const rows: { i: number; side: number; weights: number[] }[] = [];
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i),
      u = Math.abs(x),
      y = p.getY(i);
    if (u < 0.078 || y < 0.475 || y > 0.595) continue;
    const weights = joints.map((j, k) =>
      MathUtils.smoothstep(u, j - (k ? 0.012 : 0.016), j + (k ? 0.012 : 0.016)),
    );
    rows.push({ i, side: x > 0 ? 1 : 0, weights });
  }
  g.setAttribute("bindPosition", new BufferAttribute(rest, 3));
  let active = false;
  return (t: number, strength: number) => {
    if (t >= 2.7 && !active) return;
    active = t < 2.7;
    const transforms = [0, 1].map((side) => {
      let theta = 0,
        tx = 0,
        ty = 0;
      return joints.map((joint, k) => {
        const delay = (side ? 2 - k : 3 + k) * 0.162;
        const phase = MathUtils.clamp((t - delay) / 1.78, 0, 1);
        const a =
          Math.sin(Math.PI * phase) ** 2 *
          Math.sin(phase * 3 * Math.PI - 0.65) *
          strength;
        const before = theta;
        theta += a * [0.52, 0.79, 0.66][k];
        tx += joint * (Math.cos(before) - Math.cos(theta));
        ty += joint * (Math.sin(before) - Math.sin(theta));
        return { c: Math.cos(theta), s: Math.sin(theta), tx, ty };
      });
    });
    for (const { i, side, weights } of rows) {
      const j = 3 * i,
        sign = side ? 1 : -1,
        x = sign * rest[j],
        y = rest[j + 1] - 0.539;
      let X = x,
        Y = y,
        C = 1,
        S = 0;
      for (let k = 0; k < 3; k++) {
        const w = weights[k] - (weights[k + 1] || 0);
        if (!w) continue;
        const { c, s, tx, ty } = transforms[side][k];
        X += w * (c * x - s * y + tx - x);
        Y += w * (s * x + c * y + ty - y);
        C += w * (c - 1);
        S += w * s;
      }
      p.setXY(i, sign * X, 0.539 + Y);
      n.setXY(
        i,
        C * normals[j] - sign * S * normals[j + 1],
        sign * S * normals[j] + C * normals[j + 1],
      );
    }
    p.needsUpdate = true;
    n.needsUpdate = true;
  };
}
