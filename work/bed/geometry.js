// 米制坐标，床头墙为 z=0，窗墙为 x=5.1。所有曲面合并成静态几何缓冲。
const {cos,sin,PI,exp,sqrt,abs,max,min,pow,hypot,atan2}=Math,tau=PI*2;
const clamp=(v,a=0,b=1)=>max(a,min(v,b)),sq=t=>t*t, bell=t=>exp(-t*t),mix=(a,b,k)=>a+(b-a)*k;
let seed=7731;function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
const mul=(v,s)=>[v[0]*s,v[1]*s,v[2]*s], plus=(a,b)=>a.map((v,i)=>v+b[i]),sub=(a,b)=>a.map((v,i)=>v-b[i]),cross=([a,b,c],[x,y,z])=>[b*z-c*y,c*x-a*z,a*y-b*x],unit=a=>mul(a,1/(hypot(...a)||1));
let frame=[[1,0,0],[0,1,0],[0,0,1],[0,0,0]],vert=[],elem=[],pieces=[],part='fixed';
function dir(v){return [0,1,2].map(i=>v[0]*frame[0][i]+v[1]*frame[1][i]+v[2]*frame[2][i])}
function loc(v){return plus(dir(v),frame[3])}
function group(x,y,z,ry,fn,rx=0,rz=0){
 let old=frame;
 function turn([a,b,c]){
  let d=a*cos(rz)-b*sin(rz),e=a*sin(rz)+b*cos(rz),f=e*sin(rx)+c*cos(rx);
  return dir([d*cos(ry)+f*sin(ry),e*cos(rx)-c*sin(rx),f*cos(ry)-d*sin(ry)])
 }
 frame=[turn([1,0,0]),turn([0,1,0]),turn([0,0,1]),loc([x,y,z])];fn();frame=old
}
const WALL=1,WOOD=2,CLOTH=3,STARS=4,PLAID=5,HIDE=6,TILE=7,METAL=8,ART=9,SCREEN=10,BULB=11,CEIL=12,GLASS=13,PAGE=14,PLANT=15,FELT=16,LED=17,LINEN=18,PAINT=19;
const colorCache={};
function rgb(c){if(typeof c!='string')return c;return colorCache[c]??=c.match(/../g).map(v=>parseInt(v,16)/255)}
function endPiece(next){const start=pieces.length?pieces.at(-1).end:0;pieces.push({part,start,end:elem.length});part=next}
function vertex(p,n,c,m,u,v){const C=rgb(c);vert.push(...loc(p),...dir(n),...C,m,u,v)}
function quad(i,str){elem.push(i,i+1,i+str,i+1,i+str+1,i+str)}
// 曲面支持独立纹理坐标、显式法线和顶点阴影。
function surf(n,k,f,c,m=0,rev=1){
 let rows=[],base=vert.length/12;
 for(let j=0;j<=k;j++){let a=[];for(let i=0;i<=n;i++)a.push(f(i/n,j/k));rows.push(a)}
 for(let j=0;j<=k;j++)for(let i=0;i<=n;i++){
  let q=rows[j][i],N=q.n;
  if(!N){let du=sub(rows[j][min(n,i+1)],rows[j][max(0,i-1)]),dv=sub(rows[min(k,j+1)][i],rows[max(0,j-1)][i]);N=mul(unit(cross(du,dv)),rev)}
  let U=q[3]??i,V=q[4]??j;
  vertex(q,N,q[5]?mul(rgb(c),q[5]):c,m,U,V);
  if(i<n&&j<k)quad(base+i+(n+1)*j,n+1)
 }
}
function box(x,y,z,w,h,d,c,m=0,r=0,steps=2){
 const l=[w/2,h/2,d/2],at=[x,y,z];r=max(0,min(r,...l.map(v=>v*.996)));
 const arr=l.map(H=>{let a=[-H,H];if(r){a=[];for(let i=0;i<=steps;i++)a.push(-H+r*i/steps);a.push(...a.slice().reverse().map(t=>-t))}return a});
 for(let axis=0;axis<3;axis++)for(let sign of [-1,1]){
  let A=(axis+1)%3,B=(A+1)%3,AA=arr[A],BB=arr[B],start=vert.length/12;
  for(let j=0;j<BB.length;j++)for(let i=0;i<AA.length;i++){
   let v=[0,0,0],N=[0,0,0];v[A]=AA[i];v[B]=BB[j];v[axis]=l[axis]*sign;N[axis]=sign;
   if(r){let inner=v.map((t,a)=>clamp(t,-l[a]+r,l[a]-r));N=unit(sub(v,inner));v=plus(inner,mul(N,r))}
   vertex(plus(v,at),N,c,m,axis==0?v[2]:v[0],axis==1?v[2]:v[1]);
   if(i<AA.length-1&&j<BB.length-1)quad(start+j*AA.length+i,AA.length)
  }
 }
}
function oval(x,y,z,w,h,d,c,m=0,n=20,k=12){
 surf(n,k,(u,v)=>{let a=u*tau,b=(v-.5)*PI,i=cos(a)*cos(b),j=sin(b),l=sin(a)*cos(b),p=[x+w*i,y+h*j,z+d*l,u,v];p.n=unit([i/w,j/h,l/d]);return p},c,m)
}
function tube(points,r,c,m=0,sides=10,cap=true){
 let base=vert.length/12,N,H,prev;
 for(let i=0;i<points.length;i++){
  let A=points[i],T=unit(sub(points[min(i+1,points.length-1)],points[max(0,i-1)]));
  N=unit(cross(T,H||(abs(T[1])<.8?[0,1,0]:[1,0,0])));H=cross(N,T);
  let radius=typeof r==='number'?r:r[i];
  let at=vert.length/12;
  for(let s=0;s<=sides;s++){
   const a=tau*s/sides,t=plus(mul(N,cos(a)),mul(H,sin(a)));vertex(plus(A,mul(t,radius)),t,c,m,s/sides,i);
   if(i&&s<sides)quad(prev+s,at-prev)
  }
  prev=at;
  if(cap&&(i===0||i===points.length-1)){
   let b=vert.length/12;vertex(A,mul(T,i?1:-1),c,m,0,0);
   for(let s=0;s<=sides;s++){const a=tau*s/sides;vertex(plus(A,plus(mul(N,radius*cos(a)),mul(H,radius*sin(a)))),mul(T,i?1:-1),c,m,0,0);if(s)elem.push(b,b+s,b+s+1)}
   base+=sides+2
  }
 }
}
const line=(a,b,r,c,m=0,n=12)=>tube([a,b],r,c,m,n), curve=(n,fn,r,c,m=0,s=8)=>tube(Array.from({length:n+1},(_,i)=>fn(i/n)),r,c,m,s,false);
function cyl(x,y,z,r,h,c,m=0,top=r,n=28){line([x,y-h/2,z],[x,y+h/2,z],[r,top],c,m,n)}
function lathe(x,y,z,profile,c,m=0,sides=32,flute=0){
 surf(sides,profile.length-1,(u,v)=>{let [r,h]=profile[Math.round(v*(profile.length-1))],a=tau*u; r=max(.0001,r+flute*cos(a*28));return [x+cos(a)*r,y+h,z+sin(a)*r,u,v]},c,m,-1)
}
function print(x,y,z,w,h,rect,m=ART,c='ffffff'){
 surf(1,1,(u,v)=>[x+(u-.5)*w,y+(.5-v)*h,z,(rect[0]+u*rect[2])/2048,(rect[1]+v*rect[3])/2048],c,m,-1)
}
function flatPrint(x,y,z,w,d,rect){group(x,y,z,0,()=>print(0,0,0,w,d,rect),-PI/2)}
