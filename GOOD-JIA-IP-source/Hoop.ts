import {Group,SphereGeometry,Float32BufferAttribute,Mesh,MeshStandardMaterial,TorusGeometry,MathUtils} from "three"

export function hoop(scene:Group){
  const painter=scene.getObjectByName('Painter') as Mesh
  const doll=scene.getObjectByName('Portrait') as Mesh
  const target=painter||doll||scene.getObjectByName('Character_repaired') as Mesh
  if(!target?.geometry?.index)return
  // Bind-space dimensions measured at the ear roots. Both sides share the same shell.
  const [mid,span,y0,z,w,h,d,r]=painter?[.019,.157,.724,.028,.040,.057,.020,.016]:
    doll?[-.002,.155,.764,-.031,.032,.041,.018,.014]:
    [.016,.108,.509,-.042,.031,.042,.019,.014]
  const x=mid-span-.006,y=y0-h
  const p=target.geometry.attributes.position
  for(let i=0;i<p.count;i++){
    const px=p.getX(i),py=p.getY(i),pz=p.getZ(i)
    const u=Math.abs(px-mid)-span,v=py-y0,q=pz-z
    if(painter&&py<.686&&pz>.047)continue
    const weight=MathUtils.smoothstep(u,-w,-.26*w)*
      (1-MathUtils.smoothstep(Math.abs(v),h*1.03,h*1.48))*
      (1-MathUtils.smoothstep(Math.abs(q),d*1.17,d*1.8))
    if(!weight)continue
    p.setXYZ(i,mid+Math.sign(px-mid)*(span+MathUtils.lerp(u,u*.47,weight)),y0+v*(1-.44*weight),z+q*(1-.67*weight))
  }
  p.needsUpdate=true
  const shell=new SphereGeometry(1,80,60)
  const a=shell.attributes.position,colors:number[]=[]
  for(let i=0;i<a.count;i++){
    const u=a.getX(i),v=a.getY(i),q=a.getZ(i)
    const rho=Math.hypot((u+.07)/.78,(v-.09)/.81)
    const front=MathUtils.smoothstep(q,0,.55)
    const bowl=front*(1-MathUtils.smoothstep(rho,.37,.83))
    const helix=front*Math.exp(-(((rho-.83)/.17)**2))
    const fold=front*Math.exp(-(((rho-.42)/.13)**2))*MathUtils.smoothstep(v,-.38,.24)
    a.setXYZ(i,w*(u*(1+.08*v)+.065*v),h*v,d*(q-.48*bowl+.14*helix+.15*fold-.14*u))
    colors.push(1-.18*bowl,1-.34*bowl,1-.39*bowl)
  }
  shell.setAttribute('color',new Float32BufferAttribute(colors,3));shell.computeVertexNormals()
  const skin=new MeshStandardMaterial({color:painter?0xe4ae82:doll?0xefd6b6:0xe7ae82,roughness:.8,vertexColors:true})
  const pair=new Group()
  for(const side of [-1,1]){
    const ear=new Mesh(shell,skin)
    ear.scale.x=side;ear.position.set(mid+side*span,y0,z)
    pair.add(ear)
  }
  // The fine post crosses the lobe front to back. The thicker arc hangs below it.
  const g=new TorusGeometry(r,r*.155,18,80)
  const v=g.attributes.position
  for(let i=0;i<v.count;i++){
    const t=(i%81)/80*2*Math.PI
    const u=1-.54*MathUtils.smoothstep(Math.sin(t),.42,.8)
    v.setXYZ(i,MathUtils.lerp(r*Math.cos(t),v.getX(i),u)*1.24,MathUtils.lerp(r*Math.sin(t),v.getY(i),u),v.getZ(i)*u)
  }
  g.computeVertexNormals()
  const ring=new Mesh(g,new MeshStandardMaterial({color:0xe8b772,metalness:.47,roughness:.33}))
  ring.rotation.y=.94
  ring.position.set(x,y-.002,z+.003)
  pair.add(ring)
  if(painter){
    pair.scale.setScalar(.765)
    pair.position.set(.018*.235,.511*.235,0)
    painter.add(pair)
  }else{
    scene.add(pair);scene.updateMatrixWorld(true)
    scene.getObjectByName('Head')?.attach(pair)
  }
}
