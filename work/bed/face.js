function faceShape(){
 torso([[1.373,.002,.002,.077],[1.384,.035,.035,.055],[1.402,.065,.071,.031],[1.427,.089,.094,.013],[1.449,.099,.102,.007],[1.476,.105,.106,.004],[1.504,.108,.109,.001],[1.536,.111,.111,-.002],[1.569,.107,.112,-.005],[1.597,.097,.104,-.01],[1.624,.071,.084,-.009],[1.645,.031,.038,-.012],[1.648,.002,.002,-.014]],skin,IRIS,108,72,(p,a,v)=>{
  if(cos(a)>0){
   const x=p[0],y=p[1];p[2]+=.012*bell(x/.011)*bell((y-1.446)/.016)+.004*bell(x/.008)*bell((y-1.46)/.034);
   p[2]+=.004*bell(x/.029)*bell((y-1.415)/.012)-.003*bell((abs(x)-.045)/.023)*bell((y-1.476)/.018);
   p[2]+=.006*bell((abs(x)-.061)/.022)*bell((y-1.45)/.048)
  }
  p[3]=cos(a)<0?(a<0?0:1):.5+p[0]/.232;p[4]=(1.648-p[1])/.275;
  return p
 });
 for(let s of [-1,1]){
  oval(s*.101,1.454,-.004,.019,.033,.017,skin,SKIN);
  oval(s*.11,1.455,.006,.009,.018,.011,peach,SKIN)
 }
}
// 纹理四格依次为平静、闭眼、问候和微笑闭眼。表情由同一张脸的 UV 坐标驱动。
function expressions(){
 const a=document.createElement('canvas');a.width=a.height=2048;const g=a.getContext('2d');
 function path(d,fill,outline,w=2){let p=new Path2D(d);if(fill){g.fillStyle=fill;g.fill(p)}if(outline){g.strokeStyle=outline;g.lineWidth=w;g.stroke(p)}}
 function ellipse(x,y,w,h,c){g.fillStyle=c;g.beginPath();g.ellipse(x,y,w,h,0,0,2*PI);g.fill()}
 function glow(x,y,w,h,c){g.save();g.translate(x,y);g.scale(w,h);let g1=g.createRadialGradient(0,0,.06,0,0,1);g1.addColorStop(0,c);g1.addColorStop(1,c.slice(0,7)+'00');ellipse(0,0,1,1,g1);g.restore()}
 function ramp(y,h,colors){let k=g.createLinearGradient(0,y,0,y+h);colors.forEach((v,i)=>k.addColorStop(i/(colors.length-1),v));return k}
 g.lineJoin=g.lineCap='round';
 for(let i=0;i<4;i++){
  let closed=i%2,talk=i>=2;
  g.save();g.translate(i%2*1024,Math.floor(i/2)*1024);
  g.fillStyle=ramp(465,555,['#f9d9d1','#ffe8df','#fff0e5','#ffdfd5']);g.fillRect(0,0,1024,1024);
  glow(512,713,59,35,'#e6817c7e');ellipse(505,706,6,4,'#fff4ec');path('M505 721 Q513 724 519 719',null,'#c17a75',3);
  for(let s of [-1,1]){
   g.save();g.translate(512,0);g.scale(s,1);
   glow(255,723,145,74,talk?'#fa8f9cbb':'#ff92a39d');
   for(let j=0;j<5;j++)path('M'+(207+j*18)+' 738 l10 -16',null,'#ee9396bb',3);
   glow(197,604,171,59,'#cd868e60');
   path('M89 555 Q178 '+(talk?493:505)+' 297 534 Q206 '+(talk?505:517)+' 101 561Z','#846773');
   path('M123 578 Q195 537 275 571',null,'#c39190',4);
   if(closed){
    path('M70 656 C146 594 237 591 313 641 Q332 644 344 632 Q332 654 311 656 Q327 668 339 664 Q310 680 285 651 Q183 587 70 656','#402e45');
    path('M89 671 Q163 622 231 639',null,'#dd9398',4)
   }else{
    const outer='M76 651 C87 602 131 572 212 573 Q275 574 312 618 C299 687 241 704 171 696 Q103 693 76 651Z';
    path(outer,ramp(570,125,['#988497','#ebe5fa','#fffdfb','#fff6f2']));
    g.save();g.clip(new Path2D(outer));
    let cx=183;ellipse(cx,628,71,78,'#252443');
    ellipse(cx,628,65,74,ramp(563,131,['#171434','#353377','#6d65b0','#659ef2','#8ff5fc']));
    for(let j=0;j<42;j++){
     let t=j*.1496;g.strokeStyle=j%3?'#d6fcff4a':'#39329760';g.lineWidth=2;
     g.beginPath();g.moveTo(cx+cos(t)*34,633+sin(t)*36);g.lineTo(cx+cos(t)*(53+6*sin(7*t)),633+sin(t)*(60+7*sin(5*t)));g.stroke()
    }
    ellipse(cx,620,38,50,'#343068');ellipse(cx,619,25,39,'#1e183e');
    path('M130 652 Q180 712 236 651 Q215 698 175 695 Q146 690 130 652','#baf5fd');
    glow(179,670,46,26,'#a3e5ff8b');
    ellipse(cx-s*24,597,18,15,'#fffeff');ellipse(cx-s*4,610,6,5,'#fafaff');
    path('M220 645 L224 657 L236 661 L224 664 L220 675 L217 664 L206 661 L217 657Z','#ffffff');
    ellipse(139,665,6,5,'#e2efff');ellipse(150,680,5,4,'#c9f9ff');
    g.restore();
    path('M69 652 C81 594 123 561 207 561 Q274 560 308 591 Q331 600 357 577 Q345 607 320 609 Q339 620 353 612 Q334 629 314 623 Q311 652 284 669 Q302 625 275 607 Q238 574 169 581 Q97 587 69 652Z','#352839');
    path('M285 585 Q311 579 313 560 Q321 572 308 598M302 615 Q335 634 350 630 Q329 649 307 634','#37283d');
    path('M239 693 Q278 684 291 661',null,'#815870',4);
    path('M248 694 l13 5 M268 683 l13 7',null,'#765368',3);
    path('M101 594 Q146 551 227 556',null,'#f4c4c4',4)
   }
   g.restore()
  }
  glow(512,856,56,18,'#ed8e913a');
  if(talk){
   path('M449 823 Q509 844 575 823 Q517 916 449 823','#a64f68');
   path('M470 847 Q510 831 555 847 Q511 890 470 847','#f38a94')
  }else{
   path('M452 824 Q484 840 509 835 Q536 840 572 824',null,'#a85665',5);
   path('M503 848 Q520 851 531 845',null,'#fff5ee',5)
  }
  g.restore()
 }
 return a
}
