const $=id=>document.getElementById(id),cv=$('cv');
const o={day:true,lamp:true,pc:false,curtain:true,wardrobe:false,eco:false,active:0};
// 交互只修改目标状态。动画按经过的时间前进，二次触发可沿原曲线反向播放。
const duration={pc:535,curtain:1370,lamp:510,day:1120,wardrobe:1050};
const phase={},state={},changedAt={};
for(const k in duration){state[k]=phase[k]=+o[k];changedAt[k]=0}
function advance(now){
 let inMotion=false;
 for(const k in duration){
  let target=+o[k],distance=target-phase[k];
  if(!distance)continue;
  let dt=max(0,now-changedAt[k]);changedAt[k]=max(changedAt[k],now);
  let step=min(.18,dt/duration[k]);
  phase[k]=abs(distance)<=step?target:phase[k]+Math.sign(distance)*step;
  let t=phase[k];state[k]=t*t*(3-2*t);
  inMotion ||= t!==target
 }
 return inMotion
}
function inDoorSwing(x,z,r=.235){
 return z>3.64-r && x>2.98-r && x<4.08+r
}
const views=[
 ['门口',1.205,1.51,3.85,2.325,.958,.858,1.099],
 ['电脑桌',1.317,1.538,1.241,.306,.949,.978,.792],
 ['床头',1.509,1.312,1.926,2.432,.82,.411,.906],
 ['窗边',1.624,1.524,2.714,4.694,1.293,1.333,1.03],
 ['衣柜',1.543,1.46,1.28,2.914,1.325,4.16,1.083],
 ['书架',1.609,1.243,2.629,.237,.951,2.145,1.139]
];
function canWalk(x,z,r=.235){
 if(x<r+.04||x>4.83-r||z<r+.038||z>4.106-r)return false;
 if((o.wardrobe||phase.wardrobe>0)&&inDoorSwing(x,z,r))return false;
 return !solids.some(([a,b,c,d])=>sq(x-clamp(x,a,c))+sq(z-clamp(z,b,d))<sq(r))
}
let render,keys={},drag=null,stick=[0,0],frameId=0,lastTick=0,timer,resetTime;
function dismissToast(){clearTimeout(timer);$('msg').className=''}
function toast(message,t=2400){clearTimeout(timer);$('msg').textContent=message;$('msg').className='visible';timer=setTimeout(()=>$('msg').className='',t)}
function draw(){if(!frameId)frameId=requestAnimationFrame(tick)}
function tick(now){
 frameId=0;const dt=min(.075,(now-lastTick)/1000);lastTick=now;
 let speed=(keys.ShiftLeft||keys.ShiftRight?2.15:1.32),v=+(keys.KeyW||keys.ArrowUp||0)-(keys.KeyS||keys.ArrowDown||0)+stick[1],
 u=+(keys.KeyD||keys.ArrowRight||0)-(keys.KeyA||keys.ArrowLeft||0)+stick[0],moving=u!==0||v!==0;
 if(moving){
  let m=speed*dt/max(1,hypot(u,v)),dx=m*(u*cos(o.yaw)+v*sin(o.yaw)),dz=m*(u*sin(o.yaw)-v*cos(o.yaw));
  for(let i=0;i<5;i++){if(canWalk(o.x+dx/5,o.z))o.x+=dx/5;if(canWalk(o.x,o.z+dz/5))o.z+=dz/5}
  o.y=mix(o.y,1.52,min(1,dt*5));freeView();draw()
 }
 let animating=advance(now);
 if(animating)draw();
 promptAction();
 try{render({...o,...state},!!(moving||drag||animating));$('loading').hidden=true}catch(e){fail(e)}
}
function fail(e){$('loading').hidden=true;$('fail').textContent='卧室加载失败\n'+e.message;$('fail').hidden=false;console.error(e)}
function freeView(){if(o.active!==-1){o.active=-1;paint()}}
function view(i){
 dismissToast();
 const [name,x,y,z,X,Y,Z,fov]=views[i];Object.assign(o,{x,y,z,yaw:atan2(X-x,z-Z),pitch:atan2(Y-y,hypot(X-x,Z-z)),fov,active:i});
 paint();draw()
}
const icons={
 day:'<circle cx="12" cy="12" r="4.3"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/>',
 night:'<path d="M20 15.4A9 9 0 0 1 8.6 4 9 9 0 1 0 20 15.4Z"/>',
 lamp:'<path d="M7.5 4h9L20 14H4zm4.5 10v6m-5 0h10m.5-6v3"/>',
 pc:'<path d="M4 17V5h16v12M2 18h20l-1 2H3z"/>',
 curtain:'<path d="M2 4h20M4 4v16h4l-1-6q3-4 3-10m10 0v16h-4l1-6q-3-4-3-10M4 14h3m10 0h3"/>',
 wardrobe:'<rect x="4" y="3" width="16" height="17" rx="1"/><path d="M12 3v17m-3-9v2m6-2v2M6 20v1m12-1v1"/>',
 eco:'<path d="M5.7 18.3C-1 5 13 8 20 3c1 13-4 19-14.3 15.3ZM3 21l12-11"/>'
};
const names={day:['白天','夜晚'],lamp:['灯光','灯光'],curtain:['窗帘','窗帘'],pc:['电脑 · 亮屏','电脑 · 待机'],wardrobe:['衣柜','衣柜'],eco:['省电','高清']};
const actions={pc:['关闭屏幕','唤醒电脑'],lamp:['关灯','开灯'],curtain:['合上窗帘','拉开窗帘'],wardrobe:['合上柜门','打开衣柜']};
function actionLabel(k){return actions[k][o[k]?0:1]}
function paint(){
 Array.from($('nav').children).forEach((b,i)=>{b.className=o.active===i?'on':'';b.setAttribute('aria-pressed',o.active===i)});
 for(let k in names){
  let b=$(k),n=names[k][o[k]?0:1];b.innerHTML='<svg viewBox="0 0 24 24">'+icons[k==='day'&&!o[k]?'night':k]+'</svg><span>'+n+'</span>';
  b.className=o[k]?'on':'';b.title=actions[k]?actionLabel(k):({day:'切换到'+(o.day?'夜晚':'白天'),curtain:o.curtain?'合上窗帘':'拉开窗帘',lamp:o.lamp?'关灯':'开灯',pc:o.pc?'关闭屏幕':'唤醒屏幕',eco:o.eco?'恢复高清':'开启省电模式'})[k];
  b.setAttribute('aria-label',b.title);b.setAttribute('aria-pressed',o[k])
 }
}
function toggle(k){
 if(k==='wardrobe'&&!o.wardrobe&&inDoorSwing(o.x,o.z)){
  toast('这里是柜门打开的位置，后退一步再试',2000);return
 }
 o[k]=!o[k];changedAt[k]=performance.now();paint();draw();
 if(k===focusItem()){dismissToast();return}
 let copy={day:['切换至白天','夜色渐深'],lamp:['开灯','关灯'],pc:['正在唤醒电脑','屏幕进入待机'],curtain:['拉开窗帘','合上窗帘'],wardrobe:['打开衣柜','合上柜门'],eco:['省电模式','高清模式']};
 toast(copy[k][o[k]?0:1],k==='eco'?1150:840)
}
function focusItem(){
 const preset=[null,'pc','lamp','curtain','wardrobe',null][o.active];
 if(preset)return preset;
 // 根据视线和可操作距离挑选物品，书桌和床头灯相邻时也能独立操作。
 const fx=sin(o.yaw)*cos(o.pitch),fy=sin(o.pitch),fz=-cos(o.yaw)*cos(o.pitch);
 const candidates=[
  ['pc',.19,.972,.938,2.21],['lamp',1.718,.88,.254,2.07],
  ['wardrobe',clamp(o.x,3.01,4.04),1.32,4.18,2.45],
  ['curtain',4.889,1.39,clamp(o.z,.425,3.93),2.29]
 ];
 let top=null,best=.44;
 for(let [k,x,y,z,reach] of candidates){
  const dx=x-o.x,dy=y-o.y,dz=z-o.z,d=hypot(dx,dz);
  if(d>reach)continue;
  const align=(fx*dx+fy*dy+fz*dz)/hypot(dx,dy,dz);
  let score=align-.155*d/reach;
  if(score>best){top=k;best=score}
 }
 return top
}
function promptAction(){
 const k=focusItem(),el=$('interact');
 const moving=k&&state[k]!==+o[k];
 const signature=k?k+o[k]+(moving?'moving':''):'';
 if(el.dataset.item===signature)return;
 el.dataset.item=signature;el.hidden=!k;
 if(k){
  const descriptions={pc:['正在唤醒','正在待机'],lamp:['正在亮灯','正在熄灯'],curtain:['正在拉开','正在合拢'],wardrobe:['柜门开启中','柜门关闭中']};
  el.querySelector('span').textContent=moving?'反向操作 · '+descriptions[k][o[k]?0:1]:actionLabel(k)
 }
}
function nearby(){
 let k=focusItem();if(k)toggle(k);else toast('靠近并面向电脑、灯、衣柜或窗帘，看到提示后按 F')
}
function stop(){keys={};drag=null;stick=[0,0];$('stick').firstElementChild.style.transform='none';draw()}
function controls(){
 for(let k in names){let b=document.createElement('button');b.id=k;b.onclick=()=>toggle(k);$('tools').append(b)}
 views.forEach(([name],i)=>{let b=document.createElement('button');b.innerHTML='<span>'+(i+1)+'</span>'+name;b.onclick=()=>view(i);$('nav').append(b)});
 const hide=()=>document.body.classList.toggle('clean');
 $('interact').onclick=nearby;$('restore').onclick=hide;$('help').onclick=()=>{stop();$('guide').showModal()};$('go').onclick=()=>$('guide').close();
 addEventListener('keydown',e=>{
  if(e.ctrlKey||e.metaKey||e.altKey||$('guide').open)return;
  if(e.code.startsWith('Arrow'))e.preventDefault();if(e.repeat)return;
  keys[e.code]=true;
  if(/^Digit[1-6]$/.test(e.code))view(+e.code.slice(-1)-1);
  if(e.code==='KeyH')hide();if(e.code==='Escape')document.body.classList.remove('clean');
  if(e.code==='KeyT')toggle('day');if(e.code==='KeyP')toggle('eco');
  if(e.code==='KeyR')view(0);if(e.code==='KeyF')nearby();draw()
 });
 addEventListener('keyup',e=>{delete keys[e.code];draw()});
 addEventListener('blur',stop);addEventListener('resize',draw);
 cv.onpointerdown=e=>{cv.setPointerCapture(e.pointerId);drag=e};
 cv.onpointermove=e=>{
  if(!drag||drag.pointerId!==e.pointerId)return;
  let s=1.9*o.fov/max(innerHeight,410);o.yaw+=(e.clientX-drag.clientX)*s;o.pitch=clamp(o.pitch-(e.clientY-drag.clientY)*s,-1.43,1.41);drag=e;freeView();draw()
 };
 cv.onpointerup=cv.onpointercancel=cv.onlostpointercapture=()=>{drag=null;draw()};
 cv.onwheel=e=>{e.preventDefault();o.fov=clamp(o.fov+Math.sign(e.deltaY)*.066,.41,1.38);draw()};
 let bar=$('stick');
 function tilt(e){
  if(!bar.hasPointerCapture(e.pointerId))return;let r=bar.getBoundingClientRect(),u=(e.clientX-r.left-r.width*.5)/28,v=(e.clientY-r.top-r.height*.5)/28,d=max(1,hypot(u,v));
  stick=[u/d,-v/d];bar.firstElementChild.style.transform='translate('+u/d*28+'px,'+v/d*28+'px)';draw()
 }
 bar.onpointerdown=e=>{bar.setPointerCapture(e.pointerId);tilt(e)};bar.onpointermove=tilt;bar.onlostpointercapture=()=>{stick=[0,0];bar.firstElementChild.style.transform='none';draw()};
 view(0);toast(matchMedia('(pointer:coarse)').matches?'拖动环顾　·　左下角摇杆移动':'拖动环顾　·　W A S D 走动　·　滚轮拉近　·　H 隐藏菜单',6800)
}
function init(){
 try{
  shell();makeBed();desk();curtain();endPiece('done');
  render=graphics(cv);controls()
 }catch(e){fail(e)}
}
cv.addEventListener('webglcontextlost',e=>{e.preventDefault();fail(Error('图形设备连接已中断，按 F5 刷新后重试。'))});
requestAnimationFrame(()=>requestAnimationFrame(init));
