import glyphs from './Glyphs.json'
import {SVGLoader} from 'three/examples/jsm/loaders/SVGLoader.js'
import {Float32BufferAttribute,BoxGeometry,SphereGeometry} from 'three'
import {CatmullRomCurve3,TubeGeometry,CanvasTexture, Color, ExtrudeGeometry, Group, Mesh, MeshStandardMaterial, Shape, SRGBColorSpace, Vector3, MathUtils} from "three"

function wood(){
  const canvas=document.createElement('canvas')
  canvas.width=256;canvas.height=512
  const ctx=canvas.getContext('2d')!
  const data=ctx.createImageData(256,512)
  for(let y=0;y<512;y++)for(let x=0;x<256;x++){
    const grain=x+.8*Math.sin(y*.04+x*.05)+3*Math.sin(y*.014+x*.07)
    const n=8*Math.sin(grain*.84)+4*Math.sin(grain*2.1)+12*(Math.random()-.5)
    data.data.set([147+n,69+n,38+n*.7,255],4*(y*256+x))
  }
  ctx.putImageData(data,0,0)
  const map=new CanvasTexture(canvas);map.colorSpace=SRGBColorSpace
  return new MeshStandardMaterial({map,roughness:.63})
}

export function peachSword(scene:Group){
  // The old handle is an isolated island of the scanned portrait, not a scene node.
  const original=(scene.getObjectByName("Character_repaired") as Mesh).geometry
  const p=original.attributes.position,ix=original.index!.array,keep:number[]=[]
  const old=(i:number)=>p.getX(i)>.066 && p.getX(i)<.167 && p.getY(i)<.418 && p.getZ(i)<-.109
  for(let i=0;i<ix.length;i+=3){
    if(!old(ix[i])||!old(ix[i+1])||!old(ix[i+2]))keep.push(ix[i],ix[i+1],ix[i+2])
  }
  original.setIndex(keep)
  // One continuous symmetrical outline, from point to pommel.
  const side=[[0,-424],[14,-371],[19,-30],[20,-15],[41,-12],[46,-4],[44,1],[23,6],[14,13],[11,26],[11,83],[17,93],[17,99],[12,106],[0,109]]
  const shape=new Shape()
  const loop=side.concat(side.slice(1,-1).reverse().map(([x,y])=>[-x,y]))
  loop.forEach(([x,y],i)=>i?shape.lineTo(x/1000,y/1000):shape.moveTo(x/1000,y/1000))
  shape.closePath()
  const g=new ExtrudeGeometry(shape,{depth:.013,bevelEnabled:true,bevelSize:.003,bevelThickness:.003,bevelSegments:4})
  g.translate(0,0,-.0065)
  const uv=g.attributes.uv,position=g.attributes.position
  for(let i=0;i<uv.count;i++)uv.setXY(i,.5+position.getX(i)*9,(position.getY(i)+.43)*1.83)
  const sword=new Mesh(g,wood())
  const bronze=new MeshStandardMaterial({color:0xc79954,metalness:.42,roughness:.46})
  const cord=new MeshStandardMaterial({color:0x552c1d,roughness:.85})
  for(const [y,w,h] of [[-.005,.083,.006],[.018,.033,.006],[.084,.033,.005],[.097,.037,.004]]){
    const band=new Mesh(new BoxGeometry(w,h,.022),bronze);band.position.y=y;sword.add(band)
  }
  for(let i=0;i<9;i++){
    const wrap=new Mesh(new BoxGeometry(.029,.0045,.021),cord)
    wrap.position.y=.026+i*.0066;wrap.rotation.z=-.14;sword.add(wrap)
  }
  for(const side of [-1,1]){
    const ridge=new Mesh(new BoxGeometry(.004,.35,.004),cord)
    ridge.rotation.y=Math.PI/4;ridge.position.set(0,-.202,side*.008);sword.add(ridge)
    for(const [x,y,r] of [[0,0,.008],[.03,-.004,.004],[-.03,-.004,.004],[0,.097,.006],...[0,1,2,3,4,5,6].map(i=>[0,-.043-i*.031,.0035])]){
      const stud=new Mesh(new SphereGeometry(r,12,8),bronze)
      stud.position.set(x,y,side*.01);sword.add(stud)
    }
  }
  sword.position.set(.11,.372,-.148)
  sword.rotation.z=-.915
  scene.add(sword);scene.getObjectByName('Chest')!.attach(sword)
}

