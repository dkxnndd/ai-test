const labels=['眨眼','微笑','转头','嘟嘴','生气','调皮','脸红','热恋'];
const icons=['M2 10Q6 15 10 10M14 10Q18 15 22 10M4 12L3 15M20 12L21 15','M3 10Q6 5 9 10M15 10Q18 5 21 10M6 14Q12 21 18 14','M3 9Q10 1 20 8V3M20 8H15M21 15Q14 23 4 16V21M4 16H9','M4 9H8M16 9H20M10 13Q15 14 11 16Q14 18 9 18','M3 6L9 9M21 6L15 9M7 17Q12 12 17 17M6 10V11M18 10V11','M4 7L8 9L4 11M17 7V10M7 14Q12 18 17 14M12 16Q14 23 16 15','M5 7V9M19 7V9M9 15Q12 18 15 15M4 12L3 14M7 12L6 14M18 12L17 14M21 12L20 14','M12 20C-9 8 7-1 12 8C17-1 33 8 12 20Z'];
const V={yaw:-.207,pitch:0,scale:1,turn:0,nod:0,tilt:-.156,ear:0,night:false,gx:0,gy:0},view={yaw:V.yaw,pitch:0,scale:1,lean:V.tilt};
let weights=new Float32Array(7),paused=false,render,req=0,last=0,t=0,expression=0,onset=-12,auto=false,spin=false,follow=false,strength=1,nextBlink=3.24,blinkTime=-4,drag=null,pointer=[0,0],camera='portrait',messageTimer;
const indexByAction=[-1,0,1,-1,2,3,4,5,6],motionOff=matchMedia('(prefers-reduced-motion:reduce)').matches;
function toast(text,persist=false){
 clearTimeout(messageTimer);$('message').textContent=text;$('message').hidden=!text;
 if(!persist)messageTimer=setTimeout(()=>$('message').hidden=true,2600)
}
function updateUI(){
 const on=(e,state)=>{e.classList.toggle('active',state);e.setAttribute('aria-pressed',String(state))};
 [...$('choices').children].forEach((e,i)=>on(e,expression===i+1));
 for(let id of ['portrait','front','close','side'])on($(id),id===camera);
 for(let [id,flag] of Object.entries({cycle:auto,neutral:expression===0,follow,spin}))on($(id),flag);
 $('light').textContent=V.night?'日光':'夜景';$('pause').textContent=paused?'继续':'暂停';$('cycle').textContent=auto?'Ⅱ　停止':'▷　轮播';
}
function schedule(){if(!req&&!document.hidden)req=requestAnimationFrame(frame)}
function select(n,chain=false){
 if(!chain)auto=false;
 paused=false;expression=n;onset=t;
 if(n===1){blinkTime=t;nextBlink=t+3.6}
 if(n===0)blinkTime=-10;
 if(n===6)nextBlink=t+3.5;
 updateUI();schedule()
}
function lens(id){
 spin=false;camera=id;
 let y=id==='side'?(Math.abs(view.yaw+PI/2)<.03?PI/2:-PI/2):id==='portrait'?-.207:0;
 V.yaw=y+atan2(sin(V.yaw-y),cos(V.yaw-y));view.yaw=y;view.pitch=0;view.scale=id==='close'?1.58:1;view.lean=id==='portrait'?-.156:0;updateUI();schedule()
}
function frame(ms){
 req=0;if(!render||document.hidden)return;
 if(!paused&&!drag&&ms-last<30){schedule();return}
 let dt=cl((ms-last)/1000,.001,.075),k=1-exp(-dt*12),h=1-exp(-dt*6);last=ms;
 if(!paused){
  t+=dt;
  if(auto&&t-onset>(expression===1?1.74:3.54))select(1+expression%8,true);
  const age=t-onset;
  if(t>=nextBlink&&expression!==6){blinkTime=t;nextBlink=t+3.63+.91*sin(t*3)}
  let blink=sat((t-blinkTime)/.103)*sat((blinkTime+.276-t)/.13)*(expression===1?strength:1);
  for(let i=1;i<7;i++){
   let a=indexByAction[expression]===i?strength:0;
   weights[i]=mix(weights[i],a,1-exp(-dt*11));
   if(abs(a-weights[i])<.0005)weights[i]=a
  }
  weights[0]=blink;
  const [_,smile,pout,angry,wink,blush,love]=weights;
  let turn=expression===3?strength*.69*sin(age*1.96)*sat(age/.35)*sat((3.26-age)/.34):0;
  V.gx=mix(V.gx,(follow?pointer[0]:0)+.48*turn,h);
  V.gy=mix(V.gy,(follow?pointer[1]:0),h);
  V.turn=mix(V.turn,.014*sin(t*1.23)+.22*V.gx+turn-.115*blush+.106*pout,h);
  V.nod=mix(V.nod,.017*cos(1.65*t)-.067*angry-.07*blush+.063*pout-.102*V.gy+.071*smile*bump((age-.45)/.27),h);
  V.tilt=mix(V.tilt,view.lean+.011*sin(t*1.9)+.112*wink+.057*smile+.086*blush-.105*pout-.067*love,h);
  V.ear=.021*sin(t*2.2)+.122*bump((age-.32)/.23)+.083*bump(((t+1.9)%5-2.2)/.22)+.04*love*sin(t*5)+.11*angry;
  if(spin&&!drag)view.yaw+=dt*.47;
  if(!auto&&((expression===1&&age>.61)||(expression===3&&age>3.31))){expression=0;updateUI()}
 }else V.tilt=view.lean;
 let moved=false;
 for(let key of ['yaw','pitch','scale']){
  let diff=view[key]-V[key];moved||=abs(diff)>.0007;V[key]=abs(diff)<.0007?view[key]:V[key]+diff*(drag?1:k)
 }
 render(V,weights);if(!paused||moved)schedule()
}
labels.forEach((label,i)=>{
 let e=document.createElement('button');e.type='button';e.title=(i+1)+' · '+label;
 e.innerHTML='<svg viewBox="0 0 24 24" stroke="currentColor" fill="none" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+icons[i]+'"/></svg>'+label;
 e.onclick=()=>select(i+1);$('choices').append(e)
});
for(let i=0;i<39;i++){
 let x=document.createElement('i'),size=5+13*(.5+.5*sin(i*189));
 x.style.cssText='left:'+((i*43.62+4)%100)+'%;top:'+((i*29.28+7)%100)+'%;width:'+size+'px;height:'+size+'px;opacity:'+(.45+.36*sin(i*91.1));$('stars').append(x)
}
$('strength').oninput=e=>{strength=+e.target.value/100;$('amount').textContent=e.target.value+'%';paused=false;updateUI();schedule()};
for(let id of ['portrait','front','side','close'])$(id).onclick=()=>lens(id);
$('pause').onclick=()=>{paused=!paused;updateUI();schedule()};
$('cycle').onclick=()=>{auto=!auto;if(auto)select(1,true);updateUI()};
$('neutral').onclick=()=>select(0);
$('light').onclick=()=>{V.night=document.body.classList.toggle('dark');updateUI();schedule()};
$('spin').onclick=()=>{spin=!spin;camera='';paused=false;updateUI();schedule()};
$('follow').onclick=()=>{follow=!follow;paused=false;updateUI();schedule()};
canvas.onpointerdown=e=>{drag=e;canvas.setPointerCapture(e.pointerId);spin=false;updateUI()};
canvas.onpointermove=e=>{
 if(drag){view.yaw+=(e.clientX-drag.clientX)*.006;view.pitch=cl(view.pitch-(e.clientY-drag.clientY)*.004,-.51,.52);camera='';drag=e;updateUI();schedule()}
 else pointer=[cl(e.offsetX*2/canvas.clientWidth-1,-1,1),cl(e.offsetY*2/canvas.clientHeight-1,-1,1)]
};
canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=()=>drag=null;canvas.onpointerleave=()=>pointer=[0,0];
canvas.ondblclick=()=>lens('front');
canvas.onwheel=e=>{e.preventDefault();view.scale=cl(view.scale*exp(-.0013*e.deltaY),.91,2.42);camera='';updateUI();schedule()};
for(let id of ['high','lite'])$(id).onclick=()=>{try{download(id==='lite');toast('已生成模型，请查看浏览器下载列表')}catch(e){toast(e.message,true);console.error(e)}};
window.onkeydown=e=>{if(e.ctrlKey||e.altKey||e.metaKey)return;
 if(/^[0-8]$/.test(e.key))select(+e.key);if(e.code==='KeyH'){document.body.classList.toggle('clean');schedule()}if(e.code==='KeyR')lens('front');if(e.code==='Space'&&e.target.tagName!=='BUTTON'){e.preventDefault();$('pause').click()}};
try{make();render=pipeline();paused=motionOff;updateUI();new ResizeObserver(schedule).observe(canvas);document.addEventListener('visibilitychange',schedule);schedule();toast('')}catch(e){toast(e.message,true);console.error(e)}
