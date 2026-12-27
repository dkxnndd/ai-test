const cv=$('cv'),g=cv.getContext('webgl2',{alpha:true,antialias:true,preserveDrawingBuffer:true});
function makeProgram(){
 const pr=g.createProgram();
 for(let [type,src] of [[g.VERTEX_SHADER,`
 layout(location=0) in vec3 pos;layout(location=1) in vec3 nor;layout(location=2) in vec2 uv;layout(location=3) in vec4 ids;layout(location=4) in vec4 wt;layout(location=5) in vec4 vertexColor;
 uniform highp sampler2D bones;uniform mat4 node,cam;uniform int rig;
 out vec3 normal;out vec2 st;out vec4 vc;
 mat4 joint(float j){int k=int(j);return mat4(texelFetch(bones,ivec2(0,k),0),texelFetch(bones,ivec2(1,k),0),texelFetch(bones,ivec2(2,k),0),texelFetch(bones,ivec2(3,k),0));}
 void main(){
 mat4 m=node;
 if(rig==1)m=joint(ids.x)*wt.x+joint(ids.y)*wt.y+joint(ids.z)*wt.z+joint(ids.w)*wt.w;
 vec4 p=m*vec4(pos,1.);gl_Position=cam*p;normal=mat3(m)*nor;st=uv;vc=vertexColor;
 }`],[g.FRAGMENT_SHADER,`
 uniform sampler2D albedo;uniform vec4 tint;uniform float cut;uniform vec3 shade,eye;uniform int dark;
 in vec3 normal;in vec2 st;in vec4 vc;out vec4 color;uniform bool unlit;
 void main(){
 vec4 c=texture(albedo,st);c.a*=tint.a*vc.a;if(c.a<cut)discard;
 c.rgb*=pow(max(tint.rgb*vc.rgb,vec3(0.)),vec3(.4545));
 if(unlit){color=vec4(c.rgb*(dark==1?vec3(.77,.8,.92):vec3(1.)),cut<.03?c.a:1.);return;}
 vec3 n=length(normal)>.0001?normalize(normal):vec3(0.,0.,1.);
 float l=dot(n,normalize(vec3(-.42,.72,.67))),rim=pow(1.-abs(dot(n,eye)),3.);
 vec3 s=mix(vec3(.82,.78,.86),pow(max(shade,vec3(0.)),vec3(.4545)),.39);
 vec3 col=c.rgb*mix(s,vec3(1.),smoothstep(-.27,.1,l))*(.98+.055*max(0.,l));
 if(dark==1)col=col*vec3(.67,.7,.86)+vec3(.22,.14,.095)*max(0.,dot(n,vec3(-.8,.24,.57)));
 col+=vec3(.077,.068,.105)*rim*max(0.,n.y+.2);
 color=vec4(col,cut<.03?c.a:1.);
 }`]]){
  let shader=g.createShader(type);g.shaderSource(shader,'#version 300 es\nprecision highp float;\n'+src);g.compileShader(shader);
  if(!g.getShaderParameter(shader,g.COMPILE_STATUS))throw Error(g.getShaderInfoLog(shader));g.attachShader(pr,shader);g.deleteShader(shader)
 }
 g.linkProgram(pr);if(!g.getProgramParameter(pr,g.LINK_STATUS))throw Error(g.getProgramInfoLog(pr));
 g.useProgram(pr);const u={};for(const k of 'bones albedo node cam rig tint cut shade eye dark unlit'.split(' '))u[k]=g.getUniformLocation(pr,k);
 g.uniform1i(u.bones,1);g.uniform1i(u.albedo,0);g.enable(g.DEPTH_TEST);g.depthFunc(g.LEQUAL);g.blendFuncSeparate(g.SRC_ALPHA,g.ONE_MINUS_SRC_ALPHA,g.ONE,g.ONE_MINUS_SRC_ALPHA);return u
}
let u;
async function prepare(obj){
 const cleanup=[],map=new Map(),target=g.TEXTURE_2D,arr=g.ARRAY_BUFFER;
 obj.dispose=()=>{g.bindVertexArray(null);for(const f of cleanup)f();cleanup.length=0};
 function texture(){const t=g.createTexture();cleanup.push(()=>g.deleteTexture(t));g.activeTexture(g.TEXTURE0);g.bindTexture(target,t);for(const p of [g.TEXTURE_MIN_FILTER,g.TEXTURE_MAG_FILTER])g.texParameteri(target,p,g.NEAREST);return t}
 for(const s of obj.skins){s.t=texture();g.texStorage2D(target,1,g.RGBA32F,4,s.j.length)}
 let white=texture();g.texImage2D(target,0,g.RGBA,1,1,0,g.RGBA,g.UNSIGNED_BYTE,new Uint8Array([255,255,255,255]));
 const buffer=(slot,v,k,type=arr)=>{if(!v)return;let b=g.createBuffer();cleanup.push(()=>g.deleteBuffer(b));g.bindBuffer(type,b);g.bufferData(type,v,g.STATIC_DRAW);if(type===arr){g.enableVertexAttribArray(slot);g.vertexAttribPointer(slot,k,g.FLOAT,false,0,0)}return b};
 let pixels=0;
 for(const q of obj.items){
  q.va=g.createVertexArray();cleanup.push(()=>g.deleteVertexArray(q.va));g.bindVertexArray(q.va);
  q.pb=buffer(0,q.a,3);buffer(1,q.normal,3);q.uvBuffer=buffer(2,q.uv,2);buffer(3,q.j,4);buffer(4,q.w,4);buffer(5,q.color,q.dimensional);buffer(0,q.idx,1,g.ELEMENT_ARRAY_BUFFER);
  q.blend=q.m.alphaMode==='BLEND';q.cut=q.blend?.008:q.m.alphaMode==='MASK'?(q.m.alphaCutoff??.5):0;
  q.texture=white;
  if(q.tex!=null&&q.tex>=0){
   let i=obj.d.textures[q.tex]?.source;
   if(!map.has(i)){
    let a=obj.d.images[i];if(a?.bufferView==null||!['image/png','image/jpeg','image/webp'].includes(a.mimeType))throw Error('仅支持内嵌 PNG、JPG 或 WebP 贴图');
    let img=await createImageBitmap(new Blob([obj.part(a.bufferView)],{type:a.mimeType}),{premultiplyAlpha:'none',colorSpaceConversion:'none'});
    try{
     let scale=min(1,2048/max(img.width,img.height)),src=img;
     if(scale<1){src=document.createElement('canvas');src.width=max(1,Math.round(img.width*scale));src.height=max(1,Math.round(img.height*scale));src.getContext('2d').drawImage(img,0,0,src.width,src.height)}
     if((pixels+=src.width*src.height)>40e6)throw Error('贴图占用过大，请用较小贴图重新导出');
     const t=texture();map.set(i,t);g.texImage2D(target,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,src);
     g.texParameteri(target,g.TEXTURE_MIN_FILTER,g.LINEAR_MIPMAP_LINEAR);g.texParameteri(target,g.TEXTURE_MAG_FILTER,g.LINEAR);g.generateMipmap(target)
    }finally{img.close()}
   }
   q.texture=map.get(i)
  }
 }
 obj.items.sort((a,b)=>Number(a.blend)-Number(b.blend));g.bindVertexArray(null);
}
function draw(obj,camera,eye,effects){
 g.viewport(0,0,cv.width,cv.height);g.clear(g.COLOR_BUFFER_BIT|g.DEPTH_BUFFER_BIT);
 g.uniformMatrix4fv(u.cam,false,camera);g.uniform3fv(u.eye,eye);g.uniform1i(u.dark,document.body.classList.contains('night')?1:0);
 g.activeTexture(g.TEXTURE1);
 for(let s of obj.skins){g.bindTexture(g.TEXTURE_2D,s.t);g.texSubImage2D(g.TEXTURE_2D,0,0,0,4,s.j.length,g.RGBA,g.FLOAT,s.bones)}
 for(const q of obj.items){
  if(q.blend){g.enable(g.BLEND);g.depthMask(false)}
  if(q.m.doubleSided)g.disable(g.CULL_FACE);else g.enable(g.CULL_FACE);
  if(q.skin){g.activeTexture(g.TEXTURE1);g.bindTexture(g.TEXTURE_2D,q.skin.t)}
  g.activeTexture(g.TEXTURE0);g.bindTexture(g.TEXTURE_2D,q.texture);
  g.uniformMatrix4fv(u.node,false,q.n.m);g.uniform1i(u.rig,q.skin?1:0);g.uniform1i(u.unlit,q.m.extensions?.KHR_materials_unlit?1:0);g.uniform4fv(u.tint,q.base);g.uniform3fv(u.shade,q.shade);g.uniform1f(u.cut,q.cut);
  g.bindVertexArray(q.va);if(!q.color)g.vertexAttrib4f(5,1,1,1,1);
  if(q.uvBuffer&&q.previousVariant!==obj.variant){
   g.bindBuffer(g.ARRAY_BUFFER,q.uvBuffer);g.bufferSubData(g.ARRAY_BUFFER,0,q.variants[obj.variant]||q.uv);q.previousVariant=obj.variant
  }
  let active=q.n.clipWeights||effects,list=Object.keys(q.effects),key=list.map(k=>active[k]||0).join(',');
  if(list.length&&key!==q.last){
   q.last=key;const b=q.morph??=new Float32Array(q.a.length);b.set(q.a);
   for(let k of list)if(active[k]){let f=q.effects[k];for(let i=0;i<b.length;i++)b[i]+=f[i]*active[k]}
   g.bindBuffer(g.ARRAY_BUFFER,q.pb);g.bufferSubData(g.ARRAY_BUFFER,0,b)
  }
  if(q.idx)g.drawElements(g.TRIANGLES,q.cnt,g.UNSIGNED_INT,0);else g.drawArrays(g.TRIANGLES,0,q.cnt)
 }
 g.disable(g.BLEND);g.depthMask(true);g.bindVertexArray(null)
}