export function lettering(scene:Group){

  const patina=document.createElement('canvas');patina.width=patina.height=512
  const ctx=patina.getContext('2d')!
  // Satin bronze with broad tonal bands, fine brushing and a separate relief map.
  const relief=document.createElement('canvas');relief.width=relief.height=512
  const rc=relief.getContext('2d')!
  const pixels=ctx.createImageData(512,512),height=rc.createImageData(512,512)
  let seed=759
  const rand=()=> (seed=seed*16807%2147483647)/2147483647
  for(let y=0;y<512;y++){
    const brush=(rand()-.5)*10
    for(let x=0;x<512;x++){
      const i=4*(y*512+x),u=x/512,v=y/512
      const grain=brush+9*(rand()-.5)+3*Math.sin(x*.23+y*4.1)
      const band=21*Math.exp(-((v+.32*u-.5)**2)/.044)-22*v+4*Math.cos(9*u+6*v)
      const tone=grain+band
      pixels.data.set([207+tone,156+tone,97+tone*.88,255],i)
      height.data.fill(128+grain*5,i,i+3);height.data[i+3]=255
    }
  }
  ctx.putImageData(pixels,0,0);rc.putImageData(height,0,0)
  const map=new CanvasTexture(patina);map.colorSpace=SRGBColorSpace;map.anisotropy=4
  const mat=new MeshStandardMaterial({map,bumpMap:new CanvasTexture(relief),bumpScale:.000035,roughness:.47,metalness:.32})
  const edge=new MeshStandardMaterial({vertexColors:true,roughness:.41,metalness:.42})
  // Overlap the petal shoulders tangentially, keeping each tip on its original radius.
  scene.traverse(o=>{
    if(!(o instanceof Mesh)||!o.name.startsWith('Bloom'))return
    const p=o.geometry.attributes.position
    o.geometry.computeBoundingBox()
    const center=o.geometry.boundingBox!.getCenter(new Vector3())
    const tangent=new Vector3(center.z,0,.016-center.x).normalize()
    const v=new Vector3()
    for(let i=0;i<p.count;i++){
      v.fromBufferAttribute(p,i).sub(center)
      v.addScaledVector(tangent,.24*v.dot(tangent)).add(center)
      p.setXYZ(i,v.x,v.y,v.z)
    }
    p.needsUpdate=true;o.geometry.computeVertexNormals()
  })
  const heart=new Mesh(new SphereGeometry(1,56,32),new MeshStandardMaterial({color:0xb96069,roughness:.79}))
  heart.position.set(.016,.066,0);heart.scale.set(.203,.045,.193);scene.add(heart)

  const targets:Record<string,number[]>={
    性:[-.29,.606],感:[-.457,.415],設:[-.251,.412],計:[-.223,.265],
    在:[.251,.635],線:[.268,.478],做:[.445,.381],法:[.437,.223]
  }
  scene.traverse(o=>{
    if(!(o instanceof Mesh))return
    if(o.name==='Props_Bell'){
      const m=o.material.clone()
      m.color=new Color(0x25736c);m.map=null;m.metalness=.48;m.roughness=.42
      m.metalnessMap=null;m.roughnessMap=null
      o.material=m;o.position.x+=.05;o.position.y-=.029
    }
    if(!o.name.startsWith('Typography'))return
    const [x,y]=targets[o.name.slice(-1)]
    const d=glyphs[o.name.slice(-1).replace('線','綫') as keyof typeof glyphs]
    const paths=new SVGLoader().parse('<svg xmlns="http://www.w3.org/2000/svg"><path fill-rule="evenodd" d="'+d+'"/></svg>').paths
    const geo=new ExtrudeGeometry(SVGLoader.createShapes(paths[0]),{depth:212,bevelSegments:3,bevelThickness:6,bevelSize:4,bevelOffset:-5})
    const uv=geo.attributes.uv
    for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)/1100,1-uv.getY(i)/1150)
    const normals=geo.attributes.normal
    const colors=new Float32Array(normals.count*3)
    const side=new Color(0x875333),rim=new Color(0xf1c78e)
    for(let i=0;i<normals.count;i++){
      (Math.abs(normals.getZ(i))>.01?rim:side).toArray(colors,3*i)
    }
    geo.setAttribute('color',new Float32BufferAttribute(colors,3))
    geo.center();geo.rotateX(Math.PI);geo.scale(.000137,.000137,.000137)
    o.geometry.dispose();o.geometry=geo;o.material=[mat,edge]
    o.scale.setScalar(1);o.rotation.set(.105,x>0?-.29:.29,0)
    o.position.set(x+(x>0?.016:-.024),y,-.025)
  })
}

