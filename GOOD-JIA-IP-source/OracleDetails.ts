import {peachSword,lettering,seatedPose} from "./Carving"
import {Group, Mesh, MeshStandardMaterial, MeshBasicMaterial, SphereGeometry, CanvasTexture, SRGBColorSpace, PlaneGeometry, MathUtils, Vector3} from "three"

// Attach the eyelids in bind space so they follow all head rotations.
export function finishOracle(scene:Group){
 const head=scene.getObjectByName('Head')!
 const ivory=new MeshStandardMaterial({color:0xe9bc93,roughness:.78})
 const ink=new MeshStandardMaterial({color:0x1c100e,roughness:.72})
 const white=new MeshBasicMaterial({color:0xf1dcac})
 const sphere=new SphereGeometry(1,32,20)
 const eyes=[-.031,.066].map(x=>{
   const eye=new Group()
   eye.position.set(x,.511,.060)
   function layer(mat:MeshStandardMaterial|MeshBasicMaterial,w:number,h:number,z:number,dx=0,dy=0){
     const part=new Mesh(sphere,mat)
     part.position.set(dx,dy,z)
     part.scale.set(w,h,.003)
     eye.add(part)
   }
   // A narrow upper arc and dark oval echo the painted sleeping eyelid.
   layer(ivory,.020,.010,.0005)
   layer(ink,.017,.0021,.002,0,.0055)
   layer(ink,.0072,.008,.004,x<0?.001:-.001,0)
   layer(white,.00145,.00145,.006,-.002,.003)
   scene.add(eye);head.attach(eye)
   return eye
 })
 scene.traverse(o=>{
   if(/^(Props_Incense|Ash_bed|Burnt_tip|Incense|Silver_ash)/.test(o.name)){
     o.position.x+=.063;o.position.z+=.045
   }
 })
 seatedPose(scene)
 peachSword(scene)
 lettering(scene)
 const label=scene.getObjectByName("Seal_Yuan") as Mesh
 label.position.z+=.0022
 const seal=scene.getObjectByName("Seal") as Mesh
 seal.position.z+=.0008
 const badge=new MeshStandardMaterial({color:0x1c1510,roughness:.4})
 seal.material=badge
 // Retain the original three sandalwood stems and their ash caps.
 for(const suffix of ["","001","002"]){
   const stick=scene.getObjectByName("Incense"+suffix)!
   stick.scale.x*=1.65;stick.scale.z*=1.65
 }
 const screen=scene.getObjectByName("Frosted_dashboard001") as Mesh<PlaneGeometry,MeshStandardMaterial>
 const lcd=screen.material
 lcd.emissiveIntensity=.12
 lcd.onBeforeCompile=shader=>{
  shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`
    #include <map_fragment>
    float grey = dot(diffuseColor.rgb,vec3(.299,.587,.114));
    diffuseColor.rgb=mix(mix(vec3(grey),diffuseColor.rgb,.54),vec3(.94,.78,.61),.16);
  `)
 }
 const canvas=document.createElement("canvas")
 canvas.width=512;canvas.height=296
 const c=canvas.getContext("2d")!
 const frost=c.createLinearGradient(70,35,420,254)
 frost.addColorStop(0,'#fffffd');frost.addColorStop(.54,'#edf6f4');frost.addColorStop(1,'#d2dfdf')
 c.shadowColor='#2e193678';c.shadowBlur=23;c.shadowOffsetY=13
 c.fillStyle=frost;c.beginPath();c.roundRect(27,55,458,177,54);c.fill()
 c.shadowBlur=0;c.shadowOffsetY=0
 c.strokeStyle='#ffffff';c.lineWidth=5;c.stroke()
 c.fillStyle='#142e31';c.textBaseline='middle';c.font='bold 64px Arial'
 c.fillText('working...',163,146,286)
 // Keep the label static. Rotate just the premade alpha ramp on the GPU.
 const icon=document.createElement('canvas');icon.width=icon.height=256
 const pen=icon.getContext('2d')!
 pen.translate(128,128)
 pen.lineWidth=33;pen.lineCap='round'
 for(let i=0;i<12;i++){
   pen.rotate(Math.PI/6)
   pen.strokeStyle='rgba(0,103,91,'+(.13+.87*(i/11)**1.6)+')'
   pen.beginPath();pen.arc(0,0,92,0,.20);pen.stroke()
 }
 const dial=new CanvasTexture(icon);dial.colorSpace=SRGBColorSpace
 const spinner=new Mesh(new PlaneGeometry(.046,.046),new MeshBasicMaterial({map:dial,transparent:true,depthWrite:false,toneMapped:false}))
 spinner.position.set(-.059,.002,.0007)
 spinner.renderOrder=2
 const map=new CanvasTexture(canvas);map.colorSpace=SRGBColorSpace;map.anisotropy=4
 const glass=new MeshBasicMaterial({map,transparent:true,depthWrite:false,toneMapped:false})
 const panel=new Mesh(new PlaneGeometry(.20,.116),glass)
 panel.renderOrder=1;panel.add(spinner);scene.add(panel)
 const smooth=(x:number)=>MathUtils.smootherstep(x,0,1)
 return (age:number)=>{

   const open=smooth(age/.19)*(1-smooth((age-1.55)/.32))
   for(const eye of eyes){eye.visible=open>.02;eye.scale.y=Math.max(.01,open)}
   const lift=smooth((age-.12)/.48)*(1-smooth((age-2)/.54))
   panel.visible=lift>.005
   panel.position.set(-.351,.139,-.071+.084*lift)
   panel.rotation.set(-.04*(1-lift),0,0)
   panel.scale.setScalar(.29+.56*lift+.048*Math.sin(Math.PI*lift))
   glass.opacity=.98*lift
   spinner.material.opacity=lift
   spinner.rotation.z=-age*2*Math.PI/.91
 }
}
