const fs=require('fs');
module.exports=function load(file){
 const b=fs.readFileSync(file),len=b.readUInt32LE(12),d=JSON.parse(b.toString('utf8',20,len+20)),bin=b.subarray(len+28),vr=d.extensions?.VRM;
 const blocks=d.bufferViews.map(v=>bin.subarray(v.byteOffset,v.byteOffset+v.byteLength));
 function get(i){
  let a=d.accessors[i],src=blocks[a.bufferView],T={5121:Uint8Array,5123:Uint16Array,5125:Uint32Array,5126:Float32Array}[a.componentType];
  return new T(src.buffer,src.byteOffset+(a.byteOffset||0),a.count*({SCALAR:1,VEC2:2,VEC3:3,VEC4:4,MAT4:16}[a.type]));
 }
 function save(path){
  let size=0,body=[];
  blocks.forEach((a,i)=>{let v=d.bufferViews[i];v.byteLength=a.byteLength;v.byteOffset=size;let pad=(4-a.byteLength%4)%4;body.push(a,Buffer.alloc(pad));size+=a.byteLength+pad});
  d.buffers[0].byteLength=size;
  let text=Buffer.from(JSON.stringify(d));text=Buffer.concat([text,Buffer.alloc((4-text.length%4)%4,32)]);
  const u=(...arr)=>Buffer.from(new Uint32Array(arr).buffer);
  fs.writeFileSync(path,Buffer.concat([u(0x46546c67,2,28+size+text.length,text.length,0x4e4f534a),text,u(size,0x004e4942),...body]));
 }
 return {d,vr,blocks,get,save}
}