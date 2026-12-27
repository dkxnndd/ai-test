// 房间和猫娘全部由可编辑的立体几何组件构成。
function room(canvas,actor){
 const {add,group:G,freeze,render,section}=createRenderer(canvas),{PI,sin,cos}=Math;
 const [B,S,D,C,T,L,E]=['box','ball','dot','tube','cone','bell','ear'].map(k=>add.bind(null,k));
 const white='fff6ea',lilac='c2b6ee',wood='c18177',rose='ff9ba9',blue='6763a6',gold='ffca6c',mint='81d1c2',dark='494267';
 function star(x,y,z,r,c='ffe491!',u=0){G(x,y,z,0,u,0,()=>{for(let i=0;i<5;i++){let a=i*PI*.4;S(sin(a)*r*.36,cos(a)*r*.36,0,r*.68,r*1.28,r*.36,c,0,0,-a)}})}
 function plant(x,y,z,r){
  G(x,y,z,0,0,0,()=>{L(0,.21,0,.56,.42,.56,'ee937e',PI);C(0,.44,0,.6,.10,.6,white);
  for(let i=0;i<9;i++){let a=i*2.4;S(.21*cos(a),.67+(i%3)*.08,.21*sin(a),.23,.66,.19,['529f91','71c3a4','9edd97'][i%3],.76*sin(a),0,-.72*cos(a))}},r)
 }
 // 木地板和两面墙
 B(0,-.19,0,8.52,.35,6.48,'ae7583'); B(0,-.06,0,8.46,.17,6.41,'fdc5a7');
 for(let i=0;i<14;i++){
  B(0,.028,3-i*.46,8.4,.03,.45,['f1bf9f','fcd1ae','fac7a6'][i%3]);
  for(let j=0;j<3;j++)B(-4.14+2.9*j+(i%3)*.96,.045,3-i*.46,.012,.004,.45,'eab390')
 }
 section('left',()=>B(-4.16,1.94,0,.2,4,6.44,'c4bde9'));
 section('back',()=>{
 B(0,1.94,-3.14,8.54,4,.19,'e6cae9');
 for(let i=0;i<19;i++)B(-4+i*.45,2.3,-3.039,.115,3.14,.01,'f1d9ef');
 });
 for(let j=0;j<2;j++)section(j?'left':'back',()=>G(j?-4.04:0,0,j?0:-3.016,0,j?PI/2:0,0,()=>{
  let len=j?6.38:8.45;
  B(0,.47,0,len,.91,.09,'ae9fd6');for(let i=0;i<len/.34-1;i++)B(-len/2+.15+i*.34,.47,.054,.305,.85,.04,'c4b8ea');
  for(let y of [.14,.94,3.94])B(0,y,.07,len+.07,.12,.16,white)
 }));
 // 晚霞窗景
 section('back',()=>{
 G(-.58,2.39,-2.97,0,0,0,()=>{
  B(0,0,0,2.99,2.48,.15,white);
  const sky=['5d62ab!','6b76c6!','8187df!','9296ec!','aba2f3!','c4affb!','f2bbda!','ffc8c1!'];
  sky.forEach((c,i)=>B(0,.96-i*.274,.09,2.78,.28,.04,c));
  S(.66,.51,.13,.55,.55,.03,'fff4c4!');S(.77,.6,.15,.48,.48,.03,'787dd1!');
  for(let i=0;i<19;i++){let x=sin(i*6.98)*1.26;D(x,cos(i*52)*.72+.25,.16,.05,.05,.03,'fff6bd!')}
  for(let i=0;i<12;i++){let x=-1.25+i*.227,h=.28+sin(i*4)*.18; B(x,-1+h/2,.15,.22,h,.05,'716aaf!');D(x,-1+h*.7,.185,.046,.07,.02,'ffda90!')}
  B(0,0,.2,.092,2.31,.07,white);B(0,-.18,.2,2.84,.07,.07,white);B(0,-1.23,.17,3.24,.12,.48,white);
  for(let i of [-1,1]){for(let j=0;j<4;j++){let x=i*(1.14+j*.154);S(x,.29,.28,.28,2.21,.22,j%2?'f7a7be':'ffc7c9',0,0,-i*.17);L(x,-.96,.3,.32,.72,.24,'ffb8c3',0,0,i*.15)}
  B(i*1.49,-.65,.37,.68,.11,.21,gold)}
  B(0,1.25,.24,3.66,.07,.08,'bd868a')
 });
 for(let i=0;i<23;i++){let x=-3.84+i*.35,y=3.81-.34*Math.abs(sin((i+1)*.285));B(x,y,-2.44,.37,.028,.03,'9d7583',0,0,-.25*cos((i+1)*.285)*Math.sign(sin((i+1)*.285)));D(x,y-.07,-2.44,.104,.142,.11,'fff3ad!')}
 });
 // 床、抱枕与猫脸靠垫
 B(-2.86,.35,-.56,1.94,.45,3.83,wood);B(-2.86,.72,-2.4,2.01,1.42,.19,'f8bd9a');
 for(let i of [-1,1]){C(-2.86+.91*i,.7,-2.4,.17,1.48,.17,wood);S(-2.86+.91*i,1.48,-2.4,.24,.24,.24,gold)}
 B(-2.86,.68,-.56,1.93,.33,3.65,white);B(-2.86,.821,.052,2.01,.28,2.55,'938bd4');
 for(let j=0;j<7;j++)B(-2.86,.97,-.98+j*.36,2.02,.03,.112,'b9b1ee');
 B(-2.86,.97,-1.04,2.025,.155,.41,'ffe5df');
 S(-2.91,.99,-1.79,1.75,.4,.91,'fff1ed');
 S(-3.28,1.26,-1.54,.67,.57,.35,'ffd084');
 for(let i of [-1,1]){T(-3.28+i*.2,1.5,-1.55,.25,.3,.22,'ffcf7e');D(-3.28+i*.136,1.26,-1.37,.05,.075,.046,dark)}
 star(-2.41,1.23,-1.63,.39);
 section('left',()=>{
 // 左墙画框
 for(let j=0;j<3;j++)G(-4,2.5+(j%2)*.23,-1.76+j*1.34,0,PI/2,0,()=>{
  B(0,0,0,1,1.17,.12,white); B(0,0,.07,.83,.99,.05,[rose,blue,mint][j]);star(0,0,.13,.32)
 });
 });
 section('back',()=>{
 // 书架和盆栽
 B(2.12,2.56,-2.79,2.25,.12,.55,wood);
 for(let i=0;i<8;i++){let h=.42+.15*cos(i*1.5);B(1.18+i*.16,2.62+h/2,-2.74,.145,h,.35,[mint,rose,white,blue,gold][i%5]);B(1.18+i*.16,2.72,-2.557,.135,.04,.02,white)}
 plant(2.84,2.63,-2.73,.83);plant(.14,1.24,-2.61,.54);
 });
 plant(-3.23,.05,2.12,1.34);
 // 书桌与电脑
 for(let x of [.97,2.74])for(let z of [-2.75,-1.88])B(x,.53,z,.11,1,.11,wood);
 B(1.86,1.03,-2.31,2.24,.15,1.12,'f1ae91');B(1.86,1.111,-2.31,2.26,.05,1.14,white);
 B(1.84,1.38,-2.47,.16,.58,.13,dark); B(1.84,1.73,-2.46,1.36,.87,.12,dark); B(1.84,1.75,-2.387,1.23,.71,.04,'8170c1!');
 star(1.84,1.75,-2.35,.229);B(1.81,1.17,-1.97,.91,.052,.31,lilac);
 for(let j=0;j<10;j++)for(let k=0;k<3;k++)B(1.422+j*.087,1.209,-2.06+.084*k,.072,.03,.062,white);
 S(2.51,1.2,-1.99,.16,.119,.25,rose);plant(.98,1.12,-2.35,.57);
 // 薄荷色冰箱
 G(3.46,0,-1.4,0,-.38,0,()=>{
  B(0,1.13,0,1.12,2.18,.98,'6ba4a5');
  for(const [y,h] of [[.78,1.37],[1.87,.72]]){
   B(0,y,.49,1.109,h,.16,'99dfd2');B(-.39,y,.63,.078,.34,.1,white)
  }
  B(.14,1.73,.59,.38,.36,.028,'fff3db',0,0,-.14);D(.14,1.88,.64,.107,.107,.06,rose);star(.21,1.14,.61,.15);
  plant(.09,2.235,.05,.76)
 });
 // 绒毯
 for(let [i,c] of ['df9b97','fff1ce','ef9eaf','ffc6c5'].entries())C(.1,.058+i*.012,.72,4.81-i*.239,.025,3.41-i*.2,c);
 for(let j=0;j<22;j++)S(.1+2.08*cos(j*.2856),.109,.72+1.406*sin(j*.2856),.13,.015,.09,white);
 for(let i=0;i<4;i++)G(1.39,0,.24+i*.48,0,i*.38,0,()=>star(0,.12,0,.13,'fff3db!',0)); 
 freeze();
 let yaw=.39,pitch=.39,zoom=1,focus=false,press=null;
 canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);press=e};
 canvas.onpointermove=e=>{if(press){yaw-=(e.clientX-press.clientX)*.009;pitch=Math.max(.06,Math.min(1.27,pitch+(e.clientY-press.clientY)*.006));press=e}};
 canvas.onlostpointercapture=canvas.onpointerup=()=>press=null;
 canvas.onwheel=e=>{e.preventDefault();zoom=Math.max(.68,Math.min(3.3,zoom*Math.exp(-e.deltaY*.001)))}; 
 let x=0,z=.96,theta=.39,last=0,phase=0;
 function frame(now){
  requestAnimationFrame(frame);if(now-last<31)return;
  const dt=Math.min(.08,(now-last)/1000);last=now;
  if(!actor.pause)phase+=dt;
  const [tx,tz]=actor.dest,dist=Math.hypot(tx-x,tz-z),walk=dist>.03,step=actor.pause?0:Math.min(dt*1.85,dist);
  if(walk){x+=(tx-x)*step/dist;z+=(tz-z)*step/dist}
  let target=walk?Math.atan2(tx-x,tz-z):.32+.14*sin(phase*1.4);
  theta+=Math.atan2(sin(target-theta),cos(target-theta))*Math.min(1,dt*8);
  const nearBed=actor.act==='睡觉'&&!walk;
  if(nearBed){
   G(x,1.50,.76,-1.48,0,0,()=>cat(phase,walk,actor.act),.92);
   S(x,1.125,.325,1.945,1.72,2.18,'aaa2e7');
   S(x,1.54,-.24,1.69,.89,.45,'ffe5df');
   for(let j=0;j<3;j++)S(x,1.93-.055*j,.24+j*.23,1.04,.067,.084,'dcd0ff')
  }
  else{
   S(x,.13,z,1.24,.018,.64,'cc8896');
   G(x,.135,z,0,theta,0,()=>cat(phase,walk,actor.act),.92);
  }
  if(nearBed)for(let i=0;i<3;i++)D(x+.42+i*.16,1.98+i*.17+.08*sin(phase*2+i),z,.13-i*.022,.13-i*.022,.13-i*.022,'fffadd!');
  let ratio=canvas.clientWidth/Math.max(1,canvas.clientHeight);
  render(yaw,pitch,(focus?Math.max(3.4,3.65*ratio):Math.max(11.1,7.46*ratio))/zoom,focus?x:-.07,focus?1.42:1.69,focus?z:0)
 }
 requestAnimationFrame(frame);
 function cat(t,walk,act){
  const hair='e0e6ff',shine='fbfbff',shade='b1bce8',dress='373758',skin='ffe0cd',tie='649bfb';
  let swing=walk?.56*sin(t*10):0,breathe=.022*sin(t*2.6)+(walk?.078*Math.abs(cos(t*10)):0);
  for(let i of [-1,1])G(i*.17,.75,0,swing*i,0,0,()=>{
   C(0,-.28,0,.196,.6,.2,white);S(0,-.64,.057,.263,.213,.4,dress);B(0,-.59,.16,.235,.055,.1,blue)
  });
  G(0,breathe,0,0,0,0,()=>{
   for(let i=0;i<15;i++){let a=i*.14;D(.12+.81*sin(a),.68+i*i*.003+.1*sin(t*2+a),-.29-i*.021,.158,.18,.16,i>10?shine:shade)}
   L(0,.913,0,1.09,.61,.84,dress);L(0,1.31,0,.53,.47,.42,dress,PI);
   S(0,1.26,.214,.36,.49,.085,white);
   for(let j=0;j<20;j++)S(.504*sin(j*.314),.62,.396*cos(j*.314),.201,.134,.16,white);
   L(0,.96,.18,.746,.57,.55,white); S(0,1.139,0,.688,.141,.55,blue);
   for(let i of [-1,1]){
    S(i*.122,1.429,.304,.251,.174,.125,tie,0,0,i*.36);
    G(i*.313,1.36,0,-swing*i-(act==='聊天'&&i===1&&!walk?1.91:!walk&&['吃饭','读书','玩电脑'].includes(act)?1.13:.22),0,i*(.24+.066*sin(t*3)),()=>{
     S(0,-.1,0,.29,.345,.31,dress);C(0,-.287,0,.17,.34,.17,dress);L(0,-.47,0,.261,.135,.24,white);S(0,-.576,0,.18,.196,.18,skin)
    })
   }
   S(0,1.417,.38,.088,.113,.08,gold);
   if(!walk&&act==='读书')for(let i of [-1,1])B(i*.16,1.171,.545,.32,.37,.06,'669d9b',-.28,i*.28,0);
   if(!walk&&act==='吃饭'){L(0,1.17,.51,.46,.21,.46,rose,PI);S(0,1.284,.51,.39,.134,.39,white)}
   G(0,1.994,0,.033*sin(t*2),.06*sin(t*1.5),.043*sin(t*1.7),()=>{
    S(0,-.251,-.283,1.42,1.694,.93,shade);
    for(let i=-3;i<=3;i++)S(i*.198,-.5,-.352, .341,1.45-.023*i*i,.49,hair,0,0,i*.056);
    S(0,.064,0,1.459,1.35,1.22,hair);S(0,-.068,.159,1.25,1.095,1.05,skin);
    let blink=(!walk&&act==='睡觉')||t%4<.122;
    for(let i of [-1,1]){
     G(i*.24,-.108,.641,0,i*.317,0,()=>{
      if(!blink){
       S(0,0,0,.273,.34,.071,'fff8f5!');S(.005,-.002,.036,.214,.313,.041,'42386e!');S(.005,-.048,.051,.188,.214,.028,'736bd9!');S(.005,-.098,.065,.142,.105,.018,'7fddff!');S(.005,.015,.074,.088,.188,.015,'28264b!');
       S(-.046,.072,.09,.079,.09,.025,'ffffff!');D(.046,-.06,.09,.04,.04,.018,'ffffff!');
      }
      S(0,blink?0:.145,.055,.291,.048,.064,'39304a!',0,0,i*.089);
      S(i*.14,blink?.021:.16,.045,.088,.037,.04,'39304a!',0,0,i*.6);
      S(0,.247,.005,.172,.03,.041,'8584b0!');
      S(i*.107,-.18,-.04,.177,.071,.047,'ffacb8!')
     });
     S(i*.575,-.262,.241,.272,1.17,.443,hair,-.141,0,i*.07);
     S(i*.59,-.211,.449,.087,.76,.067,shine,-.123);
     G(i*.51,.607,-.038,0,i*.02,-i*.33,()=>{
      T(0,.093,0,.552,.674,.45,shade);T(0,.111,.089,.491,.625,.338,shine);T(0,.117,.174,.317,.449,.223,'efa7be')
     });
     S(i*.577,.024,.477,.197,.171,.117,tie);S(i*.601,-.131,.471,.135,.244,.094,tie,0,0,i*.33);D(i*.585,-.018,.54,.094,.099,.066,gold)
    }
    for(let j=-2;j<=2;j++){
     let a=j*.243;S(a,.357-.029*Math.abs(j),.512-.05*j*j,.367,.665-.048*Math.abs(j),.334,0===j?shine:hair,0,0,-.299+j*.125);
     S(a-.037,.434,.669-.05*j*j,.134,.038,.028,shine,0,0,-.21)
    }
    for(let j=-4;j<=4;j++){let a=j*.186;S(.665*sin(a),.706*cos(a),.223,.187,.226,.155,white,0,0,-a)}
    for(let i of [-1,1])S(.041*i,-.302,.642,.095,.026,.036,'ab5e72!',0,0,i*.3);
   })
  })
 }
 return {home(){focus=false;zoom=1;yaw=.39;pitch=.39},portrait(){focus=true;zoom=1;pitch=.14;yaw=.18}}
}
