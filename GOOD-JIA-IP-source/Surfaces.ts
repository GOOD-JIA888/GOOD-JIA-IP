import {
  BufferGeometry,
  CatmullRomCurve3,
  DataTexture,
  Float32BufferAttribute,
  Group,
  LinearFilter,
  LinearMipmapLinearFilter,
  Mesh,
  MeshPhysicalMaterial,
  MeshStandardMaterial,
  RepeatWrapping,
  TubeGeometry,
  Vector3,
} from "three";

// The atlas mixes islands from the whole figure. Use rest position as well
// as pigment to keep material boundaries attached during facial animation.
export function finishSurface(m: MeshStandardMaterial) {
  const pixels = new Uint8Array(256 * 256 * 4);
  let seed = 351;
  for (let i = 0; i < pixels.length; i++) {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    pixels[i] = seed >>> 24;
  }
  const grain = new DataTexture(pixels, 256, 256);
  grain.wrapS = grain.wrapT = RepeatWrapping;
  grain.generateMipmaps = true;
  grain.minFilter = LinearMipmapLinearFilter;
  grain.magFilter = LinearFilter;
  grain.needsUpdate = true;
  m.addEventListener("dispose", () => grain.dispose());
  for (const map of [m.map, m.normalMap, m.roughnessMap])
    if (map) map.anisotropy = 4;
  m.envMapIntensity = 0.44;
  m.onBeforeCompile = (shader) => {
    shader.uniforms.grainMap = { value: grain };
    shader.vertexShader =
      "varying vec3 restPos;\n" +
      shader.vertexShader.replace(
        "#include <begin_vertex>",
        "#include <begin_vertex>\n restPos=position;",
      );
    shader.fragmentShader =
      "varying vec3 restPos; uniform sampler2D grainMap;\n" +
      shader.fragmentShader
        .replace(
          "#include <map_fragment>",
          `
 #include <map_fragment>
 vec3 pigment=diffuseColor.rgb;
 vec3 p=restPos;
 float y=p.y;
 float face=smoothstep(.35,.40,y)*(1.-smoothstep(.54,.59,y));
 float petals=1.-smoothstep(.108,.142,y);
 float ivory=smoothstep(.34,.68,pigment.g)*smoothstep(.19,.42,pigment.b);
 float skin=ivory*smoothstep(.14,.18,y)*(1.-smoothstep(.545,.59,y))*(1.-smoothstep(.19,.23,p.x));
 float cheeks=length(vec2((abs(p.x-.019)-.061)/.031,(y-.449)/.021));
 float blush=exp(-cheeks*cheeks)*smoothstep(.005,.03,p.z);
 float frames=face*smoothstep(.043,.052,p.z)*(1.-smoothstep(.040,.052,abs(y-.490)))*(1.-smoothstep(.09,.26,pigment.r));
 float hair=(1.-ivory)*(1.-frames)*smoothstep(.354,.386,y)*(1.-smoothstep(.59,.61,y))*(1.-smoothstep(.46,.68,pigment.r));
 float cloth=(1.-ivory)*(1.-petals)*(1.-smoothstep(.33,.369,y))*(1.-smoothstep(.16,.204,p.x));
 float trim=smoothstep(.594,.61,y)*(1.-smoothstep(.636,.65,y));
 vec4 grain=texture2D(grainMap,vMapUv*14.)-.5;
 vec2 phase=vMapUv*175.;
 vec2 atten=1.-smoothstep(vec2(.15),vec2(.56),fwidth(phase));
 vec2 warp=sin(6.283185*phase)*atten;
 float weave=warp.x*warp.y;
 diffuseColor.rgb*=mix(vec3(1.),vec3(1.,.745,.64)*mix(vec3(1.),vec3(1.,.62,.59),blush),skin);
 diffuseColor.rgb*=1.+cloth*(.16*weave+.075*grain.b)+.055*grain.a*(skin+hair+petals);
 diffuseColor.rgb*=mix(vec3(1.),vec3(.96,.81,.74),cloth);
 `,
        )
        .replace(
          "#include <metalnessmap_fragment>",
          `
 #include <metalnessmap_fragment>
 metalnessFactor=.06*metalnessFactor+.32*trim+.18*frames;
 roughnessFactor=mix(.51,.74,roughnessFactor);
 roughnessFactor=mix(roughnessFactor,.48+.09*grain.b,skin);
 roughnessFactor=mix(roughnessFactor,.81+.06*weave,cloth);
 roughnessFactor=mix(roughnessFactor,.38,petals);
 roughnessFactor=mix(roughnessFactor,.265,frames);
 roughnessFactor=mix(roughnessFactor,.35,trim);
 `,
        )
        .replace(
          "#include <normal_fragment_maps>",
          `
 #include <normal_fragment_maps>
 vec2 detail=grain.rg*(.081*skin+.18*hair+.11*cloth+.05*petals)+.13*cloth*warp;
 normal=normalize(normal+tbn*vec3(detail,0.));
 `,
        )
        .replace(
          "#include <opaque_fragment>",
          `
 float edge=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),3.);
 outgoingLight+=edge*(vec3(.19,.123,.06)*cloth+vec3(.21,.105,.066)*hair+vec3(.22,.085,.065)*petals);
 outgoingLight+=skin*diffuseColor.rgb*vec3(.115,.045,.031)*(.4+edge);
 #include <opaque_fragment>
 `,
        );
  };
}

export function spectacles() {
  const pivot = new Group();
  pivot.name = "Optics";
  pivot.position.set(0.018, 0.355, -0.042);
  const glass = new MeshPhysicalMaterial({
    color: 0xc3e2ec,
    transparent: true,
    opacity: 0.065,
    roughness: 0.085,
    metalness: 0,
    ior: 1.47,
    envMapIntensity: 0.6,
    depthWrite: false,
  });
  const gold = new MeshStandardMaterial({
    color: 0xe5ae5f,
    metalness: 0.88,
    roughness: 0.28,
  });
  for (const sign of [-1, 1]) {
    const verts: number[] = [],
      indices: number[] = [],
      rim: Vector3[] = [];
    const curve = (x: number) => Math.sign(x) * Math.pow(Math.abs(x), 0.837);
    for (let j = 0; j <= 10; j++)
      for (let i = 0; i < 80; i++) {
        const theta = (i * Math.PI) / 40,
          r = j / 10;
        const x = curve(Math.cos(theta)) * 0.037,
          y = curve(Math.sin(theta)) * 0.036;
        verts.push(x * r, y * r, 0.004 * (1 - r * r));
        if (j === 10) rim.push(new Vector3(x, y, 0.0002));
        if (j) {
          const k = j * 80 + i,
            l = j * 80 + ((i + 1) % 80);
          indices.push(k - 80, k, l);
          if (j > 1) indices.push(k - 80, l, l - 80);
        }
      }
    const geo = new BufferGeometry();
    geo.setAttribute("position", new Float32BufferAttribute(verts, 3));
    geo.setIndex(indices);
    geo.computeVertexNormals();
    const lens = new Mesh(geo, glass);
    lens.position.set(0.001 + sign * 0.047, 0.135, 0.0977);
    lens.add(
      new Mesh(
        new TubeGeometry(new CatmullRomCurve3(rim, true), 96, 0.00085, 8, true),
        gold,
      ),
    );
    pivot.add(lens);
  }
  return pivot;
}
