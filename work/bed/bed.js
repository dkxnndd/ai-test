function makeBed(){
 solid(3.06,1.146,2.06,2.29);
 group(3.06,0,0,0,()=>{
  box(0,.133,1.17,1.84,.266,2.055,'594738',WOOD,.033);
  box(0,.266,1.163,2.008,.358,2.23,'ad8564',HIDE,.046,4);
  box(0,.47,1.175,2.012,.262,2.22,'eddfcf',CLOTH,.072,6);
  box(0,.738,.084,2.068,1.228,.158,'d9c9af',CLOTH,.054,5);
  // 绗缝靠背的凹点、滚边与压线
  surf(178,74,(u,v)=>{
   let x=u*1.99-.995,y=.45+v*.874,g=cos(x*39)*cos(y*39),p=pow(max(0,g),7),a=sin((x+y)*19.5),b=sin((x-y)*19.5);
   let d=.166+.035*(1-pow(abs(2*u-1),16))*(1-pow(abs(2*v-1),12))-.013*p-.005*(bell(a*5)+bell(b*5));
   return [x,y,d,u,v,.985-.17*p-.05*(bell(a*5)+bell(b*5))]
  },'fff8e8',CLOTH);
  for(let s of [-1,1])line([s*1.001,.45,.163],[s*1.001,1.307,.163],.009,'fff2de',CLOTH);
  line([-.995,1.315,.162],[.995,1.315,.162],.009,'fff2de',CLOTH);
  // 格子床单
  function hang(q,edge,r){
   const t=max(0,abs(q)-edge)/r,k=min(t,PI/2);
   return [Math.sign(q)*(min(edge,abs(q))+r*sin(k)),r*(1-cos(k)+max(0,t-PI/2))]
  }
  surf(66,64,(u,v)=>{
   const a=u*2.31-1.155,b=.145+v*2.22,[x,A]=hang(a,.95,.067),[z,B]=hang(b,2.225,.069);
   return [x+.006*sin(b*79)*clamp(A*16),.61-A-B+.003*cos(a*10+b*5),z,a,b]
  },'ffffff',PLAID,-1);
  function pillow(x,z,k,c,ry){
   group(x,.68,z,ry,()=>{
    function point(a,b,t){
     const edge=max(0,1-pow(abs(a),3))*max(0,1-pow(abs(b),3)),F=pow(edge,.57),
      wrinkle=(sin(a*40+b*12)+.38*sin(a*85+b*18))*(.2+.8*pow(abs(b),5))+.7*cos(41*b+a*8)*pow(abs(a),5);
     return [a*k*(1+.045*b*b),.012*sin(6*a+3*b)+.007*wrinkle+t*(.008+.099*F),b*.265*(1+.064*a*a),a,b]
    }
    for(let t of [-1,1])surf(48,32,(u,v)=>point(u*2-1,v*2-1,t),c,CLOTH,-t);
    for(let s of [-1,1])for(let i of [0,1])curve(40,t=>point(i?s:2*t-1,i?2*t-1:s,0).slice(0,3),.009,'e6d8c5',CLOTH);
   },.18)
  }
  pillow(-.342,.514,.363,'c5c4c7',.069);pillow(.473,.515,.395,'f1e5d5',-.091);
  // 放在格子床单上的头戴耳机与折叠保护套
  group(-.87,.617,.344,.12,()=>{
   let pale='c8c4b9';group(0,.08,0,0,()=>{
    box(0,0,0,.191,.163,.016,pale,HIDE,.007,4);
    for(let s of [-1,1])tube([[s*.09,.069,.0085],[0,-.012,.0085],[s*.09,-.07,.0085]],.0017,'99988f',HIDE,7);
    box(0,-.012,.008,.188,.002,.001,'99988f')
   },-.194);box(0,.007,-.032,.183,.008,.099,pale,HIDE,.004)
  });
  group(-.856,.618,.584,-.41,()=>{
   let cream='f6e7cb',pad='cab595';
   curve(49,u=>{const a=u*PI*1.108-.17;return [.105*cos(a),.017+.019*sin(a),-.105*sin(a)]},.013,cream,HIDE,13);
   curve(32,u=>{const a=u*PI*.72+.44;return [.093*cos(a),.018+.019*sin(a),-.093*sin(a)]},.009,pad,HIDE,12);
   for(let s of [-1,1]){
    line([s*.104,.019,.008],[s*.089,.032,.056],.007,brass,METAL,16);
    group(s*.063,0,.059,s*.22,()=>{
     cyl(0,.016,0,.047,.025,cream,PAINT,.048,40);
     cyl(0,.028,0,.048,.006,brass,METAL,.049,40);
     cyl(0,.037,0,.048,.014,cream,HIDE,.044,40);
     cyl(0,.045,0,.034,.007,'a99576',HIDE,.036,40);
     curve(40,t=>[.041*sin(t*tau),.049,.041*cos(t*tau)],.011,cream,HIDE,12)
    })
   }
  });
  // 双层羽绒被。以布料展开的长度定位印花，花纹随褶皱弯折。
  function quilt(u,v,under=0){
   let a=u*2.47-1.235,b=.803+1.681*v+.088*cos(4*a)*(1-v)+.029*sin(12*a+3*v);
   a+=.025*sin(6*v+4*a)+.013*cos(17*v+4*a);
   let [x,A]=hang(a,.926,.117),[z,B]=hang(b,2.177,.14);
   let g=sin(a*9+b*3)+.55*sin(13*b-a*4)+.22*cos(a*19+b*12),m=a+.08*sin(9*b+4*a);
   let h=.072*bell((m+.42)*3.4)*bell((b-1.27)*2.5)+.086*bell((m-.34)*4)*bell((b-1.78)*2.4)
        +.091*bell((v-.055-.018*sin(5*a))*21)-.024*bell((v-.14)*28)
        +.019*g+.011*sin(a*21+b*16+2.4*g)*sin(9*b+3*a)+.004*sin(a*34+b*23+g*4)
        -.037*bell((m-.23+.26*sin(5*b))*19)*bell((b-1.43)*1.7)
        +.026*bell((a+.49+.42*sin(3*b))*10)+.03*bell((m-.79)*9);
   let edge=min(1,u*38,(1-u)*38,v*27,(1-v)*25);
   let y=.689+max(-.043,h)*(1-clamp(3*(A+B))*.63)-A-B-.027*sq(1-edge);
   y-=under*(.098-.046*sq(1-edge));
   return [x+.012*sin(b*21+a*3)*clamp(A*14)-Math.sign(a)*under*.026,y,z+.018*sin(a*17+b*8)*clamp(B*15)-under*.018,a,b,1-under*.21]
  }
  surf(122,102,quilt,'8c8b91',STARS,-1);
  surf(72,62,(u,v)=>quilt(u,v,1),'646570',CLOTH);
  for(let side of [0,1])for(let parallel of [0,1]){
   let f=(t,l)=>quilt(parallel?t:side,parallel?side:t,l);
   surf(parallel?122:102,7,(u,v)=>{let q=f(u,v);q[0]+=parallel?0:(side-.5)*.018*sin(PI*v);q[2]+=parallel?(side-.5)*.015*sin(PI*v):0;return q},'919097',CLOTH);
   curve(108,u=>f(u,0).slice(0,3),.004,'c1bfc1',CLOTH,6);
  }
 });
 for(let x of [1.719,4.412]){
  solid(x,.269,.555,.51);
  group(x,0,.269,0,()=>{
   for(let a of [-.225,.225])for(let z of [-.201,.201])cyl(a,.049,z,.014,.098,'37332e',METAL,.021);
   box(0,.305,0,.548,.462,.476,'897460',WOOD,.012);box(0,.552,0,.57,.041,.508,'e0d4bf',WOOD,.012);
   for(let y of [.196,.42]){
    box(0,y,.232,.531,.216,.044,'cfbda3',WOOD,.007);
    tube([[-.092,y,.25],[-.092,y,.278],[-.081,y,.29],[.081,y,.29],[.092,y,.278],[.092,y,.25]],.0065,'4d4031',METAL)
   }
  })
 }
 cyl(1.718,.584,.254,.096,.021,'bfb4a0',METAL);lathe(1.718,.595,.254,[[0,0],[.067,.005],[.087,.06],[.084,.115],[.043,.148],[.029,.185],[.026,.219]],'c9cec2',PAINT);
 lathe(1.718,.78,.254,[[.15,0],[.151,.006],[.084,.189],[.082,.198]],'ffe9ca',BULB,168,.0048);
 for(let [y,r] of [[.78,.15],[.976,.082]])cyl(1.718,y,.254,r,.005,'bf9f74',METAL);
 group(4.33,.574,.353,-.21,()=>{bookFlat(0,0,0,3);bookFlat(.025,.031,-.008,1,.123);});
 plant(4.544,.574,.17,.76);
 // 桌钟
 group(4.274,.633,.33,-.19,()=>{
  box(0,.044,0,.155,.095,.055,'c88d5e',WOOD,.014,3);box(0,.044,.024,.14,.075,.012,'302b26',PAINT,.006);
  print(0,.044,.031,.133,.064,[1060,794,288,128],LED)
 })
}
