const midnight='30273d',cream='fff9f4',powder='ddcbdf';
function bow(x,y,z,w,scale=1){
 for(let s of [-1,1]){
 grid(14,10,(u,v)=>{
 let p=2*v-1,r=w*u,d=.16+.32*sin(u*1.75)+.11*u;
 return [x+s*(r*(1-.1*pow(abs(p),6))+.06*w),y+p*w*d-u*w*.06,z-s*.05*w*u+w*(.12*cos(T*v)+.093*sin(u*PI)),tint('171529','625475',.36+.25*cos(7*v)+.15*sin(u*6))]
 });
 grid(10,13,(u,v)=>[x+s*w*(.17+v*.51+(u-.5)*.48),y+w*scale*(v*1.6-.21*abs(2*u-1)),z-w*.20+sin(v*5)*w*.12+3*sin(PI*u)+(w>30?50*v:0),tint('211b32','594861',.32+.22*sin(7*u))]);
 }
 bead(x,y,z+5,w*.322,w*.435,w*.13,(a,b,d)=>tint('9b5436','ffe8a8',.49+.5*sin(8*b+2*a)));
 bead(x,y,z+.15*w+5,w*.254,w*.352,w*.12,(a,b,d)=>tint('21214b','6488ed',.35+b*.54+.34*d));
 bead(x-w*.09,y-w*.17,z+.26*w+5,w*.079,w*.109,.62,white,10,7,.52)
}
function cat(){
 for(let s of [-1,1]){
 group('Nekomimi.'+(s<0?'R':'L'),s<0?'earR':'earL',()=>{
 const P=[[37,-120,-3],[64,-154,-7],[108,-199,-7],[113,-199,-8],[119,-132,-11],[104,-87,-6],[82,-69,-8],[37,-120,-3]].map(([x,y,z])=>[x*s,y,z]);
 const shape=(u,v,back=false)=>{let [a,b,d]=spline(P,u);let c=back?tint('b7a9cc','f7f3ff',v):v>.75?tint('c5b8e3','f8f2ff',sat((v-.8)/.18)):tint('f5bcd0','cb7797',v);
 return [mix(83*s,a,v),mix(-121,b,v),mix(-15,d,v)+(back?-18*sin(PI*v):24*sin(PI*v*v)),c]};
 grid(36,16,shape);grid(36,5,(u,v)=>shape(u,v,true),true);
 tube(v=>shape(v,1).slice(0,3),.91,'64496d',46,4);
 // 弯曲的耳内绒毛，朝外倾斜，避免对称锯齿
 for(let [j,[x,y,u,v,w]] of [[74,-143,68,-149,7],[80,-151,76,-158,8],[84,-146,86,-161,8],[90,-152,97,-170,7],[94,-146,103,-156,8],[99,-141,107,-148,7]].entries()){
  let d=19+2.6*sin(71*j);
  lock([[(x-6)*s,-108,8,3,3],[(x-3)*s,-126,d,w+1,4],[x*s,y,d+2,w*.58,3],[u*s,v,d+.4,.1,.1]],{thin:true,edge:.18,key:j})
 }
 })
 }
}
function accessories(){
 group('Bonnet','hair',()=>{
 const band=(u,v)=>{let a=(u-.5)*2.25,k=cos(u*T*10),r=117+v*(18+4.7*k);return [r*sin(a),-28-r*cos(a),67+v*8+4*k-6*cos(a)*cos(a),tint('c1aec9','fffaf8',.59+.33*k+.10*sin(9*v))]};
 grid(100,6,band);tube(t=>band(t,1).slice(0,3),.5,'987589',100,4);
 tube(t=>{let a=(t-.5)*2.09;return [118*sin(a),-27-118*cos(a),78-4*cos(a)*cos(a)]},4.74,midnight,50,8)
 });
 group('Snow pin','hair',()=>{
 bow(107,-64,90,21,1.42);
 let p=(x,y,a)=>[82+x*cos(a)-y*sin(a),-72+x*sin(a)+y*cos(a),104-.21*x];
 for(let i=0;i<6;i++){
  let a=i*PI/3;
  for(let line of [[p(0,0,a),p(0,13.4,a)],[p(-4,9.6,a),p(0,5.2,a),p(4,9.6,a)]]){
   tube(line,1.33,'675397',7,5);tube(line.map(([x,y,z])=>[x,y,z+1.05]),.98,'fbfdff',7,5)
  }
  bead(...p(0,14,a),1.55,1.55,1.55,'e4f8ff',7,4)
 }
 });
 group('Hair · braid','hair',()=>{
 for(let j=0;j<3;j++){
  const P=t=>{let k=T*(1.61*t+j/3),size=(1-.28*t)*(1-.62*sat((t-.87)/.13));return [-96-6*sin(t*4.5)+11.7*cos(k)*size,28+t*151,57+60*t+6.7*sin(2*k)*size]};
  const width=t=>8.34*(1-t*.26)*(1-.22*sat((t-.9)/.1));
  const plait=(u,v)=>{let [x,y,z]=P(v),a=T*u,d=cos(a),r=width(v),q=sin(a),s=unit(sub(P(v+.0001),P(v-.0001)));
    return [x+r*q*s[1],y-r*q*s[0],z+r*d,tint('9094c1','faf6ff',.3+.56*d+.13*sin(12*v+j))]};
  grid(12,76,plait);
  for(let side of [.25,.75])tube(v=>plait(side,v).slice(0,3),.48,'75638e',76,4);
  if(!reduced)for(let off of [.035,.10,-.09])tube(v=>sum(plait(off+.018*sin(14*v),v),[0,0,.18]),.28,off<0?'b4a1c8':'fff8ff',72,3)
 }
 bow(-90,176,123,15);lock([[-90,173,118,5,5],[-92,198,128,13,9],[-94,218,132,9,6],[-81,227,131,4,3],[-73,218,129,.1,.1]],{key:23,edge:.53})
 })
}
function dress(){
 group('Neck','body',()=>{
 let P=[[22,46,46,6],[63,35,34,1],[94,32,34,0],[125,36,37,0],[150,66,51,0]];
 grid(42,16,(u,v)=>{let [y,r,d,z]=spline(P,v),a=u*T;
 return [r*sin(a),y,z+d*cos(a),tint('cd7c86','ffe3d9',.21+.75*sat((y-58-27*cos(a))/26))]})
 });
 group('Maid · dress collar','outfit',()=>{
 const P=[[129,39,38,0],[143,66,48,0],[162,142,60,0],[198,161,75,4],[243,134,91,10],[306,116,86,4]];
 grid(56,20,(u,v)=>{let [y,r,d,z]=spline(P,v),a=u*T;return [r*sin(a),y,z+d*cos(a),tint('211a31','4e4055',.4+.19*cos(6*a)+.17*sin(v*6))]});
 const collar=(u,v)=>{let a=u*T,k=cos(22*a),r=42+2.6*k+4*v;
 return [r*sin(a),140-v*(26+4*k)+3*cos(a),r*cos(a),tint('cdb8c7','fff7ee',.63+.28*k)]};
 grid(122,7,collar);
 tube(t=>collar(t,1).slice(0,3),.46,'a17f8d',133,3);
 grid(48,6,(u,v)=>[47*sin(T*u),131+13*v,47*cos(T*u),tint('c8b0c1','fdf3ec',sin(PI*v))]);
 for(let s of [-1,1]){
 bead(157*s,228,-8,51,71,67,(x,y,z)=>tint('211731','504657',.45-.21*y+.16*cos(x*9)),26,13,s*.19);
 grid(32,34,(u,v)=>{let x=u*(50+v*31),y=144+v*156;
 return [x*s,y,64+v*96-.205*x*u+1.31*cos(25*u),tint('d4c1cd','fffaf5',.68+.24*cos(25*u))]});
 let frill=(u,v)=>{let w=cos(v*36),x=45+v*34+u*(38+v*12+6*w+3*sin(v*21));
 return [x*s,142+v*158+7*u*sin(v*36)-12*u*(1-v),59+v*98+9*w*u+5*sin(PI*u)+8*u,tint('c5aec2','fff8f1',.57+.35*w+.12*cos(6*u))]};
 grid(12,78,frill);tube(v=>frill(1,v).slice(0,3),.67,'a3899d',90,4);
 tube(v=>sum(frill(.88,v),[0,0,.7]),.52,'fffdfd',90,4);
 tube(v=>sum(frill(.18,v),[0,0,1.6]),.42,'b3a0ad',90,4);
 tube([[s*2,145,67],[s*2,205,105],[s*2,278,153]],.57,'c39ca7')
 }
 bow(0,156,86,36,1.26);
 for(let j=0;j<3;j++)bead(0,213+j*31,114+j*21,3.8,3.8,2,'cfa170')
 })
}
function make(){fillTexture();head();eyes();lips();backLocks();bangs();cat();accessories();dress()}
