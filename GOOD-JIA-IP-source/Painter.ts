import {BufferGeometry,Float32BufferAttribute,Color} from "three"
import {TubeGeometry,Vector3,QuadraticBezierCurve3,Group,Mesh,MeshStandardMaterial,PlaneGeometry,SphereGeometry,SRGBColorSpace,TextureLoader} from "three"
import {RoundedBoxGeometry} from "three/examples/jsm/geometries/RoundedBoxGeometry.js"

export async function easel(scene:Group){
  const map=await new TextureLoader().loadAsync('/models/adam.webp')
  map.colorSpace=SRGBColorSpace;map.anisotropy=4
  scene.traverse(o=>{
    if(o instanceof Mesh && o.material instanceof MeshStandardMaterial){
      const m=o.material
      m.roughness=.81;m.metalness=0
      m.color.multiplyScalar(.97)
      if(m.map)m.map.anisotropy=4
    }
  })
  const artist=scene.getObjectByName("Painter") as Mesh
  refineHead(artist)
  artist.scale.setScalar(.946)
  artist.position.set(-.009,-.029,.018)
  const stand=new Group()
  stand.name='Atelier'
  stand.scale.setScalar(.89)
  stand.position.set(-.466,0,.04)
  stand.rotation.set(-.11,.16,0)
  scene.add(stand)
  const oak=new MeshStandardMaterial({color:0xd79e60,roughness:.64})
  const end=new MeshStandardMaterial({color:0xa86637,roughness:.78})
  const linen=new MeshStandardMaterial({color:0xffefd3})
  const brass=new MeshStandardMaterial({color:0x815532,metalness:.55})
  function slat(w:number,h:number,d:number,x:number,y:number,z:number,m=oak){
    const o=new Mesh(new RoundedBoxGeometry(w,h,d,2,.002),m)
    o.position.set(x,y,z);stand.add(o);return o
  }
  for(const s of [-1,1]){
    slat(.027,.78,.028,s*.131,.39,0).rotation.z=s*.165
    slat(.008,.78,.029,s*.138,.39,0,end).rotation.z=s*.165
  }
  slat(.028,.775,.032,0,.394,-.161,end).rotation.x=.39
  slat(.345,.025,.019,0,.172,-.017)
  slat(.035,.655,.027,0,.591,0)
  slat(.555,.022,.091,0,.396,.041)
  slat(.555,.005,.092,0,.385,.041,end)
  slat(.15,.038,.046,0,.367,.012)
  const h=.493*map.image.height/map.image.width
  slat(.51,h+.017,.026,0,.415+h/2,.032,linen)
  const art=new Mesh(new PlaneGeometry(.493,h),fresco(map))
  art.position.set(0,.415+h/2,.0455);stand.add(art)
  const chick=chickSticker();art.add(chick)
  const mark=correction();mark.position.set(.15,h*.37,.002);art.add(mark)
  scene.userData.paint=paintRig(scene.getObjectByName("Painter") as Mesh<import("three").BufferGeometry,MeshStandardMaterial>,mark,chick)
  slat(.154,.025,.06,0,.435+h,.021)
  slat(.102,.01,.052,0,.452+h,.021,end)
  for(const y of [.367,.435+h])for(const x of [-.043,.043]){
    const bolt=new Mesh(new SphereGeometry(.005,12,8),brass)
    bolt.position.set(x,y,y<.4?.035:.051);stand.add(bolt)
  }
}
import {CanvasTexture,MeshBasicMaterial,MathUtils} from "three"

