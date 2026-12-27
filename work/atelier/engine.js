const canvas=$('stage'),g=canvas.getContext('webgl2',{antialias:true,alpha:true,preserveDrawingBuffer:true});
function pipeline(){
 if(!g)throw Error('请在浏览器设置中开启图形加速。');
 const program=g.createProgram();
 const vertex=`layout(location=0)in vec3 p;layout(location=1)in vec3 tint;layout(location=2)in vec2 uv;layout(location=3)in vec3 m0;
layout(location=4)in vec3 m1;
layout(location=5)in vec3 m2;
layout(location=6)in vec3 m3;
layout(location=7)in vec3 m4;
layout(location=8)in vec3 m5;
layout(location=9)in vec3 m6;
 out vec2 st;out vec3 color,world;out vec3 lightCoord;uniform bool depthPass;uniform vec4 pose,frame;uniform float w[7];uniform float ear;
 mat2 rot(float t){return mat2(cos(t),sin(t),-sin(t),cos(t));}
 void main(){
 vec3 x=p+w[0]*m0+w[1]*m1+w[2]*m2+w[3]*m3+w[4]*m4+w[5]*m5+w[6]*m6;
 if(ear!=0.){vec2 pivot=vec2(sign(ear)*82.,-90.);x.xy=pivot+rot(ear)*(x.xy-pivot);}
 x.y-=58.;
 x.xz=rot(-pose.x)*x.xz;x.yz=rot(pose.y)*x.yz;x.xy=rot(pose.z)*x.xy;
 x.y+=58.;x.y-=frame.w;
 x.xz=rot(-frame.z)*x.xz;x.yz=rot(pose.w)*x.yz;
 world=x;color=tint;st=uv;
 vec3 l=vec3((x.xy+vec2(.30,.53)*x.z)/545.,-x.z/850.);
 lightCoord=l*.5+.5;gl_Position=depthPass?vec4(l,1.):vec4(x.xy*vec2(frame.x,-frame.y),-x.z/950.,1.-x.z/2980.);
 }`;
 const fragment=`in vec3 world,color,lightCoord;in vec2 st;uniform bool depthPass;uniform highp sampler2DShadow depthMap;uniform float hasShadows;uniform sampler2D tex;uniform vec4 state;uniform vec2 gaze;uniform int layer;out vec4 finalColor;
 void main(){
 if(depthPass){finalColor=vec4(1.);return;}vec3 c=pow(color,vec3(1./2.2));
 if(layer>0){vec2 coord=layer==2?clamp(st-gaze*vec2(.027,.021),vec2(.501,.001),vec2(.999,.499)):st;
 vec3 a=texture(tex,coord).rgb,b=texture(tex,coord+vec2(0.,.5)).rgb;c*=mix(a,b,layer==1?state.x:state.y);}
 vec3 dx=dFdx(world),dy=dFdy(world),n=cross(dx,dy);
 n=n*sign(n.z)/max(length(n),.00001);
 float side=smoothstep(.0,.63,1.-n.z);
 if(layer==1)c*=mix(vec3(1.),vec3(.982,.89,.93),side*.46);
 if(layer==0)c*=mix(vec3(1.),vec3(.92,.91,.97),.58*smoothstep(-.1,.8,n.x+n.y*.63));
 if(hasShadows>0.&&layer<2){
  float shade=0.;
  vec3 q=lightCoord;
  q.z-=.00105+.0019*side;
  for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++)shade+=texture(depthMap,q+vec3(vec2(i,j)*.00124,0.));
  shade=1.-shade/9.;
  vec3 tint=layer==1?vec3(.992,.875,.873):vec3(.877,.843,.92);
  c*=mix(vec3(1.),tint,shade);
 }
 c=mix(c,c*vec3(.73,.77,.94)+max(0.,-.28*n.x)*vec3(.68,.36,.23),state.z);
 finalColor=vec4(c,1.);
 }`;
 for(let [kind,src] of [[g.VERTEX_SHADER,vertex],[g.FRAGMENT_SHADER,fragment]]){
 let h=g.createShader(kind);g.shaderSource(h,'#version 300 es\nprecision highp float;\n'+src);g.compileShader(h);if(!g.getShaderParameter(h,g.COMPILE_STATUS))throw Error(g.getShaderInfoLog(h));g.attachShader(program,h);g.deleteShader(h)}
 g.linkProgram(program);if(!g.getProgramParameter(program,g.LINK_STATUS))throw Error(g.getProgramInfoLog(program));g.useProgram(program);
 const U={};for(let k of ['pose','frame','state','layer','ear','gaze','w[0]','depthPass','depthMap','hasShadows'])U[k]=g.getUniformLocation(program,k);
 const t=g.TEXTURE_2D;g.bindTexture(t,g.createTexture());g.texImage2D(t,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,atlas);g.generateMipmap(t);g.texParameteri(t,g.TEXTURE_MIN_FILTER,g.LINEAR_MIPMAP_LINEAR);g.texParameteri(t,g.TEXTURE_MAG_FILTER,g.LINEAR);
 g.enable(g.DEPTH_TEST);g.depthFunc(g.LEQUAL);
 const res=1024,fb=g.createFramebuffer(),depth=g.createTexture();g.activeTexture(g.TEXTURE1);g.bindTexture(t,depth);
 g.texStorage2D(t,1,g.DEPTH_COMPONENT24,res,res);
 for(const p of [g.TEXTURE_WRAP_S,g.TEXTURE_WRAP_T])g.texParameteri(t,p,g.CLAMP_TO_EDGE);
 for(const p of [g.TEXTURE_MAG_FILTER,g.TEXTURE_MIN_FILTER])g.texParameteri(t,p,g.LINEAR);
 g.texParameteri(t,g.TEXTURE_COMPARE_MODE,g.COMPARE_REF_TO_TEXTURE);g.texParameteri(t,g.TEXTURE_COMPARE_FUNC,g.LEQUAL);
 g.bindFramebuffer(g.FRAMEBUFFER,fb);g.framebufferTexture2D(g.FRAMEBUFFER,g.DEPTH_ATTACHMENT,t,depth,0);g.drawBuffers([g.NONE]);g.readBuffer(g.NONE);
 const supported=g.checkFramebufferStatus(g.FRAMEBUFFER)===g.FRAMEBUFFER_COMPLETE;g.bindFramebuffer(g.FRAMEBUFFER,null);g.uniform1i(U.depthMap,1);
 
 for(let b of blocks){
 b.va=g.createVertexArray();g.bindVertexArray(b.va);
 const put=(i,data,d=3)=>{if(!data){g.vertexAttrib3f(i,0,0,0);return}
 g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,new Float32Array(data),g.STATIC_DRAW);g.enableVertexAttribArray(i);g.vertexAttribPointer(i,d,g.FLOAT,false,0,0)};
 put(0,b.pos);put(1,b.color);put(2,b.uv,2);for(let i=1;i<=7;i++)put(i+2,b.delta[i]);
 g.bindBuffer(g.ELEMENT_ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ELEMENT_ARRAY_BUFFER,new Uint32Array(b.indices),g.STATIC_DRAW)
 }
 return (v,w)=>{
 let ratio=min(2,devicePixelRatio||1,2160/max(1,canvas.clientWidth,canvas.clientHeight)),width=max(1,Math.round(canvas.clientWidth*ratio)),height=max(1,Math.round(canvas.clientHeight*ratio));
 if(canvas.width!==width||canvas.height!==height){canvas.width=width;canvas.height=height}

 const ht=max(490,346*height/width)/v.scale;
 g.uniform4f(U.frame,2*height/(width*ht),2/ht,v.yaw,19-29*cl((v.scale-1)*1.8));
 g.uniform2f(U.gaze,v.gx||0,v.gy||0);const shut=w.map((k,i)=>i===0?k:k*(1-w[0]));
 g.uniform4f(U.state,cl(w[5]+w[6]*.5+w[3]*.13+w[2]*.13),w[6],v.night?1:0,0);
 for(let pass=supported?0:1;pass<=1;pass++){
 g.bindFramebuffer(g.FRAMEBUFFER,pass?null:fb);g.bindTexture(t,pass?depth:null);
 g.viewport(0,0,pass?width:res,pass?height:res);g.clear(pass?(g.COLOR_BUFFER_BIT|g.DEPTH_BUFFER_BIT):g.DEPTH_BUFFER_BIT);
 g.uniform1i(U.depthPass,pass===0?1:0);g.uniform1f(U.hasShadows,supported?1.:0.);
 for(const b of blocks){
 g.uniform1fv(U['w[0]'],/^(Sclera|Iris|Lashes)/.test(b.name)?shut:w);
 const f=b.role==='body'||b.role==='outfit'?0:1;
 g.uniform4f(U.pose,v.turn*f,v.nod*f,v.tilt*f,v.pitch);
 g.uniform1f(U.ear,b.role==='earR'?-v.ear:b.role==='earL'?v.ear:0);g.uniform1i(U.layer,b.map==='skin'?1:b.map==='iris'?2:0);g.bindVertexArray(b.va);g.drawElements(g.TRIANGLES,b.indices.length,g.UNSIGNED_INT,0)
 }
 }
 }
}
