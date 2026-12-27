// 用二维画布绘制原创材质图集，文字和屏幕都由本文件生成。
function artwork(city=false){
 const a=document.createElement('canvas');a.width=2048;a.height=city?1024:2048;
 const g=a.getContext('2d'),style=(c)=>g.fillStyle=c;
 function rect(x,y,w,h,c){style(c);g.fillRect(x,y,w,h)}
 function disc(x,y,r,c){style(c);g.beginPath();g.arc(x,y,r,0,tau);g.fill()}
 function poly(coords,c){style(c);g.beginPath();for(let p of coords)g.lineTo(...p);g.closePath();g.fill()}
 function txt(s,x,y,f,c,align='center'){g.fillStyle=c;g.font=f;g.textAlign=align;g.textBaseline='middle';g.fillText(s,x,y)}
 function grad(y,h,c){let k=g.createLinearGradient(0,y,0,y+h);c.forEach((t,i)=>k.addColorStop(i/(c.length-1),t));return k}
 if(city){
  rect(0,0,2048,1024,grad(0,570,['#619cc4','#b5ddec','#ffe5cb']));rect(0,561,2048,463,'#dbc6ab');
  for(let i=0;i<60;i++){
   let x=rand()*2048,y=100+rand()*366,s=rand()*34+15;
   for(let j=0;j<24;j++){let r=rand();disc(x+(r-.5)*s*6,y-rand()*s*.8,s*(.4+rand()*.46)*sin(r*PI),'#fffff128')}
  }
  for(let i=0;i<4;i++)for(let x=0;x<2048;x++){
   let y=478+i*35+52*sin(.005*x+5*i)+21*sin(x*.015+3*i)+3*rand()+4*sin(x*.072);rect(x,y,1,450,['#c6d6d8','#b1c9cf','#95adba','#91a3a4'][i])
  }
  for(let i=0;i<4;i++)for(let x=-60;x<2048;){
   let w=(.8+rand())*(44+i*26),y=539+i*90-rand()*109;
   g.globalAlpha=.47+i*.12;let c=['#d0bca6','#f2e0c6','#b6bdc2','#c7b195','#e5daca'][Math.floor(rand()*5)];
   rect(x,y,w,399,c);rect(x,y,w*.23,420,'#535b7270');
   if(i>0&&rand()>.51)poly([[x-7,y+3],[x+w*.17,y-w*.19],[x+w*.86,y-w*.19],[x+w+5,y+3]],'#647582');
   else{rect(x,y-5,w,6,'#6d7983');rect(x+w*.26,y-20,w*.38,17,'#acaead')}
   for(let yy=y+11;yy<988;yy+=31+i*8)for(let u=8;u<w-18;u+=25+i*6){
    rect(x+u,yy,12+i*4,17+i*3,rand()<.15?'#ffefbc':'#738994');rect(x+u+6+i*2,yy,1,17+i*3,'#b8bcc0')
   }
   if(i>1)for(let j=0;j<16;j++)disc(x+rand()*45,y+135-rand()*84,18+rand()*24,['#647d5c','#81955e','#a0aa6e'][j%3]);
   x+=w+rand()*7
  }
  g.globalAlpha=.56;g.lineWidth=1.8;g.strokeStyle='#495664';
  for(let x of [89,735,1514,2150]){
   rect(x,441,10,600,'#555d64');rect(x-25,462,58,5,'#495664');
   for(let i=0;i<3;i++){let y=447+i*17;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x-340,y+110,x-781,y);g.stroke()}
  }
  return a
 }
 rect(0,0,2048,2048,'#353638');
 // 三层山景和湖面的屏幕壁纸
 rect(0,0,1030,592,grad(0,559,['#335879','#8ebfc2','#fbcd94','#577782']));
 disc(688,279,74,'#ffe0a2');
 for(let i=0;i<5;i++)for(let x=0;x<1030;x++){
  let p=x/1030,top=347+48*i-139*bell((p-.47)/.117)*(i==0?1:0)+32*sin(p*8.9+i*2.6)+16*sin(p*17+i)+4*rand();
  rect(x,top,1,292,['#a99d9d','#768493','#456575','#2c475c','#19384a'][i]);
  if(top<233)rect(x,top,1,16+rand()*12,'#ffe2c0')
 }
 txt('17  24',516,139,'300 81px Arial','#fffaf0');disc(515,128,3,'#fffaf0');disc(515,151,3,'#fffaf0');
 txt('S U N D A Y     /     窓 辺 の 午 後',516,210,'19px sans-serif','#fffcec');
 rect(0,546,1030,39,'#102a4090');for(let i=0;i<9;i++){rect(373+i*34,554,20,20,['#e69d6e','#a8d5d2','#f1eee4'][i%3]);disc(383+i*34,564,4,'#ffffffbb')}
 const labels=['⎋ 1 2 3 4 5 6 7 8 9 10 11 12 ⏻ ◉ ─ * / +','~ 1 2 3 4 5 6 7 8 9 0 – + ← 7 8 9 -','⇥ Q W E R T Y U I O P [ ] \\ 4 5 6 +','⇪ A S D F G H J K L : ” ↵ 1 2 3 ↵','⇧ Z X C V B N M , . / ⇧ ↑ 0 . ↵','⌘ fn ◇ alt ▬ alt ◇ ← ↓ → 0 . ↵ ↵'];
 labels.forEach((s,j)=>s.split(' ').forEach((l,i)=>{let x=1050+48*i,y=450+48*j;rect(x,y,48,48,'#252832');txt(l,x+21,y+22,'23px Arial','#ebebec')}));
 rect(1050,789,317,143,'#2a2925');txt('17:24',1204,862,'bold 81px monospace','#ffdaa6');
 const titles=['海辺の手紙','日々の珈琲','星屑文庫','青い風の町','春の食卓','森に暮らす','花の記憶','月と散歩','夜の映画館','朝の旅路','小さな部屋','風景と生活'];
 titles.forEach((t,i)=>{
  let x=8+i*84,y=1040,c=i==4||i==11||i==1?'#403629':'#fff7e5';
  rect(x-2,y-2,84,508,'#'+covers[i]);rect(x+5,y+25,70,2,c);rect(x+5,y+30,70,1,c);
  for(let j=0;j<t.length;j++)txt(t[j],x+40,y+93+49*j,'bold 36px serif',c);
  txt(String(i+1).padStart(2,'0'),x+40,y+400,'bold 27px Georgia',c);disc(x+40,y+454,9,c);rect(x+5,y+478,70,2,c)
 });
 for(let i=0;i<4;i++){
  let x=8+i*322,y=1572;rect(x,y,316,424,'#'+covers[i]);rect(x+14,y+14,288,396,'#f6e7c8');
  rect(x+23,y+22,270,272,['#97b7b2','#cc9669','#b17875','#a2bbcd'][i]);disc(x+198,y+106,46,'#ffe2a4');
  for(let j=0;j<3;j++)for(let u=23;u<293;u++){let h=120+j*36+24*cos(u*.017+j*2+i);rect(x+u,y+h,1,294-h,['#7b8178','#486764','#2b4043'][j])}
  txt(titles[i],x+158,y+342,'bold 34px serif','#363633');txt('Y U K I    /    P R E S S',x+158,y+383,'13px Georgia','#77654e')
 }
 rect(1060,1032,530,507,'#a4bfc2');disc(1400,1180,78,'#ffe4ab');
 for(let i=0;i<5;i++)for(let x=0;x<514;x++){
  let y=1264+i*53+34*sin(x*.013+i*1.7)-55*bell((x-154)/53)*(i?0:1);rect(x+1062,y,1,1535-y,['#d7afa1','#b07461','#697d78','#36565b','#233f46'][i])
 }
 rect(1616,1019,413,510,'#29343c');for(let i=0;i<21;i++)for(let j=0;j<25;j++)disc(1628+i*19,1037+j*19,1.4,'#789aa3');
 txt('N O R T H    /    03',1721,1484,'bold 14px Arial','#94c6be');rect(1627,1456,56,4,'#d39261');
 return a
}
