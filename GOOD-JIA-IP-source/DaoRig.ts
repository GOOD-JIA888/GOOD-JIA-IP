import {BufferAttribute,MathUtils,Mesh,Vector3} from 'three'

// Coordinates are in the original Tripo object's local space.
export function prepareDao(mesh:Mesh){
 const g=mesh.geometry, pos=g.attributes.position
 if(mesh.name!=='DaoJia'||g.morphAttributes.position)return
 const names=['turn','nod','gazeX','gazeY','blink']
 const buffers=names.map(()=>new Float32Array(pos.count*3))
 const v=new Vector3()
 for(let i=0;i<pos.count;i++){
 v.fromBufferAttribute(pos,i)
 const x=v.x-.018,y=v.y-.355,z=v.z+.042
 const w=MathUtils.smoothstep(v.y,.345,.406)
 const eyeX=Math.abs(x)-.048,eyeY=v.y-.503
 const e=(1-MathUtils.smoothstep(Math.hypot(eyeX,eyeY*1.4),.013,.032))*MathUtils.smoothstep(v.z,.009,.035)
 buffers[0].set([z*w*.13,0,-x*w*.13],3*i)
 buffers[1].set([0,z*w*.075,-y*w*.075],3*i)
 buffers[2][3*i]=e*.004
 buffers[3][3*i+1]=e*.003
 buffers[4][3*i+1]=-eyeY*e*.46
 }
 g.morphTargetsRelative=true
 g.morphAttributes.position=buffers.map((b,i)=>{const a=new BufferAttribute(b,3);a.name=names[i];return a})
 mesh.updateMorphTargets()
}
