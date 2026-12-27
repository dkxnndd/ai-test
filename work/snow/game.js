'use strict';
// 实验入口 1：修改门槛或行动数值，再重复同一个实验。
const $=id=>document.getElementById(id), key='yukina_room_1';
const actions={
 '聊天':[[0,1.08],[-3,-2,5,2],'陪你聊一会儿','我来啦，耳朵借你一只，另一只要听窗外的雨。'],
 '吃饭':[[2.99,.02],[46,-1,4,0],'去冰箱找点心','找到一碗热乎乎的饭，给你也留了一口。'],
 '睡觉':[[-2.86,.02],[-6,52,3,0],'在床上补觉','让我睡十分钟，尾巴会替我守好闹钟的。'],
 '读书':[[.71,-1.17],[-7,-8,4,0],'读一本书','今天挑了本星图册，想找找猫眼星云。'],
 '玩电脑':[[1.86,-1.18],[-9,-14,10,0],'在书桌玩游戏','只玩一局哦。你坐旁边帮我看地图吧！'],
 '看窗外':[[-.62,-1.82],[-5,-3,9,0],'去窗边看星星','月亮挂在窗框上，好像伸手就能摘到。']
};
const labels=['饱腹度','精力','心情','好感度'],colors=['#eeab59','#53b9a9','#9582df','#ee889f'],initial=[72,84,78,32];
const names={'rule':'离线规则','deepseek-flash':'DeepSeek Flash','deepseek-v4-pro':'DeepSeek Pro',ollama:'Ollama'};
let data={stats:[...initial],time:1120,act:'聊天',memo:[],chat:[['她','你来啦！我是雪奈。今晚想陪我看星星，还是一起玩一局游戏？'],['提示','试试「去玩电脑」，或者告诉雪奈你的名字。']],recall:true,recent:true};
let canSave=true,mode='rule',busy=false,paused=false,rate=1,remaining=25,config={},events=[],calls=0,tokens=0,view,trial=0;
try{let saved=JSON.parse(localStorage.getItem(key));if(saved&&Object.hasOwn(actions,saved.act)&&saved.stats?.length===4)data=saved}catch{canSave=false}
const actor={act:data.act,dest:actions[data.act][0],pause:false};
try{view=room($('room'),actor)}catch(e){$('error').hidden=false;$('error').textContent=e.message}
function save(){try{localStorage.setItem(key,JSON.stringify(data))}catch{canSave=false}}
function textEl(tag,t,cls=''){let e=document.createElement(tag);e.className=cls;e.textContent=t;return e}
function clock(){return '第 '+(1+Math.floor(data.time/1440))+' 天　'+[Math.floor(data.time/60)%24,data.time%60].map(n=>String(n).padStart(2,'0')).join(':')}
function say(who,s){data.chat.push([who,s]);data.chat=data.chat.slice(-50);showChat()}
function showChat(){$('messages').replaceChildren(...data.chat.map(([w,s])=>textEl('div',s,w==='提示'?'note':w==='我'?'bubble mine':'bubble')));$('messages').scrollTop=1e6}
function tab(id){for(const b of document.querySelectorAll('[data-tab]')){const yes=b.dataset.tab===id;$(b.dataset.tab).hidden=!yes;b.classList.toggle('chosen',yes)}if(id==='talk')showChat()}
for(const b of document.querySelectorAll('[data-tab]'))b.onclick=()=>tab(b.dataset.tab);
document.addEventListener('keydown',e=>{if(e.key==='F2'){e.preventDefault();tab($('lab').hidden?'lab':'talk')}});
function journal(){
 $('memories').replaceChildren();if(!data.memo.length)$('memories').append(textEl('p','还没有笔记。','hint'));
 data.memo.forEach((s,i)=>{let row=textEl('div','','line row'),del=textEl('button','删除','push'),edit=textEl('button','编辑');
 del.onclick=()=>{if(!busy){data.memo.splice(i,1);save();journal()}};
 edit.onclick=()=>{if(busy)return;let n=prompt('修改这条笔记',s);if(n?.trim()){data.memo[i]=n.trim().slice(0,80);save();journal()}};
 row.append(textEl('span',s),del,edit);$('memories').append(row)})
}
function addMemo(s){
 if(!s)return;
 if(s.startsWith('我叫'))data.memo=data.memo.filter(v=>!v.startsWith('我叫'));
 data.memo=[...data.memo.filter(v=>v!==s),s.slice(0,80)].slice(-12);journal();save()
}
$('remember').onsubmit=e=>{e.preventDefault();if(!busy){addMemo($('memo').value.trim());$('memo').value=''}};
for(let k of ['recall','recent']){$(k).checked=data[k];$(k).onchange=()=>{data[k]=$(k).checked;save()}}
$('clearChat').onclick=()=>{if(!busy&&confirm('清除聊天和本页行动记录？记事本会保留。')){data.chat=[];events=[];showChat();historyList();save()}};
$('reset').onclick=()=>{if(!busy&&confirm('确定清空这个浏览器中的小屋存档？')){try{localStorage.removeItem(key)}catch{}location.reload()}};
function historyList(){
 $('history').replaceChildren();
 if(!events.length)$('history').append(textEl('p','执行一次行动后，这里会显示输入和结果。','hint'));
 for(const e of events){
  let row=textEl('div','','line');row.append(textEl('b',e.time+'　'+e.result.action+' · '+e.source),textEl('p',e.result.reason));
  let d=textEl('details','');d.append(textEl('summary','查看输入、输出和变化'),textEl('pre',JSON.stringify(e,null,2)));row.append(d);$('history').append(row)
 }
}
function paint(){
 $('stats').innerHTML=labels.map((s,i)=>`<div class="stat">${s}<b>${data.stats[i]}</b><div class="bar"><i style="width:${data.stats[i]}%;background:${colors[i]}"></i></div></div>`).join('');
 data.stats.forEach((n,i)=>{$('s'+i).value=n;$('n'+i).textContent=n});
 $('goal').textContent=actions[data.act][2];$('clock').textContent=clock();
 $('pause').textContent=paused?'▶ 继续':'Ⅱ 暂停';$('speed').textContent=rate+'× 速度';
 $('status').textContent=busy?'正在请求…':paused?'已暂停':'● 自主生活中';
 $('usage').textContent='本页已发起 '+calls+' 次模型请求，已报告 '+tokens+' Token（文本计量单位）';
 $('trial').textContent=trial?'终止实验（还剩 '+trial+' 回合）':'开始 3 回合实验';
 $('trial').disabled=busy&&!trial;
 $('foot').textContent=(canSave?'本机存档':'存档不可用')+'　·　'+names[mode]+'　·　'+(trial?'模型自主实验中，还剩 '+trial+' 回合':mode==='rule'?'不联网，使用预设规则与台词':'手动操作请求模型，定时行动默认使用离线规则')+'　·　F2 实验室';
 for(let b of document.querySelectorAll('form button,.quick button,#mode,#next,input[type=range],input[type=checkbox],#clearChat,#reset'))b.disabled=busy;
 tickLabel()
}
function tickLabel(){$('state').textContent=busy?'雪奈在想怎么回答…':actions[data.act][2]+'　·　'+(paused?'自动回合已暂停':Math.ceil(remaining/rate)+' 秒后行动')}
labels.forEach((s,i)=>{
 const l=textEl('label',s+'　');let n=textEl('b','');n.id='n'+i;
 const r=document.createElement('input');r.type='range';r.id='s'+i;r.min=0;r.max=100;r.oninput=()=>{data.stats[i]=Number(r.value);paint();save()};l.append(n,r);$('sliders').append(l)
});
$('baseline').onclick=()=>{data.stats=[...initial];save();paint()};
$('pause').onclick=()=>{paused=!paused;paint()};
$('speed').onclick=()=>{rate=rate===1?3:rate===3?6:1;paint()};
$('portrait').onclick=()=>view?.portrait();$('home').onclick=()=>view?.home();
$('help').onclick=()=>$('guide').showModal();$('close').onclick=()=>$('guide').close();
function notice(s=''){$('notice').textContent=s;$('notice').hidden=!s}
$('trial').onclick=()=>{
 if(trial){trial=0;paint();return}
 if(mode==='rule'){alert('请先从顶部选择一个已配置的模型。离线规则可以用「下一步」逐次观察。');return}
 if(confirm('将让 '+names[mode]+' 自动决策 3 次，第一回合现在开始，后两次按当前速度倒计时。每次会发送当前状态和已启用的记忆、对话。云端模型按用量计费。继续吗？')){
  trial=3;paused=false;step('',true)
 }
};
$('mode').onchange=()=>{
 trial=0;
 let m=$('mode').value,cloud=m.startsWith('deepseek');
 if(m!=='rule'&&!(cloud?config.deepseek:config.ollama)){
  alert('还没有配置该服务。请先解压项目，双击 Start.cmd，按窗口提示选择 '+(cloud?'DeepSeek':'Ollama')+'。离线版可直接玩。');m='rule'
 }else if(m!=='rule'&&!confirm('选用 '+names[m]+' 后，每次手动发送、快捷指令或「下一步」都会把角色状态、当前消息和已启用的记忆与近期对话交给该服务。'+(cloud?'DeepSeek 按用量收费。':'请确认 Ollama 中的模型在本机运行。')+'继续吗？'))m='rule';
 mode=m;$('mode').value=m;notice();paint()
};
if(location.protocol==='http:'&&location.hostname==='127.0.0.1')fetch('/config').then(r=>r.json()).then(c=>{config=c}).catch(()=>{});
// 实验入口 2：规则决策。模型模式走同一个执行器，无法直接写状态或运行代码。
function decide(input){
 let s=input.message,[food,energy,mood]=Object.values(input.state);
 let want=/电脑|游戏/.test(s)?'玩电脑':/睡|休息/.test(s)?'睡觉':/吃|冰箱|饭/.test(s)?'吃饭':/读|看书/.test(s)?'读书':/窗|月亮|星星/.test(s)?'看窗外':null;
 function result(action,reason,reply){return {action,reason,reply:reply||actions[action][3]}}
 if(s&&/为什么|为何/.test(s))return result('聊天','回顾上一条记录',events.find(e=>e.result.reason!=='回顾上一条记录')?.result.reason||'今天还没有可以回顾的决定。');
 if(s&&/记得|我叫什么|我叫啥|我喜欢什么/.test(s))return result('聊天','按记忆开关查询记事本',input.memory.length?'我能看到的笔记写着「'+input.memory.join('；')+'」。':'现在没有读到笔记，我不想乱猜。');
 if(s&&learn(s))return result('聊天','用户明确要求记录','好呀，我把它写进记事本啦。');
 if(energy<20)return result('睡觉','精力低于 20，先补觉',want&&want!=='睡觉'?'不行啦，眼睛都快睁不开了……先让我睡一会儿。':null);
 if(food<25)return result('吃饭','饱腹度低于 25，优先进食',want&&want!=='吃饭'?'肚子在抗议，先让我吃一口再说嘛。':null);
 if(want)return result(want,'状态允许，接受你的邀请');
 if(/摸|抱/.test(s))return result('聊天','识别到亲昵互动','唔……只许摸一下。好吧，再一下也可以。');
 if(s)return result('聊天','未识别到具体动作，使用离线台词',/你好|嗨/.test(s)?'晚上好呀，给你留了靠窗的位置。':'耳朵竖起来啦。试试说「读本书」或「去玩电脑」吧。');
 if(mood<45)return result('看窗外','心情低于 45，去透透气');
 let cycle=['读书','玩电脑','看窗外','聊天'];return result(cycle[(cycle.indexOf(data.act)+1)%4],'没有紧急需求，按日常活动顺序切换')
}
function learn(s){return /^(我叫[^什啥？?]|我喜欢[^什？?])/.test(s)&&!/[?？]/.test(s)?s:s.replace(/^请?记住[：:，,\s]*/,'')!==s?s.replace(/^请?记住[：:，,\s]*/,''):''}
async function step(message='',auto=false){
 if(busy)return;busy=true;remaining=25;
 const online=mode!=='rule'&&(!auto||trial>0);
 if(!auto)trial=0;
 if(auto&&online)trial--;
 let source=online?names[mode]+(auto?' · 自主':''):auto?'定时规则':names[mode],started=performance.now();
 let input={time:clock(),state:Object.fromEntries(labels.map((s,i)=>[s,data.stats[i]])),previous:data.act,memory:data.recall?[...data.memo]:[],recent:online&&data.recent?data.chat.filter(([w])=>w!=='提示').slice(-6):[],message};
 if(message)say('我',message);if(!auto)notice();paint();
 let result,usage=null,prompt;
 try{
  if(online){
   calls++;let r=await fetch('/turn',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({model:mode,input}),signal:AbortSignal.timeout(65000)});
   let packet=await r.json();if(!r.ok)throw Error(packet.error||'接口不可用');
   result=packet.result;usage=packet.usage;prompt=packet.prompt;tokens+=usage.total||0
  }else result=decide(input);
  if(!Object.hasOwn(actions,result.action)||typeof result.reply!=='string'||typeof result.reason!=='string')throw Error('返回的动作无效');
  const before=[...data.stats],change=actions[result.action][1],note=learn(message);
  if(note)addMemo(note);
  data.stats=data.stats.map((v,i)=>Math.max(0,Math.min(100,v+(i===3?(message?(/摸|抱/.test(message)?4:1):0):change[i]))));
  data.time+=10;data.act=actor.act=result.action;actor.dest=actions[data.act][0];
  events.unshift({time:clock(),source,input,prompt,result,写入笔记:note||null,变化:Object.fromEntries(labels.map((s,i)=>[s,data.stats[i]-before[i]])),usage,毫秒:Math.round(performance.now()-started)});events=events.slice(0,15);historyList();
  if(!auto||online||result.action==='聊天')say('她',result.reply);else say('提示',clock()+'　'+actions[result.action][2]);
 }catch(e){
  let why=e.name==='TimeoutError'?'等待超时':e.message;
  trial=0;notice('调用失败，已切回离线。'+why);say('提示','本回合未执行 · '+why);mode='rule';$('mode').value=mode
 }finally{busy=false;remaining=25;save();paint()}
}
$('next').onclick=()=>step();$('test').onclick=()=>step('去玩电脑');
$('send').onsubmit=e=>{e.preventDefault();let t=$('msg').value.trim();if(!busy&&t){$('msg').value='';step(t)}};
for(let b of document.querySelectorAll('#talk .quick button'))b.onclick=()=>step(b.textContent);
showChat();historyList();journal();paint();
setInterval(()=>{if(!paused&&!busy&&!document.hidden&&!$('guide').open){remaining-=rate;if(remaining<=0)step('',true);tickLabel()}},1000)
