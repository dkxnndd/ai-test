// glTF 2.0。拆分衣服、头发、头部和两只耳朵，保留可在 DCC 中编辑的形态键。
function glb(lite=false){
 const parts=[],doc={asset:{version:'2.0',generator:'Yukina Atelier / 0.6'},scene:0,scenes:[{nodes:[0]}],nodes:[{name:'Yukina',children:[1,2,3]},{name:'Head',children:[4,5,6]},{name:'NeckBase',children:[]},{name:'Outfit',children:[]},{name:'Hairstyle',children:[]},{name:'Nekomimi.L',children:[]},{name:'Nekomimi.R',children:[]}],accessors:[],bufferViews:[],buffers:[],meshes:[],materials:[],textures:[{source:0}],images:[],extensionsUsed:['KHR_materials_unlit','KHR_materials_variants'],extensions:{KHR_materials_variants:{variants:[{name:'Blush'},{name:'Love'}]}},animations:[]};
 const scale=.00094;
 let offset=0;
 function segment(src,target){
  let bytes=new Uint8Array(src.buffer,src.byteOffset,src.byteLength),pad=(4-bytes.length%4)%4;
  doc.bufferViews.push({buffer:0,byteOffset:offset,byteLength:bytes.length,target});parts.push(bytes,new Uint8Array(pad));offset+=bytes.length+pad;return doc.bufferViews.length-1
 }
 function data(array,shape,range=false,target){
  const n={SCALAR:1,VEC2:2,VEC3:3,VEC4:4}[shape];
  let f=array instanceof Uint16Array?array:new Float32Array(array);
  if(!f.every(Number.isFinite)||f.length%n)throw Error('无效数据 '+shape);
  let a={bufferView:segment(f,target),componentType:f instanceof Uint16Array?5123:5126,count:f.length/n,type:shape};
  if(range){a.min=Array(n).fill(Infinity);a.max=Array(n).fill(-Infinity);for(let i=0;i<f.length;i++){let j=i%n;a.min[j]=min(a.min[j],f[i]);a.max[j]=max(a.max[j],f[i])}}
  return doc.accessors.push(a)-1
 }
 const png=atob(atlas.toDataURL('image/png').split(',')[1]);let bytes=Uint8Array.from(png,a=>a.charCodeAt(0));doc.images.push({bufferView:segment(bytes),mimeType:'image/png',name:'Cheeks and irises'});
 let groups=blocks;
 if(lite){groups=blocks.slice();blocks.length=0;reduced=true;try{head();eyes();lips();backLocks();bangs();cat();accessories();dress()}finally{reduced=false;let x=blocks.slice();blocks.length=0;blocks.push(...groups);groups=x}}
 let tri=0;
 for(let b of groups){
  let id=doc.nodes.length,par={head:1,body:2,outfit:3,hair:4,earL:5,earR:6}[b.role];doc.nodes[par].children.push(id);
  if(b.pos.length/3>=65535)throw Error("子网格超出 16 位索引限制");
  let cv=(p,delta=false)=>p.map((x,i)=>scale*(i%3===1?(delta?0:58)-x:x));
  let pos=cv(b.pos),f=b.indices.slice(),norm=new Float32Array(pos.length),used=[];
  for(let i=0;i<f.length;i+=3){
   let a=f[i],d=f[i+1],e=f[i+2],P=j=>pos.slice(j*3,j*3+3),N=cross(sub(P(d),P(a)),sub(P(e),P(a)));
   if(hypot(...N)<1e-14)continue;
   if(b.map!=='plain'&&N[2]<0&&pos[3*a+2]>0){[d,e]=[e,d];N=mul(N,-1)}
   used.push(a,d,e);for(let n of [a,d,e])for(let k=0;k<3;k++)norm[3*n+k]+=N[k]
  }
  tri+=used.length/3;
  for(let i=0;i<norm.length;i+=3){let n=norm.subarray(i,i+3);n.set(hypot(...n)>0?unit([...n]):[0,0,1])}
  const attr={POSITION:data(pos,'VEC3',true,34962),NORMAL:data(norm,'VEC3',false,34962),COLOR_0:data(b.color,'VEC3',false,34962)};
  if(b.map!=='plain')attr.TEXCOORD_0=data(b.uv,'VEC2',false,34962);
  const material={name:b.name,doubleSided:true,extensions:{KHR_materials_unlit:{}},pbrMetallicRoughness:{metallicFactor:0,roughnessFactor:1}};
  if(b.map!=='plain')material.pbrMetallicRoughness.baseColorTexture={index:0};
  const prim={attributes:attr,mode:4,indices:data(new Uint16Array(used),'SCALAR',false,34963),material:doc.materials.push(material)-1};
  if(b.map==='skin'||b.map==='iris'){
   const ids=b.map==='skin'?[0,1]:[1];
   attr.TEXCOORD_1=data(b.uv.map((x,i)=>x+(i%2)*.5),'VEC2',false,34962);
   const alt={...material,name:b.name+(b.map==='skin'?' / Blush':' / Love'),pbrMetallicRoughness:{...material.pbrMetallicRoughness,baseColorTexture:{index:0,texCoord:1}}};
   prim.extensions={KHR_materials_variants:{mappings:[{material:doc.materials.push(alt)-1,variants:ids}]}};
  }
  const m={name:b.name,primitives:[prim]};
  if(b.keys.length){
    prim.targets=b.keys.map(k=>({POSITION:data(cv(b.delta[k],true),'VEC3',true,34962)}));m.weights=b.keys.map(()=>0);m.extras={targetNames:b.keys.map(k=>names[k-1])}
  }
  const node={name:b.name,mesh:doc.meshes.push(m)-1};doc.nodes.push(node);
 }
 // 头部以颈部为枢轴，眨眼时不叠加微笑权重。
 const times=[0,.66,.76,.86,1.12,1.8,2.27,2.95,3.4],input=data(times,'SCALAR',true),anim={name:'Hello',channels:[],samplers:[]};
 function channel(node,path,array,type){
  const sampler=anim.samplers.push({input,output:data(array,type),interpolation:'LINEAR'})-1;
  anim.channels.push({sampler,target:{node,path}})
 }
 channel(1,'rotation',[0,.16,.18,.19,.2,.06,-.14,-.1,0].flatMap(t=>[0,sin(t/2),0,cos(t/2)]),'VEC4');
 groups.forEach((b,i)=>{if(b.keys.includes(1)||b.keys.includes(2)){
  let weights=times.flatMap((t,j)=>b.keys.map(k=>k===1&&j===2?1:k===2?[0,0,0,0,.4,1,.94,.5,0][j]:0));
  channel(i+7,'weights',weights,'SCALAR')
 }});
 doc.animations.push(anim);
 doc.buffers=[{byteLength:offset}];doc.extras={triangles:tri,version:'0.6',preview:'Bust',units:'metres'};
 let s=new TextEncoder().encode(JSON.stringify(doc)),pad=(4-s.length%4)%4,n=s.length+pad;
 const header=new Uint32Array([0x46546c67,2,28+n+offset,n,0x4e4f534a]),bin=new Uint32Array([offset,0x004e4942]);
 return new Blob([header,s,new Uint8Array(pad).fill(32),bin,...parts],{type:'model/gltf-binary'})
}
function download(lite){let blob=glb(lite),a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=lite?'Yukina-06-Lite.glb':'Yukina-06.glb';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)}
