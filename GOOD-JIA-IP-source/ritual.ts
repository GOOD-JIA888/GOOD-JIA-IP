import {crown} from "./Crown"
import {ritualProps} from "./RitualProps"
import {finishOracle} from "./OracleDetails"
import {BufferAttribute, Group, Mesh, MeshStandardMaterial, MathUtils, Quaternion, Vector3} from "three"

// V21 bind coordinates, in metres. Displace only the lower lip and chin.
export function ritual(scene:Group){
 const face=scene.getObjectByName("Character_repaired") as Mesh
 if(!face)return null
 crown(scene,face)
 const portrait=face.material as MeshStandardMaterial
 face.material=portrait
 portrait.normalScale.multiplyScalar(.12)
 portrait.onBeforeCompile=shader=>{
   shader.vertexShader='varying vec3 bindP;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n bindP=position;')
   shader.fragmentShader='varying vec3 bindP;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
     #include <map_fragment>
     float brim=smoothstep(.012,.025,bindP.z)*(1.-smoothstep(.070,.079,length((bindP.xy-vec2(.016,.720))*vec2(1.,1.36))));
     diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.823,.545,.025),brim);
     float mask=smoothstep(.366,.395,bindP.y)*(1.-smoothstep(.60,.628,bindP.y));
     float hair=mask*(1.-smoothstep(.037,.135,diffuseColor.r));
     vec3 nut=mix(vec3(.057,.026,.015),vec3(.014,.008,.006),smoothstep(.46,.550,bindP.y));
     diffuseColor.rgb=mix(diffuseColor.rgb,nut,hair*.94);
   `).replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\n roughnessFactor=mix(roughnessFactor,.82,hair);')
 }
 // Relax normals across connected triangles on the textured hair islands.
 const normal=face.geometry.attributes.normal, pos=face.geometry.attributes.position
 const triangles=face.geometry.index!.array
 const sums=new Float32Array(normal.count*3)
 for(let pass=0;pass<7;pass++){
   sums.fill(0)
   for(let i=0;i<triangles.length;i+=3){
     const a=triangles[i],b=triangles[i+1],c=triangles[i+2]
     const x=normal.getX(a)+normal.getX(b)+normal.getX(c)
     const y=normal.getY(a)+normal.getY(b)+normal.getY(c)
     const z=normal.getZ(a)+normal.getZ(b)+normal.getZ(c)
     for(let k=i;k<i+3;k++){
       const j=3*triangles[k];sums[j]+=x;sums[j+1]+=y;sums[j+2]+=z
     }
   }
   for(let i=0;i<normal.count;i++){
     const y=pos.getY(i),x=Math.abs(pos.getX(i)-.018)
     if(!((y>.54&&y<.61)||(y>.365&&y<.437)||(y<.48&&y>.42&&x>.071)))continue
     const nx=sums[i*3],ny=sums[i*3+1],nz=sums[i*3+2],len=Math.hypot(nx,ny,nz)
     if(len>.01)normal.setXYZ(i,nx/len,ny/len,nz/len)
   }
 }
 normal.needsUpdate=true
 const g=face.geometry,p=g.attributes.position,delta=new Float32Array(3*p.count)
 for(let i=0;i<p.count;i++){
   const x=p.getX(i)-.019,y=p.getY(i),z=p.getZ(i)
   delta[3*i+1]=.018*(1-MathUtils.smoothstep(Math.abs(x),.015,.042))*MathUtils.smoothstep(z,.025,.055)*MathUtils.smoothstep(y,.37,.405)*(1-MathUtils.smoothstep(y,.418,.431))
 }
 g.morphTargetsRelative=true
 g.morphAttributes.position=[new BufferAttribute(delta,3)]
 face.updateMorphTargets()

 scene.updateMatrixWorld(true)
 const props=ritualProps(scene)
 const animateDetails=finishOracle(scene)
 const joints=["ForearmL","HandL","Whisk"].map(name=>{
   const node=scene.getObjectByName(name)!
   return {node,base:node.quaternion.clone(),axis:new Vector3(0,0,1).applyQuaternion(node.getWorldQuaternion(new Quaternion()).invert())}
 })
 const q=new Quaternion()
 return (t:number,age:number,a:number)=>{
   face.morphTargetInfluences![0]=.39+a*.36*Math.sin(4*t+.35*Math.sin(t*2))
   const u=MathUtils.clamp(age/1.72,0,1),f=a*Math.sin(Math.PI*u)**2
   joints.forEach(({node,base,axis},i)=>{
     node.quaternion.copy(base).multiply(q.setFromAxisAngle(axis,[.29,.10,.14][i]*f*Math.sin(4*Math.PI*u-i*.45)))
   })
   animateDetails(age);props(age)
 }
}
