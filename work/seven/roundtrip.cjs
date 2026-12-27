const assert=require('node:assert/strict'),path=require('path'),{pathToFileURL}=require('node:url'),{chromium}=require('playwright');
(async()=>{
 const browser=await chromium.launch({headless:true,executablePath:process.env.CHROME_PATH||path.join(process.env.ProgramFiles||'','Google','Chrome','Application','chrome.exe'),args:['--enable-unsafe-swiftshader','--disable-background-networking']});
 try{
  const p=await browser.newPage({viewport:{width:740,height:830}}),errors=[];
  p.on('pageerror',err=>errors.push(err.message));p.on('request',r=>{if(!r.url().startsWith('file:')&&!r.url().startsWith('blob:'))errors.push(r.url())});
  await p.goto(pathToFileURL(path.resolve('outputs/Yukina-ModelRoom-07.html')).href);
  for(let suffix of ['','-Lite']){
   await p.setInputFiles('#model','outputs/Yukina-07'+suffix+'.glb');
   await p.waitForFunction(()=>!loading);let info=await p.locator('#info').textContent();assert(info.includes('Yukina-07'+suffix+'.glb'),await p.locator('#status').textContent());
   console.log(info,await p.evaluate(()=>({elements:avatar.items.length,color:avatar.items.every(q=>q.dimensional===3),tex:avatar.d.images.length})));
   assert(await p.evaluate(()=>avatar.items.length===22&&avatar.items.every(q=>q.dimensional===3)&&avatar.d.images.length===1));
   assert(await p.evaluate(()=>!!avatar.clip&&avatar.clip.tracks.length===9));
   for(let [key,angle] of [['front',0],['left',-.37],['back',Math.PI]]){
    await p.evaluate(y=>{yaw=y;panY=y>1?0:-.196;zoom=y>1?.975:1.48;schedule()},angle);
    await p.waitForTimeout(280);await p.screenshot({path:'work/seven-read'+key+suffix+'.jpg',quality:96})
   }
   await p.evaluate(()=>{yaw=0;zoom=1.48;panY=-.196;schedule()});
   await p.click('#warm');await p.waitForFunction(()=>avatar.variant===0&&avatar.items.some(q=>q.previousVariant===0));
   await p.click('#hearts');await p.waitForFunction(()=>avatar.variant===1&&avatar.items.filter(q=>q.variants[1]&&q.previousVariant===1).length===3);
   await p.screenshot({path:'work/seven-readlove'+suffix+'.jpg',quality:94});
   await p.click('#hearts');await p.click('#hello');
   await p.waitForFunction(()=>avatar.nodes.some(n=>n.clipWeights?.target0>.25));
   await p.waitForFunction(()=>avatar.nodes.some(n=>n.clipWeights?.target1>.78));
   await p.screenshot({path:'work/seven-readsmile'+suffix+'.jpg',quality:94});
   assert.equal(await p.evaluate(()=>g.getError()),0)
  }
  assert.deepEqual(errors,[])
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})

