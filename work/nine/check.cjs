// Independently reconstruct world positions from the saved animation, including skin hierarchy.
const assert=require('node:assert/strict'),fs=require('fs');process.chdir(__dirname);
const name='../../outputs/Yukina-Hello-09.glb';
const {d,get}=require('../eight/parts.cjs')(name),clip=d.animations[0];
const vrm=require('../eight/parts.cjs')('../../outputs/Yukina-09.vrm'),bones=Object.fromEntries(vrm.vr.humanoid.humanBones.map(x=>[x.bone,x.node]));
const ops=new Function(fs.readFileSync('../bed/importer.js','utf8')+';return {mm,trs,I}')();
for(let asset of [vrm,{d,get}]){
 const {d,get}=asset;
 for(let a=0;a<d.accessors.length;a++)assert(get(a).every(Number.isFinite));
 let triangles=0;
 for(let mesh of d.meshes)for(let p of mesh.primitives){
  const size=d.accessors[p.attributes.POSITION].count;
  for(let a of Object.values(p.attributes))assert.equal(d.accessors[a].count,size);
  const ix=get(p.indices);assert(ix.every(k=>k<size));triangles+=ix.length/3;
  if(p.targets)assert.equal(p.targets.length,41);
  assert(get(p.attributes.JOINTS_0).every(x=>x<144))
 }
 assert.equal(triangles,69564);
}
let maxHand=-Infinity,minHand=Infinity,blink=0;
for(let i=0;i<=90;i++){
 const nodes=d.nodes.map(n=>({...n}));
 for(let c of clip.channels){
  const s=clip.samplers[c.sampler],times=get(s.input),v=get(s.output),n=c.target.node;
  assert.equal(times.length,91);assert(Math.abs(times[i]-i/24)<.00001);
  let k=v.length/times.length,a=v.slice(k*i,k*(i+1));
  if(c.target.path==='weights'){blink=Math.max(blink,a[12]);continue}
  if(c.target.path==='rotation')assert(Math.abs(Math.hypot(...a)-1)<.0001);
  nodes[n][c.target.path]=a
 }
 function walk(i,m){let n=nodes[i];n.m=ops.mm(m,ops.trs(n));for(let c of n.children||[])walk(c,n.m)}
 walk(d.scenes[0].nodes[0],ops.I());
 let hand=nodes[bones.rightHand].m[13];
 maxHand=Math.max(maxHand,hand);minHand=Math.min(minHand,hand);
 for(let b of ['leftFoot','rightFoot'])assert(Math.abs(nodes[bones[b]].m[13])<.15)
}
assert(blink>.7);assert(maxHand>1.38&&minHand<.98);console.log({frames:91,minHand,maxHand,blink});
