// 材质分离为面部、眼白、虹膜、眼睑睫毛和唇部。每个表情用同一顶点顺序。
const profile=[[-137,.24,0,-10],[-128,50,43,-12],[-103,82,77,-10],[-69,99,99,-7],[-33,103,105,-5],[1,100,103,-4],[24,92,99,-1],[42,79,89,7],[56,67,73,21],[69,49,51,42],[80,27,30,62],[87,12,15,73],[88.7,4,5,81],[89,.3,.2,85]];
let slices=[];
for(let k=0;k<=1408;k++)slices.push(spline(profile,k/1408));
function row(y){
 let a=0,b=slices.length-1;while(b-a>1){let j=(a+b)>>1;if(slices[j][0]<y)a=j;else b=j}
 let A=slices[a],B=slices[b],q=cl((y-A[0])/(B[0]-A[0]));return A.map((v,i)=>mix(v,B[i],q))
}
function relief(x,y){
 let f=abs(x),e=bump((f-43)/27)*bump(y/13);
 return 8.9*bump(x/9.5)*bump((y-26)/8)+4*bump(x/9.5)*bump((y-14)/20)+
 (1.82+W.pout*4-W.smile*1.24)*bump(x/21)*bump((y-52)/11)+
 (4.2+W.pout*4+W.smile)*bump((f-58)/23)*bump((y-23)/20)-3.8*e
}
function faceZ(x,y){
 let [,r,d,z]=row(y),c=sqrt(max(0,1-(x/r)**2));return z+d*c+relief(x,y)*c
}
function head(){
 group('Face · porcelain','head',()=>{
 grid(96,53,(u,v)=>{
  let [y,r,d,z]=spline(profile,v),a=T*(u-.5),x=r*sin(a),l=cos(a);
  if(l>0){z+=relief(x,y)*l;x+=W.pout*3.3*bump((y-30)/21)*sin(a)*sat(abs(x)/65)}
  let tone=tint('ffffff','e4a0a3',.52*sat((.61-l)/.8)+.20*sat((y-71)/21));
  return [x,y,z+d*l,tone,.25+cl(x,-117,117)*3.85/2048,(589+3.85*y)/2048]
 },true)
 },'skin',[2,3]);
 group('Jaw · ink','head',()=>{
 for(let s of [-1,1])tube(v=>{let y=5+83.88*v,[,r,d,z]=row(y);return [s*(r+W.pout*3.3*bump((y-30)/21)*sat(r/65)),y,z+.045*d]},v=>.37+.31*sin(v*PI),'a6546b',36,5)
 },'plain',[3]);
 group('Ears','head',()=>{for(let s of [-1,1]){
 bead(98*s,16,2,15,27,12,(x,y,z)=>tint('dd898e','ffe0da',.5+.47*z));
 bead(102*s,17,11,8,17,5,'eda2a0');
 stroke([[104*s,28,16],[108*s,12,16],[104*s,5,14],[100*s,10,15],[104*s,17,17],[101*s,19,17]],1,'b25764')
 }})
}
function lids(t,s){
 let shut=max(W.blink,s<0?W.wink:0),q=max(.00001,sin(PI*t)),skew=pow(q,.74),x=15.45+t*55.5,sm=W.smile+.68*W.wink;
 let axis=mix(4.7,-4.7,t)+W.angry*(8.3-12.6*t)+W.blush*1.7;
 let high=axis-(14.45-3*sm-W.angry*4+1.6*W.love)*pow(q,.78)*(1.18-.37*t);
 let low=axis+(13.4-3*sm-1.2*W.pout+1.1*W.love)*pow(q,.7)*(.75+.56*t);
 let mid=3.6-7.4*skew-2*t;
 return [x*s,mix(high,mid,shut),mix(low,mid+.02,shut),shut]
}
function orb(x,y,s){
 const t=(s*x-15.45)/55.5;
 return faceZ(x,y)+1.34+4.45*bump((t-.5)/.36)*bump(y/17)
}
function eyes(){
 const keys=[1,2,3,4,5,6,7];
 for(let s of [-1,1]){
 let side=s>0?'L':'R';
 group('Sclera.'+side,'head',()=>{
 grid(30,10,(u,v)=>{
 let [x,a,b]=lids(u,s),y=mix(a,b,v);
 return [x,y,orb(x,y,s),tint('fffdfa','aa7285',.37*sat((.38-v)/.34)+.24*pow(abs(2*u-1),3))]})
 },'plain',keys);
 group('Iris.'+side,'head',()=>{
 grid(27,12,(u,v)=>{
 let mid=s*40.7+W.blush*3-W.pout*2,xx=(u-.5)*35.4,x=mid+xx,t=(abs(x)-15.45)/55.5,[,a,b]=lids(t,s);
 let radius=19.85*sqrt(max(.0001,1-((u-.5)*2)**2)),cy=-2.4+W.blush*2.6-W.angry*.63;
 let y=mix(cl(cy-radius,a,b),cl(cy+radius,a,b),v);
 let shade=.86+.14*sat((y-a)/6);
 return [x,y,orb(x,y,s)+.31,[shade,shade,shade],.75+xx*22/2048,.25+(y-cy)*22/2048]
 })
 },'iris',keys);
 group('Lashes.'+side,'head',()=>{
 let rim=(t,v)=>{let [x,a,b,f]=lids(t,s),q=pow(max(.001,sin(t*PI)),.72),y=a+.64-v*(.42+(4.84+1.63*t)*q+1.54*t);
 return [x,y,orb(x,a,s)+.58+v*.55,tint('351e33','67415d',v*.3+t*t*.55)]};
 grid(37,3,rim);
 let low=t=>{let [x,a,b]=lids(t,s);return [x,b,orb(x,b,s)+.59]};
 tube(low,t=>.17+.48*t*t,'9c4657',30,4);
 let lash=(t,e,h,k,col)=>{
 let [x,y,z]=rim(t,.46),dir=s;let dx=dir*e;
 grid(8,2,(u,v)=>[x+dx*u+dir*v*(1-u)*.82,y+h*u*u+k*(v-.67)*(1-u)-.47*u,z+1.15*u+v*.18,col])
 };
 lash(.81,12,-10.25,5,'42253d');lash(.92,11,-8.3,6,'3c2038');lash(.965,10.5,-4.9,4.3,'552439');lash(.89,10,-11,2.9,'492538');lash(.76,4.9,-8.5,3,'552339');
 for(let j=0;j<3;j++){
  let [x,y,z]=low(.77+j*.067);
  stroke([[x,y,z],[x+2*s,y+.83,z+.4],[x+s*(4.3+j),y-.45*j+1.6,z+.5]],.66,'914258',6)}
 stroke(t=>{let [x,y]=lids(.10+t*.71,s);return [x,y-8.2,faceZ(x,y-8.2)+1.15]},.48,'ca7c83',19)
 },'plain',keys);
 group('Brows.'+side,'head',()=>{
 grid(24,2,(t,v)=>{
   let x=s*(21+43*t),y=-29.2-6.4*sin(PI*t)+W.angry*(12-17*t)+W.pout*(8*t-4)+W.blush*(8*t-4)-W.wink*3+v*(3.4-2.7*t);
   return [x,y,faceZ(x,y)+.83,'9f6672']})
 },'plain',[3,4,5,6])
 }
}
function lips(){
 const K=[1,2,3,4,5,6,7];
 function rim(t,v){
 let f=2*t-1,g=sin(t*PI),open=10.7*W.smile+7.3*W.wink+3.2*W.love;
 let x=f*(14.2+W.smile*5+W.love*2-W.pout*5.4-W.blush*2);
 let y=48.7+1.6*W.pout+.68*W.blush+g*(5.16-8.2*W.angry-W.smile*4-W.wink*3.3)+v*(.61+open*pow(g,.8))+(1.16+1.76*W.pout-W.smile-.89*W.wink)*(-cos(T*f)*.65-.21)*g+W.angry;
 return [x,y,faceZ(x,y)+.84,tint('8c3748','ee8084',v)]
 }
 group('Mouth · smile','head',()=>{
  grid(24,6,rim);
  for(let v of [0,1])tube(t=>rim(t,v).slice(0,3),t=>.16+.24*sin(PI*t),v?'af505c':'923c55',25,4);
  grid(15,2,(u,v)=>{let t=.1+.8*u,[x,y,z]=rim(t,0);return [x,y+(.2+1.72*W.smile+1.35*W.wink+.42*W.love)*sin(PI*u)*v,z+.12,'fff8f3']});
  for(let s of [-1,1]){let x=s*(14.2+W.smile*5-W.pout*5.4+W.love*2-W.blush*2),y=48.83+1.6*W.pout+.68*W.blush+W.angry;
   bead(x,y,faceZ(x,y)+.84,.74,1.36+W.pout*1.25,.43,'a7495b',8,5,s*.63)}
 },'plain',K)
}
