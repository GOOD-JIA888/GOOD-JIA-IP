const http=require('http'),fs=require('fs'),path=require('path'),{spawn}=require('child_process')
const root=path.resolve('out')
const server=http.createServer((req,res)=>{
let p=decodeURIComponent(new URL(req.url,'http://localhost').pathname)
let file=path.resolve(root,'.'+p+(p.endsWith('/')?'index.html':''))
if(!file.startsWith(root+path.sep)||!fs.existsSync(file)||!fs.statSync(file).isFile())return res.writeHead(404).end()
res.setHeader('Content-Type',({'.html':'text/html;charset=utf-8','.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.glb':'model/gltf-binary','.woff2':'font/woff2'})[path.extname(file)]||'application/octet-stream')
res.setHeader('Content-Length',fs.statSync(file).size)
if(file.endsWith('.glb'))console.log(file)
fs.createReadStream(file).pipe(res)
})
server.listen(4186,'127.0.0.1',async()=>{
const proc=spawn('C:/Program Files/Google/Chrome/Application/chrome.exe',['--headless','--no-first-run','--enable-unsafe-swiftshader','--remote-debugging-pipe','--user-data-dir='+process.env.TEMP+'/jiaipmobile'],{windowsHide:true,stdio:['ignore','ignore','ignore','pipe','pipe'],timeout:170000})
let id=0,sessionId,buf='',pending={}
function call(method,params={}){return new Promise(resolve=>{pending[++id]=resolve;proc.stdio[3].write(JSON.stringify({id,method,params,sessionId})+'\0')})}
proc.stdio[4].on('data',b=>{buf+=b;while(buf.includes('\0')){let i=buf.indexOf('\0'),m=JSON.parse(buf.slice(0,i));buf=buf.slice(i+1);if(m.method==='Log.entryAdded'&&m.params.entry.level==='error')console.log(m.params.entry.text.slice(-450));if(m.id)pending[m.id](m.result);if(m.method==='Runtime.exceptionThrown')console.log(m.params.exceptionDetails.exception?.description?.slice(0,250))}})
const {targetId}=await call('Target.createTarget',{url:'about:blank'})
sessionId=(await call('Target.attachToTarget',{targetId,flatten:true})).sessionId
await call('Runtime.enable');await call('Log.enable')
for(const [name,width,height] of [['tall',390,844],['small',375,667]]){
await call('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:width<500})
await call('Page.navigate',{url:'http://127.0.0.1:4186/'})
await new Promise(r=>setTimeout(r,1200))
fs.writeFileSync('../'+name+'-intro.png',Buffer.from((await call('Page.captureScreenshot')).data,'base64'))
await new Promise(r=>setTimeout(r,3100))
fs.writeFileSync('../'+name+'.png',Buffer.from((await call('Page.captureScreenshot')).data,'base64'))
await call('Runtime.evaluate',{expression:"document.querySelector('.switchDream').click()"})
await new Promise(r=>setTimeout(r,4500))
fs.writeFileSync('../'+name+'-dao.png',Buffer.from((await call('Page.captureScreenshot')).data,'base64'))
console.log((await call('Runtime.evaluate',{expression:"JSON.stringify(performance.getEntriesByType('resource').filter(e=>e.name.includes('.glb')).map(e=>[e.name,e.transferSize,e.duration]))"})).result)
for(const type of ['mouseMoved','mousePressed','mouseReleased'])await call('Input.dispatchMouseEvent',{type,x:width/2-5,y:height*.45,button:'left',clickCount:1})
for(let i=0;i<4;i++){
await new Promise(r=>setTimeout(r,420))
fs.writeFileSync('../'+name+'-wave'+i+'.png',Buffer.from((await call('Page.captureScreenshot')).data,'base64'))
}
if(width>700){
for(const [type,x] of [['mousePressed',530],['mouseMoved',628],['mouseReleased',628]])await call('Input.dispatchMouseEvent',{type,x,y:440,button:'left',buttons:type==='mouseReleased'?0:1,clickCount:1})
await new Promise(r=>setTimeout(r,1200))
fs.writeFileSync('../back.png',Buffer.from((await call('Page.captureScreenshot')).data,'base64'))
}
await call('Runtime.evaluate',{expression:"document.querySelector('.switchDream').click()"})
await new Promise(r=>setTimeout(r,510))
fs.writeFileSync('../'+name+'-half.png',Buffer.from((await call('Page.captureScreenshot')).data,'base64'))
await new Promise(r=>setTimeout(r,4800))
fs.writeFileSync('../'+name+'-return.png',Buffer.from((await call('Page.captureScreenshot')).data,'base64'))
for(const type of ['mouseMoved','mousePressed','mouseReleased'])await call('Input.dispatchMouseEvent',{type,x:width*(width<500?.682:.625),y:height*.406,button:'left',clickCount:1})
await new Promise(r=>setTimeout(r,900))
fs.writeFileSync('../'+name+'-brush.png',Buffer.from((await call('Page.captureScreenshot')).data,'base64'))
await call('Runtime.evaluate',{expression:"document.documentElement.dataset.theme='light'"})
await new Promise(r=>setTimeout(r,1800))
fs.writeFileSync('../'+name+'-light.png',Buffer.from((await call('Page.captureScreenshot')).data,'base64'))
if(width>700){for(const [type,x] of [['mousePressed',855],['mouseMoved',968],['mouseReleased',968]])await call('Input.dispatchMouseEvent',{type,x,y:440,button:'left',buttons:type==='mouseReleased'?0:1,clickCount:1});await new Promise(r=>setTimeout(r,900));fs.writeFileSync('../side.png',Buffer.from((await call('Page.captureScreenshot')).data,'base64'))}
}
await call('Browser.close');server.close()
})











