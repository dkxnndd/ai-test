const {chromium}=require('playwright'),assert=require('node:assert'),{pathToFileURL}=require('node:url');
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROME_PATH||require('path').join(process.env.ProgramFiles||'','Google','Chrome','Application','chrome.exe'),headless:true,args:['--enable-unsafe-swiftshader','--disable-background-networking']});
try{let p=await b.newPage({viewport:{width:process.argv[2]?1120:790,height:790}});let errs=[];p.setDefaultTimeout(16000);
p.on('pageerror',e=>{errs.push(e.message);console.log(e.message)});p.on('console',m=>console.log(m.text().slice(0,200)));p.on('request',r=>{if(!r.url().startsWith('file:')&&!r.url().startsWith('blob:'))errs.push(r.url())});
await p.goto(pathToFileURL(process.cwd()+'/outputs/Yukina-Atelier.html').href);
if(errs.length)throw Error(errs[0]);
console.log(await p.evaluate(()=>[blocks.length,blocks.reduce((n,b)=>n+b.indices.length/3,0),blocks.reduce((n,b)=>n+b.pos.length/3,0)]));
let shot=async(n,yaw=0,tilt=0,scale=1,index=0)=>{await p.evaluate(([yaw,tilt,scale,index])=>{if(typeof paused!=='undefined')paused=true;Object.assign(V,{yaw,tilt,scale,nod:0,turn:0});render(V,names.map((_,i)=>i+1===index?1:0))},[yaw,tilt,scale,index]);await p.waitForTimeout(130);await p.screenshot({path:'work/six'+n+'.jpg',quality:95});console.log(n)};
await shot('face');await shot('bust',-.27,-.18,1.16);await shot('side',-1.4);await shot('wink',.32,.10,1.42,5);
if(process.argv[2])for(let i=1;i<=7;i++)await shot(i,0,0,1.24,i);
assert.equal(await p.evaluate(()=>g.getError()),0);assert.deepEqual(errs,[]);
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1})
