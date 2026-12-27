const $=id=>document.getElementById(id),canvas=$('cv'),ease=t=>sq(clamp(t))*(3-2*clamp(t));
const preset=[[1.318,1.062,.061],[.845,2.34,.051],[1.537,.531,.006]];
const o={clock:0,ht:1.014,y:1.309,yaw:0,el:.061,night:false,blink:0,smile:0,eco:false,matrices:new Float32Array(12*16),follow:true,paused:false,head:0,greeting:-10};
let target=preset[0].slice(),choice=0,startYaw=0,baseYaw=0,drag=null,show,last=0,asyncId=0,tilt=0,forceLook=0;
const frames=[];
function bind(i,parent,pivot,rx=0,ry=0,rz=0,delta=[0,0,0]){
 let save=frame;frame=frames[parent]||frame;
 const at=plus(loc(pivot),delta);
 group(0,0,0,ry,()=>{
  frame[3]=sub(at,dir(pivot));frames[i]=frame;
  for(let b=0;b<4;b++)o.matrices.set([...frame[b],b===3?1:0],16*i+4*b)
 },rx,rz);frame=save
}
function animate(dt){
 const t=o.clock,cycle=t%6.35,g=t-o.greeting,w=ease(g/.7)*ease((3.34-g)/.62);
 let breath=sin(t*2.22),sway=sin(t*1.28),nod=sin(t*1.67);
 const look=forceLook!==0?forceLook:o.follow?clamp(sin(o.yaw)*1.13,-.57,.57):0;
 o.head=mix(o.head,look,1-exp(-dt*5.5));
 o.blink=max(bell((cycle-2.7)/.074),bell((cycle-5.9)/.068),bell((g-.411)/.065));
 o.smile=ease((g-.48)/.21)*ease((2.82-g)/.36)*(.6+.4*sq(sin(g*8.2)));
 let roll=.018*sway+.092*w,headYaw=o.head+.035*sin(t*.93),
 headPitch=.019*nod+.094*bell((g-.44)/.234)-(o.follow?.34*o.el:0);
 bind(0,-1,[0,0,0]);bind(1,0,[0,.981,0],breath*.012,.021*sway,.012*sway-.031*w,[0,.0032*breath,0]);
 bind(2,1,[0,1.383,.008],headPitch,headYaw,roll);
 bind(3,1,[0,1.431,-.03],.009*nod,.26*headYaw,.38*roll);
 for(const s of [-1,1]){
  const i=s<0?4:7,a=s<0?w:0;
  bind(i,1,[.188*s,1.294,.004],-.18*a+.019*nod,0,s*(.006+.022*sway+.646*a));
  bind(i+1,i,[.267*s,1.034,.016],-2.51*a-.076-.016*breath,.13*a,-.05*s-.69*a);
  bind(i+2,i+1,[.305*s,.787,.066],-.124*a,-.04*a+s*(.67*(1-a)-.072),a*(.04+.31*sin((g-.8)*10.2)));
  bind(s<0?10:11,2,[.084*s,1.621,-.014],.042*sin(t*2.8),.013*nod,s*(.03+.024*sin(t*1.5)+.16*bell((cycle-3.264-.07*s)/.117)+.095*w))
 }
 $('speech').hidden=!(g>.34&&g<3.12);
}
function tick(t){
 asyncId=0;let dt=last?min((t-last)/1000,.1):.016;
 if(!o.paused&&!drag&&last&&dt<(o.eco?1/19:1/38)){request();return}
 last=t;
 if(!o.paused)o.clock+=dt;
 const blend=1-exp(-dt*11);
 o.y=mix(o.y,target[0],blend);o.ht=mix(o.ht,target[1],blend);o.el=mix(o.el,target[2],blend);
 animate(dt);show(o);
 $('loading').hidden=true;
 if(!o.paused||abs(o.y-target[0])+abs(o.ht-target[1])+abs(o.el-target[2])>.0005)request()
}
function request(){if(!asyncId)asyncId=requestAnimationFrame(tick)}
function update(){
 Array.from($('views').children).forEach((b,i)=>b.setAttribute('aria-pressed',choice===i));
 for(let k of ['night','follow','paused','eco'])$(k).setAttribute('aria-pressed',o[k]);
 $('paused').textContent=o.paused?'继续':'暂停';$('night').textContent=o.night?'日光':'夜色';$('follow').textContent=o.follow?'视线跟随':'自由观察';
 $('eco').textContent=o.eco?'省电':'高清';request()
}
function camera(i,straight=true){choice=i;target=preset[i].slice();if(straight){o.yaw=0;forceLook=0}update()}
function greet(){if(o.clock-o.greeting<3.36&&!o.paused)return;o.paused=false;o.greeting=o.clock;forceLook=0;update()}
function turn(s){forceLook=s*.56;o.follow=false;o.paused=false;update()}
function toggle(k){o[k]=!o[k];if(k==='follow'){forceLook=0;o.paused=false}update()}
function reset(){camera(0);o.night=false;o.follow=true;o.paused=false;o.greeting=-5;update()}
function zoom(add){
 let next=clamp(target[1]*Math.exp(add),.43,2.53);
 if(next>1.28)target[0]=mix(target[0],.876,.28);
 if(next<1.28&&target[0]<1.26)target[0]=mix(target[0],1.36,.29);
 target[1]=next;choice=-1;update()
}
function init(){
 model();show=studio(canvas);
 for(let [i,b] of Array.from($('views').children).entries())b.onclick=()=>camera(i);
 for(let k of ['night','follow','paused','eco'])$(k).onclick=()=>toggle(k);
 $('hello').onclick=greet;$('reset').onclick=reset;
 $('left').onclick=()=>turn(-1);$('right').onclick=()=>turn(1);$('center').onclick=()=>turn(0);
 canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);drag=e};
 canvas.onpointermove=e=>{
  if(!drag||e.pointerId!==drag.pointerId)return;
  o.yaw-=(e.clientX-drag.clientX)*.008;target[2]=clamp(target[2]+(e.clientY-drag.clientY)*.004,-.27,.5);
  if(o.follow)forceLook=0;drag=e;request()
 };
 canvas.onpointercancel=canvas.onlostpointercapture=canvas.onpointerup=()=>{drag=null;request()};
 canvas.onwheel=e=>{e.preventDefault();zoom(Math.sign(e.deltaY)*.086)};
 addEventListener('keydown',e=>{
  if(e.ctrlKey||e.metaKey||e.altKey)return;
  if(e.code==='KeyF'||e.code==='Space'){e.preventDefault();if(!e.repeat)greet()}
  if(e.code==='KeyR')reset();
  if(e.code==='KeyH')document.body.classList.toggle('clean');
  if(e.code==='ArrowLeft'||e.code==='ArrowRight'){o.yaw+=e.code==='ArrowLeft'?-.16:.16;request()}
  if(e.code==='ArrowUp'||e.code==='ArrowDown')zoom(e.code==='ArrowUp'?-.12:.12);
  if(/^Digit[1-3]$/.test(e.code))camera(+e.code.slice(-1)-1)
 });
 addEventListener('resize',request);document.addEventListener('visibilitychange',()=>{if(!document.hidden){last=0;request()}});
 update()
}
try{init()}catch(e){$('loading').textContent=e.message;console.error(e)}
