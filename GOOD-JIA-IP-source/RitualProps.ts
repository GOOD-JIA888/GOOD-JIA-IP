import {CanvasTexture,Group,Mesh,MeshBasicMaterial,MeshStandardMaterial,PlaneGeometry,SRGBColorSpace,TubeGeometry,CubicBezierCurve3,Vector3,CylinderGeometry,DoubleSide} from 'three'
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js'

function seal(i:number){
 const canvas=document.createElement('canvas');canvas.width=200;canvas.height=480
 const c=canvas.getContext('2d')!
 c.fillStyle='#ffda71';c.fillRect(0,0,200,480)
 c.strokeStyle='#ae381c';c.lineWidth=5
 c.strokeRect(10,10,180,460);c.strokeRect(69,374,62,62)
 c.beginPath()
 for(const y of [64,92,302,330,407]){
   c.moveTo(41,y);c.lineTo(96,y-27);c.lineTo(156,y)
 }
 c.moveTo(100,32);c.lineTo(100,120);c.moveTo(126,277);c.lineTo(70,348);c.lineTo(129,347);c.lineTo(100,425);c.stroke()
 c.translate(100,198)
 if(i<3){
   c.fillStyle=['#001e36','#330000','#00005b'][i]
   c.beginPath();c.roundRect(-72,-72,144,144,26);c.fill()
   c.font='bold 93px Arial';c.textAlign='center';c.fillStyle=['#31a8ff','#ff9a00','#99f'][i]
   c.fillText(['Ps','Ai','Pr'][i],0,33)
 }else if(i===3){
   ;['#f24e1e','#ff7262','#a259ff','#1abcfe','#0acf83'].forEach((v,j)=>{
    c.fillStyle=v;c.beginPath();c.roundRect(j%2?0:-52,Math.floor(j/2)*52-78,52,52,j===3?26:j%2?[0,26,26,0]:[26,0,j===4?26:0,26]);c.fill()
   })
 }else if(i===4){
   const g=c.createLinearGradient(-50,50,50,-50);g.addColorStop(0,'#165ce6');g.addColorStop(.55,'#8a57e8');g.addColorStop(1,'#ff5561')
   c.fillStyle=g;c.beginPath();c.moveTo(0,-85)
   for(let j=0;j<4;j++){c.quadraticCurveTo(6,-6,85,0);c.rotate(Math.PI/2)}c.fill()
 }else if(i===5){
   c.fillStyle='#b34121'
   for(let j=0;j<13;j++){c.rotate(2*Math.PI/13);c.fillRect(-8,-72-j%3*5,16,84)}
 }
 if(i===6){
   c.fillStyle='#143c35';c.scale(6.4,6.4);c.translate(-12,-12)
   c.fill(new Path2D('M22.2819 9.8211a5.9847 5.9847 0 0 0-.5157-4.9108 6.0462 6.0462 0 0 0-6.5098-2.9A6.0651 6.0651 0 0 0 4.9807 4.1818a5.9847 5.9847 0 0 0-3.9977 2.9 6.0462 6.0462 0 0 0 .7427 7.0966 5.98 5.98 0 0 0 .511 4.9107 6.051 6.051 0 0 0 6.5146 2.9001A5.9847 5.9847 0 0 0 13.2599 24a6.0557 6.0557 0 0 0 5.7718-4.2058 5.9894 5.9894 0 0 0 3.9977-2.9001 6.0557 6.0557 0 0 0-.7475-7.0729zm-9.022 12.6081a4.4755 4.4755 0 0 1-2.8764-1.0408l.1419-.0804 4.7783-2.7582a.7948.7948 0 0 0 .3927-.6813v-6.7369l2.02 1.1686a.071.071 0 0 1 .038.052v5.5826a4.504 4.504 0 0 1-4.4945 4.4944zm-9.6607-4.1254a4.4708 4.4708 0 0 1-.5346-3.0137l.142.0852 4.783 2.7582a.7712.7712 0 0 0 .7806 0l5.8428-3.3685v2.3324a.0804.0804 0 0 1-.0332.0615L9.74 19.9502a4.4992 4.4992 0 0 1-6.1408-1.6464zM2.3408 7.8956a4.485 4.485 0 0 1 2.3655-1.9728V11.6a.7664.7664 0 0 0 .3879.6765l5.8144 3.3543-2.0201 1.1685a.0757.0757 0 0 1-.071 0l-4.8303-2.7865A4.504 4.504 0 0 1 2.3408 7.872zm16.5963 3.8558L13.1038 8.364 15.1192 7.2a.0757.0757 0 0 1 .071 0l4.8303 2.7913a4.4944 4.4944 0 0 1-.6765 8.1042v-5.6772a.79.79 0 0 0-.407-.667zm2.0107-3.0231l-.142-.0852-4.7735-2.7818a.7759.7759 0 0 0-.7854 0L9.409 9.2297V6.8974a.0662.0662 0 0 1 .0284-.0615l4.8303-2.7866a4.4992 4.4992 0 0 1 6.6802 4.66zM8.3065 12.863l-2.02-1.1638a.0804.0804 0 0 1-.038-.0567V6.0742a4.4992 4.4992 0 0 1 7.3757-3.4537l-.142.0805L8.704 5.459a.7948.7948 0 0 0-.3927.6813zm1.0976-2.3654l2.602-1.4998 2.6069 1.4998v2.9994l-2.5974 1.4997-2.6067-1.4997Z'))
 }
 const map=new CanvasTexture(canvas);map.colorSpace=SRGBColorSpace
 return new MeshBasicMaterial({map,side:DoubleSide,transparent:true,depthWrite:false})
}

