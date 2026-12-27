// 小型 WebGL2 渲染器。世界坐标为 X 向右、Y 向上、Z 向前，使用弧度。
function createRenderer(canvas){
 const gl=canvas.getContext('webgl2',{antialias:true,alpha:true});
 if(!gl) throw Error('请用开启硬件加速的新版 Chrome 或 Edge 打开，当前浏览器没有启用 WebGL 2。');
 function shader(type,source){
  const s=gl.createShader(type); gl.shaderSource(s,source); gl.compileShader(s);
  if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));return s
 }
 const pr=gl.createProgram();
 gl.attachShader(pr,shader(gl.VERTEX_SHADER,`#version 300 es
 layout(location=0) in vec3 pos;
 layout(location=1) in vec3 norm;
 layout(location=2) in mat4 model;
 layout(location=6) in vec4 ink;
 uniform mat4 view;
 out vec3 n;
 out vec4 color;
 void main(){
 gl_Position=view*model*vec4(pos,1.);
 n=transpose(inverse(mat3(model)))*norm;
 color=ink;
 }`));
 gl.attachShader(pr,shader(gl.FRAGMENT_SHADER,`#version 300 es
 precision highp float;
 in vec3 n;
 in vec4 color;
 out vec4 outColor;
 void main(){
 vec3 N=normalize(n);
 float d=dot(N,normalize(vec3(-.38,.85,.45)));
 float light=.75+.17*smoothstep(-.24,.08,d)+.12*max(d,0.);
 vec3 c=color.rgb*vec3(light,light,light*.91+.10)+vec3(.048,.031,.080)*(1.-max(d,0.));
 outColor=vec4(mix(c,color.rgb,color.a),1.);
 }`));
 gl.linkProgram(pr); if(!gl.getProgramParameter(pr,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(pr));
 gl.useProgram(pr);gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);
 const loc=gl.getUniformLocation(pr,'view'), meshes={};
 function mesh(name,arr){
  const vao=gl.createVertexArray();gl.bindVertexArray(vao);
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(arr),gl.STATIC_DRAW);
  function attrib(i,size,stride,offset,step){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,size,gl.FLOAT,false,stride*4,offset*4);gl.vertexAttribDivisor(i,step)}
  attrib(0,3,6,0,0); attrib(1,3,6,3,0);
  const buffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
  for(let i=0;i<5;i++)attrib(i+2,4,20,i*4,1);
  meshes[name]={vao,buffer,count:arr.length/6,items:[],fixed:0}
 }
 const cube=[];
 for(let a=0;a<3;a++)for(const s of [-1,1])for(const [u,v] of [[0,0],[0,1],[1,1],[0,0],[1,0],[1,1]]){
  let p=[0,0,0],n=[0,0,0];n[a]=s;p[a]=s*.5;p[(a+1)%3]=u-.5;p[(a+2)%3]=v-.5;cube.push(...p,...n)
 }
 mesh('box',cube);
 const {PI,cos,sin}=Math;
 function surface(name,N,M,vertex){
  const arr=[];
  for(let i=0;i<N;i++)for(let j=0;j<M;j++)for(const [k,h] of [[0,0],[1,0],[1,1],[0,0],[1,1],[0,1]])arr.push(...vertex((i+k)*PI*2/N,(j+h)/M));
  mesh(name,arr)
 }
 for(const [name,n,m] of [['ball',22,14],['dot',10,6]])surface(name,n,m,(a,t)=>{
  let b=PI*(t-.5),p=[sin(a)*cos(b),sin(b),cos(a)*cos(b)];return [...p.map(v=>v*.5),...p]
 });
 for(const [name,r,N,offset] of [['tube',1,28,0],['cone',0,24,0],['bell',.42,32,0],['ear',0,3,Math.PI]]){
  surface(name,N,5,(a,t)=>{
   let i=Math.round(t*5),top=i>=3,w=i===0||i===5?0:top?r:1,cap=i<2||i>3;
   let x=sin(a+offset),z=cos(a+offset);
   return [x*w*.5,top?.5:-.5,z*w*.5,cap?0:x,cap?(top?1:-1):(1-r)*.5,cap?0:z]
  })
 }
 const I=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1];
 function mul(a,b){
  const r=Array(16);
  for(let i=0;i<16;i++){let j=i&3,k=i-j;r[i]=a[j]*b[k]+a[j+4]*b[k+1]+a[j+8]*b[k+2]+a[j+12]*b[k+3]}return r
 }
 function trans(x,y,z,rx=0,ry=0,rz=0,w=1,h=1,d=1){
  const a=cos(rx),b=sin(rx),c=cos(ry),s=sin(ry),e=cos(rz),f=sin(rz);
  return [(c*e+s*b*f)*w,a*f*w,(-s*e+c*b*f)*w,0,(-c*f+s*b*e)*h,a*e*h,(s*f+c*b*e)*h,0,s*a*d,-b*d,c*a*d,0,x,y,z,1]
 }
 let frame=I;
 function group(x,y,z,rx,ry,rz,cb,scale=1){let saved=frame;frame=mul(frame,trans(x,y,z,rx,ry,rz,scale,scale,scale));cb();frame=saved}
 const colors=new Map();
 function add(type,x,y,z,w,h,d,c,rx=0,ry=0,rz=0){
  if(!colors.has(c)){let s=parseInt(c,16);colors.set(c,[(s>>16)/255,((s>>8)&255)/255,(s&255)/255,c.endsWith('!')?1:0])}
  meshes[type].items.push(...mul(frame,trans(x,y,z,rx,ry,rz,w,h,d)),...colors.get(c))
 }
 const sections=[];
 function section(kind,draw){
  const start=Object.values(meshes).map(m=>m.items.length);
  draw();
  sections.push({kind,start,end:Object.values(meshes).map(m=>m.items.length)})
 }
 function freeze(){for(const m of Object.values(meshes))m.fixed=m.items.length}
 function render(yaw,pitch,span,x,y,z){
  let ar=canvas.clientWidth/Math.max(1,canvas.clientHeight),W=Math.round(canvas.clientWidth*Math.min(1.75,window.devicePixelRatio||1)),H=Math.round(W/ar);
  if(canvas.width!==W||canvas.height!==H){canvas.width=W;canvas.height=H}
  gl.viewport(0,0,W,H);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
  let a=cos(yaw),b=sin(yaw),c=cos(pitch),s=sin(pitch),u=2/span,v=u*ar;
  const view=mul([a*u,-b*s*v,-b*c/25,0,0,c*v,-s/25,0,-b*u,-a*s*v,-a*c/25,0,0,0,0,1],trans(-x,-y,-z));
  gl.uniformMatrix4fv(loc,false,view);
  const cut=sections.filter(({kind})=>kind==='left'?b<-.51:a<-.26);
  for(const [i,m] of Object.values(meshes).entries()){
   let items=m.items;
   if(cut.length){
    items=m.items.slice();
    for(let j=cut.length-1;j>=0;j--){let {start,end}=cut[j];items.splice(start[i],end[i]-start[i])}
   }
   gl.bindVertexArray(m.vao);gl.bindBuffer(gl.ARRAY_BUFFER,m.buffer);
   gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(items),gl.DYNAMIC_DRAW);
   gl.drawArraysInstanced(gl.TRIANGLES,0,m.count,items.length/20);
   m.items.length=m.fixed
  }
 }
 return {add,group,freeze,render,section}
}