export function seatedPose(scene:Group){
  scene.traverse(obj=>{
    if(!(obj instanceof Mesh))return
    const shoe=/^(Cloth_shoe|Lotus_foot)/.test(obj.name)
    const leg=obj.name.startsWith('Trousers')
    const hip=/Pelvis_cloth|Sitting_folds/.test(obj.name)
    if(!shoe&&!leg&&!hip)return
    // Keep the cuff in the same dark linen as the shins.
    if(obj.name.startsWith("Lotus_foot"))obj.material=(scene.getObjectByName("TrousersR") as Mesh).material
    const geo=obj.geometry,pos=geo.attributes.position
    for(let i=0;i<pos.count;i++){
      const x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i)
      if(shoe){
        const near=x>.016
        const pivot=near ? .054 : -.026
        const u=(x-pivot)*.93,h=y-.18,t=near ? -.29 : .21
        pos.setXYZ(i,pivot+u*Math.cos(t)-h*Math.sin(t),.135+(near ? .014 : 0)+u*Math.sin(t)+h*Math.cos(t),z+(near ? .067 : .034))
      }else if(leg){
        const near=obj.name==='TrousersR'
        const front=MathUtils.smoothstep(z,-.015,.095)
        const knee=MathUtils.smoothstep(Math.abs(x-.016),.075,.152)
        const drop=front*(1-knee)*(near ? .047 : .044)
        pos.setXYZ(i,.016+(x-.016)*(1+.045*knee),y-drop+.009*knee-(y-.14)*.1,z+front*(near ? .005 : -.004))
      }else{
        pos.setXYZ(i,.016+(x-.016)*.94,.112+(y-.112)*.94,z-.016)
      }
    }
    pos.needsUpdate=true
    if(!shoe)geo.computeVertexNormals()
    geo.computeBoundingSphere();geo.computeBoundingBox()
  })

  // Raised folds follow the nearer shin across the rear ankle.
  const cloth=(scene.getObjectByName('TrousersR') as Mesh).material
  for(const points of [
    [[.173,.149,.05],[.146,.128,.074],[.08,.111,.082],[-.005,.109,.097],[-.031,.133,.112]],
    [[-.133,.151,.032],[-.115,.138,.079],[-.054,.122,.119],[.012,.124,.146],[.052,.144,.157]]
  ]){
    const path=new CatmullRomCurve3(points.map(([x,y,z])=>new Vector3(x,y,z)))
    const tube=new TubeGeometry(path,42,.03,24,false)
    const attr=tube.attributes.position
    for(let i=0;i<attr.count;i++){
      const t=Math.floor(i/25)/42
      const q=path.getPointAt(t)
      const r=1-.44*MathUtils.smoothstep(t,.38,1)
      attr.setXYZ(i,q.x+(attr.getX(i)-q.x)*r,q.y+(attr.getY(i)-q.y)*r,q.z+(attr.getZ(i)-q.z)*r)
    }
    tube.computeVertexNormals()
    const fold=new Mesh(tube,cloth)
    scene.add(fold);scene.getObjectByName("Pelvis")!.attach(fold)
  }
}
