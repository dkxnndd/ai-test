const titles=['自然','打招呼','眨眼','微笑','转头','嘟嘴','生气','调皮','脸红','热恋'];
const icons=['M3 10Q6 6 9 10M15 10Q18 6 21 10M10 16Q12 18 14 16','M5 15L3 10Q3 8 5 9L8 12L6 5Q7 3 8 5L11 11L10 3Q11 1 12 3L14 10L14 4Q15 2 16 4L17 11L18 7Q19 5 20 7L20 15Q19 21 13 21Q8 21 5 15','M2 10Q6 15 10 10M14 10Q18 15 22 10M5 12L4 14M19 12L20 14','M3 10Q6 5 9 10M15 10Q18 5 21 10M6 14Q12 22 18 14','M4 8Q11 1 20 8V3M20 8H15M20 16Q11 23 4 16V21M4 16H9','M4 9H8M16 9H20M10 13Q15 14 11 16Q15 17 10 18','M3 6L9 9M21 6L15 9M7 18Q12 12 17 18M6 10V11M18 10V11','M3 7L9 10L3 12M17 8V11M7 15Q12 19 17 14M14 16Q14 23 10 18','M5 7V9M19 7V9M9 15Q12 18 15 15M3 12L2 15M6 12L5 15M19 12L18 15M22 12L21 15','M12 20C-9 8 7-1 12 8C17-1 33 8 12 20Z'];
let o,t=0,last=0,start=-10,action=0,paused=false,spin=false,auto=false,tracking=false,follow=[0,0],fX=0,fY=0;
let yaw=-.16,pitch=0,zoom=1,mode=1,drag=null,angle=yaw,tilt=0;
let freeHair=true;
const trailing=new Map();
function settle(key,aim,omega,dt){
 let q=trailing.get(key);
 if(!q){q={position:aim,speed:0};trailing.set(key,q)}
 const n=max(1,Math.ceil(dt*110)),h=dt/n;
 for(let k=0;k<n;k++){
   q.speed+=(omega*omega*(aim-q.position)-1.34*omega*q.speed)*h;
   q.position+=h*q.speed
 }
 return q.position
}
let ex={},next=5,blinkAt=2.6,previousBlink=-1,earDelay=0;
const bell=(x,h)=>exp(-((x/h)**2)),swing=(x,l)=>smooth(x/.38)*smooth((l-x)/.62),buttons=[];
function toggle(k,value){$(k).classList.toggle('on',value);$(k).setAttribute('aria-pressed',value)}
function pause(flag){paused=flag;$('still').textContent=flag?'继续':'暂停'}
function select(i,manual=true){
 action=i;start=t;next=t+4.5;
 if(manual){auto=false;toggle('auto',false);pause(false)}
 buttons.forEach((b,k)=>{b.classList.toggle('on',i===k);b.setAttribute('aria-pressed',i===k)})
}
titles.forEach((label,i)=>{let b=document.createElement('button');b.innerHTML='<svg viewBox="0 0 24 24"><path d="'+icons[i]+'"/></svg>'+label;b.onclick=()=>select(i);buttons.push(b);$('poses').append(b)});
function pose(dt){
 let age=t-start,k=action,breath=sin(2.01*t+.12*sin(.9*t)),sway=sin(1.12*t);
 if(auto&&t>=next){select((action+1)%10,false);age=0;k=action}
 if(!auto&&((k===2&&age>.42)||(k===4&&age>3.7)||(k===1&&age>3.85))){select(0,false);k=0}
 if(t>blinkAt){previousBlink=t;blinkAt=t+2.65+1.02*(sin(t*3)+1)}
 const fade=1-exp(-11*dt),eyeSpeed=1-exp(-17*dt);
 fX+=((tracking?follow[0]:.22*sin(t*.76)+.13*sin(t*2.2))-fX)*eyeSpeed;
 fY+=((tracking?follow[1]:.12*cos(t*.9))-fY)*eyeSpeed;
 const blink=x=>smooth(x/.077)*smooth((.216-x)/.108);
 let shut=k===2?blink(age):blink(t-previousBlink);
 const wave=k===1?smooth(age/.78)*smooth((3.75-age)/.82):0;
 const turnInput=k===4?swing(age,3.65)*cos((age-.78)*1.48):0;
 const turn=settle('turn',turnInput,13,dt),waveSoft=settle('greeting',wave,15,dt);
 for(let i=0;i<10;i++)ex[i]=((ex[i]||0)*(1-fade)+(k===i?fade:0));
 let happy=ex[3],pout=ex[5],annoyed=ex[6],wink=ex[7],shy=ex[8],love=ex[9];
 let smile=cl(.50+.037*breath+.66*happy+.31*wave+.57*wink+.43*love-.5*pout-.54*annoyed,0,1);
 let move=.46*turn+.048*sin(.94*t)+.18*settle('look',fX,6,dt)+.12*pout-.19*shy-.1*waveSoft;
 const focusX=.04*sin(1.52*t)+.025*sin(2.8*t)+.105*turnInput+.13*fX-.052*turn;
 const nod=.02*breath+.064*shy-.11*annoyed+.1*fY+.135*bell(age-.44,.18)*ex[1];
 const lean=-.06+.032*sin(t*1.17)+.11*wink-.1*pout-.055*wave+.065*happy+.072*shy;
 earDelay+=(move-earDelay)*(1-exp(-dt*4.6));
 let lag=cl(earDelay-move,-.23,.23);
 for(const n of o.order){
  const m=mm(o.nodes[n.parent]?.m||o.root,n.local),r=n.role;n.m=m;
  let x=0,y=0,z=0,aim=null;
  if(r==='hips'){m[12]+=.0065*sway;m[13]+=.002*breath}
  if(r==='head'||r==='neck'){let q=r==='head'?.69:.31;y=q*move;x=q*nod;z=q*lean}
  else if(r==='leftEye'||r==='rightEye'){y=focusX;x=.089*fY-.009+.067*shy}
  else if(r==='spine'||r==='chest'||r==='upperChest'){x=.012*breath+.016*wave;z=.009*sway+.016*wave;y=.03*turn+.011*sin(.82*t)}
  else if(r==='leftShoulder'||r==='rightShoulder'){z=(r==='rightShoulder'?-1:1)*(.012*breath+(r==='rightShoulder'?.099*wave:0))}
  else if(r&&/^(left|right)(UpperArm|LowerArm)$/.test(r)){
    const side=r.startsWith('right')?'right':'left',up=r.endsWith('UpperArm'),end=o.nodes[o.bones[side+(up?'LowerArm':'Hand')]],w=side==='right'?waveSoft:0;
    const upper=o.nodes[o.bones[side+'UpperArm']],sign=Math.sign(upper.base[12]-o.center[0]);
    const dir=mm(m,end.local),dx=dir[12]-m[12],dy=dir[13]-m[13],dz=dir[14]-m[14],d=hypot(dx,dy,dz);
    const theta=up?-1.30+.017*breath+w*.89:-1.49+.021*sin(t*1.84)+w*(3.02+.22*sin(7.95*age));
    const forward=(up?.044:.22)+w*(up?.39:.04)+.03*sign*sway,F=Math.sqrt(1-forward*forward);
    const a=dx/d,b=dy/d,c=dz/d,l=sign*F*cos(theta),q=F*sin(theta),s=forward;
    let dot=a*l+b*q+c*s;
    if(dot>-.9999){let h=1/Math.sqrt(2*(1+dot));aim=trs({rotation:[(b*s-c*q)*h,(c*l-a*s)*h,(a*q-b*l)*h,.5/h]})}else z=PI
  }else if(r==='rightHand'){z=wave*.27*sin(7.95*age-.47);y=-wave*.78}
  else if(r&&/Thumb|Index|Middle|Ring|Little/.test(r)){let side=r.startsWith('right')?-1:1;z=side*(r.includes('Thumb')?.065:.155)*(1-(side<0?wave:0));if(side<0&&r.includes('Proximal'))z+=wave*(r.includes('Index')?.085:r.includes('Ring')?-.051:r.includes('Little')?-.145:0)}
  else if(n.name?.startsWith('Silk_')){
   const [_,group,index]=n.name.split('_'),depth=+index;
   const front=group.startsWith('Side'),side=front?(group==='Side0'?-1:1):Number(group.at(-1))-1;
   const strength=[.46,.34,.16,.04,0][depth];
   const follow=settle(n.name,move,12-depth*1.8,dt);
   const drift=freeHair?cl(follow-move,-.18,.18):0;
   const bias=freeHair?sin(1.85*t+side*.72-depth*.63)*(.009+.002*depth):0;
   // Distribute counter-rotation down the chain to keep the ends with the torso.
   y=strength*(-move*(front?.85:.72)+drift*1.22);
   z=strength*(-lean*.78+(front?-.19:.26)*drift)+bias;
   x=strength*(-nod*.81+side*move*(front?-.47:-.60))+.46*bias;
  }
  else if(n.name?.startsWith('HairJoint-')){
    const root=n.parent===o.bones.head;
    if(root){z=.016*breath+.15*lag+.027*wave*sin(4*t);y=.58*lag;x=.012*sin(t*1.27)}
    else{z=.015*sin(2.25*t+n.i*.17)+.23*lag;y=.42*lag}
  }else if(n.name?.includes('Skirt')&&!n.name.endsWith('end')){z=.007*cos(t*1.22);x=.006*sin(.81*t)}
  if(aim||x||y||z){n.m=aim?mm(aim,m):mm(mm(rot(1,y),rot(0,x)),mm(rot(2,z),m));n.m.set(m.subarray(12),12)}
 }
 o.palette();
 const close=shut*(1-.6*wink);
 return {T12:close,T16:wink*(1-close),T15:(.052+.245*happy+.12*wave)*(1-close)*(1-wink)*(1-annoyed),T11:annoyed*.83*(1-close),T18:(pout*.28+shy*.32)*(1-close),T19:love*.13*(1-close),
 T5:annoyed*.89,T6:smile*.48,T8:shy*.46+pout*.67,T9:wink*.61,
 T25:smile,T26:.43*happy+.28*wink+.06*love,T23:.74*annoyed,T28:.12*love,T31:.52*pout,T27:.28*pout,T29:wave*(.26+.15*sin(age*13)),
 warm:cl(shy+.51*love+.13*pout,0,1),heart:love}
}
function reset(i){
 mode=i;zoom=1;angle=i===3?1.43:i===1?-.16:0;tilt=0;spin=false;toggle('spin',false);
 [...$('angles').children].slice(0,4).forEach((e,k)=>e.classList.toggle('on',k===i))
}
function render(now){
 const dt=last?min(.09,(now-last)*.001):.017;last=now;
 const small=innerWidth<=680,clean=document.body.classList.contains('clean');
 const scale=min(devicePixelRatio*1.3,1.75,2100/max(innerWidth,innerHeight));
 let width=Math.round(cv.clientWidth*scale),height=Math.round(cv.clientHeight*scale);
 if(cv.width!==width||cv.height!==height){cv.width=width;cv.height=height}
 if(!paused){t+=dt;if(spin)angle+=.41*dt}
 yaw+=(angle-yaw)*(1-exp(-dt*13));pitch+=(tilt-pitch)*(1-exp(-dt*13));
 let a=cos(yaw),b=sin(yaw),c=cos(pitch),d=sin(pitch),aspect=width/height;
 let portrait=[2.04,.819,.427,.546][mode],size=max(portrait*(small&&!clean?height/max(100,height-299*scale):1),[1.06,.69,.42,.49][mode]/aspect/(small||clean?1:.68))/zoom;
 const focus=[.829,1.354,1.502,1.47][mode];
 let view=new Float32Array([a,-b*d,b*c,0,0,c,d,0,-b,-a*d,a*c,0,0,0,0,1]);
 let mat=mm(view,trs({translation:[0,-focus,0]}));
 let proj=I();proj[0]=2/(size*aspect);proj[5]=2/size;proj[10]=-.28;proj[11]=-.095/size;
 let cam=mm(proj,mat);const dx=small||clean?0:-.276+.078*(ex[1]||0),dy=clean?0:small?155/innerHeight:.045;
 for(let q=0;q<16;q+=4){cam[q]+=dx*cam[q+3];cam[q+1]+=dy*cam[q+3]}
 const eff=pose(paused?0:dt);draw(o,cam,[b*c,d,a*c],eff);requestAnimationFrame(render)
}
function bind(){
 const silk=$('silk');toggle('silk',true);
 silk.onclick=()=>{freeHair=!freeHair;toggle('silk',freeHair);silk.textContent=freeHair?'发丝摆动':'发丝静止';pause(false)};
 $('still').onclick=()=>pause(!paused);$('night').onclick=()=>toggle('night',document.body.classList.toggle('night'));
 $('auto').onclick=()=>{auto=!auto;toggle('auto',auto);if(auto){pause(false);select(1,false)}};
 $('spin').onclick=()=>{spin=!spin;toggle('spin',spin);pause(false)};
 $('track').onclick=()=>{tracking=!tracking;toggle('track',tracking);pause(false)};
 [...$('angles').children].slice(0,4).forEach((e,i)=>e.onclick=()=>reset(i));
 cv.onpointerdown=e=>{cv.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY];spin=false;toggle('spin',false)};
 cv.onpointerup=cv.onpointercancel=()=>drag=null;
 window.onpointermove=e=>{
   if(drag){angle+=(e.clientX-drag[0])*.007;tilt=cl(tilt+(drag[1]-e.clientY)*.004,-.45,.45);drag=[e.clientX,e.clientY]}
   else follow=[cl((e.clientX/innerWidth-.36)*3,-1,1),cl((e.clientY/innerHeight-.4)*2,-1,1)]
 };
 cv.onwheel=e=>{e.preventDefault();zoom=cl(zoom*exp(-.001*e.deltaY),.71,2.6)};
 cv.ondblclick=()=>reset(1);
 window.onkeydown=e=>{if(e.code==='Space'){e.preventDefault();pause(!paused)}else if(e.key.toLowerCase()==='h')document.body.classList.toggle('clean');else if(/^\d$/.test(e.key))select(+e.key)};
}
(async()=>{
 try{
   if(!g)throw Error('请开启浏览器硬件加速后重新打开');
   const text=$('data').textContent.trim(),bytes=Uint8Array.from(atob(text),x=>x.charCodeAt(0));$('data').remove();
   u=makeProgram();o=read(bytes.buffer);await prepare(o);$('msg').hidden=true;
   $('download').onclick=()=>{let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([bytes],{type:'model/gltf-binary'}));a.download='Yukina-09.vrm';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)};
   bind();select(0);requestAnimationFrame(render)
 }catch(e){$('msg').textContent=e.message;console.error(e)}
})();