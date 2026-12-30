import {
  Bone,
  SkinnedMesh,
  Skeleton,
  Uint16BufferAttribute,
  MathUtils,
  BufferGeometry,
  CanvasTexture,
  CatmullRomCurve3,
  CircleGeometry,
  CylinderGeometry,
  Color,
  DoubleSide,
  Float32BufferAttribute,
  Group,
  Mesh,
  MeshStandardMaterial,
  SphereGeometry,
  SRGBColorSpace,
  TubeGeometry,
  Vector3,
} from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
type Point = [number, number, number];
const tau = 2 * Math.PI;
const skin = 0xffd5ac,
  nail = 0xffdbc0,
  gold = 0xe8af51,
  lacquer = 0x792b19,
  black = 0x16141a;
const vec = (p: Point) => new Vector3(...p);
export function costume(low: boolean) {
  const root = new Group();
  root.name = "DaoCostume";
  root.scale.setScalar(0.001);
  const batches = new Map<string, BufferGeometry[]>();
  let moving = false;
  const pelvis = new Bone();
  pelvis.name = "Pelvis";
  const bones = [pelvis];
  let partIndex = 0;
  const arm = new Bone();
  arm.name = "WhiskArm";
  arm.position.set(124, 224, 25);
  const bind = new Group();
  bind.position.set(-121, -164, -15);
  arm.add(bind);
  root.add(arm);
  function add(g: BufferGeometry, c: number, kind = "matte") {
    if (moving) kind = "arm:" + kind;
    g.userData.joint = partIndex;
    g.deleteAttribute("uv");
    if (!g.attributes.color) {
      const rgb = new Color(c),
        colors = new Float32Array(g.attributes.position.count * 3);
      for (let i = 0; i < colors.length; i += 3) rgb.toArray(colors, i);
      g.setAttribute("color", new Float32BufferAttribute(colors, 3));
    }
    if (!batches.has(kind)) batches.set(kind, []);
    batches.get(kind)!.push(g);
  }
  function ball(p: Point, s: Point, c: number, angle = 0, kind = "matte") {
    const g = new SphereGeometry(1, low ? 18 : 28, low ? 12 : 18);
    g.scale(...s)
      .rotateZ(angle)
      .translate(...p);
    add(g, c, kind);
    return g;
  }
  function rod(
    points: Point[],
    radius: number,
    c: number,
    kind = "matte",
    tip = 1,
  ) {
    const path = new CatmullRomCurve3(points.map(vec));
    const steps = points.length === 2 ? 1 : (points.length - 1) * (low ? 4 : 6);
    const sides = kind === "silk" ? (low ? 4 : 6) : low ? 10 : 16;
    const g = new TubeGeometry(path, steps, radius, sides, false);
    if (tip !== 1) {
      const a = g.attributes.position,
        v = new Vector3();
      for (let i = 0; i <= steps; i++) {
        const t = i / steps,
          q = path.getPointAt(t);
        for (let j = 0; j <= sides; j++) {
          const k = i * (sides + 1) + j;
          v.fromBufferAttribute(a, k).lerp(q, (1 - tip) * t * t);
          a.setXYZ(k, v.x, v.y, v.z);
        }
      }
    }
    add(g, c, kind);
  }
  function finger(points: Point[], r: number, showNail = true) {
    rod(points, r, skin, "skin", 0.82);
    const end = points.at(-1)!;
    ball(end, [r * 0.83, r * 0.86, r * 0.82], skin, 0, "skin");
    if (showNail)
      ball(
        [end[0], end[1] - 0.75, end[2] + r * 0.76],
        [r * 0.52, r * 0.68, 0.64],
        nail,
        0,
        "skin",
      );
  }
  // Prayer hand, two straight fingers with the thumb across the curled pair.
  ball([-28, 245, 25], [18, 14, 14], skin, 0.72, "skin");
  ball([-21, 263, 28], [20, 24, 13], skin, -0.32, "skin");
  finger(
    [
      [-23, 273, 24],
      [-24, 292, 22],
      [-25, 310, 21],
      [-26, 322, 22],
    ],
    5.45,
  );
  finger(
    [
      [-13, 272, 25],
      [-13, 292, 24],
      [-14, 307, 23],
      [-15, 318, 24],
    ],
    5.25,
  );
  finger(
    [
      [-30, 264, 26],
      [-34, 279, 31],
      [-32, 284, 36],
      [-27, 274, 41],
    ],
    5.1,
    false,
  );
  finger(
    [
      [-36, 258, 26],
      [-41, 270, 31],
      [-39, 276, 36],
      [-34, 269, 40],
    ],
    4.35,
    false,
  );
  finger(
    [
      [-7, 254, 29],
      [-5, 265, 38],
      [-12, 273, 44],
      [-22, 276, 46],
    ],
    6.4,
  );
  // Cuff surrounds the moving elbow. The old forearm is retracted inside it.
  ball([115, 221, -12], [37, 38, 42], 0xf7ab19, -0.18, "cloth");
  ball([125, 223, 17], [30, 29, 19], 0x481d12, 0.12, "cloth");
  ball([125, 223, 21], [25, 24, 16], 0x763415, 0.12, "cloth");
  moving = true;
  ball([128, 164, 24], [16, 15, 19], skin, 0.2, "skin");
  // The shaft runs through the grip, behind the four folded fingers.
  rod(
    [
      [130, 164, 27],
      [144, 164, 36],
      [153, 165, 43],
    ],
    11,
    skin,
    "skin",
  );
  ball([155, 165, 42], [19, 14, 21], skin, 0.22, "skin");
  rod(
    [
      [150, 165, 40],
      [164, 169, 51],
      [177, 176, 64],
    ],
    12,
    skin,
    "skin",
  );
  ball([179, 178, 63], [21, 19, 14], skin, 0.8, "skin");
  const h = (t: number): Point => [
    181 + 0.68 * t,
    178 + 0.733 * t,
    78 + 0.06 * t,
  ];
  rod([h(-33), h(118)], 4.4, 0x943422, "wood");
  for (const t of [-33, -28, 92, 96, 112])
    rod([h(t), h(t + 2)], 5.1, gold, "metal");
  ball(h(-33), [5, 5, 5], lacquer);
  for (let i = 0; i < 4; i++) {
    const [x, y, z] = h(i * 8.65 - 13);
    finger(
      [
        [x + 6, y - 6, z - 12],
        [x + 8, y - 7, z - 2],
        [x + 5, y - 4, z + 6],
        [x - 2, y + 2, z + 8],
      ],
      4.75,
    );
  }
  finger(
    [
      [161, 178, 62],
      [166, 189, 70],
      [174, 192, 77],
      [182, 189, 83],
    ],
    6.3,
  );
  // Turned ferrule and individually tapered horsehair locks.
  rod([h(99), h(119)], 7.6, 0x47241c, "wood");
  for (const t of [99, 103, 115, 118])
    rod([h(t), h(t + 1.7)], 8.1, gold, "metal");
  ball(h(121), [10, 10, 10], gold, 0, "metal");
  let seed = 17;
  const random = () =>
    (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296;
  const count = low ? 92 : 184;
  for (let i = 0; i < count; i++) {
    const a = i * 2.399963,
      d = Math.sqrt((i + 0.5) / count),
      x = Math.cos(a) * d + 0.08 * (random() - 0.5),
      z = Math.sin(a) * d;
    const end = 134 + random() * 29 + z * 8;
    rod(
      [
        [262 + x * 5, 266 - x * 5, 85 + z * 6],
        [281 + x * 11, 281 - x * 10, 86 + z * 14],
        [303 + x * 18, 266 + x * 7, 87 + z * 20],
        [298 + x * 21 + random() * 4, 232 + x * 7, 92 + z * 21],
        [290 + x * 17 + random() * 5, 201 + x * 4, 98 + z * 18],
        [300 + x * 12, 176 + x * 6, 104 + z * 12],
        [310 + x * 7 + random() * 5, end, 105 + z * 7],
      ],
      (low ? 2.95 : 2.13) * (0.82 + 0.35 * random()),
      [0xfff3df, 0xead5b6, 0xe1c7a6, 0xfff8eb, 0xf8e5c8][i % 5],
      "silk",
      0.035,
    );
  }
  moving = false;
  // The legs have different depth and height at the crossing. All coordinates
  // here are in millimetres in the model's rest pose.
  ball([18, 133, -35], [120, 46, 67], 0x472825, 0, "cloth");
  function sleeve(points: Point[], radii: number[], color: number, fold = 0) {
    const line = new CatmullRomCurve3(points.map(vec));
    const steps = low ? 28 : 44,
      sides = low ? 16 : 26;
    const g = new TubeGeometry(line, steps, 1, sides);
    const pos = g.attributes.position;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps,
        center = line.getPointAt(t),
        f = line.getUtoTmapping(t, 0) * (radii.length - 1);
      const j = Math.min(radii.length - 2, Math.floor(f));
      const radius = radii[j] + (radii[j + 1] - radii[j]) * (f - j);
      for (let k = 0; k <= sides; k++) {
        const ix = i * (sides + 1) + k;
        const p = new Vector3().fromBufferAttribute(pos, ix).sub(center);
        const ripple = fold * Math.sin(39 * t + p.y * 2) * Math.pow(t, 1.7);
        p.multiplyScalar(radius + ripple);
        p.y *= 0.89;
        p.add(center);
        pos.setXYZ(ix, p.x, p.y, p.z);
      }
    }
    g.computeVertexNormals();
    add(g, color, "cloth");
  }
  for (const s of [-1, 1]) {
    const high = s < 0;
    const leg = (x: number, y: number, z: number): Point => [18 + s * x, y, z];
    partIndex = bones.length;
    // Thigh bends back around the knee toward the opposite ankle.
    ball(leg(-96, 127, -5), [74, 50, 66], 0x492727, -s * 0.23, "cloth");
    const heel = high ? 169 : 151,
      depth = high ? 109 : 142;
    let parent = pelvis,
      origin = new Vector3();
    for (const [name, point] of [
      ["Hip", leg(-40, 125, -32)],
      ["Knee", leg(-121, 128, 25)],
      ["Ankle", leg(32, heel, depth - 1)],
    ] as const) {
      const bone = new Bone();
      bone.name = (high ? "Left" : "Right") + name;
      bone.position.copy(vec(point)).sub(origin);
      parent.add(bone);
      bones.push(bone);
      parent = bone;
      origin = vec(point);
    }
    partIndex++;
    sleeve(
      [
        leg(-121, 128, 10),
        leg(-120, 123, 38),
        leg(-91, high ? 117 : 112, 64),
        leg(-52, high ? 118 : 100, high ? 76 : 103),
        leg(-16, high ? 136 : 101, high ? 81 : 126),
        leg(6, heel - 16, depth - 7),
      ],
      [41, 38, 32, 28, 22, 18],
      high ? 0x512e2c : 0x392126,
      1.5,
    );
    sleeve(
      [
        leg(0, heel - 23, depth - 10),
        leg(14, heel - 10, depth - 3),
        leg(32, heel, depth - 1),
        leg(47, heel, depth - 7),
      ],
      [14, 16, 15, 6],
      0xf6eadd,
      0.85,
    );
    partIndex++;
    // The toe recedes in depth and the visible sole rolls with the ankle.
    const yaw = high ? 0.51 : 0.64,
      pitch = high ? 0.18 : 0.29,
      roll = high ? -0.34 : -0.19;
    const along = new Vector3(
      s * Math.cos(yaw) * Math.cos(pitch),
      Math.sin(pitch),
      -Math.sin(yaw) * Math.cos(pitch),
    );
    const lateral = new Vector3(s * Math.sin(yaw), 0, Math.cos(yaw));
    const up = new Vector3().crossVectors(lateral, along).multiplyScalar(s);
    const shoe = (x: number, y: number, z: number): Point =>
      vec(leg(36, heel - 4, depth - 1))
        .addScaledVector(along, x)
        .addScaledVector(up, y * Math.cos(roll) - z * Math.sin(roll))
        .addScaledVector(lateral, z * Math.cos(roll) + y * Math.sin(roll))
        .toArray();
    // Continuous shoe last with a rounded toe box, layered sole and piping.
    function last(levels: number[][], color: number) {
      const coords: number[] = [],
        indices: number[] = [],
        N = low ? 40 : 64;
      for (let i = 0; i < levels.length; i++) {
        const [height, width, length, mid, arch] = levels[i];
        for (let j = 0; j < N; j++) {
          const a = (tau * j) / N;
          const round = (x: number) =>
            Math.sign(x) * Math.pow(Math.abs(x), 0.76);
          const dx = round(Math.cos(a)),
            dz = round(Math.sin(a));
          const x = mid + length * dx,
            z = width * dz * (1 + 0.13 * dx);
          const lift = 6 * Math.pow(Math.max(0, (x - 46) / 37), 2);
          coords.push(...shoe(x, height + lift + arch * (1 - dx * dx), z));
          if (i) {
            const k = i * N + j,
              l = i * N + ((j + 1) % N);
            if (s === 1) indices.push(k - N, k, l, l, l - N, k - N);
            else indices.push(k - N, l, k, k - N, l - N, l);
          }
        }
      }
      const geo = new BufferGeometry();
      geo.setAttribute("position", new Float32BufferAttribute(coords, 3));
      geo.setIndex(indices);
      geo.computeVertexNormals();
      add(geo, color, "cloth");
    }
    last(
      [
        [-16, 0, 0, 35, 0],
        [-16, 18, 44, 35, 0],
        [-15, 21, 46, 35, 0],
        [-11, 21.4, 46.5, 35, 0],
        [-10, 20, 46, 35, 0],
        [-10, 0, 0, 35, 0],
      ],
      0xf3dfbf,
    );
    last(
      [
        [-12.8, 21.6, 46.7, 35, 0],
        [-12, 21.6, 46.7, 35, 0],
      ],
      0xab8865,
    );
    last(
      [
        [-10, 20.6, 46, 35, 0],
        [-6, 21.4, 46, 35, 1],
        [3, 21, 45.5, 35, 3],
        [9, 19, 42, 35, 5],
        [11, 14, 38, 34, 6],
        [12, 8, 27, 32, 6],
        [13, 0, 0, 30, 5],
      ],
      black,
    );
    rod(
      [
        shoe(-6, 7, 12),
        shoe(8, 11, 17),
        shoe(21, 14, 13),
        shoe(28, 17, 0),
        shoe(21, 14, -13),
        shoe(8, 11, -17),
      ],
      1.35,
      0x54453d,
      "cloth",
    );
    for (let k = 0; k < 13; k++) {
      const a = 0.46 + k * 0.177;
      const stitch = (v: number) =>
        shoe(
          35 + 45.8 * Math.cos(v),
          -7 + 5 * Math.pow(Math.max(0, Math.cos(v)), 3),
          21.25 * Math.sin(v) ** 0.76 * (1 + 0.13 * Math.cos(v)),
        );
      rod([stitch(a), stitch(a + 0.073)], 0.48, 0x867560, "cloth");
    }
  }
  partIndex = 0;
  // Thin overlapping petals with a raised keel, cupped edges and fine veins.
  ball([18, 47, -5], [151, 33, 125], 0xac4f5b, 0, "petal");
  for (let row = 0; row < 3; row++) {
    const total = [13, 14, 13][row];
    for (let i = 0; i < total; i++) {
      const a = (tau * (i + [0.05, 0, 0.49][row])) / total;
      const g = new SphereGeometry(1, low ? 20 : 32, low ? 20 : 30);
      const p = g.attributes.position,
        colors = [];
      for (let j = 0; j < p.count; j++) {
        const t = (p.getY(j) + 1) * 0.5,
          side = p.getX(j),
          thick = p.getZ(j);
        const taper = 1 - 0.75 * Math.pow(t, 2.35);
        const x = side * [57, 56, 52][row] * taper + 6 * t * t;
        const bend = Math.sin(t * Math.PI);
        const y =
          [12, 22, 36][row] +
          ([33, 68, 100][row] +
            (row === 2 ? Math.max(0, Math.cos(a)) * 15 : 0)) *
            t -
          [14, 15, 11][row] * bend -
          thick * [5, 5, 3.8][row] * taper +
          side * side * 14 +
          Math.sin(3 * a + 0.5) * t * 4;
        const r =
          [70, 83, 87][row] +
          [169, 139, 120][row] * t +
          [10, 23, 36][row] * bend +
          thick * [2.6, 4, 5][row] * taper -
          8 * side * side;
        p.setXYZ(
          j,
          18 + x * Math.cos(a) + r * Math.sin(a),
          y,
          -5 + (r * Math.cos(a) - x * Math.sin(a)) * 0.91,
        );
        const col = new Color(0x903548)
          .lerp(new Color(0xf49c9d), Math.min(1, t * 1.4))
          .lerp(new Color(0xffdfcc), t ** 2.8);
        col.multiplyScalar(
          (0.48 + 0.52 * t) *
            (1 - 0.28 * side * side) *
            (1 + 0.044 * Math.cos(31 * side) + 0.1 * Math.cos(6 * side)),
        );
        colors.push(col.r, col.g, col.b);
      }
      g.setAttribute("color", new Float32BufferAttribute(colors, 3));
      g.computeVertexNormals();
      add(g, 0, "petal");
    }
  }
  // Peachwood jian. The lenticular blade follows the diagonal across the back.
  const sword = (t: number, w = 0, d = 0): Point => [
    121 + 0.66 * t + 0.751 * w,
    338 + 0.751 * t - 0.66 * w,
    -108 + d,
  ];
  ball([49, 254, -93], [31, 15, 9], 0x5a2a12, -0.72, "wood");
  ball([5, 207, -92], [30, 14, 10], 0x5a2a12, -0.72, "wood");
  for (const t of [-79, -147]) {
    rod(
      [
        sword(t, -27, -2),
        sword(t, -17, -15),
        sword(t, 0, -17),
        sword(t, 17, -15),
        sword(t, 27, -2),
      ],
      4.6,
      0x592016,
      "wood",
    );
    ball(sword(t, 0, -21), [3.6, 3.6, 1.6], gold, 0, "metal");
  }
  const timber = 0xb34c24;
  const blade = new SphereGeometry(1, 24, 48);
  const v = blade.attributes.position,
    colors = [];
  for (let i = 0; i < v.count; i++) {
    const t = (1 - v.getY(i)) * 0.5,
      theta = ((i % 25) / 24) * tau;
    const width = Math.min(1, t * 32, (1 - t) * 6) * (28 - 5 * t);
    const x = Math.cos(theta) * width;
    const z = Math.sin(theta) * Math.min(1, t * 32, (1 - t) * 6) * 16;
    v.setXYZ(i, ...sword(-277 * t, x, z));
    const col = new Color(timber).lerp(
      new Color(0xf7964d),
      Math.pow(Math.abs(Math.cos(theta)), 5),
    );
    col.multiplyScalar(
      0.89 + 0.105 * Math.sin(x * 2 + t * 5 + Math.sin(t * 24)),
    );
    colors.push(...col.toArray());
  }
  blade.setAttribute("color", new Float32BufferAttribute(colors, 3));
  blade.computeVertexNormals();
  add(blade, timber, "wood");
  for (const sign of [-1, 1])
    rod(
      [
        sword(-5, 0, 16 * sign),
        sword(-229, 0, 16 * sign),
        sword(-268, 0, 3 * sign),
      ],
      1.2,
      0x843617,
      "wood",
      0.25,
    );
  rod([sword(-5), sword(83)], 10, timber, "wood");
  for (let i = 0; i < 11; i++)
    rod(
      [sword(14 + i * 5), sword(18 + i * 5)],
      10.65,
      i % 2 ? 0x723327 : 0x562219,
      "wood",
    );
  for (const t of [9, 68, 76])
    rod([sword(t), sword(t + 4)], 11.8, gold, "metal");
  ball(sword(0), [44, 12, 20], 0x9c3c1b, -0.72, "wood");
  ball(sword(3), [38, 9, 21], gold, -0.72, "metal");
  ball(sword(82), [20, 8, 14], timber, -0.72, "wood");
  ball(sword(82, 0, -12), [6, 6, 3], gold, 0, "metal");
  rod(
    [sword(85), [195, 393, -110], [200, 381, -109], [198, 366, -108]],
    2.4,
    0xb42a19,
  );
  ball([198, 366, -108], [5, 6, 5], gold, 0, "metal");
  for (let i = 0; i < 22; i++)
    rod(
      [
        [198, 363, -108],
        [198 + Math.sin(i) * 4, 352, -108 + Math.cos(i) * 4],
        [195 + Math.sin(i) * 8, 313 + random() * 7, -110 + Math.cos(i) * 7],
      ],
      1.55,
      0xc72a1c,
      "silk",
      0.38,
    );
  // Embroidered character, with a dark piped edge.
  add(
    new CylinderGeometry(23.5, 24, 9, 72)
      .rotateX(Math.PI / 2)
      .rotateY(0.094)
      .translate(66.56, 257, -5.55),
    0x391710,
    "cloth",
  );
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 512;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#ffbc27";
  ctx.fillRect(0, 0, 512, 512);
  ctx.strokeStyle = "#36140c";
  ctx.lineWidth = 13;
  ctx.beginPath();
  ctx.arc(256, 256, 241, 0, tau);
  ctx.stroke();
  ctx.fillStyle = "#2d1108";
  // 袁 — fixed Noto Sans CJK outline for devices without Chinese fonts
  ctx.save();
  ctx.translate(256, 256);
  ctx.scale(0.362, -0.362);
  ctx.translate(-497.0, -374.5);
  ctx.fill(
    new Path2D(
      "M293 409H704V338H293ZM66 636V543H927V636H558V691H858V782H558V850H439V782H146V691H439V636ZM239 -101C264 -88 305 -80 568 -25C565 -2 565 45 567 74L371 35V155C418 181 461 209 497 241C573 68 698 -41 903 -89C918 -58 948 -12 973 11C889 26 817 52 758 88C812 120 874 161 927 202L833 275L826 268V497H178V249H350C262 202 139 165 21 147C44 125 75 83 90 55C147 67 204 83 258 104V64C258 25 226 9 201 1C217 -24 233 -74 239 -101ZM605 249H805C767 216 720 180 677 152C648 180 624 213 605 249Z",
    ),
  );
  ctx.restore();
  const map = new CanvasTexture(canvas);
  map.colorSpace = SRGBColorSpace;
  map.anisotropy = 8;
  const badge = new Mesh(
    new CircleGeometry(22.5, 72),
    new MeshStandardMaterial({ map, roughness: 0.81 }),
  );
  badge.rotation.y = 0.094;
  badge.position.set(67, 257, -0.9);
  root.add(badge);
  const params: Record<string, [number, number]> = {
    metal: [0.28, 0.78],
    wood: [0.44, 0],
    cloth: [0.92, 0],
    petal: [0.49, 0],
    silk: [0.66, 0],
    skin: [0.56, 0],
  };
  for (const [batch, parts] of batches) {
    const mobilePart = batch.startsWith("arm:");
    const kind = mobilePart ? batch.slice(4) : batch;
    const [roughness, metalness] = params[kind] || [0.65, 0];
    const geo = mergeGeometries(parts);
    if (kind === "skin" || kind === "silk") {
      const position = geo.attributes.position;
      const delta = new Float32BufferAttribute(
        new Float32Array(position.count * 3),
        3,
      );
      for (let i = 0; i < position.count; i++) {
        const x = position.getX(i),
          y = position.getY(i);
        if (kind === "skin" && x < 0) {
          const t = Math.max(0, (y - 282) / 40);
          delta.setXYZ(i, -0.9 * t, -0.42 * t * t, 3 * t * t);
        } else if (kind === "silk" && x > 240) {
          const t = Math.max(0, (260 - y) / 120);
          delta.setXYZ(i, 5 * t * t, 0.65 * t * t, 2 * t);
        }
      }
      geo.morphTargetsRelative = true;
      geo.morphAttributes.position = [delta];
    }
    const mat = new MeshStandardMaterial({
      vertexColors: true,
      roughness,
      metalness,
      envMapIntensity: 0.46,
      side: DoubleSide,
    });
    surfaceDetail(mat, kind);
    const mesh =
      batch === "cloth" ? new SkinnedMesh(geo, mat) : new Mesh(geo, mat);
    if (mesh instanceof SkinnedMesh) {
      const ids: number[] = [],
        weights: number[] = [];
      for (const part of parts) {
        const j = part.userData.joint,
          p = part.attributes.position;
        for (let i = 0; i < p.count; i++) {
          const x = (p.getX(i) - 18) * (j < 4 ? -1 : 1);
          let next = j,
            w = 0;
          if (j === 2 || j === 5) {
            if (x > 0) {
              next = j + 1;
              w = MathUtils.smoothstep(x, 0, 32);
            } else {
              next = j - 1;
              w = 1 - MathUtils.smoothstep(p.getZ(i), 8, 46);
            }
          } else if (j === 1 || j === 4) {
            next = 0;
            w = MathUtils.smoothstep(x, -90, -32);
          }
          ids.push(j, next, 0, 0);
          weights.push(1 - w, w, 0, 0);
        }
      }
      geo.setAttribute("skinIndex", new Uint16BufferAttribute(ids, 4));
      geo.setAttribute("skinWeight", new Float32BufferAttribute(weights, 4));
      mesh.add(pelvis);
      mesh.updateMatrixWorld(true);
      mesh.bind(new Skeleton(bones));
    }
    mesh.name = kind;
    (mobilePart ? bind : root).add(mesh);
    for (const part of parts) part.dispose();
  }
  return root;
}

