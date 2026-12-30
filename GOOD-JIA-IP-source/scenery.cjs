const fs=require('fs'),sharp=require('sharp')
let seed=105758
const rand=()=> (seed=seed*16807%2147483647)/2147483647
const W=2100,H=1100,buf=Buffer.alloc(W*H*4)
function field(n){let a=Array.from({length:n+2},rand);return x=>{let t=x*n,i=Math.floor(t),s=t-i;return a[i]+(a[i+1]-a[i])*s*s*(3-2*s)}}
for(let l=0;l<5;l++){
let noises=Array.from({length:10},(_,k)=>field(5*2**k)),peaks=Array.from({length:17},()=>[rand(),.014+rand()*.065,rand()*.28])
for(let x=0;x<W;x++){
let u=x/W,edge=Math.abs(2*u-1),r=noises.reduce((a,f,i)=>a+(f(u)-.5)*.19*.58**i,0)
let h=.81+.056*l-.24*edge+r-Math.max(...peaks.map(([c,w,a])=>a*Math.exp(-(((u-c)/w)**2))))*edge
for(let y=Math.max(0,Math.floor(h*H));y<H;y++){
let v=y/H,d=v-h,i=(y*W+x)*4,k=rand(),fog=Math.min(1,d*6)*(4-l)*.17
let f=(.9-l*.18+fog*.86)*(1-.37*noises[5](u+d*.07)-.24*k)+k*.04
buf[i]=Math.max(3,154*f);buf[i+1]=Math.min(255,16+199*f);buf[i+2]=Math.min(255,22+177*f);buf[i+3]=255
}}}
sharp(buf,{raw:{width:W,height:H,channels:4}}).webp({quality:86}).toFile('public/karst.webp')
sharp(Buffer.from(Array.from({length:256*256},()=>rand()*255)),{raw:{width:256,height:256,channels:1}}).png().toFile('public/grit.png')
