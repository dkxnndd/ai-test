// Local design in mm, +x viewer right, +z toward the viewer.
const sharp=require('sharp');
module.exports=async function details({d,get,vr,blocks,bare}){
 const {sin,cos,sqrt,abs,max,min,PI}=Math,T=PI*2;
 const p=[],j=[],w=[],st=[],face=[],colors=[],colorMap=new Map();
 let joint=20;
 const rgb=x=>typeof x==='string'?x.match(/../g).map(v=>parseInt(v,16)):x;
 function dye(a,b,f){return {a,b,f:min(1,max(0,f))}}
 function vert([x,y,z,c]){
  p.push(-x/1000,y/1000,-z/1000);j.push(d.skins[2].joints.indexOf(joint),0,0,0);w.push(1,0,0,0);
  if(typeof c==='string')c=dye(c,c,0);
  let key=c.a+c.b,idx=colorMap.get(key);if(idx==null){idx=colors.length;colorMap.set(key,idx);colors.push([rgb(c.a),rgb(c.b)])}
  st.push((.5+c.f*127)/128,(idx+.5)/32)
 }
 function grid(a,b,fn){
   let start=p.length/3;
   for(let v=0;v<=b;v++)for(let u=0;u<=a;u++){
     vert(fn(u/a,v/b));if(u&&v){let i=start+v*(a+1)+u;face.push(i-a-2,i-a-1,i,i-a-2,i,i-1)}
   }
 }
 function gem(x,y,z,a,b,h,light,dark,n=16){
  grid(n,10,(u,v)=>{let t=T*u,q=PI*(v-.5),m=cos(q),dx=m*sin(t),dz=m*cos(t),dy=sin(q);return [x+a*dx,y+b*dy,z+h*dz,dye(dark,light,.28+.55*dz+.33*dy-.23*dx)]})
 }
 function line(x,y,z,X,Y,Z,r,c){
  let len=Math.hypot(X-x,Y-y),a=(y-Y)/len,b=(X-x)/len;
  grid(7,2,(u,v)=>[x+(X-x)*v+r*a*cos(T*u),y+(Y-y)*v+r*b*cos(T*u),z+(Z-z)*v+r*sin(T*u),c])
 }
 function bow(x,y,z,r,amount){
  for(let k of [-1,1]){
   grid(22,9,(u,v)=>{
    let a=(v*2-1),b=r*(.16+.40*sin(1.69*u)),c=r*(.052+u*.98-.13*a**6);
    return [x+k*c,y+a*b+.084*c,z+r*(.195*sin(u*PI)+.063*cos(a*6)+.05*u),
      dye('151329','635886',.14+.32*cos(a*6)+.26*sin(u*PI)+.17*v)]
   });
   grid(10,16,(u,v)=>[x+k*r*(.18+.57*v+(u-.5)*.45),y-r*(.09+amount*v-.13*abs(2*u-1)),z-.12*r+v*r*(amount>1.5?1.7:.35)+r*.08*sin(u*PI),dye('14142c','534e80',.28+.28*cos(u*9)+.18*v)])
  }
  gem(x,y,z+.15*r,.32*r,.41*r,.135*r,'fff1c1','946642');
  gem(x,y,z+.24*r,.25*r,.337*r,.13*r,'83bdff','181445');
  gem(x-.072*r,y+.16*r,z+.36*r,.064*r,.077*r,.018*r,'ffffff','d9ebff',8)
 }
 // Fluted ivory headdress and fine velvet band.
 function bonnet(u,v){
  let a=(u-.5)*2.38,q=cos(T*11*u),R=117+v*(16+3*q);
  return [R*sin(a),1518+R*cos(a),53+v*9+3*q-3*cos(a),dye('b2aed0','fffaf8',.64+.34*q+.1*v)]
 }
 grid(132,6,bonnet);
 grid(96,6,(u,v)=>{let a=2.32*(u-.5),r=111+7*v;return[r*sin(a),1518+r*cos(a),70+sin(PI*v)*2,dye('201b33','534563',.47*sin(PI*v))]});
 // Distinct faceted enamel snowflake.
 bow(100,1560,80,20,1.37);
 for(let i=0;i<6;i++){
  let a=i*PI/3,pt=(x,y,z)=>[79+x*cos(a)-y*sin(a),1560+x*sin(a)+y*cos(a),95+z-.16*(x*cos(a)-y*sin(a))];
  for(let [z,r,c] of [[0,1.51,'665784'],[1.18,.93,'f7ffff']]){
   line(...pt(0,0,z),...pt(0,14,z),r,c);
   for(let side of [-1,1])line(...pt(0,6,z),...pt(side*4,10,z),r*.79,c)
  }
  gem(...pt(0,14,1),1.49,1.49,1.42,'ffffff','adc4ff',8)
 }
 gem(79,1560,97,3.96,3.96,1.6,'feffff','7eb3fd');
 // Side plait. Keep a separate surface from the underlying hair.
 for(let a=0;a<3;a++){
  grid(10,76,(u,v)=>{
   let f=2*PI*(a/3+1.74*v),r=8.5-3*v,q=T*u,t=sin(f)*(.97-.38*v);
   return [-88-7*sin(PI*v)+12*t+r*sin(q),1469-152*v+r*sin(q)*cos(f)*.52,41+46*v+7*sin(2*f)+r*cos(q),dye('8187b2','f7f7ff',.41+.5*cos(q)-.13*sin(q)+.105*cos(f))]
  })
 }
 bow(-91,1315,91,13,1.14);
 grid(10,13,(u,v)=>{let rad=10*sin(.17+PI*.938*v);return[-91-9*sin(v*4)+rad*sin(T*u),1315-51*v,92+rad*cos(T*u)+v*20,dye('959ac6','f9fbff',.5+.5*cos(T*u))]});
 // Two curved wisps, off-centre cowlick and ear down.
 for(let k of [-1,1]){
  for(let a=0;a<3;a++){
   grid(7,12,(u,v)=>{let r=(4+a)*sin(PI*v);
    return [k*(81+a*9+v*10+r*(2*u-1)),1572+v*(42+6*a)+5*sin(v*3),30-13*v+3*sin(PI*u),dye('c8c7e3','fcf7ff',u)]});
  }
  grid(7,36,(u,v)=>[k*(78+12*sin(PI*v)+4*sin(v*5)+5*(2*u-1)*sin(v*PI)),1552-135*v,55+13*sin(v*4)+sin(PI*u)*3,dye('a8add0','ffffff',.34+.6*sin(PI*u))])
 }
 grid(7,38,(u,v)=>{let a=-.06+PI*1.05*v,r=32+sin(v*PI)*sin(T*u)*2.4;return[-9+r*cos(a),1631+r*sin(a)*.85,9+v*5+2*cos(T*u),dye('a9a8c7','f9f7ff',.5+.46*cos(T*u))]});
 joint=14;bow(0,1327,63,43,1.65);
 grid(128,5,(u,v)=>{let a=(u-.5)*3.62;return[37*sin(a),1375+11*v+v*cos(u*T*16)*2,35*cos(a)+3+v*1.7,dye('b2a9c8','fff9f8',.6+.37*cos(u*T*16))]});
 if(colors.length>32)throw Error('palette '+colors.length)
 function block(buf,target){
  const id=d.bufferViews.length;
  d.bufferViews.push({buffer:0,byteOffset:0,byteLength:buf.byteLength,...(target?{target}:{})});blocks.push(buf);return id
 }
 function data(vals,type,kind=5126,range=false){
  let raw=kind===5126?new Float32Array(vals):new Uint16Array(vals);
  const k={VEC3:3,VEC4:4,VEC2:2,SCALAR:1}[type],a={bufferView:block(Buffer.from(raw.buffer),type==='SCALAR'?34963:34962),componentType:kind,count:vals.length/k,type};
  if(range){a.min=[Infinity,Infinity,Infinity];a.max=[-Infinity,-Infinity,-Infinity];raw.forEach((x,i)=>{let q=i%3;a.min[q]=min(a.min[q],x);a.max[q]=max(a.max[q],x)})}
  return d.accessors.push(a)-1
 }
 const pixels=Buffer.alloc(128*32*8*3);colors.forEach(([a,b],i)=>{for(let y=0;y<8;y++)for(let x=0;x<128;x++)pixels.set(a.map((u,k)=>Math.round(u+(b[k]-u)*x/127)),((i*8+y)*128+x)*3)});
 const png=await sharp(pixels,{raw:{width:128,height:256,channels:3}}).png().toBuffer();
 const image=d.images.push({bufferView:block(png),mimeType:'image/png',name:'Snowdrop trims'})-1;
 const sampler=d.samplers.push({magFilter:9728,minFilter:9728,wrapS:33071,wrapT:33071})-1;
 const tex=d.textures.push({sampler,source:image})-1;
 const name='Snowdrop / silk and enamel',mat=d.materials.push({name,doubleSided:true,extensions:{KHR_materials_unlit:{}},pbrMetallicRoughness:{baseColorTexture:{index:tex},metallicFactor:0,roughnessFactor:.82}})-1;
 vr.materialProperties.push({name,shader:'VRM/UnlitTexture',renderQueue:2000,floatProperties:{_CullMode:0},vectorProperties:{_Color:[1,1,1,1],_MainTex:[0,0,1,1]},textureProperties:{_MainTex:tex},keywordMap:{},tagMap:{RenderType:'Opaque'}});
 // The original hand and leg islands share a vertical UV interval.
 const handImage=d.images.push({bufferView:block(bare),mimeType:'image/png',name:'Hands and scalp'})-1;
 const handTex=d.textures.push({...d.textures[15],source:handImage})-1;
 const hand=structuredClone(d.materials[9]),mp=structuredClone(vr.materialProperties[9]);
 hand.name=mp.name='Snowdrop / hand and scalp';
 hand.pbrMetallicRoughness.baseColorTexture.index=handTex;
 mp.textureProperties._MainTex=handTex;mp.textureProperties._ShadeTexture=handTex;
 const handMat=d.materials.push(hand)-1;vr.materialProperties.push(mp);
 for(const i of [2,3])d.meshes[1].primitives[i].material=handMat;
 let normal=new Float32Array(p.length);
 for(let i=0;i<face.length;i+=3){let [a,b,c]=face.slice(i,i+3).map(k=>3*k),A=[0,1,2].map(l=>p[b+l]-p[a+l]),B=[0,1,2].map(l=>p[c+l]-p[a+l]);for(let n of [a,b,c])for(let l=0;l<3;l++){let j=(l+1)%3,k=(l+2)%3;normal[n+l]+=A[j]*B[k]-A[k]*B[j]}}
 for(let i=0;i<normal.length;i+=3){let l=Math.hypot(...normal.subarray(i,i+3));if(l<1e-12)normal[i+2]=-1;else for(let k=0;k<3;k++)normal[i+k]/=l}
 const a={POSITION:data(p,'VEC3',5126,true),NORMAL:data(normal,'VEC3'),TEXCOORD_0:data(st,'VEC2'),JOINTS_0:data(j,'VEC4',5123),WEIGHTS_0:data(w,'VEC4')};
 const mesh=d.meshes.push({name:'Yukina / hair ornaments and ribbon',primitives:[{indices:data(face,'SCALAR',5123),material:mat,attributes:a,mode:4}]})-1;
 d.scenes[0].nodes.push(d.nodes.push({name:'Snowdrop',mesh,skin:2})-1);
}