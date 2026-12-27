function renderer(){
 const cv=$('cv'),g=cv.getContext('webgl2',{alpha:true,antialias:true,preserveDrawingBuffer:true});if(!g)throw Error('请在 Edge 或 Chrome 中开启图形加速后刷新。');
 let pr=g.createProgram();
 const source=[`layout(location=0)in vec3 pos;layout(location=1)in vec3 normal;layout(location=2)in vec3 rgb;layout(location=3)in float kind;layout(location=4)in vec2 tc;layout(location=5)in float body;
 out vec3 col,N,P;out vec2 uv;flat out int tag;
 uniform vec4 view,pose,emo;uniform vec2 shift;
 mat2 R(float a){float s=sin(a),c=cos(a);return mat2(c,s,-s,c);}
 void main(){
 vec3 p=pos,n=normal;tag=int(kind);uv=tc;col=rgb;P=p;
 if(body==0.&&kind==1.&&p.z>10.){
 float cheek=exp(-pow(abs(abs(p.x)-62.)/30.,2.)-pow(abs(p.y-36.)/23.,2.));
 float lip=exp(-dot((p.xy-vec2(0.,54.))/vec2(19.,11.),(p.xy-vec2(0.,54.))/vec2(19.,11.)));
 float eye=exp(-pow(abs(abs(p.x)-43.)/24.,2.)-pow(abs(p.y)/13.,2.));
 p.x+=sign(p.x)*cheek*(4.2*emo.x+emo.y);
 p.z+=cheek*(5.2*emo.x+1.4*emo.y)+lip*(5.*emo.x-2.*emo.y)+eye*(1.-emo.z)*2.;
 p.y-=emo.y*cheek*2.7;
 }
 if(body>2.){float side=body==3.?1.:-1.;vec2 root=vec2(83.*side,-102.);float a=side*(pose.w+emo.w*.13);p.xy=root+R(a)*(p.xy-root);n.xy=R(a)*n.xy;}
 if(body!=1.){
 float w=1.-.78*smoothstep(66.,345.,pos.y);
 p.y-=40.;p.xz=R(-pose.x*w)*p.xz;n.xz=R(-pose.x*w)*n.xz;
 p.yz=R(pose.y*w)*p.yz;n.yz=R(pose.y*w)*n.yz;
 p.xy=R(pose.z*w)*p.xy;n.xy=R(pose.z*w)*n.xy;p.y+=40.;
 }
 p.xz=R(-view.z)*p.xz;n.xz=R(-view.z)*n.xz;
 p.yz=R(view.w)*p.yz;n.yz=R(view.w)*n.yz;
 N=n;gl_Position=vec4((p.xy-shift)*vec2(view.x,-view.y),-p.z/700.,1.-p.z/2160.);
 }`,`in vec3 col,N,P;in vec2 uv;flat in int tag;uniform sampler2D face;uniform float dark;uniform vec4 emo;
 out vec4 outputColor;
 float gauss(float a){return exp(-a*a);}
 void main(){
 vec3 n=normalize(N);if(n.z<0.)n=-n;
 float lum=dot(n,normalize(vec3(-.4,-.68,.67))),rim=pow(1.-abs(n.z),3.);
 vec3 C=col;
 if(tag==1){
 C=texture(face,uv).rgb;
 float shadow=smoothstep(.13,.33,1.-n.z)*.4+smoothstep(67.,95.,abs(P.x))*.45;
 C*=mix(vec3(1.),vec3(.99,.82,.85),shadow);
 C+=.012*lum;
 }else if(tag==2){
 float v=uv.y,u=uv.x,f=sin(u*18.+1.5*v),fiber=sin(88.*u+4.*v+f)*.013+sin(47.*u+v*4.)*.014+sin(13.*u+v*6.)*.022;
 float l=clamp(.15+.73*lum+.06*f+.24*n.z,0.,1.);
 float edge=smoothstep(.25,.51,abs(u-.5));
 C*=mix(vec3(.67,.63,.83),vec3(1.03,.995,1.015),.52*l+.48*smoothstep(.29,.36,l));
 C*=1.-.072*edge-.085*smoothstep(-43.,18.,P.y);
 C+=fiber;C*=vec3(.957,.944,.994);
 float line=P.y+68.-P.x*P.x*.0023+sin(21.*u+14.*v)*1.3;
 float spot=gauss(line/15.)*.06+(1.-smoothstep(2.,7.5,abs(line)+2.3*f+sin(39.*u)))*.18;
 C+=vec3(1.,.97,.87)*spot*smoothstep(.27,.93,n.z)*(1.-.7*edge);
 C+=vec3(.12,.11,.09)*rim;
 C*=1.-.15*(1.-smoothstep(-110.,18.,P.z));
 float bx=abs(P.x)-44.;
 float brow=P.y-(-30.+.012*bx*bx+emo.w*(8.-bx*.38)+emo.x*bx*.19);
 if(P.z>63.&&abs(bx)<22.) C=mix(C,vec3(.33,.20,.30),.33*(1.-smoothstep(.1,1.65,abs(brow)))*(1.-smoothstep(13.,22.,abs(bx))));
 }else if(tag==0){
 C*=mix(vec3(.72,.66,.81),vec3(1.03,1.,1.),.49*(lum*.5+.5)+.51*smoothstep(.07,.28,lum));
 C+=.042*rim;
 }
 C=mix(C,C*vec3(.74,.74,.91)+max(0.,-n.x)*vec3(.17,.104,.046),dark);
 outputColor=vec4(C,1.);
 }`];
 source.forEach((str,i)=>{let sh=g.createShader(i?g.FRAGMENT_SHADER:g.VERTEX_SHADER);g.shaderSource(sh,'#version 300 es\nprecision highp float;\n'+str);g.compileShader(sh);if(!g.getShaderParameter(sh,g.COMPILE_STATUS))throw Error(g.getShaderInfoLog(sh));g.attachShader(pr,sh)});
 g.linkProgram(pr);if(!g.getProgramParameter(pr,g.LINK_STATUS))throw Error(g.getProgramInfoLog(pr));g.useProgram(pr);g.enable(g.DEPTH_TEST);
 const U={};for(let s of ['view','pose','shift','dark','emo'])U[s]=g.getUniformLocation(pr,s);
 function upload(t,data){g.bindBuffer(t,g.createBuffer());g.bufferData(t,data,g.STATIC_DRAW)}
 upload(g.ARRAY_BUFFER,new Float32Array(V));upload(g.ELEMENT_ARRAY_BUFFER,new Uint32Array(F));let count=F.length;V.length=F.length=0;
 let k=0;[3,3,3,1,2,1].forEach((s,i)=>{g.enableVertexAttribArray(i);g.vertexAttribPointer(i,s,g.FLOAT,false,52,k);k+=s*4});
 const t=g.TEXTURE_2D;g.bindTexture(t,g.createTexture());g.texParameteri(t,g.TEXTURE_MIN_FILTER,g.LINEAR);g.texParameteri(t,g.TEXTURE_MAG_FILTER,g.LINEAR);
 g.texParameteri(t,g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE);g.texParameteri(t,g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE);
 g.texStorage2D(t,1,g.RGBA8,paper.width,paper.height);
 let key;
 return (v,m)=>{
 let ratio=min(2,devicePixelRatio||1,2050/max(cv.clientWidth,cv.clientHeight)),w=max(2,Math.round(cv.clientWidth*ratio)),h=max(2,Math.round(cv.clientHeight*ratio));
 if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h}
 const stamp=Object.values(m).map(x=>Math.round(x*140)).join(',');
 if(stamp!==key){key=stamp;paint(m);g.texSubImage2D(t,0,0,0,g.RGBA,g.UNSIGNED_BYTE,paper)}
 const ht=max(489,335*h/w)/v.zoom;
 g.clear(g.COLOR_BUFFER_BIT|g.DEPTH_BUFFER_BIT);g.viewport(0,0,w,h);
 g.uniform4f(U.view,2*h/(w*ht),2/ht,v.yaw,v.pitch);g.uniform4f(U.pose,v.look,v.nod,v.tilt,v.ear);g.uniform2f(U.shift,0,13-17*clamp((v.zoom-1)*2));g.uniform4f(U.emo,m.pout,m.smile,m.blink,m.anger);g.uniform1f(U.dark,v.night?1:0);
 g.drawElements(g.TRIANGLES,count,g.UNSIGNED_INT,0)
 }
}
