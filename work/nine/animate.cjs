// Sample the same authored controls as the viewer, expressed as local glTF TRS curves.
const fs=require('fs'),assert=require('node:assert/strict');process.chdir(__dirname);
const source='../../outputs/Yukina-09.vrm',asset=require('../eight/parts.cjs')(source);
const {d,blocks,save}=asset;
const data=fs.readFileSync(source),buffer=data.buffer.slice(data.byteOffset,data.byteOffset+data.length);
const js=fs.readFileSync('motion.js','utf8');
const stage=js.slice(js.indexOf('let o,t='),js.indexOf('function select'))+js.slice(js.indexOf('function pose'),js.indexOf('function reset'));
const sample=new Function('buffer',fs.readFileSync('../bed/importer.js','utf8')+'\n'+stage+
  '\no=read(buffer);action=1;start=0;return (x,delta)=>{t=x;return {o,fx:pose(delta)}}')(buffer);
const frames=91,times=Array.from({length:frames},(_,i)=>i/24);
let lastObj,weights=[],tracks=d.nodes.map(n=>({r:[],p:[]}));
function quaternion(m){
 const X=m[0],Y=m[4],Z=m[8];
 let q;
 if(X+Y+Z>0){
  let s=2*Math.sqrt(1+X+Y+Z);q=[(m[5]-m[7])/s,(m[6]-m[2])/s,(m[1]-m[3])/s,s/4]
 }else if(X>Y&&X>Z){
  let s=2*Math.sqrt(1+X-Y-Z);q=[s/4,(m[3]+m[1])/s,(m[6]+m[2])/s,(m[5]-m[7])/s]
 }else if(Y>Z){
  let s=2*Math.sqrt(1+Y-X-Z);q=[(m[3]+m[1])/s,s/4,(m[7]+m[5])/s,(m[6]-m[2])/s]
 }else{
  let s=2*Math.sqrt(1+Z-X-Y);q=[(m[6]+m[2])/s,(m[7]+m[5])/s,s/4,(m[1]-m[3])/s]
 }
 let len=Math.hypot(...q);assert(Number.isFinite(len)&&len>.99&&len<1.01);return q.map(x=>x/len)
}
for(let t of times){
 let {o,fx}=sample(t,1/24);lastObj=o;
 for(let n of o.order){
  const track=tracks[n.i],m=n.m,a=o.nodes[n.parent]?.m||o.root;
  let local=[];
  for(let k=0;k<4;k++)for(let j=0;j<3;j++){
   let v=0;for(let i=0;i<3;i++)v+=a[4*j+i]*(m[k*4+i]-(k===3?a[12+i]:0));local.push(v)
  }
  let q=quaternion(local);
  if(track.r.length&&q.reduce((v,x,k)=>v+x*track.r.at(k-4),0)<0)q=q.map(x=>-x);
  track.r.push(...q);track.p.push(...local.slice(9))
 }
 for(let i=0;i<41;i++)weights.push(fx['T'+i]||0)
}
function append(values,type,n){
 const f=new Float32Array(values);assert(f.every(Number.isFinite));
 let view=d.bufferViews.push({buffer:0,byteOffset:0,byteLength:f.byteLength})-1;
 blocks.push(Buffer.from(f.buffer));
 let a={bufferView:view,type,componentType:5126,count:f.length/n};
 if(values===times){a.min=[0];a.max=[times.at(-1)]}
 return d.accessors.push(a)-1
}
const input=append(times,'SCALAR',1),anim={name:'Yukina_Hello',channels:[],samplers:[]};
function key(index,path,a,type,n){
 let output=append(a,type,n);
 anim.channels.push({sampler:anim.samplers.push({input,output,interpolation:'LINEAR'})-1,target:{node:index,path}})
}
for(let [i,{r,p}] of tracks.entries()){
 const original=d.nodes[i].rotation||[0,0,0,1];
 if(r.some((x,k)=>Math.abs(x-original[k%4])>1e-5))key(i,'rotation',r,'VEC4',4);
 if(i===lastObj.bones.hips)key(i,'translation',p,'VEC3',3)
}
key(0,'weights',weights,'SCALAR',1);
d.animations=[anim];d.meshes[0].weights=Array(41).fill(0);
d.asset.generator='Yukina Studio 0.9 / HairSample_Female (CC0)';delete d.extensions;
d.extensionsUsed=d.extensionsUsed.filter(x=>x!=='VRM');
for(let s of d.skins)delete s.skeleton;
let root=d.nodes.push({name:'Yukina',rotation:[0,1,0,0],children:d.scenes[0].nodes})-1;
d.scenes[0].nodes=[root];
save('../../outputs/Yukina-Hello-09.glb');
const back=require('../eight/parts.cjs')('../../outputs/Yukina-Hello-09.glb');
const clip=back.d.animations[0];assert(clip.channels.some(c=>c.target.node===lastObj.bones.rightHand));
assert(clip.channels.some(c=>c.target.node===lastObj.bones.head));
assert(back.get(clip.samplers.at(-1).output).length===frames*41);
console.log(clip.name,frames,'frames,',clip.channels.length,'animated properties');