export function chanting() {
  const mouth = new Group();
  mouth.name = "Chant";
  mouth.position.set(0.0005, 0.048, 0.087);
  mouth.scale.setScalar(0.001);
  function oval(
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    color: number,
  ) {
    const mesh = new Mesh(
      new SphereGeometry(1, 32, 20),
      new MeshStandardMaterial({
        color,
        roughness: 0.62,
        envMapIntensity: 0.25,
      }),
    );
    mesh.position.set(x, y, z);
    mesh.scale.set(w, h, d);
    mouth.add(mesh);
  }
  oval(0, 0, 0, 18, 11, 5, 0xae462d);
  oval(0, 0, 1.6, 14, 8.5, 4.2, 0x371318);
  oval(0, -4.4, 4.85, 9.2, 2.85, 1.16, 0xd76154);
  oval(0, 5, 4.55, 9, 1.65, 0.99, 0xffe2c7);
  return mouth;
}

// Millimetre-space detail stays locked to each surface under skinning.
function surfaceDetail(mat: MeshStandardMaterial, kind: string) {
  const patterns: Record<string, string> = {
    cloth: `vec2 uv=vec2(p.x+.42*p.z,p.y+.24*p.z)*.57;
 vec2 yarn=sin(6.283*uv)*(1.-smoothstep(vec2(.21),vec2(.54),fwidth(uv)));
 float detail=yarn.x*yarn.y;
 diffuseColor.rgb*=mix(.68,1.,smoothstep(80.,158.,p.y))*(1.+.12*detail);`,
    wood: `float grain=p.x*.751-p.y*.66+.37*p.z;
 float detail=sin(grain*1.9+sin(.17*grain+p.y*.04)*3.)*(1.-smoothstep(.5,2.,fwidth(grain)));
 diffuseColor.rgb*=1.+.145*detail;`,
    petal: `float vein=atan(p.x-18.,p.z+5.)*300.+.026*p.y;
 float detail=sin(vein)*(1.-smoothstep(.9,3.,fwidth(vein)));
 diffuseColor.rgb*=1.+.055*detail;`,
    skin: `float detail=sin(p.x*3.)*sin(p.y*3.)*(1.-smoothstep(.2,1.,length(fwidth(p))));
 diffuseColor.rgb*=vec3(1.,.92,.86)*(1.+.034*detail);`,
    silk: `float detail=sin(p.x*.53+p.z*.84);
 diffuseColor.rgb*=1.+.055*detail;`,
  };
  if (!patterns[kind]) return;
  mat.customProgramCacheKey = () => "dao-" + kind;
  mat.onBeforeCompile = (shader) => {
    shader.vertexShader =
      "varying vec3 daoRest;\n" +
      shader.vertexShader.replace(
        "#include <begin_vertex>",
        "#include <begin_vertex>\n daoRest=position;",
      );
    shader.fragmentShader =
      "varying vec3 daoRest;\n" +
      shader.fragmentShader
        .replace(
          "#include <color_fragment>",
          "#include <color_fragment>\nvec3 p=daoRest;\n" + patterns[kind],
        )
        .replace(
          "#include <roughnessmap_fragment>",
          "#include <roughnessmap_fragment>\nroughnessFactor+=.055*detail;",
        )
        .replace(
          "#include <opaque_fragment>",
          `outgoingLight+=diffuseColor.rgb*vec3(1.,.73,.5)*${kind === "petal" || kind === "silk" ? ".35" : ".14"}*pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),3.);
 #include <opaque_fragment>`,
        );
  };
}
