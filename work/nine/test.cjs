const assert=require('node:assert/strict'),{chromium}=require('playwright'),path=require('path'),{pathToFileURL}=require('url'),fs=require('fs');
(async()=>{
const b=await chromium.launch({headless:true,downloadsPath:path.resolve("work","browser-export"),executablePath:process.env.CHROME_PATH||path.resolve(process.env.ProgramFiles,'Google/Chrome/Application/chrome.exe'),args:['--enable-unsafe-swiftshader','--disable-background-networking']});
try{
const p=await b.newPage({viewport:{width:1120,height:802},acceptDownloads:true}),errors=[];
p.on('pageerror',e=>{console.error(e.message);errors.push(e.message)});p.on('console',m=>{if(m.type()==='error')console.log(m.text().slice(0,400))});
p.on('request',r=>{if(!/^(file:|blob:|data:)/.test(r.url()))errors.push(r.url())});
await p.goto(pathToFileURL(path.resolve('outputs/Yukina-Snowfall-09.html')).href);
await p.waitForFunction(()=>$('msg').hidden,null,{timeout:12000});
assert.equal(await p.evaluate(()=>o.items.filter(q=>Object.keys(q.effects).filter(k=>k.startsWith("T")).length===41).length),10);console.log(await p.evaluate(()=>[o.tris,Object.keys(o.bones).length,o.items.length,o.items.filter(q=>Object.keys(q.effects).filter(k=>k.startsWith('T')).length===41).length]));
let snap=async key=>{await p.waitForTimeout(240);await p.screenshot({path:'work/private/state'+key+'.jpg',quality:94})};
await snap('home');
await p.click('#silk');await p.waitForFunction(()=>!freeHair);await p.click('#silk');await p.waitForFunction(()=>freeHair);
await p.evaluate(()=>{angle=yaw=Math.PI;paused=true});await snap('back');
await p.evaluate(()=>{angle=yaw=.88});await snap('side');
await p.evaluate(()=>{angle=yaw=0;paused=false});

for(let i of [1,2,3,4,5,6,7,8,9]){
 await p.locator('#poses button').nth(i).click();await p.waitForFunction(k=>action===k,i);
 if(i===1||i===4)await p.waitForFunction(()=>t-start>1);
 else if(i!==2)await p.waitForFunction(k=>ex[k]>.86,i);
 if([1,3,4,7,9].includes(i))await snap(i)
}
await p.click('#track');await p.mouse.move(1070,155);await p.waitForFunction(()=>fX>.4);
await p.click('#auto');await p.click('#auto');await p.click('#night');await p.click('#still');
await p.locator('footer button').first().click();await snap('full');
await p.click('#night');await p.click('#still');await p.locator('#poses button').first().click();await p.locator('footer button').nth(2).click();await p.setViewportSize({width:390,height:844});await snap('mobile');
assert.equal(await p.evaluate(()=>g.getError()),0);assert.equal(await p.evaluate(()=>document.body.scrollWidth<=innerWidth),true);
let [d]=await Promise.all([p.waitForEvent('download'),p.click('#download')]);assert(fs.readFileSync(await d.path()).equals(fs.readFileSync('outputs/Yukina-09.vrm')));
assert.deepEqual(errors,[]);console.log('Passed interactive controls and byte-for-byte VRM export');
}finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})