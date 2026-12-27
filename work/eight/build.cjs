const fs=require('fs'),assert=require('node:assert/strict');process.chdir(__dirname);
const src='../private/HairSample_Female.vrm';
const obj=require('./parts.cjs')(src);
const {d,vr,get,blocks,save}=obj;
const {abs,min,max,sin,cos,exp,hypot}=Math,gauss=x=>exp(-x*x),smooth=x=>(x=max(0,min(1,x)),x*x*(3-2*x));
function fit(x,y,z){
 const f=smooth((.014-z)/.056),w=gauss((y-1.479)/.028)*gauss((abs(x)-.042)/.033)*f;
 const near=smooth((1.47-y)/.084)*smooth((-z-.039)/.031),eye=(abs(x)-.042)*Math.sign(x);
 return [x*(1-.055*near)+eye*w*.103,y+.010*near+.0032*near*gauss(x/.013)+(y-1.482)*.12*w-.003*f*gauss((y-1.476)/.034),z+.004*f*gauss((y-1.452)/.018)*gauss(x/.013)]
}
function bounds(id){
 let a=d.accessors[id],p=get(id);a.min=[Infinity,Infinity,Infinity];a.max=a.min.map(x=>-x);
 for(let k=0;k<p.length;k++){let i=k%3;a.min[i]=min(a.min[i],p[k]);a.max[i]=max(a.max[i],p[k])}
}
function shape(){
 let face=d.meshes[0].primitives[0],pos=get(0);
 const targets=face.targets.map(t=>get(t.POSITION));
 for(let i=0;i<pos.length;i+=3){
  let [x,y,z]=pos.subarray(i,i+3),p=fit(x,y,z);
  for(let a of targets){const q=fit(x+a[i],y+a[i+1],z+a[i+2]);for(let k=0;k<3;k++)a[i+k]=q[k]-p[k]}
  pos.set(p,i)
 }
 for(let t of face.targets)bounds(t.POSITION);
 bounds(0);
 let h=get(108);
 for(let i=0;i<h.length;i+=3){
  let x=h[i],y=h[i+1],z=h[i+2],f=smooth((abs(x)-.09)/.057)*smooth((y-1.63)/-.16);
  let low=smooth((1.522-y)/.12)*smooth((z-.002)/.067),a=max(f,low);
  h[i+1]-=a*.279*smooth((1.57-y)/.235);
  h[i]+=a*Math.sign(x)*(.002+.011*sin(y*35));h[i+2]+=a*(.07+.04*smooth((1.51-y)/.12));
  if(z<-.065&&y<1.6){
   const w=smooth((1.586-y)/.11)*smooth((-z-.065)/.029);
   h[i]-=.009*w;h[i+1]+=.021*w;h[i+2]-=.005*w;
  }
 }
 bounds(108);
 // These hair strips share index space, vertex streams and rig.
 const hair=d.meshes[2];
 hair.primitives=[12,13].map(material=>{
  const strips=hair.primitives.filter(p=>p.material===material);
  const indices=Uint32Array.from(strips.flatMap(p=>Array.from(get(p.indices))));
  const a=strips[0],acc=d.accessors[a.indices];
  acc.count=indices.length;blocks[acc.bufferView]=Buffer.from(indices.buffer);return a
 });
 d.meshes[0].extras={targetNames:face.extras.targetNames.map(n=>n.split('_Fcl_').at(-1))};
}
(async()=>{
 assert.equal(vr.meta.title,'HairSample_Female');assert.equal(vr.meta.licenseName,'CC0');
 assert.equal(fs.statSync(src).size,17518216);
 shape();await require('./texture.cjs')(obj);
 if(fs.existsSync('details.cjs'))await require('./details.cjs')(obj);
 vr.meta.title='Yukina / Snowdrop 0.8';vr.meta.version='0.8';vr.meta.author='Yukina Studio';vr.meta.reference='Adapted from pixiv VRoid Studio HairSample_Female (CC0)';
 vr.meta.licenseName='Redistribution_Prohibited';vr.meta.allowedUserName='OnlyAuthor';
 save('../../outputs/Yukina-08.vrm')
})().catch(e=>{console.error(e);process.exitCode=1});