// Project the bare plaster above the incoming hand onto that corner of the canvas.
function fresco(map:CanvasTexture | import('three').Texture){
  const m=new MeshStandardMaterial({map,roughness:.94})
  m.onBeforeCompile=s=>{
    s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>',`
      vec4 pigment=texture2D(map,vMapUv);
      float bare=smoothstep(.836,.843,vMapUv.x)*smoothstep(.595,.64,vMapUv.y)*(1.-smoothstep(.755,.79,vMapUv.y));
      vec2 wall=vec2(vMapUv.x,.823+.68*(.78-vMapUv.y));
      diffuseColor*=mix(pigment,texture2D(map,wall),bare);
    `)
  }
  return m
}

function correction(){
  const c=document.createElement('canvas');c.width=768;c.height=410
  const ctx=c.getContext('2d')!
  ctx.translate(382,210);ctx.rotate(-.14)
  let seed=421
  const random=()=> (seed=seed*16807%2147483647)/2147483647
  // Long wet strokes, split bristle tips and dry pigment on the edges.
  const colors=['#af1620','#cb2025','#db3023','#ff5830','#c3292b','#9f1727']
  for(let i=0;i<540;i++){
    const y=random()*242-121,edge=Math.abs(y)/121
    const start=-309+edge*edge*54+random()**3*75
    const end=301-74*edge+random()**3*75
    ctx.strokeStyle=y>101?'#f39a39':y< -108?'#197b80':colors[Math.floor(random()*6)]
    ctx.globalAlpha=.38+random()*.57
    ctx.lineWidth=1+random()*10*(1-edge*.86)
    ctx.beginPath();ctx.moveTo(start,y+16)
    ctx.bezierCurveTo(-135,y-19,140,y+17,end,.81*y-17)
    ctx.stroke()
  }
  ctx.globalAlpha=1
  for(let i=0;i<65;i++){
    const x=random()*648-324,y=(random()<.5?-1:1)*(100+random()**3*61)
    ctx.fillStyle=['#c72d1f','#ee922d','#248184'][i%3]
    ctx.beginPath();ctx.ellipse(x,y,random()**4*10+1,random()*4+1,-.23,0,Math.PI*2);ctx.fill()
  }
  ctx.fillStyle='#fff6df';ctx.textBaseline='middle';ctx.textAlign='center'
  ctx.font='bold 216px KaiTi, STKaiti, "Noto Serif CJK SC", serif'
  ctx.fillText('改！',53,5)
  const map=new CanvasTexture(c);map.colorSpace=SRGBColorSpace
  return new Mesh(new PlaneGeometry(.203,.109),new MeshBasicMaterial({map,transparent:true,depthWrite:false}))
}

function chickSticker(){
  const c=document.createElement('canvas');c.width=c.height=384
  const ink=c.getContext('2d')!
  const oval=(x:number,y:number,w:number,h:number,color:string)=>{
    ink.fillStyle=color;ink.beginPath();ink.ellipse(x,y,w,h,0,0,2*Math.PI);ink.fill()
  }
  for(const r of [15,0]){
    const fill=r?'white':'#ffd329'
    oval(192,213,151+r,139+r,fill)
    oval(161,76,23+r,39+r,fill);oval(205,73,25+r,40+r,fill)
  }
  for(const x of [132,252]){
    oval(x,194,16,22,'#382216');oval(x-4,186,5,6,'white')
    oval(x+(x<192?-32:32),240,24,13,'#ff9942')
  }
  oval(192,232,35,21,'#e66415');oval(192,224,35,14,'#ff9412')
  const map=new CanvasTexture(c);map.colorSpace=SRGBColorSpace
  const sticker=new Mesh(new PlaneGeometry(.070,.070),new MeshBasicMaterial({map,transparent:true,depthWrite:false}))
  sticker.position.set(-.049,-.064,.002)
  return sticker
}

// Reshape the scan in bind space, leaving the raised brush and fingers intact.
function refineHead(artist:Mesh){
  const g=artist.geometry,p=g.attributes.position
  for(let i=0;i<p.count;i++){
    let x=p.getX(i),y=p.getY(i),z=p.getZ(i)
    if(y<.498 || (x<-.112 && y<.57) || (x<-.152 && y<.65) || (x<-.152 && y<.686 && z>.044))continue
    const f=MathUtils.smoothstep(y,.498,.548)
    const dx=x-(x<.018?-.045:.089),dy=y-.724
    const zone=Math.hypot(dx,dy)
    if(z>.09&&zone<.036){
      const surface=.137-2.17*(x-.016)**2-.065*dy
      z=MathUtils.lerp(z,surface,1-MathUtils.smoothstep(zone,.026,.036))
    }
    const lip=Math.hypot((x-.018)*.81,y-.597)
    if(z>.09&&lip<.025)z=MathUtils.lerp(z,.119-2*(x-.018)**2,1-MathUtils.smoothstep(lip,.018,.025))
    p.setXYZ(i,.018+(x-.018)*(1-.235*f),y-(y-.511)*.235*f,z*(1-.235*f))
  }
  p.needsUpdate=true;g.computeVertexNormals();g.computeBoundingBox();g.computeBoundingSphere()
}

// Eyes sit just above the reconstructed cheeks, inside the original glasses.
function expressionRig(artist:Mesh){
  const dark=new MeshStandardMaterial({color:0x211512,roughness:.68})
  const glint=new MeshBasicMaterial({color:0xfff4d9})
  const ball=new SphereGeometry(1,36,24)
  const eyes=[-.045,.089].map((x,i)=>{
    const socket=new Group()
    socket.position.set(.018+(x-.018)*.765,.511+(.724-.511)*.765,(.137-2.17*(x-.016)**2)*.765+.001)
    socket.rotation.y=i?.30:-.26
    artist.add(socket)
    const iris=new Group();socket.add(iris)
    const pupil=new Mesh(ball,dark);pupil.scale.set(.012,.013,.005);iris.add(pupil)
    const light=new Mesh(ball,glint);light.scale.setScalar(.0029);light.position.set(-.0035,.0045,.004);iris.add(light)
    const line=new QuadraticBezierCurve3(new Vector3(-.018,-.002,.002),new Vector3(0,.013,.004),new Vector3(.018,-.002,.002))
    const lid=new Mesh(new TubeGeometry(line,26,.0032,12),dark);socket.add(lid)
    return {iris,lid}
  })
  // A continuous radial section from the dark oral recess over the vermilion to the beard.
  const mouth=new Group()
  mouth.position.set(.018,.576,.0935)
  artist.add(mouth)
  const profile=[
    [.001,.002,0x230c10],[.52,.0026,0x350f13],[.73,.004,0x491418],
    [.82,.0061,0x5c1916],[.88,.0069,0x723525],[.96,.006,0x562719],
    [1,.004,0x572920],[1.09,-.001,0x462319],[1.13,-.005,0x402016]
  ]
  const xyz:number[]=[],rgb:number[]=[],tri:number[]=[]
  const count=80
  profile.forEach(([r,z,color],row)=>{
    for(let j=0;j<count;j++){
      const angle=j*2*Math.PI/count,x=Math.cos(angle),y=Math.sin(angle)
      const k=row*count+j,n=row*count+(j+1)%count
      xyz.push(.021*r*x,.0094*r*y*(1+.16*x*x)+.0024*r*x*x,z*.78-.003*r*x*x)
      const tint=new Color(color).multiplyScalar(1-.19*y)
      rgb.push(tint.r,tint.g,tint.b)
      if(row)tri.push(k-count,k,n,n,n-count,k-count)
      else if(j>1)tri.push(0,j-1,j)
    }
  })
  const oral=new BufferGeometry()
  oral.setAttribute('position',new Float32BufferAttribute(xyz,3))
  oral.setAttribute('color',new Float32BufferAttribute(rgb,3))
  oral.setIndex(tri);oral.computeVertexNormals()
  mouth.add(new Mesh(oral,new MeshStandardMaterial({vertexColors:true,roughness:.64})))
  const tongue=new Mesh(ball,new MeshStandardMaterial({color:0xca5946,roughness:.63}))
  tongue.scale.set(.012,.004,.0016)
  tongue.position.set(0,-.0042,.003)
  mouth.add(tongue)
  return (time:number,age:number,motion:number)=>{
    const rise=MathUtils.smootherstep(age,0,.19)*(1-MathUtils.smootherstep(age,1.55,1.87))
    const blink=Math.exp(-(((age-.49)/.085)**2))
    eyes.forEach(({iris,lid},i)=>{
      const open=(i?rise:1)*(1-blink*motion)
      iris.visible=open>.09;iris.scale.y=Math.max(.02,open)
      lid.visible=true;lid.scale.y=1-.32*open;lid.position.y=.009*open;lid.scale.x=1-.04*open;lid.scale.z=1-.32*open
    })
    const gap=.58+motion*(.27*Math.sin(4*time+.35*Math.sin(time*2))+.065*rise)
    mouth.scale.y=.22+.78*gap
    mouth.position.y=.581-.004*gap
  }
}

function paintRig(mesh:Mesh<import('three').BufferGeometry,MeshStandardMaterial>,mark:ReturnType<typeof correction>,chick:ReturnType<typeof chickSticker>){
  const m=mesh.material
  const wave={value:0},express=expressionRig(mesh)
  m.metalnessMap=null;m.roughnessMap=null;m.metalness=0;m.roughness=.81
  m.normalScale.setScalar(.17)
  m.onBeforeCompile=s=>{
    Object.assign(s.uniforms,{wave})
    s.vertexShader='uniform float wave; varying vec3 atelierP;\n'+s.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      vec3 p=position;atelierP=p;
      float forearm=(1.-smoothstep(-.126,-.087,p.x))*smoothstep(.397,.466,p.y);
      float ferrule=1.-smoothstep(-.162,-.154,p.x);
      float hand=mix(forearm,ferrule,smoothstep(.568,.589,p.y))*(1.-smoothstep(.681,.69,p.y))* (1.-smoothstep(.651,.658,p.y)*(1.-smoothstep(.044,.049,p.z)));
      float elbow=1.-smoothstep(.0,.074,length(p.xy-vec2(-.118,.441)));
      float a=wave*max(hand,elbow*.35);
      vec2 rel=p.xy-vec2(-.12,.439);
      transformed.xy+=mat2(cos(a),sin(a),-sin(a),cos(a))*rel-rel;
    `)
    s.fragmentShader='uniform mat3 normalMatrix; varying vec3 atelierP;\n'+s.fragmentShader.replace('#include <map_fragment>',`
      #include <map_fragment>
      vec3 p=atelierP;
      vec3 original=vec3((p.x-.018)/.765+.018,(p.y-.511)/.765+.511,p.z/.765);
      float radius=length(original.xy-vec2(original.x<.018?-.045:.089,.724));
      float skinPatch=1.-smoothstep(.026,.035,radius);
      float lipPatch=1.-smoothstep(.024,.032,length((original.xy-vec2(.018,.597))*vec2(.81,1.)));
      float faceBand=smoothstep(.605,.654,original.y)*(1.-smoothstep(.79,.835,original.y));
      float complexion=smoothstep(.12,.27,diffuseColor.g)*smoothstep(.065,.14,diffuseColor.b);
      float patchWeight=max(skinPatch,faceBand*complexion)*smoothstep(.065,.10,original.z);
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.737,.445,.263),patchWeight);
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.056,.027,.016),lipPatch*smoothstep(.085,.10,original.z));
      float cloth=1.-smoothstep(.504,.525,p.y);
      float leather=1.-smoothstep(.073,.086,p.y);
      float wool=cloth*smoothstep(.29,.41,p.y)*(1.-smoothstep(.10,.14,p.z));
      vec2 uv=vec2(p.x+.44*p.z,p.y-.23*p.z);
      float rib=sin(uv.x*720.+1.4*sin(uv.y*580.));
      float twill=sin(1430.*(uv.x+uv.y))*.5+sin(1310.*(uv.y-uv.x))*.5;
      float thread=mix(twill,rib,wool);
      float grain=fract(sin(dot(floor(uv*1200.),vec2(57.27,23.17)))*12736.31)-.5;
      float skin=smoothstep(.52,.61,p.y)*smoothstep(.21,.49,diffuseColor.g)*(1.-smoothstep(.75,.96,diffuseColor.b));
      diffuseColor.rgb*=mix(vec3(1.),vec3(1.035,1.075,1.06),skin);
      diffuseColor.rgb*=1.+cloth*(.15*thread+.13*grain)*(1.-leather)+leather*.12*grain;
    `).replace('#include <normal_fragment_maps>',`
      #include <normal_fragment_maps>
      vec3 cheekNormal=normalize(normalMatrix*vec3(4.34*(original.x-.016),.065,1.));
      normal=normalize(mix(normal,cheekNormal,(1.-smoothstep(.022,.042,radius))*smoothstep(.085,.10,original.z)));
    `).replace('#include <roughnessmap_fragment>',`
      #include <roughnessmap_fragment>
      roughnessFactor=mix(.77,.91,cloth)-.35*leather+.04*thread*cloth;
    `)
  }
  mark.visible=false
  return (time:number,age:number,motion:number)=>{
    const smooth=MathUtils.smoothstep
    const envelope=smooth(age,0,.29)*(1-smooth(age,1.13,1.68))
    wave.value=motion*envelope*(.17+.156*Math.sin(age*9.8-2.22))
    express(time,age,motion)
    const hit=smooth(age,.33,.65)*(1-smooth(age,2.22,2.93))
    chick.scale.setScalar(1+hit*(.38+.11*Math.sin(17*age)))
    chick.rotation.z=-.13+.24*hit*Math.sin(25*age)
    mark.visible=age>.33&&age<2.93
    if(!mark.visible)return
    const reveal=smooth(age,.33,.65)
    mark.material.opacity=reveal*(1-smooth(age,2.22,2.93))
    mark.material.map!.repeat.x=Math.max(.001,reveal)
    mark.scale.x=reveal
    mark.position.x=.15-.1015*(1-reveal)
  }
}
