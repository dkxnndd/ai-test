// 构造时以眼睛的中点为原点，+y 朝下，+z 朝前。输出为右手系米制坐标。
const $=s=>document.getElementById(s),{min,max,cos,sin,sqrt,hypot,PI,abs,exp,pow,atan2}=Math,T=PI*2;
const mix=(a,b,v)=>a+(b-a)*v,cl=(x,a=0,b=1)=>min(b,max(a,x)),sat=x=>(x=cl(x),x*x*(3-2*x)),bump=x=>exp(-x*x);
const sum=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]],sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],mul=(a,b)=>[a[0]*b,a[1]*b,a[2]*b],cross=([x,y,z],[p,q,r])=>[y*r-z*q,z*p-x*r,x*q-y*p],unit=a=>mul(a,1/(hypot(...a)||1));
function spline(P,t){
 let f=cl(t)*(P.length-1),i=min(P.length-2,Math.floor(f)),a=P[max(i-1,0)],b=P[i],c=P[i+1],d=P[min(i+2,P.length-1)],u=f-i;
 return b.map((x,j)=>x+.5*u*(c[j]-a[j]+u*(2*a[j]-5*x+4*c[j]-d[j]+u*(3*(x-c[j])+d[j]-a[j]))))
}
const L=t=>t<=.04045?t/12.92:pow((t+.055)/1.055,2.4),colors={},rgb=h=>typeof h!='string'?h:colors[h]??=h.match(/../g).map(x=>parseInt(x,16)/255),tint=(a,b,t)=>rgb(a).map((v,i)=>mix(v,rgb(b)[i],cl(t)));
const white='ffffff',black='35223b',lineColor='806889';
const blocks=[],names=['Blink','Smile','Pout','Angry','Wink','Blush','Love'];
let reduced=false,cur,mode=0,W={};
function pose(i){
 mode=i;
 W={blink:+(i===1),smile:+(i===2),pout:+(i===3),angry:+(i===4),wink:+(i===5),blush:+(i===6),love:+(i===7)}
}
function group(name,role,build,map='plain',keys=[]){
 let b={name,role,keys,map,pos:[],uv:[],color:[],indices:[],delta:{}};blocks.push(b);cur=b;pose(0);build();
 for(let k of keys){pose(k);b.delta[k]=[];build();if(b.pos.length!==b.delta[k].length)throw Error('拓扑变化 '+name)}
 pose(0);if(!b.pos.every(Number.isFinite))throw Error('无效顶点 '+name)
}
function grid(n,m,fn,reverse=false){
 if(reduced){n=n<=3?n:max(3,Math.round(n*(cur.role==='hair'?.48:.7)));m=m<=3?m:max(3,Math.round(m*(cur.role==='hair'?.49:.67)))}
 let {pos,indices,uv,color,delta}=cur,o=pos.length/3;
 for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){
  let a=fn(i/n,j/m);
  if(mode){let d=delta[mode],k=d.length;d.push(a[0]-pos[k],a[1]-pos[k+1],a[2]-pos[k+2]);continue}
  pos.push(a[0],a[1],a[2]);uv.push(a[4]??i/n,a[5]??j/m);color.push(...rgb(a[3]??white).map(x=>L(cl(x))));
  if(i&&j){let h=o+j*(n+1)+i,x=h-n-2,y=h-n-1,z=h-1;reverse?indices.push(x,z,y,z,h,y):indices.push(x,y,z,z,y,h)}
 }
}
function tube(P,R,C,n=15,sides=5){
 let path=Array.isArray(P)?v=>spline(P,v):P;
 grid(sides,n,(u,v)=>{
 let p=path(v),a=unit(sub(path(cl(v+.0002)),path(cl(v-.0002)))),b=unit(cross(a,abs(a[2])>.96?[1,0,0]:[0,0,1])),c=cross(a,b),r=typeof R==='number'?R:R(v);
 return [...sum(p,sum(mul(b,r*cos(T*u)),mul(c,r*sin(T*u)))),typeof C==='function'?C(v):C]
 })
}
function stroke(P,w,c,n=16){tube(P,t=>w*(.035+.965*pow(max(0,sin(t*PI)),.56)),c,n,4)}
function bead(x,y,z,rx,ry,rz,c,n=14,m=9,r=0){
 grid(n,m,(u,v)=>{let a=PI*(v-.5)*.9998,b=u*T,f=sin(b)*cos(a),g=sin(a),d=cos(b)*cos(a),X=rx*f,Y=ry*g;
 return [x+X*cos(r)-Y*sin(r),y+X*sin(r)+Y*cos(r),z+rz*d,typeof c==='function'?c(f,g,d):c]})
}
function band(P,Q,c,n=19){
 grid(n,2,(u,v)=>{let p=spline(P,u),q=spline(Q,u);return [...p.map((s,i)=>mix(s,q[i],v)),c]})
}
const atlas=document.createElement('canvas');atlas.width=atlas.height=2048;
const ctx=atlas.getContext('2d',{alpha:false});
function fillTexture(){
 const c=ctx,oval=(x,y,w,h,color,r=0)=>{c.fillStyle=color;c.beginPath();c.ellipse(x,y,w,h,r,0,T);c.fill()},path=(p,f,s,w=1)=>{let a=new Path2D(p);if(f){c.fillStyle=f;c.fill(a)}if(s){c.strokeStyle=s;c.lineWidth=w;c.stroke(a)}};
 function grad(y,z,cs){let g=c.createLinearGradient(0,y,0,z);cs.forEach((r,i)=>g.addColorStop(i/(cs.length-1),r));return g}
 function light(x,y,w,h,col){c.save();c.translate(x,y);c.scale(w,h);let a=c.createRadialGradient(0,0,.01,0,0,1);a.addColorStop(0,col);a.addColorStop(1,col.slice(0,7)+'00');oval(0,0,1,1,a);c.restore()}
 function sparkle(x,y,r){c.save();c.translate(x,y);c.scale(r,r);path('M0-1Q.11-.14 .72 0Q.11.11 0 1Q-.11.15-.72 0Q-.09-.12 0-1','#fffdfc');c.restore()}
 c.fillStyle='#fffbff';c.fillRect(0,0,2048,2048);c.lineCap='round';
 // 左半张为独立手绘皮肤色层。两格分别对应自然与脸红状态。
 for(let j=0;j<2;j++){
 c.save();c.beginPath();c.rect(0,j*1024,1024,1024);c.clip();c.translate(512,1024*j+589);c.scale(3.85,3.85);
 c.fillStyle=grad(-86,100,['#eab0b2','#ffd9d4','#ffe6df','#ffede5','#ffebe5','#ffd8d2']);c.fillRect(-134,-155,268,270);
 light(1,25,95,38,j?'#ff8082bf':'#ffaaa64c');light(0,46,40,21,'#fff6e8a5');
 for(let s of [-1,1]){
  c.save();c.scale(s,1);
  light(53,17,38,22,j?'#ff6f8fdb':'#fc879771');light(57,16,25,11,'#ff778c54');
  light(45,-12,41,18,'#ad566a4f');light(61,5,28,10,'#fd819852');
  for(let k=-3;k<=3;k++){let x=54+4*k,y=22+1.17*cos(1.5*k);path('M'+x+' '+y+'l3.7 -7.8',null,j?'#d8506bbb':'#d35872a4',.68)}
  oval(64,12,2.1,.93,'#fffaf2ef');oval(67.6,10.9,.6,.47,'#fff3eb');c.restore()
 }
 light(.4,26,10,8,'#f590827b');light(0,51,22,8,'#e48d853c');
 path('M-2.25 25.3L-.37 22.86L1.6 26.6L-.32 28.2Z','#fffcee');path('M-.55 28.4L.48 31',null,'#cb695e',.61);
 oval(-.6,57.5,3,.72,'#fff7ee');c.restore()
 }
 // 右半张为两种虹膜。角膜与高光在独立的球面片上。
 for(let j=0;j<2;j++){
 c.save();c.translate(1536,512+1024*j);c.scale(22,22);
 c.fillStyle='#fff9fc';c.fillRect(-23.28,-23.28,46.56,46.56);
 oval(0,0,17.5,19.9,j?'#662055':'#372046');
 oval(0,.42,16.36,18.96,grad(-17,18,j?['#420e44','#8d2059','#dc4271','#ff9eb4','#fedabe']:['#241132','#352461','#5846b8','#8462ef','#928bfe','#acf0ff']));
 c.save();c.beginPath();c.ellipse(0,0,16,18.2,0,0,T);c.clip();
 for(let i=0;i<86;i++){c.save();c.rotate(i*T/86);c.fillStyle=i%2?'#fafbff34':'#40107538';c.fillRect(-.2,9+2*sin(i*38),.34,(7+1.6*sin(i*43)));c.restore()}
 if(j){light(0,0,16,20,'#ff7497dd');path('M0-5C-7-19-24-5 0 13C24-5 7-19 0-5Z','#fb487c','#ffe7f4',1.55);path('M0-3C-4-12-15-3 0 8C15-3 4-12 0-3Z','#fff3df')}
 else{
 oval(0,-2,7.15,12.55,'#403077');oval(0,-4,6.25,11.6,'#211642');
 light(-1,5,7,8,'#8756dfde');oval(0,3.4,2.6,4.6,'#4d3095');light(2,12,14,8,'#dea8ffbf');light(10,5,7,8,'#f184ff89');light(-9,4,7,8,'#6259fdfc');
 path('M-14 8Q-3 21 12 12Q-2 23-14 8','#cefaffec');
 for(let a of [-1,1])path('M'+(a*5)+' 6q'+a*5+' -7 '+a*6+' -1l-2 8Z','#ffb5fb4b')
 }
 c.fillStyle=grad(-16,.5,['#1c0d40bb','#31204e68','#51306205']);c.fillRect(-18,-18,36,19);
 c.restore();oval(-8,-6.9,3.6,2.69,'#fffdfa',-.47);oval(-10.8,-4.1,1.38,.78,'white');oval(9.1,8,2.2,1.5,'#fff7f6',-.45);
 path('M-14.6 4 Q-11 12 -6 15 Q-12 15 -14.6 4','#d5f5ff');oval(1,13,2,.74,'#fff8ff');sparkle(9,-5.2,3.3);sparkle(-6,11,3.08);oval(6.5,10.9,.78,.64,'#ffffff');oval(-4.5,-11,.94,.7,'white');c.restore()
 }
}
