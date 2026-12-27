const $=n=>document.getElementById(n),{PI,sin,cos,pow,sqrt,abs,min,max,hypot,exp,atan2}=Math,tau=2*PI,clamp=(t,a=0,b=1)=>max(a,min(b,t)),mix=(a,b,t)=>a+(b-a)*t,bell=x=>exp(-x*x),smooth=x=>(x=clamp(x),x*x*(3-2*x));
const paper=document.createElement('canvas');paper.width=paper.height=1280;const c=paper.getContext('2d',{alpha:false});
function path(d,fill,stroke,width=1){const p=new Path2D(d);if(fill){c.fillStyle=fill;c.fill(p)}if(stroke){c.lineWidth=width;c.strokeStyle=stroke;c.stroke(p)}return p}
function el(x,y,w,h,color){c.beginPath();c.ellipse(x,y,w,h,0,0,tau);c.fillStyle=color;c.fill()}
function gradient(y,h,...tones){const r=c.createLinearGradient(0,y,0,y+h);tones.forEach((v,i)=>r.addColorStop(i/(tones.length-1),v));return r}
function halo(x,y,w,h,col){c.save();c.translate(x,y);c.scale(w,h);let r=c.createRadialGradient(0,0,.08,0,0,1);r.addColorStop(0,col);r.addColorStop(1,col.slice(0,7)+'00');el(0,0,1,1,r);c.restore()}
function heart(x,y,r,color,edge){c.save();c.translate(x,y);c.scale(r,r);path('M0 -.45C-.55-1.34-1.73-.39 0 .91C1.73-.39 .55-1.34 0-.45',color,edge,.102);c.restore()}
function diamond(x,y,r,fill){c.save();c.translate(x,y);c.scale(r,r);path('M0-1Q.09-.09 .76 0Q.09.09 0 1Q-.09.09-.76 0Q-.09-.09 0-1',fill);c.restore()}
function eye(s,m){
 const {wink,smile,anger,love,blush,pout,blink,gx,gy}=m;
 c.save();c.scale(s,1);c.translate(43,0);
 const f=clamp(blink+(s<0?wink:0)),squint=smile*.24+anger*.29+(s>0?wink*.125:0),k=1-f;
 c.rotate(-.08-.22*anger+.07*blush);
 const arc=smile*4+wink*3+love*1.6;
 const top=mix(-5-arc,-18.8+squint*19+blush*2-love*1.4,k),bot=mix(-5-arc,15.3-squint*12-love*1.6,k),i=4+f*.6,o=-1+f*5;
 const upper=`M-27 `+i+` C-22 `+(top+4)+' 12 '+(top-6)+' 26 '+o;
 const under=` C17 `+(bot+1)+' -16 '+(bot+5)+' -27 '+i;
 halo(1,-10,39,19,'#bc5a8540');halo(2,12,35,10,'#f17e8c69');
 let brow= -29+anger*9+blush*4-pout*2-wink*(s>0?5:-2);
 c.save();c.translate(0,brow);c.rotate(-.38*anger+.24*pout+.23*blush);
 path('M-22 2 Q-2-10 22 1 Q-1-6-22 5Z','#946778');c.restore();
 if(k>.014){
 c.save();let outline=path(upper+under+'Z',gradient(-13,20,'#b692ac','#fff6fe','#fffefa'));c.clip(outline);
 c.translate(-2+s*gx*6,-1+gy*5+blush*2);let size=1.07+love*.025-anger*.09;c.scale(size,size);
 el(0,0,17.8,20.5,'#372557');el(0,.4,16.6,19.5,gradient(-18,36,'#170f43','#3b2869','#6156ce','#9f98ff','#c2ecff'));
 c.save();c.beginPath();c.ellipse(0,0,16,19,0,0,tau);c.clip();
 for(let j=0;j<49;j++){c.save();c.rotate(j*tau/49);c.fillStyle=j%2?'#cbc6ff4a':'#27449842';c.fillRect(-.45,8.5+.8*sin(37*j),.75,8+sin(j*87));c.restore()}
 halo(1,11,12,8,'#dcf8ffbb');el(0,-2,7.3,12,'#443075');el(0,-4,6.4,11,'#291944');
 el(1,5,3.6,3,'#715de2');path('M-12 9Q-7 21 9 14 Q-5 23-12 9','#f5fdffda');halo(10,6,7,8,'#ff8afd8f');
 if(love>.001){c.globalAlpha=love;el(0,0,19,23,gradient(-16,35,'#4d1a63','#b13e8e','#ff90be','#fff5df'));halo(0,2,19,18,'#ffbadb');heart(0,1,14,'#eb2f74','#ffe3eb');heart(0,1,9,'#ff84b9');heart(0,1,5,'#fff4fb');c.globalAlpha=1}
 c.restore();el(-7*s,-8.2,4.2,3.2,'#fffbff');el(-11*s,-4,1.1,1.2,'white');el(8.8*s,8.2,2,1.5,'#fff8fe');diamond(11*s,-3,2.6,'#fffada');diamond(-6*s,12,2.15,'white');
 c.restore();
 path('M-23 '+(i+1)+' C-14 '+(bot+4)+' 14 '+(bot+1)+' 25 '+o,null,'#ae626f',.85);
 path('M13 '+(bot*.78)+'q5-2 9-6l-1 3 5-2q-3 4-13 5','#874157');
 }
 const ink=gradient(-13,17,'#3a233b','#52273e','#83374e');
 path(upper+' q4 1 8 -5 Q33 '+(o-7)+' 30 '+(o-6)+' L36 '+(o-11)+' Q28 '+(o-8)+' 24 '+(o-9)+' Q21 '+(o-15)+' 17 '+(o-16)+' L18 '+(o-12)+' C6 '+(top-10)+' -21 '+(top-3)+' -27 '+i+'Z',ink);
 path(upper,null,'#4a2539',2);
 if(k>.2){
  path('M22 '+(o-7)+'q7 4 16 -3q-3 7 -15 10','#4b253b');
  path('M23 '+(o+2)+'q4 2 9 0q-4 6 -12 1','#6b3044');
  path('M15 '+(o-10)+'q6 0 6 -7l3 11','#4b253b')
 }
 if(f>.01){c.globalAlpha=f;path(upper,null,'#492138',3.5);c.globalAlpha=1}
 path('M-24 '+(top+8)+'Q-13 '+(top-5)+' 2 '+(top-5),null,'#bd758456',.95);
 c.restore()
}
function paint(m){
 const {smile,pout,anger,wink,blush,love}=m;
 c.setTransform(5,0,0,5,640,720);c.lineCap=c.lineJoin='round';
 c.fillStyle=gradient(-96,190,'#e7aebe','#f8ccca','#ffe2d9','#fff0e6','#ffdfd9');c.fillRect(-128,-144,256,256);
 halo(0,28,87,36,'#ff979639');
 const pink=clamp(blush*.9+love*.67+pout*.11+anger*.23+wink*.16);
 for(const s of [-1,1]){
  let x=s*(55+pout*4);
  halo(x,22,38,23,'#ff77874c');halo(x,20,28,14,'#ff769034');
  if(pink>.01){c.globalAlpha=pink;halo(x,21,49,35,'#ff68857a');halo(s*24,20,43,26,'#ff83945a');c.globalAlpha=1}
  for(let j=-3;j<=3;j++){let r=23+sin(j*2.1)*2.7;c.globalAlpha=.6+pink*.36;path('M'+(x+j*4-1.8)+' '+(r+3)+' l3 -6',null,'#ed7e87',.83);c.globalAlpha=1}
  el(x+7*s,16,2.25,1.15,'#fff5efdd');
  eye(s,m)
 }
 halo(0,27,10,8,'#eb858687');path('M-2 27 Q-2 31 1 31',null,'#d47878',1);el(-1.4,25.3,1.25,.96,'#fff8ec');
 c.save();c.translate(0,54+pout*1.6+blush*1.8);
 halo(0,2,21,10,'#fa827837');
 let w=13+smile*5+wink*3-5.4*pout-anger*3-blush*3+love*3;
 let h=13*smile+8*wink+5*love,r=3+2*smile+wink-6*anger-3*pout-2*blush;
 if(h>.4){
 let d='M-'+w+' '+(-r*.55)+' Q0 '+(r*.8)+' '+w+' '+(-r*.55)+' C'+(w*.55)+' '+(h*1.45)+' '+(-w*.5)+' '+(h*1.45)+' -'+w+' '+(-r*.55);
 c.save();c.clip(path(d,'#9f485b'));el(1,h,15,h*.64,'#ff9295');el(-1,-3,w,5.6,'#fff9f0');if(wink>.15)path('M-12-1L-9 5L-5 0','#fff');c.restore();path(d,null,'#933e52',1.05)
 }else{path('M-'+w+' '+(-r*.55)+' Q-'+w*.54+' '+(r*1.66)+' 0 '+(r*.31-pout*2)+' Q'+w*.56+' '+(r*1.32)+' '+w+' '+(-r*.72),null,'#a84656',1.33)}
 if(pout>.05){c.globalAlpha=pout;path('M-5 -3 Q-2 1-5 3 M5 -3Q2 1 5 3',null,'#ce6970',1);c.globalAlpha=1}
 el(-1,5+h,3.1,.72,'#fffbefdc');c.restore()
}
