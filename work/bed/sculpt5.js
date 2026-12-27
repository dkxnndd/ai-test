// 雪奈局部坐标。眼睛中点为原点，向下为正，Z 轴朝前。
const V=[],F=[],sub=(a,b)=>a.slice(0,3).map((v,i)=>v-b[i]),cross=([x,y,z],[a,b,c])=>[y*c-z*b,z*a-x*c,x*b-y*a],unit=a=>a.map(x=>x/(hypot(...a)||1));
const base='fff0e6',light='faf6ff',ink='433850',lav='d7d3f0',dark='302a44',gold='d7a463',navy='262238';
let body=0;
function surface(n,k,fn,col,type=0){
 const p=V.length/13,C=col.match(/../g).map(v=>parseInt(v,16)/255);
 for(let j=0;j<=k;j++)for(let i=0;i<=n;i++){
  const u=i/n,v=j/k,h=.0003,a=fn(u,v),du=sub(fn(min(1,u+h),v),fn(max(0,u-h),v)),dv=sub(fn(u,min(1,v+h)),fn(u,max(0,v-h))),N=unit(cross(du,dv));
  V.push(...a.slice(0,3),...N,...C,type,a[3]??u,a[4]??v,body);
  if(i&&j){let l=p+j*(n+1)+i;F.push(l-n-2,l-n-1,l,l-n-2,l,l-1)}
 }
}
function spline(A,v){
 let f=clamp(v)*(A.length-1),j=min(A.length-2,Math.floor(f)),t=f-j,a=A[max(0,j-1)],b=A[j],c=A[j+1],d=A[min(A.length-1,j+2)];
 return b.map((x,i)=>x+.5*t*(c[i]-a[i]+t*(2*a[i]-5*x+4*c[i]-d[i]+t*(3*(x-c[i])+d[i]-a[i]))))
}
function line(points,width,color,type=3,k=22){
 surface(6,k,(u,v)=>{let a=spline(points,v),dir=unit(sub(spline(points,v+.001),spline(points,v-.001))),e=unit(cross(dir,abs(dir[2])<.95?[0,0,1]:[0,1,0])),f=cross(dir,e),r=typeof width==='number'?width:width(v);
 return a.slice(0,3).map((x,j)=>x+r*(sin(u*tau)*e[j]+cos(u*tau)*f[j]))},color,type)
}
function egg(x,y,z,w,h,d,color,type=0,angle=0){
 surface(30,16,(u,v)=>{let b=PI*(v-.5),a=tau*u,p=w*cos(b)*sin(a),q=h*sin(b);return [x+p*cos(angle)-q*sin(angle),y+p*sin(angle)+q*cos(angle),z+d*cos(a)*cos(b)]},color,type)
}
const headProfile=[[-136,1,1,-12],[-128,44,43,-14],[-105,77,77,-13],[-69,99,98,-9],[-31,102,105,-7],[2,100,104,-6],[27,92,98,-1],[44,79,87,9],[60,58,67,26],[75,33,41,48],[86,16,19,65],[90,3,5,75],[90.5,.1,.1,80]];
function skull(a,v){
 let [y,r,d,z]=spline(headProfile,v),x=r*sin(a),k=cos(a);z+=k*d;
 if(k>0){
  z+=pow(k,.9)*(8.3*bell(x/10)*bell((y-28)/9)+3.1*bell(x/9)*bell((y-15)/22)+2.4*bell(x/19)*bell((y-54)/10)-2*bell((abs(x)-43)/21)*bell(y/13)+5*bell((abs(x)-54)/29)*bell((y-24)/23));
 }
 return [x,y,z,k<0?(a<0?0:1):.5+x/256,(y+144)/256]
}
function faceMesh(){
 surface(144,85,(u,v)=>skull((u-.5)*tau,v),base,1);
 const edge=[];
 for(let i=0;i<=40;i++){const v=.36+i*.64/40;edge.unshift(skull(-1.57,v).slice(0,3));edge.push(skull(1.57,v).slice(0,3))}
 line(edge,.72,'a35c69',3,90);
 for(let s of [-1,1]){egg(s*98,12,0,16,28,14,'ffdfd7');egg(s*102,11,10,8,17,5,'ffbbbe')}
}
function curl(A,color='eeeafe',angle=0,tone=1,outline=true){
 function fn(u,v){
  let [x,y,z,w,b]=spline(A,v),p=2*u-1,r=w*p,t=b*sqrt(max(0,1-p*p)),j=min(.999,v+.003),i=max(.001,v-.003),a=spline(A,i),d=spline(A,j),angle2=atan2((d[0]-a[0])*cos(angle),d[1]-a[1]);
  return [x+r*cos(angle)*cos(angle2)+sin(angle)*t,y-r*sin(angle2),z-r*sin(angle)+t*cos(angle),u,v]
 }
 surface(14,32,fn,color,2);
 if(outline)for(let j of [0,1])line(Array.from({length:17},(_,i)=>fn(j,i/16).slice(0,3)),v=>(.32+.25*sin(PI*v))*tone,'796381',3,32)
}
function ears(){
 for(let s of [-1,1]){
  body=s===1?3:4;
  let pt=(x,y,z)=>[s*x,y,z];
  const contour=[pt(39,-116,-1),pt(63,-151,-6),pt(104,-184,-16),pt(110,-183,-16),pt(113,-140,-8),pt(105,-90,2),pt(67,-86,8),pt(39,-116,-1)];
  function shell(scale,col,z){
   surface(56,14,(u,v)=>{let [a,b,c]=spline(contour,u),k=v*scale;return [mix(83*s,a,k),mix(-130,b,k),mix(-19,c,k)+z+12*sin(PI*k)]},col,0)
  }
  shell(1,'ede8fa',1);shell(.82,'c782a6',4);shell(.67,'f5aebe',7);
  line(contour,1.05,'624f6b',3,48);
  for(let i=0;i<5;i++)curl([pt(79+i*3,-108,-1).concat(6,2),pt(80+i*3,-128,12).concat(9,4),pt(76+i*6,-146+6*sin(i*4),17).concat(.1,.1)],i%2?light:'eadff6',0,.6,false)
  body=0;
 }
}
function backHair(){
 surface(96,40,(u,v)=>{let a=(u-.5)*tau,b=.001+v*(1.72-.55*cos(a));return [112*sin(a)*sin(b),-31-118*cos(b),-12+117*cos(a)*sin(b),u*13%1,v]},'e4e0f7',2);
 surface(84,40,(u,v)=>{let a=(u-.5)*3.68,r=115+40*sin(2.8*v)+v*7*sin(9*a);
 return [(r-10)*sin(a),-53+v*490,-17-(r-10)*.78*cos(a)+sin(v*5+a*5)*7,u,v]},'9c97c6',2);
 for(let s of [-1,1])for(let j=0;j<7;j++){
 let a=1.64-.243*j,pt=(r,y,z,w,b,dx=0)=>[s*(r*sin(a)+dx),y,z-r*.92*cos(a),w,b];
 curl([pt(36,-130,-10,18,4),pt(111,-61,-7,29,11),pt(119,35,-10,24,9),pt(136,136,-16,30,10,11*sin(j)),pt(166,238,-7,28,12,19*sin(j+2)),pt(158,320,-39,24,10),pt(162,430,-37,.06,.02)],j%2?'c9c3ea':'e1daf5',s*(PI-a))
 }
}
function fringe(){
 const w='f5f1ff';
 for(let s of [-1,1]){
 const L=(p,col=w,ang=.49)=>curl(p.map(([x,...a])=>[x*s,...a]),col,s*ang);
 L([[22,-137,24,14,10],[70,-111,49,25,12],[106,-63,38,24,12],[118,-5,32,20,12],[115,54,46,19,8],[132,128,66,27,13],[129,217,87,19,9],[157,301,42,1,.4]],'e9e3fb',.87);
 L([[61,-106,57,13,9],[96,-71,69,17,8],[107,-19,65,14,9],[108,31,87,15,8],[105,93,112,17,7],[118,144,135,16,7],[95,202,170,.3,.2]],'e4dbf5',.58);
 L([[69,-89,69,9,6],[91,-40,70,11,8],[95,3,70,10,9],[86,31,85,10,6],[68,45,91,.25,.2]],'efe9fe',.42);
 L([[13,-142,20,8,4],[57,-111,67,24,11],[79,-67,86,22,12],[86,-19,81,14,9],[93,17,84,11,6],[113,44,73,.12,.1]],w,.58);
 L([[49,-121,63,2,.8],[86,-77,82,3,2],[101,-28,85,2,1],[117,11,85,1.6,1],[114,35,82,1,1],[95,55,90,.09,.08]],'faf3ff',.28);
 L([[95,-59,61,2,2],[118,-31,61,3,1],[136,-5,60,2,2],[133,22,68,.1,.1]],'f3f0fe',.1)
 }
 curl([[-8,-138,36,7,4],[-38,-105,82,27,14],[-59,-69,95,24,11],[-70,-33,90,17,8],[-87,-7,76,13,7],[-105,4,66,.1,.1]],w,-.42);
 curl([[1,-143,26,10,6],[39,-115,71,24,11],[58,-72,97,24,13],[68,-35,92,19,9],[79,-13,87,12,7],[105,1,80,.1,.1]],'f3edff',.38);
 curl([[-9,-144,22,8,3],[-24,-118,78,21,10],[-31,-79,102,22,12],[-33,-42,109,17,8],[-40,-32,103,10,7],[-61,-23,94,.1,.1]],'f6efff',-.19);
 curl([[3,-146,17,6,4],[17,-114,86,18,8],[29,-76,110,22,12],[40,-41,111,18,10],[54,-32,98,9,6],[73,-24,85,.1,.1]],w,.2);
 curl([[-6,-143,35,8,4],[-13,-114,87,17,11],[-9,-70,111,20,11],[-2,-34,117,14,8],[9,-13,113,9,5],[25,-3,108,.1,.1]],'faf4ff',.05);
 curl([[-11,-137,60,2,2],[-23,-98,110,6,4],[-22,-50,121,6,3],[-13,-21,123,5,3],[0,-8,122,.1,.1]],'f3ebff',-.03,.8);
 curl([[3,-101,112,2,1],[11,-62,131,2.5,1],[24,-30,115,1.65,1],[51,-21,104,.1,.1]],w,0,.6);
 line([[-8,-126,53],[-22,-162,36],[-5,-193,18],[30,-192,12],[41,-170,7],[35,-156,16]],v=>.45+4.2*pow(sin(PI*v),.72),'897294',3,40);
 line([[-8,-126,54],[-22,-162,37],[-5,-193,19],[30,-192,13],[41,-170,8],[35,-156,17]],v=>.21+3.7*pow(sin(PI*v),.72),'f5ebff',3,40)
}