export function ritualProps(scene:Group){
 scene.traverse(o=>{if(o.name.startsWith('Whisk_hair'))o.visible=false})
 const whisk=new Group()
 whisk.position.set(.277,.299,.079);scene.add(whisk)
 const collar=new Mesh(new CylinderGeometry(.012,.008,.037,24),new MeshStandardMaterial({color:0x87532e}))
 collar.rotation.z=-.79;whisk.add(collar)
 for(const y of [-.013,.009,.017]){
   const ring=new Mesh(new CylinderGeometry(.0125,.0125,.003,24),new MeshStandardMaterial({color:0xe9b867,metalness:.44}))
   ring.position.y=y;collar.add(ring)
 }
 const hair=new Group();whisk.add(hair);hair.position.set(.012,.012,0)
 for(let k=0;k<3;k++){
   const threads=Array.from({length:22},(_,j)=>{
     const x=Math.cos(j*2.4+k),z=Math.sin(j*2.4+k),r=.01+j*.00088
     const path=new CubicBezierCurve3(new Vector3(x*.005,0,z*.005),new Vector3(.077+x*.014,.05,z*r),new Vector3(.032+r*x,-.105,z*r),new Vector3(.084+x*r,-.163+.016*Math.sin(j*4+k),.015+z*r))
     const tube=new TubeGeometry(path,18,.0032,5)
     const p=tube.attributes.position
     for(let n=0;n<p.count;n++){
       const t=Math.floor(n/6)/18,center=path.getPointAt(t)
       const v=new Vector3().fromBufferAttribute(p,n).lerp(center,.95*t**4)
       p.setXYZ(n,v.x,v.y,v.z)
     }
     return tube
   })
   hair.add(new Mesh(mergeGeometries(threads),new MeshStandardMaterial({color:[0xfff5da,0xe2d2b7,0xf9edd6][k],roughness:.81})))
 }
 scene.getObjectByName('Whisk')!.attach(whisk)
 const papers=Array.from({length:7},(_,i)=>{
   const paper=new Mesh(new PlaneGeometry(.057,.137,5,18),seal(i));paper.visible=false;scene.add(paper);return paper
 })
 return (age:number)=>{
   hair.rotation.z=age<2?.22*Math.sin(9*age)*Math.sin(Math.PI*age/2)**2:0
   papers.forEach((p,i)=>{
     const t=(age-i*.195)/(3.05+.19*Math.cos(i*4))
     p.visible=t>0&&t<1
     if(!p.visible)return
     const a=t*(9+i*.5)+i*2
     p.position.set([-.31,.32,-.207,.44,.211,-.427,.285][i]+.065*Math.sin(a)+.014*Math.sin(2*a),.915-1.025*t+.021*Math.cos(a*2),.275+.035*Math.sin(a))
     p.rotation.set(.52*Math.sin(a*1.7),1.09*Math.cos(a),.51*Math.sin(a)+.14*Math.cos(a*2))
     const fade=Math.min(1,t/.2,(1-t)/.29)
     p.material.opacity=fade*fade*(3-2*fade)
     const pos=p.geometry.attributes.position
     for(let n=0;n<pos.count;n++)pos.setZ(n,.012*Math.sin(a*1.6+pos.getY(n)*41)+pos.getX(n)*.44*Math.sin(a+pos.getY(n)*34))
     pos.needsUpdate=true
   })
 }
}
