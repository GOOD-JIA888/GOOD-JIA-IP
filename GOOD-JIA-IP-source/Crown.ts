import {CanvasTexture,Group,Mesh,MeshStandardMaterial,SRGBColorSpace,RingGeometry,BufferGeometry,MathUtils} from 'three'
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js'

// Restore the scanned brim under the inlay and bend every layer to its crown.
export function crown(scene:Group,face:Mesh){
  const cx=.016, cy=.720
  const surface=(x:number,y:number)=>.067-.81*y-2.9*x*x
  const p=face.geometry.attributes.position,n=face.geometry.attributes.normal
  for(let i=0;i<p.count;i++){
    const x=p.getX(i)-cx,y=p.getY(i)-cy,z=p.getZ(i)
    const k=(1-MathUtils.smoothstep(Math.hypot(x,y*1.36),.064,.084))*MathUtils.smoothstep(z,.009,.025)
    if(!k)continue
    p.setZ(i,MathUtils.lerp(z,surface(x,y),k))
    const len=Math.hypot(5.8*x,.81,1)
    n.setXYZ(i,MathUtils.lerp(n.getX(i),5.8*x/len,k),MathUtils.lerp(n.getY(i),.81/len,k),MathUtils.lerp(n.getZ(i),1/len,k))
  }
  p.needsUpdate=n.needsUpdate=true
  const badge=new Group()
  function mount(geo:BufferGeometry,mat:MeshStandardMaterial){
    const a=geo.attributes.position
    for(let i=0;i<a.count;i++){
      const x=a.getX(i),y=.724*a.getY(i),h=a.getZ(i)
      a.setXYZ(i,cx+x,cy+y+h*.58,surface(x,y)+h*.81)
    }
    geo.computeVertexNormals()
    badge.add(new Mesh(geo,mat))
  }
  const brass=new MeshStandardMaterial({color:0xad681e,metalness:.48,roughness:.38})
  const ink=new MeshStandardMaterial({color:0x201818,roughness:.48})
  function band(inner:number,outer:number,z:number,material:MeshStandardMaterial,segments=96){
    const geo=new RingGeometry(inner,outer,segments,12,Math.PI/8)
    geo.translate(0,0,z)
    mount(geo,material)
  }
  const canvas=document.createElement('canvas');canvas.width=canvas.height=1024
  const c=canvas.getContext('2d')!
  const black='#191616',ivory='#fff6db'
  c.fillStyle=ivory;c.fillRect(0,0,1024,1024)
  c.fillStyle=black;c.beginPath();c.arc(512,512,512,Math.PI/2,Math.PI*1.5)
  c.arc(512,256,256,-Math.PI/2,Math.PI/2,true)
  c.arc(512,768,256,-Math.PI/2,Math.PI/2);c.fill()
  for(const [y,color] of [[256,black],[768,ivory]] as const){
    c.fillStyle=color;c.beginPath();c.arc(512,y,78,0,Math.PI*2);c.fill()
  }
  const map=new CanvasTexture(canvas);map.colorSpace=SRGBColorSpace;map.anisotropy=8
  band(.066,.069,.0048,brass,8)
  band(.032,.0345,.005,brass)
  band(0,.032,.0045,new MeshStandardMaterial({map,roughness:.49}))
  const strips=[]
  // South at top, clockwise. Least significant bit is the innermost line.
  const gua=[7,6,2,4,0,1,5,3]
  for(let i=0;i<8;i++)for(let line=0;line<3;line++){
    const r=.0395+.0105*line,span=r*.724
    const solid=gua[i]&(1<<line)
    const w=solid?span:(span-.006)/2
    for(const sign of solid?[0]:[-1,1]){
      const strip=new RoundedBoxGeometry(w,.0068,.0028,2,.00078)
      strip.translate(sign*(w+.006)/2,r,.0045);strip.rotateZ(-Math.PI*i/4)
      strips.push(strip)
    }
  }
  const combined=mergeGeometries(strips)
  mount(combined,ink);strips.forEach(g=>g.dispose())
  scene.add(badge);scene.getObjectByName('Head')!.attach(badge)
}
