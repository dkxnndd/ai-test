// 离线浏览器操作、导出和独立解析。只在本地生成检查截图。
const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),{pathToFileURL}=require('node:url');
function inspect(file){
 const data=fs.readFileSync(file);assert.equal(data.subarray(0,4).toString(),'glTF');assert.equal(data.readUInt32LE(4),2);assert.equal(data.readUInt32LE(8),data.length);assert.equal(data.readUInt32LE(16),0x4e4f534a);
 let end=20+data.readUInt32LE(12);assert.equal(end%4,0);assert.equal(data.readUInt32LE(end+4),0x004e4942);
 const d=JSON.parse(data.toString('utf8',20,end)),bin=data.subarray(end+8);assert.equal(d.buffers[0].byteLength,bin.length);assert.equal(bin.length,data.readUInt32LE(end));
 for(let a of d.bufferViews){assert.equal(a.byteOffset%4,0);assert(a.byteOffset+a.byteLength<=bin.length&&a.byteLength>0)}
 const entries=d.accessors.map(a=>{
  let times={VEC4:4,VEC3:3,VEC2:2,SCALAR:1}[a.type],v=d.bufferViews[a.bufferView],Type={5123:Uint16Array,5126:Float32Array}[a.componentType];
  assert(Type);assert.equal(v.byteLength,a.count*times*Type.BYTES_PER_ELEMENT);
  let out=new Type(bin.buffer,bin.byteOffset+v.byteOffset,a.count*times);
  assert(out.every(Number.isFinite));
  if(a.min)for(let i=0;i<out.length;i++){assert(out[i]>=a.min[i%times]&&out[i]<=a.max[i%times])}
  return out
 });
 const image=d.bufferViews[d.images[0].bufferView],at=image.byteOffset;
 assert.equal(bin.toString('hex',at,at+8),'89504e470d0a1a0a');assert.equal(bin.readUInt32BE(at+16),2048);assert.equal(bin.readUInt32BE(at+20),2048);
 assert.deepEqual(d.extensions.KHR_materials_variants.variants.map(v=>v.name),['Blush','Love']);
 let mapped=[0,0];for(const m of d.meshes)for(const prim of m.primitives){
  for(let {material,variants} of prim.extensions?.KHR_materials_variants?.mappings||[]){
   const t=d.materials[material].pbrMetallicRoughness.baseColorTexture;assert.equal(t.texCoord,1);assert.equal(t.index,0);
   const a=entries[prim.attributes.TEXCOORD_0],b=entries[prim.attributes.TEXCOORD_1];
   for(let j=0;j<a.length;j++)assert(Math.abs((b[j]-a[j])-(j%2)*.5)<.00001);
   variants.forEach(i=>mapped[i]++)
  }
 }
 assert.deepEqual(mapped,[1,3]);
 const seen=new Set(),scan=n=>{assert(!seen.has(n));seen.add(n);for(let i of d.nodes[n].children||[])scan(i)};d.scenes[0].nodes.forEach(scan);assert.equal(seen.size,d.nodes.length);
 let tri=0,vertices=0,maxY=-Infinity,minY=Infinity;const shapes=new Set();
 for(const m of d.meshes)for(let p of m.primitives){
  let v=d.accessors[p.attributes.POSITION],ix=entries[p.indices];
  assert.equal(ix.length%3,0);assert(ix.every(i=>i<v.count));tri+=ix.length/3;vertices+=v.count;
  maxY=Math.max(maxY,v.max[1]);minY=Math.min(minY,v.min[1]);
  for(let t of Object.values(p.attributes))assert.equal(d.accessors[t].count,v.count);
  assert(entries[p.attributes.COLOR_0].every(x=>x>=0&&x<=1));
  let n=entries[p.attributes.NORMAL];for(let i=0;i<n.length;i+=3)assert(Math.abs(Math.hypot(n[i],n[i+1],n[i+2])-1)<.0001);
  if(p.targets){
    assert.equal(p.targets.length,m.weights.length);assert.equal(p.targets.length,m.extras.targetNames.length);
    p.targets.forEach(({POSITION},i)=>{assert.equal(d.accessors[POSITION].count,v.count);if(entries[POSITION].some(x=>Math.abs(x)>.00001))shapes.add(m.extras.targetNames[i])})
  }
 }
 assert.equal(tri,d.extras.triangles);assert.equal(d.meshes.length,22);assert(shapes.has('Wink')&&shapes.has('Blink')&&shapes.has('Smile'));assert.equal(d.animations[0].name,'Hello');
 for(const a of d.animations)for(const ch of a.channels){
  let s=a.samplers[ch.sampler],n=d.nodes[ch.target.node],t=entries[s.input],val=entries[s.output];assert(t.every((v,i)=>i===0||v>t[i-1]));
  if(ch.target.path==='weights')assert.equal(val.length,t.length*d.meshes[n.mesh].weights.length);
  else {assert.equal(val.length,4*t.length);for(let i=0;i<val.length;i+=4)assert(Math.abs(Math.hypot(...val.slice(i,i+4))-1)<1e-5)}
 }
 console.log(path.basename(file),JSON.stringify({tri,vertices,bytes:data.length,height:maxY-minY,shapes:[...shapes],channels:d.animations[0].channels.length}));
 return {tri,vertices}
}
async function verify(){
 const b=await chromium.launch({executablePath:process.env.CHROME_PATH||path.join(process.env.ProgramFiles||'','Google','Chrome','Application','chrome.exe'),headless:true,downloadsPath:path.resolve('work','browser-export'),args:['--enable-unsafe-swiftshader','--disable-background-networking']});
 try{
 const p=await b.newPage({viewport:{width:1280,height:812},acceptDownloads:true}),errors=[];p.setDefaultTimeout(25000);
 p.on('pageerror',e=>{console.error(e.message);errors.push(e.message)});p.on('request',r=>{if(!/^(file|blob|data):/.test(r.url()))errors.push(r.url())});
 p.on('console',m=>{if(m.type()==='error'){console.error(m.text());errors.push(m.text())}});
 await p.goto(pathToFileURL(process.cwd()+'/outputs/Yukina-Atelier-07.html').href);await p.waitForFunction(()=>typeof render==='function');
 const snap=async name=>{await p.waitForTimeout(260);await p.screenshot({path:'work/seven-'+name+'.jpg',quality:95})};
 await snap('start');
 for(let n=1;n<=8;n++){
  await p.locator('#choices button').nth(n-1).click();await p.waitForFunction(i=>expression===i,n);
  await p.waitForFunction(i=>i===3?Math.abs(V.turn)>.08:weights[indexByAction[i]]>.25,n)
 }
 await p.click('#follow');await p.mouse.move(610,262);await p.waitForFunction(()=>V.gx>.06);await p.click('#follow');
 await p.click('#cycle');assert(await p.evaluate(()=>auto));await p.click('#cycle');await p.click('#neutral');
 await p.click('#side');await p.waitForFunction(()=>Math.abs(V.yaw)>1.4);await snap('profile');
 await p.click('#front');await p.click('#pause');await p.click('#light');await p.click('#close');await p.waitForFunction(()=>V.scale>1.55);await snap('night');
 await p.click('#light');await p.click('#front');await p.waitForFunction(()=>Math.abs(V.yaw)<.005);await p.mouse.move(400,300);await p.mouse.down();await p.mouse.move(470,322,{steps:2});await p.mouse.up();await p.waitForFunction(()=>V.yaw>.3);
 await p.click('#portrait');await p.click('#pause');await p.click('summary');let results=[];
 for(let key of ['high','lite']){
  let [d]=await Promise.all([p.waitForEvent('download'),p.click('#'+key)]),file=path.join('outputs',d.suggestedFilename());assert.equal(path.basename(file),key==='high'?'Yukina-07.glb':'Yukina-07-Lite.glb');
  let failure=await d.failure();
  if(failure)throw Error("Chrome download "+key+" "+failure);
  await d.saveAs(file);results.push(inspect(file))
 }
 assert(results[0].tri>results[1].tri);await p.click('summary');
 await p.setViewportSize({width:393,height:852});await p.keyboard.press('6');await p.waitForFunction(()=>weights[4]>.9);await p.evaluate(()=>toast(''));await snap('mobile');
 assert(await p.evaluate(()=>document.body.scrollWidth<=innerWidth&&$('choices').getBoundingClientRect().bottom<innerHeight));
 assert.equal(await p.evaluate(()=>g.getError()),0);assert.deepEqual(errors,[]);console.log('Interaction and GLB checks passed');
 }finally{await b.close()}
}
verify().catch(e=>{console.error(e);process.exitCode=1})
