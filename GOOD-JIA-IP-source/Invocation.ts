import {
  AdditiveBlending,
  BufferGeometry,
  DoubleSide,
  Float32BufferAttribute,
  Group,
  MathUtils,
  Mesh,
  MeshBasicMaterial,
  Object3D,
  PlaneGeometry,
  ShaderMaterial,
  SphereGeometry,
} from "three";

function luminous(geometry: BufferGeometry, fragment: string) {
  const material = new ShaderMaterial({
    uniforms: { strength: { value: 0 } },
    blending: AdditiveBlending,
    transparent: true,
    depthWrite: false,
    side: DoubleSide,
    vertexShader: `varying vec2 v; void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader: `varying vec2 v;uniform float strength;
    void main(){
      ${fragment}
      gl_FragColor=vec4(color,alpha*strength);
    }`,
  });
  const mesh = new Mesh(geometry, material);
  mesh.raycast = () => {};
  mesh.renderOrder = 5;
  return mesh;
}

// Attached to the same rest-space pivot as the spectacles.
export function makeEyes() {
  const pair = new Group();
  pair.name = "Awake";
  for (const side of [-1, 1]) {
    const eye = new Group();
    eye.name = "Lids";
    eye.position.set(0.001 + 0.047 * side, 0.145, 0.084);
    function oval(
      width: number,
      height: number,
      depth: number,
      z: number,
      color: number,
    ) {
      const shape = new Mesh(
        new SphereGeometry(1, 28, 16),
        new MeshBasicMaterial({ color, toneMapped: false }),
      );
      shape.scale.set(width, height, depth);
      shape.position.z = z;
      eye.add(shape);
      return shape;
    }
    oval(0.021, 0.012, 0.004, 0, 0x36150b);
    oval(0.019, 0.0098, 0.004, 0.001, 0xffefcc);
    oval(0.009, 0.009, 0.003, 0.003, 0x6a2d00);
    oval(0.007, 0.007, 0.002, 0.0044, 0xffac17);
    oval(0.004, 0.006, 0.0016, 0.005, 0x341807);
    oval(0.0025, 0.0025, 0.001, 0.006, 0xffffff).position.set(
      -0.003,
      0.003,
      0.006,
    );
    pair.add(eye);
    const flash = luminous(
      new PlaneGeometry(0.15, 0.15),
      `
   vec2 q=abs(v-.5)*2.;
   float glow=exp(-length(q)*4.8);
   float crossLight=exp(-q.y*63.-q.x*3.)+.6*exp(-q.x*95.-q.y*6.);
   float alpha=glow+crossLight;
   vec3 color=vec3(1.,.62,.12)+vec3(.3,.36,.7)*crossLight;`,
    );
    flash.name = "Flare";
    flash.position.copy(eye.position);
    flash.position.z += 0.017;
    pair.add(flash);
    const fan = new BufferGeometry();
    const points: number[] = [],
      uv: number[] = [],
      faces: number[] = [];
    // Subdivide the widening beam so its highlights follow a straight line.
    for (let i = 0; i <= 24; i++) {
      const f = i / 24,
        half = 0.008 + 0.041 * f;
      for (const sign of [-1, 1]) {
        points.push(side * 0.175 * f, -0.071 * f + sign * half, 0.36 * f);
        uv.push(f, sign > 0 ? 1 : 0);
      }
      if (i) {
        const j = i * 2;
        faces.push(j - 2, j - 1, j, j, j - 1, j + 1);
      }
    }
    fan.setAttribute("position", new Float32BufferAttribute(points, 3));
    fan.setAttribute("uv", new Float32BufferAttribute(uv, 2));
    fan.setIndex(faces);
    const beam = luminous(
      fan,
      `
    float d=abs(v.y-.5)*2.;
    float core=exp(-d*12.);
    float haze=pow(1.-min(1.,d),2.);
    float alpha=(1.65*core+.62*haze+.16*exp(-abs(d-.44)*52.))*(1.-smoothstep(.28,1.,v.x));
    vec3 color=mix(vec3(1.,.49,.045),vec3(1.,.95,.58),core);`,
    );
    beam.name = "Ray";
    beam.position.copy(flash.position);
    pair.add(beam);
  }
  pair.scale.setScalar(0);
  pair.visible = false;
  return pair;
}

export function animateInvocation(
  eyes: Object3D | undefined,
  arm: Object3D | undefined,
  elapsed: number,
  reduced: boolean,
) {
  const t = elapsed,
    step = (a: number, b: number) => MathUtils.smoothstep(t, a, b);
  const open = step(0, 0.16) * (1 - step(1.05, 1.38));
  const light = step(0.12, 0.32) * (1 - step(0.8, 1.18));
  if (eyes) {
    eyes.visible = open > 0.001;
    eyes.scale.setScalar(eyes.visible ? 1 : 0);
    for (const child of eyes.children) {
      if (child.name === "Lids") child.scale.y = open;
      else if (child instanceof Mesh) {
        child.material.uniforms.strength.value = light * (reduced ? 0.58 : 1);
        if (child.name === "Ray")
          child.scale.set(step(0.14, 0.42), 1, step(0.14, 0.42));
      }
    }
  }
  if (arm) {
    const lift = step(0.01, 0.42) - step(0.42, 0.72);
    const strike = step(0.4, 0.72) - step(0.72, 1.32);
    const rebound = step(0.7, 0.96) - step(0.96, 1.4);
    const amount = reduced ? 0.18 : 1;
    arm.rotation.set(
      amount * (0.98 * strike - 0.14 * lift),
      -0.23 * strike * amount,
      amount * (0.72 * lift + 0.34 * strike + 0.18 * rebound),
      "ZXY",
    );
  }
}
