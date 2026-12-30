const sharp=require('sharp')
let seed=88
const random=()=> (seed=seed*16807%2147483647)/2147483647
let w=1920,h=360,out=Buffer.alloc(w*h*3)
let rings=Array.from({length:900},random)
for(let y=0;y<h;y++)for(let x=0;x<w;x++){
 let u=x/w,v=y/h,t=y+3*Math.sin(10*u+v*8)+2*Math.sin(5*u-5*v)+.45*Math.sin(29*u+v*5)+8*Math.exp(-((u-.33)**2*46+(v-.39)**2*90))
 let n=(random()-.5)*10+Math.sin(t*.63)*3+Math.sin(t*.11)*4+rings[Math.floor(200+t*1.6)]*13-7+(random()<.014?-18:0)
 let i=(y*w+x)*3
 out[i]=202+n;out[i+1]=172+n;out[i+2]=132+n
}
sharp(out,{raw:{width:w,height:h,channels:3}}).webp({quality:89}).toFile('public/oak.webp')
let paths=''
function branch(x,y,a,l,d){
 const X=x+Math.cos(a)*l,Y=y+Math.sin(a)*l
 paths+='<path d="M'+x+' '+y+' Q'+(x+X)/2+' '+((y+Y)/2+15)+' '+X+' '+Y+'" stroke="black" fill="none" stroke-width="'+(d*3+2)+'"/>'
 if(d)for(let s of [-1,1])branch(X,Y,a+s*(.2+random()*.65),l*(.60+random()*.28),d-1)
 else for(let i=-1;i<2;i++)paths+='<ellipse rx="'+(40+random()*32)+'" ry="14" transform="translate('+X+' '+Y+') rotate('+((a+i*.82)*57)+') translate(45 0)"/>'
}
branch(1580,390,-2.76,248,4);branch(1570,790,-2.52,237,4);branch(-60,850,-.9,210,3)
sharp(Buffer.from('<svg width="1440" height="900" xmlns="http://www.w3.org/2000/svg">'+paths+'</svg>')).blur(13).resize(900).webp().toFile('public/bough.webp')
