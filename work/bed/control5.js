const labels=['眨眼','微笑','转头','嘟嘴','生气','调皮','脸红','热恋'],marks=['M2 11Q6 15 10 11M14 11Q18 15 22 11M4 14L3 16M20 14L21 16','M4 9Q7 5 10 9M14 9Q17 5 20 9M6 14Q12 21 18 14','M3 8Q10 1 20 8L20 3M20 8L15 8M21 16Q13 23 4 16L4 21M4 16L9 16','M4 9H8M16 9H20M10 13Q15 14 11 16Q14 18 9 18','M3 6L9 9M21 6L15 9M7 17Q12 12 17 17M6 10V11M18 10V11','M4 7L8 9L4 11M17 7V10M7 14Q12 18 17 14M12 16Q14 23 16 15','M5 7V9M19 7V9M9 15Q12 18 15 15M4 12L3 14M7 12L6 14M18 12L17 14M21 12L20 14','M12 20C-9 8 7-1 12 8C17-1 33 8 12 20Z'];
const view={look:0,nod:0,tilt:0,ear:0,zoom:1,yaw:0,pitch:0,night:false},m={smile:0,pout:0,wink:0,anger:0,blush:0,love:0,blink:0,gx:0,gy:0};
let pick=0,time=0,then=0,moment=-10,cycle=0,amp=1,follow=false,showcase=false,paused=false,mouse=[0,0],drag=null,start=0,draw,focus=1,requested=0,forceBlink=-7,loopBlink=2.96;
function pressed(b,y){b.setAttribute('aria-pressed',String(y))}
labels.forEach((label,i)=>{let b=document.createElement('button');b.innerHTML='<svg viewBox="0 0 24 24" stroke="currentColor" fill="none" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="'+marks[i]+'"/></svg>'+label;b.title=(i+1)+' · '+label;b.onclick=()=>choose(i+1);$('choices').appendChild(b)});
function choose(n,advance=false){
 if(!advance)showcase=false;paused=false;pick=n;moment=time;if(n===1){forceBlink=time;loopBlink=time+3.1}
 cycle=time;sync();schedule()
}
function sync(){
 [...$('choices').children].forEach((b,i)=>pressed(b,pick===i+1));pressed($('normal'),!pick);pressed($('auto'),showcase);pressed($('near'),focus>1.2);pressed($('track'),follow);$('pause').textContent=paused?'继续':'暂停';$('night').textContent=view.night?'日光':'夜景'
}
function schedule(){if(!requested&&!document.hidden)requested=requestAnimationFrame(frame)}
function update(dt){
 const t=time,g=t-moment,a=1-exp(-dt*9),e=1-exp(-dt*6);
 if(showcase&&t-cycle>3.35)choose(pick%8+1,true);
 if(t>loopBlink){forceBlink=t;loopBlink=t+3.6+.94*sin(t*2.3)}
 const age=t-forceBlink;
 for(const [key,n] of Object.entries({smile:2,pout:4,anger:5,wink:6,blush:7,love:8})){
  const target=pick===n?amp:0;m[key]=mix(m[key],target,a);if(abs(target-m[key])<.002)m[key]=target
 }
 m.blink=smooth(age/.088)*smooth((.245-age)/.132)*(1-m.wink*.86)*(pick===1?amp:1);
 const turn=pick===3?amp*sin(g*1.98)*smooth(g/.35)*smooth((3.24-g)/.38):0;
 const {blush,pout,love,anger,wink,smile}=m;
 m.gx=mix(m.gx,clamp((follow?mouse[0]*.95:0)+blush*.72+turn*.66-pout*.46,-1,1),a);
 m.gy=mix(m.gy,clamp((follow?mouse[1]*.9:0)+blush*.65-love*.35,-1,1),a);
 view.look=mix(view.look,.015*sin(t*1.24)+turn*.67+(follow?mouse[0]*.28:0)-blush*.12+pout*.115,e);
 view.tilt=mix(view.tilt,.016*sin(t*1.7)+wink*.14+smile*.067+blush*.09-pout*.12-love*.095,e);
 view.nod=mix(view.nod,.014*cos(t*2)+anger*-.075+blush*-.099+pout*.042+love*.024-(follow?mouse[1]*.135:0),e);
 view.ear=.018*sin(t*2.3)+.15*bell((g-.33)/.23)+.09*bell(((t+1.2)%5-1.8)/.22)+.04*love*sin(6*t);
 if(!showcase&&(pick===1&&g>.63||pick===3&&g>3.38)){pick=0;sync()}
}
function frame(ms){
 requested=0;if(document.hidden||!draw)return;
 if(!paused&&!drag&&ms-then<32){schedule();return}
 let dt=min(.07,(ms-then)/1000);then=ms;
 if(!paused){time+=dt;update(dt)}view.zoom=mix(view.zoom,focus,1-exp(-dt*12));
 draw(view,m);if(!paused||abs(view.zoom-focus)>.002)schedule()
}
$('amount').oninput=e=>{amp=Number(e.target.value)/100;$('val').textContent=e.target.value+'%';if(paused){paused=false;sync()}schedule()};
$('normal').onclick=()=>{forceBlink=-7;choose(0)};$('pause').onclick=()=>{paused=!paused;sync();schedule()};
$('auto').onclick=()=>{showcase=!showcase;if(showcase)choose(1,true);sync()};
$('track').onclick=()=>{follow=!follow;paused=false;sync();schedule()};
$('near').onclick=()=>{focus=focus>1.2?1:1.62;sync();schedule()};
$('front').onclick=()=>{focus=1;view.yaw=view.pitch=0;mouse=[0,0];sync();schedule()};
$('night').onclick=()=>{view.night=document.body.classList.toggle('night');sync();schedule()};
const canvas=$('cv');
canvas.onpointerdown=e=>{drag=e;canvas.setPointerCapture(e.pointerId)};
canvas.onpointermove=e=>{
 if(drag){view.yaw=clamp(view.yaw+(e.clientX-drag.clientX)*.006,-1.55,1.55);view.pitch=clamp(view.pitch-(e.clientY-drag.clientY)*.005,-.52,.52);drag=e;schedule()}
 else if(e.pointerType!=='touch')mouse=[e.offsetX*2/canvas.clientWidth-1,e.offsetY*2/canvas.clientHeight-1]
};
canvas.onpointerleave=()=>mouse=[0,0];
canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=()=>drag=null;
canvas.onwheel=e=>{e.preventDefault();focus=clamp(focus*exp(-e.deltaY*.0012),.82,2.25);sync();schedule()};
canvas.ondblclick=$('front').onclick;
window.onkeydown=e=>{if(e.ctrlKey||e.altKey||e.metaKey)return;if(/^[0-8]$/.test(e.key))choose(+e.key);if(e.code==='KeyH'){document.body.classList.toggle('clean');schedule()}if(e.code==='KeyR')$('front').click();if(e.code==='Space'&&e.target.tagName!=='BUTTON'){e.preventDefault();$('pause').click()}};
try{build();draw=renderer();sync();new ResizeObserver(schedule).observe($('stage'));document.addEventListener('visibilitychange',schedule);schedule()}catch(err){$('message').textContent=err.message;$('message').hidden=false;console.error(err)}
