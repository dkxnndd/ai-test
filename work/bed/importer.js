const $=s=>document.getElementById(s),{sin,cos,exp,PI,min,max,hypot}=Math,cl=(x,a,b)=>min(b,max(x,a)),smooth=x=>(x=cl(x,0,1),x*x*(3-2*x));
const I=()=>new Float32Array([1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1]);
function mm(a,b){const m=new Float32Array(16);for(let j=0;j<16;j+=4)for(let i=0;i<4;i++)m[j+i]=a[i]*b[j]+a[i+4]*b[j+1]+a[i+8]*b[j+2]+a[i+12]*b[j+3];return m}
function trs({matrix,translation:t=[0,0,0],rotation:[x,y,z,w]=[0,0,0,1],scale:s=[1,1,1]}){
 if(matrix)return new Float32Array(matrix);
 const a=new Float32Array([1-2*y*y-2*z*z,2*x*y+2*w*z,2*x*z-2*w*y,0,2*x*y-2*w*z,1-2*x*x-2*z*z,2*y*z+2*w*x,0,2*x*z+2*w*y,2*y*z-2*w*x,1-2*x*x-2*y*y,0,...t,1]);
 for(let i=0;i<12;i++)a[i]*=s[i>>2];return a}
function rot(axis,k){let a=I(),x=(axis+1)%3,y=(axis+2)%3;a[5*x]=a[5*y]=cos(k);a[4*x+y]=sin(k);a[4*y+x]=-sin(k);return a}
const point=(m,x,y,z)=>[0,1,2].map(i=>m[i]*x+m[i+4]*y+m[i+8]*z+m[i+12]);
function read(buffer){
 const v=new DataView(buffer),bad='请选用未压缩、贴图内嵌的 VRM 或 GLB 文件';
 if(buffer.byteLength<28||v.getUint32(0,true)!==0x46546c67||v.getUint32(4,true)!==2)throw Error(bad);
 const end=20+v.getUint32(12,true),d=JSON.parse(new TextDecoder().decode(new Uint8Array(buffer,20,end-20)).replace(/\0+$/,'')),bin=end+8;
 if(v.getUint32(end+4,true)!==0x004e4942||d.buffers.length!==1||d.buffers[0].uri||d.extensionsRequired?.some(k=>/draco|meshopt|basisu/.test(k)))throw Error(bad);
 function part(i){let b=d.bufferViews[i];if(!b||b.buffer!==0||b.extensions?.EXT_meshopt_compression)throw Error(bad);return new Uint8Array(buffer,bin+(b.byteOffset||0),b.byteLength)}
 let budget=320*1024*1024;
 const type={5120:Int8Array,5121:Uint8Array,5122:Int16Array,5123:Uint16Array,5125:Uint32Array,5126:Float32Array},cache=new Map();
 function get(index){
  if(cache.has(index))return cache.get(index);
  const a=d.accessors[index],k={SCALAR:1,VEC2:2,VEC3:3,VEC4:4,MAT4:16}[a.type],T=type[a.componentType];
  if(!k||!T||!Number.isSafeInteger(a.count)||a.count<0||(budget-=a.count*k*4)<0)throw Error('模型数据过大或包含不支持的格式');
  const out=new Float32Array(a.count*k),sz=T.BYTES_PER_ELEMENT;
  function copy(desc,n,ids){
   const b=part(desc.bufferView),stride=(d.bufferViews[desc.bufferView].byteStride||k*sz)/sz;
   const off=desc.byteOffset||0,src=new T(buffer,b.byteOffset+off,Math.floor((b.length-off)/sz));
   if(stride<k||stride%1||src.length<(n-1)*stride+k)throw Error(bad);
   const scale=a.normalized?1/({5120:127,5121:255,5122:32767,5123:65535}[a.componentType]||1):1;
   if(!ids&&stride===k&&scale===1){out.set(src.subarray(0,out.length));return}
   for(let i=0;i<n;i++)for(let j=0;j<k;j++){let x=src[i*stride+j];out[(ids?ids[i]:i)*k+j]=a.normalized?max(-1,x*scale):x}
  }
  if(a.bufferView!=null)copy(a,a.count);
  if(a.sparse){const {indices:l,values,count}=a.sparse,b=part(l.bufferView);if(count>a.count)throw Error(bad);copy(values,count,new type[l.componentType](buffer,b.byteOffset+(l.byteOffset||0),count))}
  cache.set(index,out);return out
 }
 const old=d.extensions?.VRM,now=d.extensions?.VRMC_vrm,bones={},exps={};
 for(const x of old?.humanoid?.humanBones||[])bones[x.bone]=x.node;
 for(const [key,x] of Object.entries(now?.humanoid?.humanBones||{}))bones[key]=x.node;
 for(const g of old?.blendShapeMaster?.blendShapeGroups||[])exps[(g.presetName||g.name||'').toLowerCase()]=(g.binds||[]).map(b=>({...b,weight:b.weight/100}));
 for(const [key,g] of Object.entries(now?.expressions?.preset||{}))exps[key.toLowerCase()]=g.morphTargetBinds||[];
 let nodes=d.nodes.map((n,i)=>({...n,i,local:trs(n),parent:-1})),order=[],seen=new Set(),roots=d.scenes?.[d.scene||0]?.nodes;
 if(!roots){const kids=new Set(nodes.flatMap(n=>n.children||[]));roots=nodes.filter(n=>!kids.has(n.i)).map(n=>n.i)}
 const root=old&&!now?rot(1,PI):I();
 function walk(i,p){if(seen.has(i)||!nodes[i])throw Error('骨架层级错误');seen.add(i);const n=nodes[i];n.parent=p;n.m=mm(nodes[p]?.m||root,n.local);n.base=n.m;order.push(n);for(const c of n.children||[])walk(c,i)}
 for(const i of roots)walk(i,-1);
 for(const [key,i] of Object.entries(bones))if(nodes[i])nodes[i].role=key;
 const skins=(d.skins||[]).map(s=>{let inv=s.inverseBindMatrices==null?null:get(s.inverseBindMatrices);if(!s.joints.length||s.joints.length>2048)throw Error('骨骼数超出预览范围');return {j:s.joints,inv:s.joints.map((id,i)=>inv?inv.subarray(16*i,16*i+16):I()),bones:new Float32Array(s.joints.length*16)}});
 function palette(){for(const s of skins)s.j.forEach((id,k)=>s.bones.set(mm(nodes[id].m,s.inv[k]),16*k))}
 palette();
 const lo=[Infinity,Infinity,Infinity],hi=lo.map(x=>-x),items=[];let tris=0;
 for(const n of order)if(n.mesh!=null){
  for(const p of d.meshes[n.mesh].primitives){
   if((p.mode??4)!==4)continue;
   const attr=p.attributes,a=get(attr.POSITION),idx=p.indices!=null?new Uint32Array(get(p.indices)):null,skin=skins[n.skin],j=skin&&get(attr.JOINTS_0),w=skin&&get(attr.WEIGHTS_0),cnt=idx?idx.length:a.length/3;
   if((tris+=cnt/3)>1800000)throw Error('模型面数太多，请使用轻量版模型');
   for(let i=0;i<a.length;i+=3){
    let pt=[0,0,0],x=a[i],y=a[i+1],z=a[i+2];if(!skin)pt=point(n.m,x,y,z);else for(let k=i/3*4;k<i/3*4+4;k++)if(w[k]){
      const o=j[k]*16,b=skin.bones;for(let l=0;l<3;l++)pt[l]+=w[k]*(b[o+l]*x+b[o+l+4]*y+b[o+l+8]*z+b[o+l+12])}
    for(let l=0;l<3;l++){lo[l]=min(lo[l],pt[l]);hi[l]=max(hi[l],pt[l])}
   }
   const effects={};
   const studio=d.asset?.generator==='Yukina Atelier / 0.6';
   let variants={};
   if(studio){
    const keys=d.meshes[n.mesh].extras?.targetNames||[];
    keys.forEach((name,i)=>{if(p.targets?.[i]?.POSITION!=null)effects['target'+i]=get(p.targets[i].POSITION)});
    for(const b of p.extensions?.KHR_materials_variants?.mappings||[]){
     const slot=d.materials?.[b.material]?.pbrMetallicRoughness?.baseColorTexture?.texCoord;
     if(slot===1&&attr.TEXCOORD_1!=null)for(const i of b.variants)variants[i]=get(attr.TEXCOORD_1)
    }
   }
   for(const key of ['blink','blink_l','blink_r','blinkleft','blinkright','joy','happy','aa','a','relaxed','fun']){
    for(const b of exps[key]||[])if((b.node===n.i||b.mesh===n.mesh)&&p.targets?.[b.index]?.POSITION!=null){
     const delta=get(p.targets[b.index].POSITION),dst=effects[key]??=new Float32Array(a.length);for(let i=0;i<dst.length;i++)dst[i]+=delta[i]*b.weight;
    }
   }
   const m=d.materials?.[p.material]||{},pm=m.pbrMetallicRoughness||{},legacy=old?.materialProperties?.[p.material];
   const tex=pm.baseColorTexture?.index??legacy?.textureProperties?._MainTex;
   const color=attr.COLOR_0==null?null:get(attr.COLOR_0);
   const dimensional=color?color.length/(a.length/3):0;
   if(color&&dimensional!==3&&dimensional!==4)throw Error('顶点颜色分量无效');
   items.push({n,skin,a,idx,j,w,cnt,variants,color,dimensional,normal:attr.NORMAL!=null?get(attr.NORMAL):null,uv:attr.TEXCOORD_0!=null?get(attr.TEXCOORD_0):null,tex,m,
    base:pm.baseColorFactor||legacy?.vectorProperties?._Color||[1,1,1,1],effects,shade:m.extensions?.VRMC_materials_mtoon?.shadeColorFactor||legacy?.vectorProperties?._ShadeColor?.slice(0,3)||[.76,.7,.84]})
  }
 }
 if(!items.length||!isFinite(hi[1]-lo[1])||hi[1]<=lo[1])throw Error('没有可显示的三角网格');
 const height=hi[1]-lo[1],center=lo.map((l,i)=>(l+hi[i])/2);
 const head=nodes[bones.head]?.m,face=head?cl((head[13]-lo[1])/height+.045,.72,.95):.875;
 let clip=null;
 if(d.asset?.generator==='Yukina Atelier / 0.6'){
  const animation=d.animations?.find(a=>a.name==='Hello');
  if(animation){
   const tracks=animation.channels.map(({sampler,target})=>{
    const s=animation.samplers[sampler],times=get(s.input),values=get(s.output),size=values.length/times.length;
    if(times.length<2||!Number.isInteger(size)||size>16||size<1||!nodes[target.node])throw Error(bad);
    return {times,values,size,node:nodes[target.node],key:target.path}
   });
   clip={tracks,duration:tracks.reduce((n,item)=>max(n,item.times.at(-1)),0)}
  }
 }
 return {d,part,items,root,order,nodes,skins,bones,lo,hi,height,center,clip,variant:-1,face:clip ? .69 : face,tris,kind:now?'VRM 1.0':old?'VRM 0.x':'GLB',palette}
}
