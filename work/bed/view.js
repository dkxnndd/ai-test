let avatar=null,running=false,loading=false,paused=false,rest=false,clock=0,waveAt=-8,turnAt=-8,mode=0,yaw=0,pitch=0,zoom=1,panX=0,panY=0,tipTimer,prev=0,refurl='',scale=1,px=0,py=0;
function say(msg,stay=false){clearTimeout(tipTimer);$('status').hidden=!msg;$('status').textContent=msg;if(!stay)tipTimer=setTimeout(()=>$('status').hidden=true,4600)}
function reset(i=mode){mode=i;panX=panY=yaw=pitch=0;zoom=1;[...$('views').children].forEach((b,j)=>b.classList.toggle('on',j===i));schedule()}
function studyClip(o,time){
 const t=cl(time,0,o.clip.duration);
 for(let tr of o.clip.tracks){
  const {times,values,node,size,key}=tr;let k=1;
  while(k<times.length-1&&times[k]<t)k++;
  let a=cl((t-times[k-1])/(times[k]-times[k-1]||1),0,1),v=[];
  for(let i=0;i<size;i++){let r=values[(k-1)*size+i];v.push(r+(values[k*size+i]-r)*a)}
  if(key==='rotation')node.local=trs({...node,rotation:v.map(x=>x/(hypot(...v)||1))});
  if(key==='weights'){node.clipWeights={};v.forEach((x,j)=>node.clipWeights['target'+j]=x)}
 }
 for(let n of o.order)n.m=mm(o.nodes[n.parent]?.m||o.root,n.local);
}
function pose(o,t){
 const h=t-waveAt,b=t-turnAt,w=rest?0:smooth(h/.78)*smooth((3.3-h)/.75),turn=smooth(b/.48)*smooth((3.65-b)/.6)*cos((b-.8)*1.35),breathe=sin(2.12*t);
 for(const n of o.order){
  const m=mm(o.nodes[n.parent]?.m||o.root,n.local),r=n.role; n.m=m;
  if(rest||!r)continue;
  let z=0,y=0,x=0,aim;
  if(r==='head'||r==='neck'){
   const k=r==='head'?.72:.28;
   y=k*(.52*turn+.044*sin(.95*t));x=k*(.019*breathe+.119*exp(-(((h-.412)/.2)**2)));z=k*(.024*sin(t*1.2)-.087*w)
  }else if(r==='spine'||r==='chest'){x=.008*breathe;z=.006*sin(t*1.23)+.017*w}
  else if(/^(left|right)(UpperArm|LowerArm)$/.test(r)){
   const side=r.startsWith('right')?'right':'left',isUpper=r.endsWith('UpperArm'),end=o.nodes[o.bones[side+(isUpper?'LowerArm':'Hand')]],k=side==='right'?w:0;
   const upper=o.nodes[o.bones[side+'UpperArm']],sign=Math.sign((upper?.base[12]??0)-o.center[0])||(side==='right'?-1:1);
   if(end){
    const dir=mm(m,end.local),dy=dir[13]-m[13],dx=dir[12]-m[12];
    if(hypot(dx,dy)>.015*o.height){
     const goal=isUpper?-1.307+.013*breathe+k*.72:-1.448+k*(2.93+.115*sin(9*h));
     const dz=dir[14]-m[14],d=hypot(dx,dy,dz),src=[dx/d,dy/d,dz/d],forward=(isUpper?.13:.1)+k*(isUpper?.32:.14),f=Math.sqrt(1-forward*forward),dest=[sign*f*cos(goal),f*sin(goal),forward];
     let [a,b,c]=src,[l,q,s]=dest,vx=b*s-c*q,vy=c*l-a*s,vz=a*q-b*l,dot=a*l+b*q+c*s;
     if(dot>-.99999){const h=1/Math.sqrt(2*(1+dot));aim=trs({rotation:[vx*h,vy*h,vz*h,.5/h]})}
     else z=PI
    }
   }
  }else if(r==='rightHand'){z=w*.36*sin((h-.7)*9);y=-w*.34}
  if(aim||x||y||z){
   n.m=aim?mm(aim,m):mm(mm(rot(1,y),rot(0,x)),mm(rot(2,z),m));n.m.set(m.subarray(12),12)
  }
 }
 o.palette();
 const blink=rest?0:max(0,1-Math.abs((t+1.12)%4.87-2.44)*8),joy=.57*w;
 const both=o.hasBlink?0:blink;return {blink,blinkleft:both,blinkright:both,blink_l:both,blink_r:both,joy,happy:joy,a:w*.24*(.5+.5*sin(h*12)),aa:w*.24*(.5+.5*sin(h*12))}
}
function render(t){
 running=false;if(!avatar||document.hidden)return;
 if(!paused&&!rest&&t>prev&&t-prev<30){schedule();return}
 if(!paused&&!rest)clock+=min(.09,(t-prev)*.001);prev=t;
 const o=avatar,ratio=min(window.devicePixelRatio||1,1.65,2048/max(cv.clientWidth,cv.clientHeight)),width=max(1,Math.round(cv.clientWidth*ratio)),height=max(1,Math.round(cv.clientHeight*ratio));
 if(cv.width!==width||cv.height!==height){cv.width=width;cv.height=height}
 const aspect=width/height,A=cos(yaw),B=sin(yaw),C=cos(pitch),D=sin(pitch);
 const framing=[1.28,.69,.39][mode],size=o.height*max(framing,(mode===0?(rest?(o.hi[0]-o.lo[0])/o.height*1.12:.56):mode===1?.55:.33)/aspect)/zoom;
 const focus=mode===0?.495:mode===1?o.face-.16:o.face-.015;
 const view=new Float32Array([A,-B*D,B*C,0,0,C,D,0,-B,-A*D,A*C,0,0,0,0,1]);
 let mo=mm(view,trs({translation:[-o.center[0],-o.lo[1]-focus*o.height,-o.center[2]]}));mo[12]+=panX*size;mo[13]+=panY*size;
 const proj=I();proj[0]=2/(size*aspect);proj[5]=2/size;proj[10]=-.24/o.height;proj[11]=-.16/size;
 $('greet').hidden=rest||clock-waveAt<.39||clock-waveAt>3.05;
 $('shadow').hidden=mode!==0||zoom!==1||panX!==0||panY!==0||Math.abs(pitch)>.1||size>1.29*o.height;
 let fx={};
 if(o.clip){studyClip(o,clock-waveAt);$('greet').hidden=true;$('hello').classList.toggle('on',clock-waveAt<o.clip.duration)}
 else fx=pose(o,clock);
 draw(o,mm(proj,mo),[B*C,D,A*C],fx);
 if(!paused&&!rest&&(o.bones.head!=null||o.clip&&clock-waveAt<o.clip.duration))schedule()
}
function schedule(){if(!running&&avatar){running=true;requestAnimationFrame(render)}}
$('hello').onclick=()=>{waveAt=clock;paused=false;schedule()};
for(let [button,index] of [['warm',0],['hearts',1]])$(button).onclick=()=>{
 avatar.variant=avatar.variant===index?-1:index;updateButtons();schedule()
};
function updateButtons(){
 $('study').hidden=!avatar?.clip;
 $('warm').classList.toggle('on',avatar?.variant===0);$('hearts').classList.toggle('on',avatar?.variant===1);
 $('rest').classList.toggle('on',rest);$('play').textContent=paused?'继续':'暂停';
 $('actions').hidden=avatar?.bones.head==null;$('wave').hidden=avatar?.bones.rightUpperArm==null||avatar?.bones.rightLowerArm==null;
}
async function openModel(f){
 if(!f||loading)return;
 if(!/\.(vrm|glb)$/i.test(f.name))return say(/\.vroid$/i.test(f.name)?'请在 VRoid Studio 里导出 VRM，再用这里打开。':'请先解压缩，选择 .vrm 或 .glb 模型。');
 if(!g)return say('请开启浏览器图形加速，再用 Edge 或 Chrome 打开。',true);
 if(f.size>150*1024*1024)return say('单个模型请控制在 150 MB 以内。');
 loading=true;say('正在读取骨骼和贴图…',true);
 let next;
 try{
  u??=makeProgram();next=read(await f.arrayBuffer());await prepare(next);
  avatar?.dispose();avatar=next;avatar.hasBlink=avatar.items.some(q=>q.effects.blink);clock=0;waveAt=turnAt=-8;rest=false;paused=matchMedia('(prefers-reduced-motion: reduce)').matches;
  $('bar').hidden=$('replace').hidden=$('info').hidden=false;$('welcome').hidden=true;$('tip').hidden=true;
  $('info').textContent=f.name+'　·　'+next.kind+'　·　'+Math.round(next.tris).toLocaleString('zh-CN')+' 三角面　·　'+(next.clip?'胸像动画':next.bones.head==null?'静态查看':Object.keys(next.bones).length+' 个人形骨骼节点');
  updateButtons();reset(0);say('')
 }catch(e){next?.dispose?.();console.warn(e);say(/^[\u4e00-\u9fff]/.test(e.message)?e.message:'无法打开模型，请检查它是否完整、未压缩且包含贴图。')}
 finally{loading=false}
}
function movePhoto(){ $('photo').style.transform='translate('+px+'px,'+py+'px) scale('+scale+')'}
function fit(){px=py=0;scale=1;movePhoto()}
function openRef(f){
 if(!f)return;if(!/\.(png|webp|jpe?g)$/i.test(f.name))return say('参考图支持 JPG、PNG 或 WebP。');
 if(refurl)URL.revokeObjectURL(refurl);refurl=URL.createObjectURL(f);
 $('photo').onerror=()=>{$('panel').hidden=true;say('无法读取这张图片。')};
 $('photo').onload=()=>{fit();$('panel').hidden=false;$('compare').textContent='换参考图';schedule()};
 $('photo').src=refurl
}
$('close').onclick=()=>{$('panel').hidden=true;$('compare').textContent='＋ 参考图';schedule()};
$('fit').onclick=fit;$('photo').ondblclick=fit;
$('compare').onclick=()=>$('ref').click();$('open').onclick=$('replace').onclick=()=>$('model').click();
$('model').onchange=e=>{openModel(e.target.files[0]);e.target.value=''};
$('ref').onchange=e=>{openRef(e.target.files[0]);e.target.value=''};
window.ondragover=e=>{e.preventDefault();document.body.classList.add('drag')};
window.ondragleave=e=>{if(!e.relatedTarget)document.body.classList.remove('drag')};
window.ondrop=e=>{
 e.preventDefault();document.body.classList.remove('drag');let files=[...e.dataTransfer.files],im=files.find(f=>/\.(jpe?g|png|webp)$/i.test(f.name)),m=files.find(f=>f!==im);
 openRef(im);openModel(m)
};
for(let el of [cv,$('photo')]){
 let drag;el.onpointerdown=e=>{drag=e;el.setPointerCapture(e.pointerId)};
 el.onpointermove=e=>{if(!drag)return;let x=e.clientX-drag.clientX,y=e.clientY-drag.clientY;drag=e;
 if(el===cv){if(e.buttons===2||e.shiftKey){panX+=x/cv.clientHeight;panY-=y/cv.clientHeight}else{yaw-=x*.009;pitch=cl(pitch+y*.007,-1.35,1.35)}schedule()}else{px+=x;py+=y;movePhoto()}};
 el.onpointercancel=el.onlostpointercapture=el.onpointerup=()=>drag=null;
 el.oncontextmenu=e=>e.preventDefault();
 el.onwheel=e=>{e.preventDefault();let factor=exp(-cl(e.deltaY,-150,150)*.0016);if(el===cv){zoom=cl(zoom*factor,.34,6);schedule()}else{scale=cl(scale*factor,1,9);movePhoto()}}
}
cv.ondblclick=()=>reset();[...$('views').children].slice(0,3).forEach((b,i)=>b.onclick=()=>reset(i));
$('side').onclick=()=>{yaw=Math.abs(yaw-PI/2)<.01?0:PI/2;pitch=0;schedule()};
$('light').onclick=()=>{$('light').textContent=document.body.classList.toggle('night')?'日光':'夜景';schedule()};
$('rest').onclick=()=>{rest=!rest;waveAt=turnAt=-9;updateButtons();schedule()};
$('play').onclick=()=>{paused=!paused;rest=false;updateButtons();schedule()};
$('wave').onclick=()=>{rest=paused=false;waveAt=clock;$('greet').textContent=new Date().getHours()<18?'你好呀！':'晚上好！';updateButtons();schedule()};
$('look').onclick=()=>{rest=paused=false;turnAt=clock;updateButtons();schedule()};
window.onkeydown=e=>{if(e.key.toLowerCase()==='f'&&avatar&&!$('wave').hidden){$('wave').click()}if(e.key.toLowerCase()==='r')reset(0)};
new ResizeObserver(schedule).observe($('stage'));document.addEventListener('visibilitychange',schedule);
if(!g)say('需要支持 WebGL 2 的浏览器，请在 Edge 或 Chrome 中开启图形加速。',true);
