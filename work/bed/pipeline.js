// 屏幕空间遮蔽和轻微边缘抗锯齿。停止操作时只在必要时重绘。
const postVS=`#version 300 es
out vec2 coord;
void main(){
 coord=vec2((gl_VertexID<<1)&2, gl_VertexID&2);
 gl_Position=vec4(coord*2.-1.,0.,1.);
}`;
const postFS=`#version 300 es
precision highp float;
precision highp sampler2D;
in vec2 coord;
out vec4 outColor;
uniform sampler2D imageT,normalT,depthT;
uniform vec2 lens;
uniform int taps;
vec3 pt(vec2 t){float z=.024048/(1.002004-texture(depthT,t).r);return vec3((t*2.-1.)*lens,1.)*z;}
float gray(vec3 c){return dot(c,vec3(.299,.587,.114));}
vec3 aa(vec2 p,vec2 dx){
 vec3 rgb=texture(imageT,p).rgb;
 float a=gray(texture(imageT,p+dx*vec2(-1.,-1.)).rgb),b=gray(texture(imageT,p+dx*vec2(1.,-1.)).rgb);
 float c=gray(texture(imageT,p+dx*vec2(-1.,1.)).rgb),d=gray(texture(imageT,p+dx).rgb);
 float lo=min(min(a,b),min(c,d)),hi=max(max(a,b),max(c,d));
 if(hi-lo<.068)return rgb;
 vec2 u=vec2(-(a+b-c-d),a+c-b-d);
 u=clamp(u/(min(abs(u.x),abs(u.y))+.063),vec2(-4.),vec2(4.))*dx;
 vec3 r=.5*(texture(imageT,p-u*.167).rgb+texture(imageT,p+u*.167).rgb);
 vec3 t=.5*r+.25*(texture(imageT,p-u*.5).rgb+texture(imageT,p+u*.5).rgb);
 float y=gray(t);return mix(rgb,(y<lo||y>hi)?r:t,.83);
}
void main(){
 vec2 pixel=1./vec2(textureSize(imageT,0));
 vec3 color=aa(coord,pixel);
 vec3 p=pt(coord),n=normalize(texture(normalT,coord).xyz*2.-1.);
 float sum=0.,angle=6.283*fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.005837))));
 vec2 axis=vec2(sin(angle),cos(angle));
 for(int i=0;i<28;i++){
  if(i>=taps)break;
  float u=(float(i)+.46)/float(taps);
  float r=.003+u*u*.157;
  vec2 q=clamp(coord+axis*(.5*r/(lens*p.z)+pixel*1.13),.001,.999);
  vec3 v=pt(q)-p;float d=length(v)+.00001;
  sum+=max(0.,dot(n,v)/d-.082)*(1.-smoothstep(.018,.246,d));
  axis=mat2(-.73737,.67549,-.67549,-.73737)*axis;
 }
 float ao=clamp(1.-.86*sum/max(float(taps),1.),.53,1.);
 vec2 b=(coord-.5);
 color*=ao*(1.026-.175*dot(b,b));
 color=(color-.5)*1.036+.5;
 outColor=vec4(color,1.);
}`;
function graphics(canvas){
 const gl=canvas.getContext('webgl2',{antialias:false,alpha:false,powerPreference:'default',preserveDrawingBuffer:true});
 if(!gl)throw Error('需要 WebGL 2。请用开启了图形加速的 Chrome 或 Edge 打开。');
 function shader(type,src){
  let s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));return s
 }
 function program(v,f){
  let p=gl.createProgram();for(let s of [shader(gl.VERTEX_SHADER,v),shader(gl.FRAGMENT_SHADER,f)]){gl.attachShader(p,s);gl.deleteShader(s)}
  gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));return p
 }
 let a=program(vertexCode,sceneFS),b=program(shadowVS,'#version 300 es\nprecision highp float;void main(){}'),post=program(postVS,postFS);
 const uniform=(p,n)=>gl.getUniformLocation(p,n);
 function setTextures(p,names,start=0){gl.useProgram(p);names.forEach((n,i)=>gl.uniform1i(uniform(p,n),i+start))}
 setTextures(a,['atlas','sky','grain','shadowMap']);setTextures(post,['imageT','normalT','depthT'],4);
 const T=gl.TEXTURE_2D,texes=[];
 function texture(i,what=gl.NEAREST,repeat=gl.CLAMP_TO_EDGE){
  gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(T,texes[i]??=gl.createTexture());
  gl.texParameteri(T,gl.TEXTURE_MIN_FILTER,what);gl.texParameteri(T,gl.TEXTURE_MAG_FILTER,what===gl.NEAREST?gl.NEAREST:gl.LINEAR);
  gl.texParameteri(T,gl.TEXTURE_WRAP_S,repeat);gl.texParameteri(T,gl.TEXTURE_WRAP_T,repeat)
 }
 for(let i=0;i<3;i++){
  texture(i,gl.LINEAR_MIPMAP_LINEAR,i==2?gl.REPEAT:gl.CLAMP_TO_EDGE);
  if(i==2)gl.texImage2D(T,0,gl.R8,256,256,0,gl.RED,gl.UNSIGNED_BYTE,Uint8Array.from({length:65536},()=>rand()*256));
  else gl.texImage2D(T,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,artwork(i==1));
  gl.generateMipmap(T)
 }
 const buf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(vert),gl.STATIC_DRAW);
 const idx=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,idx);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint32Array(elem),gl.STATIC_DRAW);
 vert=null;elem=null;
 let offset=0;[3,3,3,1,2].forEach((k,i)=>{gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,k,gl.FLOAT,false,48,offset);offset+=k*4});
 const F=gl.FRAMEBUFFER,shadow=gl.createFramebuffer(),main=gl.createFramebuffer(),sz=2048;
 function target(i,w,h,depth,filter){
  texture(i,filter);
  gl.texImage2D(T,0,depth?gl.DEPTH_COMPONENT24:gl.RGBA8,w,h,0,depth?gl.DEPTH_COMPONENT:gl.RGBA,depth?gl.UNSIGNED_INT:gl.UNSIGNED_BYTE,null);
  gl.framebufferTexture2D(F,depth?gl.DEPTH_ATTACHMENT:gl.COLOR_ATTACHMENT0+i-4,T,texes[i],0)
 }
 function check(){if(gl.checkFramebufferStatus(F)!==gl.FRAMEBUFFER_COMPLETE)throw Error('图形缓冲区初始化失败。')}
 gl.bindFramebuffer(F,shadow);target(3,sz,sz,true,gl.LINEAR);gl.texParameteri(T,gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE);gl.texParameteri(T,gl.TEXTURE_COMPARE_FUNC,gl.LEQUAL);
 gl.drawBuffers([gl.NONE]);gl.readBuffer(gl.NONE);check();
 let last='',width=0,height=0;
 function draw(prog,o){
  gl.uniform1f(uniform(prog,'openC'),o.curtain);
  gl.uniform1f(uniform(prog,'wardrobe'),o.wardrobe);
  gl.drawElements(gl.TRIANGLES,pieces.at(-1).end,gl.UNSIGNED_INT,0)
 }
 return function render(o,fast){
  let w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return;
  let cap=o.eco?655360:2240000;
  let scale=min(o.eco?1:1.4,window.devicePixelRatio*(o.eco?.80:1.23),sqrt(cap/(w*h)));
  let X=Math.round(w*scale),Y=Math.round(h*scale);
  if(width!==X||height!==Y){
   canvas.width=width=X;canvas.height=height=Y;
   gl.bindFramebuffer(F,main);target(4,X,Y,false,gl.LINEAR);target(5,X,Y,false,gl.NEAREST);target(6,X,Y,true,gl.NEAREST);gl.drawBuffers([gl.COLOR_ATTACHMENT0,gl.COLOR_ATTACHMENT1]);check()
  }
  let fw=[sin(o.yaw)*cos(o.pitch),sin(o.pitch),-cos(o.yaw)*cos(o.pitch)],rt=[cos(o.yaw),0,sin(o.yaw)],up=cross(rt,fw);
  let fy=Math.tan(o.fov*.5)*max(1,min(1.42,sqrt(1.32*h/w))),lens=[fy*w/h,fy];
  gl.enable(gl.DEPTH_TEST);
  const poseKey=o.curtain+'|'+o.wardrobe;
  if(last!==poseKey){
   gl.bindFramebuffer(F,shadow);gl.viewport(0,0,sz,sz);gl.clear(gl.DEPTH_BUFFER_BIT);gl.useProgram(b);draw(b,o);last=poseKey
  }
  gl.bindFramebuffer(F,main);gl.viewport(0,0,X,Y);gl.clearColor(.82,.79,.75,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.useProgram(a);
  for(let [k,v] of Object.entries({eye:[o.x,o.y,o.z],forward:fw,rightV:rt,upV:up,panelCenter,panelNormal}))gl.uniform3fv(uniform(a,k),v);
  gl.uniform2fv(uniform(a,'lens'),lens);
  for(let [k,v] of Object.entries({day:o.day,lamp:o.lamp,pc:o.pc}))gl.uniform1f(uniform(a,k),+v);
  draw(a,o);
  gl.bindFramebuffer(F,null);gl.disable(gl.DEPTH_TEST);gl.useProgram(post);gl.uniform2fv(uniform(post,'lens'),lens);
  gl.uniform1i(uniform(post,'taps'),o.eco?(fast?3:10):(fast?9:26));gl.drawArrays(gl.TRIANGLES,0,3)
 }
}
