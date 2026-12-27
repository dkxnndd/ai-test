function knot(x,y,z,r){
 for(let s of [-1,1]){
 surface(32,22,(u,v)=>{let a=u*tau,t=r*(.26+v*.41)*(1-.45*pow(v,7));return [x+s*r*(.08+1.15*v),y+t*cos(a)+v*r*.12,z-.28*r*v+t*.53*sin(a)]},navy);
 surface(9,16,(u,v)=>[x+s*r*(.31+.7*v+(u-.5)*.38),y+r*(.17+v*2-.24*abs(u-.5)),z-r*v*.22+2*sin(PI*u)],dark)
 }
 egg(x,y,z+4,r*.38,r*.53,r*.27,gold);egg(x,y,z+7,r*.29,r*.411,r*.245,'4463cb');egg(x-r*.1,y-r*.17,z+.25*r+7,r*.079,r*.13,.8,'fffafe',3)
}
function hairClips(){
 const band=(u,v)=>{let a=(u-.5)*2.17,b=7*cos(17*PI*u),r=121+v*(18+b);return [r*sin(a),-31-r*cos(a),43+14*v+3.4*cos(17*PI*u),u,v]};
 surface(136,10,band,'fff8fb');
 line(Array.from({length:65},(_,i)=>band(i/64,1).slice(0,3)),.62,'927788',3,80);
 line(Array.from({length:33},(_,i)=>{let a=(i/32-.5)*2.04;return [118*sin(a),-31-118*cos(a),61]}),5,'30273e',0,50);
 knot(99,-66,111,18);
 for(let i=0;i<6;i++){
  const star=(x,y)=>[79+x*cos(i*PI/3)-y*sin(i*PI/3),-78+x*sin(i*PI/3)+y*cos(i*PI/3),119-x*.15];
  for(let part of [[star(0,0),star(0,16)],[star(-4,10),star(0,6),star(4,10)]]){
   line(part,1.42,'7966ad',3,6);line(part.map(([x,y,z])=>[x,y,z+1]),.96,'f9fdff',3,6)}
 }
 for(let j=0;j<7;j++){
 const s=j%2?1:-1,x=-99-8*sin(j*.61),y=51+j*15,r=1-j*.065;
 curl([[x-s*6,y,73+j*9,4,3],[x+s*9*r,y+11,93+j*10,12*r,7],[x-s*2,y+23,101+j*10,10*r,6],[x-s*9*r,y+35,97+j*10,.2,1]],j%2?'d5cfef':'ede6fd',0,.87)
 }
 knot(-94,173,176,13);
 curl([[-94,171,174,6,4],[-96,196,172,14,6],[-104,218,168,6,7],[-120,235,164,0,0]],lav)
}
function outfitMesh(){
 body=1;
 const shape=(pts,color)=>surface(80,28,(u,v)=>{let [y,r,d,z]=spline(pts,v),a=(u-.5)*tau;return [r*sin(a),y,z+d*cos(a)]},color);
 shape([[22,45,48,0],[73,35,36,0],[114,33,34,0],[141,37,36,0]],'ffe0d6');
 shape([[132,38,38,0],[144,51,46,0],[166,115,61,0],[191,149,78,5],[252,122,106,10],[361,105,81,10]],dark);
 surface(110,20,(u,v)=>{let a=(u-.5)*tau,r=45+2.6*cos(20*a)+v*2;return [r*sin(a),136-v*(21+3*cos(a*20)),r*cos(a)]},'fff3ef');
 shape([[119,42,42,0],[130,44,44,0]],light);shape([[131,50,50,0],[132,51,52,0],[141,52,52,0],[143,49,51,0]],'fcf5f3');
 for(let s of [-1,1]){
 egg(145*s,227,-5,49,65,58,dark,0,s*.25);
 surface(30,60,(u,v)=>{let y=146+v*160,r=46+v*33+u*(27+5*sin(32*v));return [r*s,y-(1-u)*8,58+v*100+sin(v*32)*8*u+6*cos(u*PI)]},'fff4f4');
 surface(42,36,(u,v)=>{let r=u*(45+v*30);return [r*s,143+v*167,60+v*108+1.25*cos(29*u)-5*u*u]},light)
 }
 for(let j=0;j<3;j++)egg(0,211+j*32,115+j*25,4,4,3,gold);
 knot(0,155,94,30);body=0
}
function build(){outfitMesh();backHair();ears();faceMesh();fringe();hairClips()}
