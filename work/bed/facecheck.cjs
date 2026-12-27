const {chromium}=require('playwright'),assert=require('node:assert'),{pathToFileURL}=require('node:url');
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROME_PATH||require('node:path').join(process.env.ProgramFiles||'','Google','Chrome','Application','chrome.exe'),headless:true,args:['--enable-unsafe-swiftshader','--disable-background-networking']});
try{let p=await b.newPage({viewport:{width:1152,height:822}});let errs=[];p.setDefaultTimeout(12000);p.on('pageerror',e=>{errs.push(e.message);console.log(e.message)});p.on('console',m=>console.log(m.text().slice(0,300)));p.on('request',r=>{if(!r.url().startsWith('file:'))errs.push(r.url())});
await p.goto(pathToFileURL(process.cwd()+'/outputs/Yukina-Face.html').href);let msg=await p.locator('#message').textContent();if(msg)throw Error(msg);
const shot=async n=>{await p.waitForTimeout(130);await p.screenshot({path:'work/five'+n+'.jpg',quality:95});console.log(n)};
await p.evaluate(()=>{paused=true;view.tilt=view.nod=view.look=0;draw(view,m)});await shot('front');
const set=async (n,yaw=0,zoom=1,night=false)=>p.evaluate(([n,yaw,zoom,night])=>{
 choose(n);paused=true;view.yaw=yaw;view.zoom=focus=zoom;view.night=document.body.classList.toggle('night',night);
 let ticks=n===1?6:39;for(let i=0;i<ticks;i++){time+=.02;update(.02)}if(n!==1)m.blink=0;sync();draw(view,m);return [pick,view.look,m.blink]
},[n,yaw,zoom,night]);
for(let n of [2,3,4,5,6,7,8,1]){console.log(await set(n,n===2?-.33:0,n===2?1.38:1));await shot(n)}
await set(0,1.42);await shot('side');await set(8,.13,1.2,true);await p.setViewportSize({width:393,height:845});await p.waitForTimeout(400);await shot('phone');
await p.click('#normal');await p.click('#track');await p.click('#auto');assert(await p.evaluate(()=>showcase&&follow));await p.keyboard.press('4');assert(await p.evaluate(()=>!showcase&&pick===4));assert.equal(await p.evaluate(()=>canvas.getContext('webgl2').getError()),0);assert.deepEqual(errs,[]);console.log('OK')
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1})
