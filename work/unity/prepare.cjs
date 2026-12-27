// Builds the Unity import payload exclusively from the project's own 0.7 exporter.
// No general FBX/GLB loader or external game data is needed.
const fs=require('node:fs'),path=require('node:path'),ok=require('node:assert/strict');
process.chdir(__dirname);
const input=fs.readFileSync('../../outputs/Yukina-07.glb');
const end=20+input.readUInt32LE(12),doc=JSON.parse(input.toString('utf8',20,end)),bin=input.subarray(end+8);
ok.equal(doc.asset.generator,'Yukina Atelier / 0.7');
ok.equal(doc.meshes.length,22); ok.equal(doc.buffers[0].byteLength,bin.length);
function block(id){const v=doc.bufferViews[id];return bin.subarray(v.byteOffset,v.byteOffset+v.byteLength)}
function data(id,type,count){
 const a=doc.accessors[id],src=block(a.bufferView);
 ok.equal(a.type,type);ok.equal(a.count,count);
 ok.equal(a.componentType,type==='SCALAR'?5123:5126);
 const kind=type==='SCALAR'?Uint16Array:Float32Array;
 const values=new kind(src.buffer,src.byteOffset,src.length/kind.BYTES_PER_ELEMENT);
 ok.equal(values.length,count*({SCALAR:1,VEC2:2,VEC3:3}[type]));ok(values.every(Number.isFinite));
 return values.slice();
}
const files=[Buffer.from('YK07')];
function number(n){const b=Buffer.alloc(4);b.writeUInt32LE(n);files.push(b)}
function label(s){let b=Buffer.from(s);number(b.length);files.push(b)}
function append(a){files.push(Buffer.from(a.buffer,a.byteOffset,a.byteLength))}
function vectors(id,n){const xyz=data(id,'VEC3',n);for(let i=2;i<xyz.length;i+=3)xyz[i]=-xyz[i];append(xyz)}
number(doc.meshes.length);
let total=0,vertices=0;
for(const [index,m] of doc.meshes.entries()){
 const node=doc.nodes.findIndex(n=>n.mesh===index);
 const parent=doc.nodes.find(n=>n.children?.includes(node));
 const p=m.primitives[0],a=p.attributes,count=doc.accessors[a.POSITION].count,nx=doc.accessors[p.indices].count;
 const keys=m.extras?.targetNames||[];
 const variant=p.extensions?.KHR_materials_variants?.mappings[0].variants;
 const layer=variant?(variant.includes(0)?1:2):0;
 label(parent.name);label(m.name);number(layer);number(count);number(nx);number(keys.length);
 vectors(a.POSITION,count);vectors(a.NORMAL,count);append(data(a.COLOR_0,'VEC3',count));
 if(layer){
   const uv=data(a.TEXCOORD_0,'VEC2',count);
   for(let k=1;k<uv.length;k+=2){ok(uv[k]>=0&&uv[k]<.5);uv[k]=1-uv[k]}
   append(uv);
 }
 const ix=data(p.indices,'SCALAR',nx);ok(ix.every(i=>i<count));ok.equal(nx%3,0);
 for(let i=0;i<nx;i+=3){const x=ix[i+1];ix[i+1]=ix[i+2];ix[i+2]=x}
 append(ix);
 keys.forEach((key,i)=>{label(key);vectors(p.targets[i].POSITION,count)});
 total+=nx/3;vertices+=count;
}
ok.equal(total,doc.extras.triangles);
fs.mkdirSync('Studio/SourceData',{recursive:true});
fs.writeFileSync('Studio/SourceData/Portrait.bin',Buffer.concat(files));
fs.writeFileSync('Studio/Assets/Yukina/Atlas.png',block(doc.images[0].bufferView));
console.log({vertices,triangles:total,parts:doc.meshes.length});

