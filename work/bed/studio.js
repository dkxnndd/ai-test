function studio(canvas){
 const gl=canvas.getContext('webgl2',{antialias:true,alpha:false,preserveDrawingBuffer:true});
 if(!gl)throw Error('请打开浏览器的图形加速，使用 Chrome 或 Edge 查看。');
 function program(v,f){
  const p=gl.createProgram();
  for(let [src,type] of [[v,gl.VERTEX_SHADER],[f,gl.FRAGMENT_SHADER]]){
   let shader=gl.createShader(type);gl.shaderSource(shader,'#version 300 es\nprecision highp float;\n'+src);gl.compileShader(shader);
   if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(shader));
   gl.attachShader(p,shader);gl.deleteShader(shader)
  }
  gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));return p
 }
 const camera=`uniform vec3 eye,rt,up,fw;
 uniform vec2 lens;
 uniform float night;`;
 const bg=program(`out vec2 q;void main(){q=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(q*2.-1.,0.,1.);}`,
 camera+`
 in vec2 q;out vec4 frag;
 void main(){
  vec3 r=fw+rt*(q.x*2.-1.)*lens.x+up*(q.y*2.-1.)*lens.y;
  vec3 p=eye-r*eye.y/min(-.0001,r.y);
  vec2 a=p.xz;
  vec2 uv=(q-.5)*vec2(lens.x/lens.y,1.);
  float d=length(uv);
  vec3 top=mix(vec3(.626,.711,.817),vec3(.100,.141,.232),night),low=mix(vec3(.904,.851,.866),vec3(.225,.247,.355),night);
  vec3 color=mix(low,top,q.y)+vec3(.075,.072,.086)*exp(-d*d*4.);
  float fog=1.-smoothstep(.6,3.5,length(a));
  float s=exp(-5.*dot(a,a))*.11;
  for(int i=-1;i<2;i+=2){
   vec2 k=a-vec2(.083,.033)*float(i)-vec2(0.,.046);
   s+=.41*exp(-dot(k*k,vec2(290.,77.)))+.15*exp(-dot(k*k,vec2(890.,135.)));
  }
  float ellipse=1.-smoothstep(.002,.005,abs(length(a)-.574));
  vec3 floorCol=mix(vec3(.852,.847,.902),vec3(.17,.2,.29),night)+.053*ellipse+.05*(1.-smoothstep(.56,.59,length(a)));
  color=mix(color,floorCol*(1.-s),fog);
  frag=vec4(color,1.);
 }`);
 const main=program(camera+`
 layout(location=0)in vec3 a;layout(location=1)in vec3 b;layout(location=2)in vec3 c;
 layout(location=3)in float tag;layout(location=4)in vec2 t;
 uniform mat4 bone[12];
 uniform float clock;
 out vec3 p,N,C,rest;out vec2 uv;flat out int id;
 void main(){
  int joint=int(tag+.1)/100;id=int(tag+.1)%100;
  vec3 point=a;
  if(joint==3){float w=1.-smoothstep(.77,1.36,a.y);point.x+=w*(.012*sin(2.2*clock+3.*a.y));point.z-=.011*w*sin(1.8*clock+4.*a.x);}
  p=(bone[joint]*vec4(point,1.)).xyz;N=mat3(bone[joint])*b;
  if(joint>=4&&joint<=9){p.x*=.894;N.x/=.894;}C=c;uv=t;rest=a;
  vec3 v=p-eye;float z=dot(v,fw);
  gl_Position=vec4(vec2(dot(v,rt),dot(v,up))/lens,1.004*z-.04008,z);
 }`,
 camera+`
 in vec3 p,N,C,rest;in vec2 uv;flat in int id;
 uniform sampler2D art;uniform float blink,smile;out vec4 frag;
 float sat(float x){return clamp(x,0.,1.);}
 vec3 skinMap(){
  vec2 t=clamp(uv,.001,.999);
  
  float b=smoothstep(.19,.86,blink);
  vec2 pos=t*.5;
  float eyeZone=smoothstep(.554,.571,t.y)*(1.-smoothstep(.673,.707,t.y))*smoothstep(.043,.092,abs(t.x-.5));
  vec2 openPos=pos;
  openPos.y=mix(pos.y,clamp(.312+(pos.y-.312)*(1.+blink*.34),.276,.35),eyeZone);
  vec3 calm=mix(texture(art,openPos).rgb,texture(art,pos+vec2(.5,0)).rgb,b);
  vec3 greeting=mix(texture(art,openPos+vec2(0,.5)).rgb,texture(art,pos+vec2(.5)).rgb,b);
  return mix(calm,greeting,smile);
 }
 void main(){
  vec3 n=normalize(N),v=normalize(eye-p);if(dot(n,v)<0.)n=-n;
  vec3 l=normalize(vec3(-.53,.74,.64)),h=normalize(l+v);
  float diff=dot(n,l),facing=sat(dot(n,v)),shine=sat(dot(n,h));
  float rim=pow(1.-facing,2.4),light=smoothstep(-.35,.53,diff),edge=smoothstep(0.,.22,facing);
  vec3 base=C;
  vec3 tint=mix(vec3(.74,.745,.884),vec3(1.045,1.025,1.015),light);
  vec3 c=base*tint;
  float rnd=.5+.5*sin(uv.x*87.);
  if(id==1||id==2||id==8){
   c*=.936+.075*light;
   c+=vec3(.086,.076,.118)*pow(shine,18.)+vec3(.066,.066,.103)*rim;
   if(id==2)c+=vec3(.097,.102,.139)*pow(shine,65.);
   if(id==8)c*=.76+.15*(1.-smoothstep(.05,.28,rest.y));
   if(rest.y>.66&&rest.y<1.06&&id==1)c*=1.-.12*smoothstep(.78,1.01,rest.y);
  }
  if(id==1&&rest.y>1.04&&rest.z>0.)c*=.955-.073*smoothstep(1.215,1.285,rest.y);
  if(id==1&&rest.y<.993)c*=.95+.05*smoothstep(.0,.14,.993-rest.y);
  if(id==4&&rest.z<-.04&&rest.y>1.51)c*=.965;
  if(id==3||id==6){
    vec3 s=id==6?skinMap():base;
    float a=smoothstep(-.6,.4,diff);
    if(id==6){
     float u=abs(uv.x-.5);
     float under=1.-smoothstep(.445,.604,uv.y);
     a=mix(.48+.48*a,a,under);
     a-=.25*under+.17*smoothstep(.292,.471,u);
     a+=.11*exp(-pow(abs(uv.y-.67)*9.,2.));
    }else if(p.y>1.299)a*=.41;
    c=s*mix(vec3(.946,.753,.785),vec3(1.022,1.002,1.),sat(a));
    c+=vec3(.09,.058,.052)*rim;
  }
  if(id==4){
   float g=uv.x,lev=.5+.5*cos(61.*g+sin(uv.y*3.)*1.4);
   float w=exp(-pow(abs(rest.y-1.566-.008*sin(rest.x*29.)-.003*lev)/.015,2.));
   vec3 tintHair=mix(vec3(.589,.62,.796),vec3(1.025,1.,1.),.34+.66*light);
   c=base*tintHair*(.975+.028*lev+.012*sin(128.*g));
   c+=vec3(.07,.079,.094)*rim+vec3(.125,.113,.099)*w*(.25+.75*rnd)+.054*pow(shine,21.);
   c*=.812+.188*smoothstep(.89,1.493,rest.y);
  }
  if(id==5||id==7||id==9){
   c=base*(.707+.268*light+.12*sin(n.y*8.+2.))+.56*pow(shine,60.)+.095*rim;
   if(id==7)c=base*tint+.094*rim+.26*pow(shine,35.);
   if(id==9)c+=vec3(.12,.24,.32)*rim+.19*pow(shine,9.);
  }
  if(id==10)c=base;
  if(id==11)c=base*.91;
  if(id!=6&&id!=10)c*=.82+.18*edge;
  c+=vec3(.108,.126,.173)*pow(sat(dot(n,normalize(vec3(.75,.68,-.75)))),4.);
  c=mix(c,c*vec3(.815,.839,1.)+vec3(.032,.03,.07)*rim,night);
  frag=vec4(c,1.);
 }`);
 const buf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(vert),gl.STATIC_DRAW);
 const idx=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,idx);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint32Array(elem),gl.STATIC_DRAW);
 const total=elem.length;vert=null;elem=null;
 let off=0;[3,3,3,1,2].forEach((v,i)=>{gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,v,gl.FLOAT,false,48,off);off+=v*4});
 const texture=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,texture);
 gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,expressions());gl.generateMipmap(gl.TEXTURE_2D);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
 const names=new Map([main,bg].map(prog=>[prog,Object.fromEntries(['eye','fw','up','rt','lens','night','clock','blink','smile','bone[0]'].map(k=>[k,gl.getUniformLocation(prog,k)]))]));
 return function display(o){
  let W=canvas.clientWidth,H=canvas.clientHeight;if(!W||!H)return;
  let scale=min(1.75,devicePixelRatio*1.21,sqrt((o.eco?680000:2050000)/(W*H)));
  if(canvas.width!==Math.round(W*scale)||canvas.height!==Math.round(H*scale)){
   canvas.width=Math.round(W*scale);canvas.height=Math.round(H*scale);gl.viewport(0,0,canvas.width,canvas.height)
  }
  let fw=[-sin(o.yaw)*cos(o.el),-sin(o.el),-cos(o.yaw)*cos(o.el)],rt=[cos(o.yaw),0,-sin(o.yaw)],up=cross(rt,fw);
  let f=.292,span=o.ht*max(1,.43*H/W),g=o.clock-o.greeting;
  if(g>=0&&g<3.43){
   const envelope=ease(g/.51)*ease((3.43-g)/.5);
   span=mix(span,max(span,min(2.3,.894*H/W),.95),envelope)
  }
  let depth=span/(2*f),eye=plus([0,o.y+(H>W&&o.ht>1.9?-.075:0),0],mul(fw,-depth)),lens=[W/H*f,f];
  function attach(prog){
   gl.useProgram(prog);let k=names.get(prog);
   for(const [key,t] of Object.entries({eye,fw,rt,up}))gl.uniform3fv(k[key],t);
   gl.uniform2fv(k.lens,lens);gl.uniform1f(k.night,+o.night)
  }
  gl.disable(gl.DEPTH_TEST);attach(bg);gl.drawArrays(gl.TRIANGLES,0,3);
  gl.enable(gl.DEPTH_TEST);gl.clear(gl.DEPTH_BUFFER_BIT);attach(main);
  const k=names.get(main);
  for(let key of ['clock','blink','smile'])gl.uniform1f(k[key],o[key]);
  gl.uniformMatrix4fv(k['bone[0]'],false,o.matrices);
  gl.drawElements(gl.TRIANGLES,total,gl.UNSIGNED_INT,0)
 }
}
