const vectorCode=`
uniform vec3 eye,forward,rightV,upV,panelCenter,panelNormal;
uniform vec2 lens;
uniform float day, lamp, pc, openC, wardrobe;
// 物体的位移和投影共用一个变形函数。窗帘上沿先走，下摆稍晚跟上。
void pose(inout vec3 pos,inout vec3 norm,float kind){
 int batch=int(kind+.1)/20;
 if(batch==1||batch==2){
  float side=batch==1?1.:-1.;
  float anchor=batch==1?4.112:.022;
  float span=batch==1?2.059:2.115;
  float bottom=1.-clamp((pos.y-.024)/2.537,0.,1.);
  float t=openC;
  float ripple=4.*t*(1.-t);
  float progress=t-.077*bottom*bottom*ripple;
  float scaleZ=1.-progress*1.246/span;
  float u=clamp((anchor-pos.z)*side/span,0.,1.);
  pos.z=anchor+(pos.z-anchor)*scaleZ;
  pos.x+=.025*bottom*ripple*sin(u*6.28+t*4.)-.014*side*smoothstep(.85,1.,u);
  norm.z/=scaleZ;
 }else if(batch==3||batch==4){
  float signD=batch==3?1.:-1.;
  float ang=signD*1.50*wardrobe,co=cos(ang),si=sin(ang);
  vec2 hinge=vec2(3.53-signD*.521,4.20);
  mat2 rotation=mat2(co,-si,si,co);
  pos.xz=hinge+rotation*(pos.xz-hinge);
  norm.xz=rotation*norm.xz;
 }
}
const vec3 sunDir=vec3(1.,.489,.32);
vec3 sunPos(vec3 p){
  return vec3((p.z-2.1+(5.1-p.x)*sunDir.z)/3.3,(p.y-1.4+(5.1-p.x)*sunDir.y)/2.5,1.-p.x/2.75);
}
`;
const vertexCode=`#version 300 es
precision highp float;
layout(location=0) in vec3 a;
layout(location=1) in vec3 b;
layout(location=2) in vec3 c;
layout(location=3) in float d;
layout(location=4) in vec2 e;
out vec3 p,N,col;
out vec2 uv;
flat out int id;
`+vectorCode+`
void main(){
 p=a;N=b;pose(p,N,d);vec3 k=p-eye;float z=dot(k,forward);
 gl_Position=vec4(vec2(dot(k,rightV),dot(k,upV))/lens,1.004008*z-.048096,z);
 col=c;id=int(d+.1)%20;uv=e;
}`;
const shadowVS=`#version 300 es
layout(location=0) in vec3 a;
layout(location=3) in float d;
`+vectorCode+`
void main(){vec3 pos=a,n=vec3(0.);pose(pos,n,d);gl_Position=abs(d-13.)<.1?vec4(2.,2.,2.,1.):vec4(sunPos(pos),1.);}`;
const sceneFS=`#version 300 es
precision highp float;
precision highp sampler2DShadow;
in vec3 p,N,col;
in vec2 uv;
flat in int id;
layout(location=0) out vec4 scene;
layout(location=1) out vec4 normal;
uniform sampler2D atlas,sky,grain;
uniform sampler2DShadow shadowMap;
`+vectorCode+`
float noise(vec2 k){return texture(grain,k/256.).r-.5;}
float contact(vec2 dim,vec2 h,float fade){return exp(-length(max(abs(p.xz-dim)-h,vec2(0.)))*fade);}
float square(float x){return x*x;}
float sat(float x){return clamp(x,0.,1.);}
float windowLight(vec3 n){
 vec3 a=sunPos(p+n*.003)*.5+.5;
 if(abs(a.y-.5)>.498||abs(a.x-.5)>.498)return 0.;
 float shadow=0.;
 for(int j=0;j<12;j++){
  float i=float(j),k=i*2.39996;
  vec2 offset=vec2(cos(k),sin(k))*sqrt(i+.3)*(.00024+.00016*max(0.,5.1-p.x));
  shadow+=texture(shadowMap,vec3(a.xy+offset,a.z-.00064));
 }
 return shadow/12.;
}
float stars(vec2 t){
 vec2 cell=floor(t),a=fract(t)-.5;
 float k=fract(sin(dot(cell,vec2(27.1,21.2)))*232.223);
 a+=vec2(.27*k-.135,.12*sin(23.*k));
 float theta=atan(a.x,a.y)+k*4.7;
 float tri=acos(cos(5.*theta))*.2;
 float d=length(a)*cos(tri-1.08);
 return (1.-smoothstep(.069,.083,d))*step(.14,k);
}
vec3 matColor(vec3 n,out float shine,out float sharp){
 vec3 base=col;
 vec2 t=abs(n.y)>.63?p.xz:(abs(n.x)>.66?p.zy:p.xy);
 float a=noise(t*155.),b=noise(t*700.);
 shine=.022;sharp=21.;
 if(id==1){base*=1.+.036*a+.033*b+.009*noise(t*12.);}
 if(id==2){
  vec2 u=t+vec2(p.y*.05,.019*sin(t.x*4.+3.*t.y)+.01*noise(t*8.));
  float s=noise(u*vec2(3.,52.)),g=noise(u*vec2(10.,290.));
  base*=1.+.14*s+.115*g+.034*a+.02*sin(451.*u.y+3.*s);
  shine=.14;sharp=36.;
 }
 if(id==3||id==4||id==5||id==6||id==16||id==18){
  vec2 w=uv;
  if(id==4){
   vec2 q=mat2(.91,.414,-.414,.91)*w*4.55; q.x+=.5*mod(floor(q.y),2.);
   base=mix(base,vec3(.99,.795,.36)*col.r*1.68,stars(q));
  }
  if(id==5){
   vec2 q=abs(fract(w/.544)-.5);
   float f=min(q.x,q.y),g=max(q.x,q.y);
   base*=mix(vec3(.70,.528,.465),vec3(.954,.891,.795),smoothstep(.15,.16,f));
   if(g<.156)base*=.66;
   if(f<.021||abs(f-.12)<.009)base=vec3(.99,.91,.78);
   if(abs(f-.185)<.015)base=vec3(.42,.27,.21);
   if(abs(g-.35)<.012)base*=vec3(.89,.72,.61);
  }
  if(id==6){base*=1.+.055*a+.069*b;shine=.15;sharp=17.;}
  else base*=1.+a*.096+b*.183+.025*cos(t.x*1600.)*sin(t.y*1710.);
 }
 if(id==7){
  vec2 g=(p.xz+vec2(.185,.05))/.80;
  vec2 edge=min(fract(g),1.-fract(g));
  float grout=1.-smoothstep(.0005,.0018+max(fwidth(g.x),fwidth(g.y))*.45,min(edge.x,edge.y));
  float v=noise(floor(g)*44.);
  base*=1.-.198*grout+.053*v+.018*a+.027*noise(g*8.);
  shine=.21;sharp=70.;
 }
 if(id==8){shine=.45;sharp=60.;base*=1.+.025*a;}
 if(id==9||id==10||id==17)base*=texture(atlas,uv).rgb;
 if(id==14)base*=1.+.22*noise(vec2(p.x*4.+p.z*6.,p.y*950.))+.06*a;
 if(id==15)base*=.89+.30*uv.x+.07*b;
 if(id==19){shine=.091;sharp=36.;base*=1.+.012*a;}
 return base;
}
void main(){
 vec3 v=normalize(eye-p),n=normalize(N);
 if(id==10&&dot(panelNormal,v)<=0.)discard;
 if(dot(n,v)<0.)n=-n;
 normal=vec4(vec3(dot(n,rightV),dot(n,upV),dot(n,forward))*.5+.5,1.);
 if(id==13){
  vec2 q=vec2(-v.z,v.y)*vec2(.52,.621)+vec2(.5,.406);
  vec3 t=texture(sky,q).rgb;
  vec3 sunlit=t*.941+vec3(.126,.107,.081);
  vec3 dark=t*vec3(.122,.218,.386)+.022;
  if(t.r>.881&&t.g>.796&&q.y>.526)dark+=vec3(.71,.46,.19);
  scene=vec4(mix(dark,sunlit,day),1.);return;
 }
 float shine,sharp;
 vec3 albedo=matColor(n,shine,sharp);
 if(id==10){
  vec3 asleep=vec3(.023,.029,.041)+day*vec3(.029,.037,.048)*(.4+uv.y);
  vec3 lit=pow(max(albedo,vec3(.01)),vec3(.82))*1.148+vec3(.018,.028,.042);
  float bloom=.045*sin(3.14159265*pc);
  scene=vec4(mix(asleep,lit,pc)+bloom,1.);return;
 }
 if(id==17){scene=vec4(p.x<1.?albedo*mix(.17,1.,pc):albedo,1.);return;}
 vec3 toWin=vec3(5.22,1.78,2.1)-p;
 vec3 toLamp=vec3(1.718,.85,.254)-p;
 vec3 toLed=vec3(2.55,2.6,2.1)-p;
 float lw=length(toWin),ll=length(toLamp),lc=length(toLed);
 vec3 w=toWin/lw,l=toLamp/ll,c=toLed/lc,s=normalize(sunDir);
 float visible=dot(n,s)>.0&&day*openC>.001?windowLight(n)*openC*day:0.;
 float wel=sat(.32+.73*dot(n,w));
 float air=day*(.20+.8*openC);
 float f=1./(.91+.153*lw*lw);
 vec3 ambient=mix(vec3(.033,.047,.09),vec3(.343,.339,.332),air)*(.84+.17*n.y+.055*n.x);
 ambient+=vec3(.102,.085,.065)*day*(.65+.35*n.y);
 vec3 light=ambient+vec3(.99,1.087,1.16)*f*(.088+air*.82)*(.108+wel);
 float ceiling=(.81-.78*day)*lamp;
 light+=vec3(1.,.803,.60)*(ceiling*(.25+1.06*sat(.19+dot(c,n))/(.48+.19*lc*lc)));
 float small=(.39+sat(dot(l,n)))/(.91+9.8*ll*ll);
 light+=vec3(1.,.515,.195)*small*lamp*1.78;
 // 面光源只向屏幕前方发光。背壳和墙面不受光，键盘和掌托接收柔和的反射光。
 vec3 toSurface=p-panelCenter;
 float side=dot(toSurface,panelNormal);
 if(pc>0.&&side>0.&&dot(toSurface,toSurface)<.85){
  vec3 across=normalize(cross(vec3(0.,1.,0.),panelNormal));
  vec3 vertical=cross(panelNormal,across);
  vec3 ray=toSurface-across*clamp(dot(toSurface,across),-.135,.135)-vertical*clamp(dot(toSurface,vertical),-.06,.06);
  float distance2=max(.0001,dot(ray,ray));
  float receive=max(0.,-dot(n,ray)*inversesqrt(distance2));
  float emit=smoothstep(.0,.32,side*inversesqrt(distance2));
  light+=vec3(.54,.78,1.)*pc*1.9*receive*emit*(1.-smoothstep(.2,.82,distance2))/(.56+19.*distance2);
 }
 if(p.z>4.23)light+=vec3(.46,.342,.22)*wardrobe*(.42+.58*sat(1.-(p.z-4.21)*1.4));
 float ao=1.;
 vec3 edge=vec3(min(p.x,5.1-p.x),min(p.y,2.76-p.y),min(p.z,4.2-p.z))+.48*abs(n);
 ao*=.72+.28*smoothstep(-.015,.41,min(edge.x,min(edge.y,edge.z)));
 if(p.y<.75){
  float floorShade=.71*contact(vec2(3.06,1.17),vec2(1.,1.116),10.)+.57*contact(vec2(3.53,4.281),vec2(1.57,.08),13.)+
   .52*contact(vec2(.33,.933),vec2(.326,.697),11.)+.68*contact(vec2(.16,2.23),vec2(.151,.47),13.)+
   .55*contact(vec2(4.41,.268),vec2(.28,.25),14.)+.55*contact(vec2(1.71,.268),vec2(.28,.25),14.)+
   .34*contact(vec2(.661,.975),vec2(.21,.21),9.);
  ao*=1.-sat(floorShade)*exp(-p.y*7.);
 }
 if(p.z<.09&&n.z>.9){
  ao*=1.-.51*exp(-9.*length(max(abs(p.xy-vec2(3.06,.70))-vec2(1.04,.651),vec2(0.))));
  ao*=1.-.3*exp(-11.*length(max(abs(p.xy-vec2(4.34,2.255))-vec2(.454,.15),vec2(0.))));
 }
 if(p.x<.09&&n.x>.9)ao*=1.-.45*exp(-10.*length(max(abs(p.zy-vec2(.947,.434))-vec2(.695,.376),vec2(0.))));
 if(p.y>.797&&p.y<.803)ao*=1.-.47*contact(vec2(.371,.923),vec2(.13,.199),55.);
 if(id==5){
  ao*=1.-.47*smoothstep(.69,.94,p.z);
  ao*=1.-.46*contact(vec2(3.09,.50),vec2(.72,.187),17.)-.33*contact(vec2(2.205,.56),vec2(.094,.11),42.);
 }
 if(abs(p.y-.8)<.002){
  ao*=1.-.45*contact(vec2(.17,1.437),vec2(.08,.179),52.)-.4*contact(vec2(.479,1.517),vec2(.103,.077),62.);
  ao*=1.-.38*exp(-max(0.,length(p.xz-vec2(.481,1.322))-.072)*72.)-.44*exp(-max(0.,length(p.xz-vec2(.16,.369))-.063)*72.);
 }
 if(id==7){
  for(int i=0;i<4;i++){
   vec2 f=vec2(.64,.974)+vec2(i<2?1.:-1.,i%2==0?1.:-1.)*vec2(.20,.21);
   ao*=1.-.61*exp(-length(p.xz-f)*58.);
  }
 }
 if(id==4)ao*=.94+.06*sat(n.y);
 if(id==3||id==4||id==5)light+=.09*pow(1.-sat(dot(n,v)),2.)*vec3(.98,.95,.97)*(.24+day);
 vec3 spec=shine*(.31*air*f*pow(sat(dot(normalize(w+v),n)),sharp*.4)*vec3(1.)+
   lamp*.46*small*pow(sat(dot(normalize(l+v),n)),sharp)*vec3(1.,.66,.28));
 if(id==7){
   vec3 r=reflect(-v,n);float h=(5.1-p.x)/max(.001,r.x);vec3 q=p+h*r;
   float rim=(1.-smoothstep(1.12,1.61,abs(q.z-2.1)))*(1.-smoothstep(.65,1.03,abs(q.y-1.73)));
   spec+=rim*.165*air;
 }
 light+=visible*sat(dot(n,s))*vec3(1.19,.857,.54);
 spec+=visible*shine*vec3(1.,.779,.481)*pow(sat(dot(normalize(s+v),n)),sharp);
 vec3 lin=(albedo*albedo*light+spec)*ao;
 if(id==11)lin=mix(lin,vec3(1.53,1.05,.568)*(.98+.1*noise(p.xy*416.)),lamp);
 if(id==12)lin=mix(lin,vec3(1.4,1.28,1.01),lamp);
 vec3 lit=sqrt(max(vec3(0.),lin));
 lit=min(lit,.763+.254*(1.-exp(-max(lit-.763,vec3(0.))*4.01)));
 scene=vec4(lit,1.);
}`;
