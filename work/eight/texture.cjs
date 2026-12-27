const sharp=require('sharp');
const {hypot,exp,cos,sin,abs,max,min}=Math;
const sat=x=>min(1,max(0,x)),g=x=>exp(-x*x),lerp=(x,y,k)=>x+(y-x)*k;
const mix=(a,b,k)=>a.map((x,i)=>lerp(x,b[i],sat(k)));
const ink=[34,30,54],navy=[45,44,72],blue=[85,109,171],gold=[229,188,129],cream=[255,247,240];
const grad=(v,c)=>{let f=sat(v)*(c.length-1),i=Math.floor(f);return mix(c[i],c[min(c.length-1,i+1)],f-i)};
function iris(u,v,heart=false){
 const side=u<.5?1:-1,x=(u-(side===1?.252:.748))*8.18,y=(v-.503)*3.83;
 const r=hypot(x,y),a=Math.atan2(y,x),f=sat((y+.85)/1.78);
 let c=grad(f,heart?[[57,16,64],[134,31,91],[246,87,145],[255,204,193]]:[[19,17,52],[45,35,95],[81,70,184],[109,146,250],[112,232,255]]);
 const s=(x0,y0,sx,sy)=>g((x-x0)/sx)*g((y-y0)/sy);
 const line=(r0,w)=>g((r-r0)/w);
 c=mix(c,[190,192,255],(.13+.1*cos(a*56+cos(a*33))+.06*sin(a*99))*line(.72,.15));
 c=mix(c,[237,167,255],s(-.55,.28,.31,.18)*.5+s(.5,.33,.15,.19)*.54);
 c=mix(c,[22,17,52],sat((r-.82)/.14)*.94);
 c=mix(c,[193,254,255],line(.757,.032)*sat((y-.23)*3)*.91);
 if(heart){
  const h=(x/.54)**2+((y+.09)/.48)**2-1;
  const l=h*h*h+(x/.54)**2*((y+.09)/.48)**3;
  c=mix(c,[255,248,243],sat(.32-l*29));
 }else{
  const p=hypot(x/.39,(y+.08)/.58);
  c=mix(c,[27,20,66],sat((1.08-p)*12));c=mix(c,[112,80,228],s(0,.33,.26,.25)*.82);
  c=mix(c,[16,13,56],sat((-y-.05)*2)*.43);
 }
 const star=(x0,y0,k)=>sat(1.4-(Math.sqrt(abs(x-x0))+.83*Math.sqrt(abs(y-y0)))/Math.sqrt(k));
 c=mix(c,[239,249,255],star(.42,-.28,.096)*1.5+star(-.31,.56,.065)*1.7);
 return [...c,255*sat((1-r)*100)]
}
function fabric(u,v,c){
 const s=(t,w)=>g(t/w);
 let z=abs(u-.5),sleeve=z>.229&&v<.518,skirt=v>.526,rim=abs(v-.92);
 let dye=navy;
 if(sleeve){
   const cuff=v>.447;
   dye=cuff?cream:mix([43,42,65],[65,64,91],.22+.18*cos(u*72));
   if(abs(v-.444)<.0025||abs(v-.455)<.0016)dye=gold;
   if(abs(v-.478)<.011)dye=ink;
 }else if(skirt){
   dye=[40,39,65];
   const edge=.096+(v-.54)*.117+.003*cos(v*177);
   const apron=z<edge&&v<.868+.006*cos(235*u);
   if(apron)dye=mix([250,248,249],[210,216,244],.14+.22*cos(156*u));
   if((abs(z-edge)<.006&&v<.87)||(z<edge&&abs(v-.866-.006*cos(235*u))<.008))dye=cream;
   if(v>.892&&v<.904||v>.938)dye=[230,228,248];
   if(abs(v-.885)<.0016||abs(v-.911)<.0017)dye=gold;
 }else if(v<.25 || v>.505){
   dye=v<.25&&z<.185?blue:cream;
 }else{
   let w=.052+.014*cos(14*v);
   dye=z<w?cream:ink;
   if(z>=w&&z<w+.01+.004*cos(328*v))dye=[235,235,248];
   if(abs(z-w)<.0018)dye=[120,123,165];
   if(z<w-.007)dye=mix(dye,[210,210,232],.24*(1+cos(u*499)));
   if(v<.292)dye=navy;
   if(abs(v-.286)<.002)dye=gold;
   for(let y of [.395,.434,.473])if(hypot(z,v-y)<.005)dye=gold;
 }
 const light=(.33*c[0]+.45*c[1]+.22*c[2])/239;
 return dye.map((n,k)=>n*(1+(light-1)*(n>100?.9:1.6))+(k===2?5:0))
}
module.exports=async function textures(obj){
 let {d,vr,blocks}=obj;
 async function mutate(i,f,size=1024){
  const id=d.images[i].bufferView;
  const raw=await sharp(blocks[id]).resize({width:size,height:size,fit:'inside',withoutEnlargement:true}).ensureAlpha().raw().toBuffer({resolveWithObject:true});
  const {width:w,height:h}=raw.info,b=raw.data;
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
   let p=(y*w+x)*4,c=f((x+.5)/w,(y+.5)/h,[b[p],b[p+1],b[p+2]],b[p+3]);
   for(let j=0;j<c.length;j++)b[p+j]=Math.round(min(255,max(0,c[j])))
  }
  blocks[id]=await sharp(b,{raw:raw.info}).png().toBuffer()
 }
 await mutate(9,(u,v)=>iris(u,v));
 await mutate(10,(u,v)=>{
  let x=(u-(u<.5?.252:.748))*8.18,y=(v-.503)*3.83;
  let d=(a,b,w,h)=>sat((1-hypot((x-a)/w,(y-b)/h))*12);
  return [255,253,255,255*max(d(-.41,-.36,.196,.14),d(-.24,-.51,.064,.053),d(.45,.4,.108,.082),.75*d(.62,.18,.04,.045))]
 });
 await mutate(11,(u,v,c)=>{
  let x=abs(u-.5),s=(a,b,r,w)=>g((x-a)/r)*g((v-b)/w);
  let t=mix(c,[255,238,232],.21);
  t=mix(t,[250,101,132],.33*s(.18,.62,.108,.055)+.1*s(0,.647,.038,.029)+.11*s(.148,.49,.084,.043));
  t=mix(t,[192,71,105],.32*s(0,.756,.062,.014));
  if(x>.143&&x<.214&&abs(v-.627)<.014)t=mix(t,[223,114,132],.49*g(sin((x-(v-.627)*.35)*240)/.21));
  return t
 });
 await mutate(19,(u,v,c)=>{
  const l=(c[0]+c[1]+c[2])/3;
  let rgb=grad((l-10)/78,[[100,97,140],[175,177,210],[213,217,241],[241,245,255],[255,255,255]]);
  return mix(rgb,[253,253,255],.155+.18*g((v-.42)/.3)+.04*cos(u*119))
 });
 await mutate(23,(u,v,c)=>mix(c,[254,176,199],.53));
 await mutate(17,fabric,2048);
 await mutate(18,(u,v,c)=>c.map((t,k)=>t*[.17,.16,.245][k]+3));
 for(let i of [2,3,4]){
  let base=i===4?[.26,.16,.26,1]:[.048,.023,.056,1];
  d.materials[i].pbrMetallicRoughness.baseColorFactor=base;
  vr.materialProperties[i].vectorProperties._Color=base.map(x=>Math.pow(x,1/2.2));
 }
 obj.bare=await sharp(blocks[d.images[15].bufferView]).resize(1024).png().toBuffer();
 await mutate(15,(u,v,c)=>v<.603?c:c.map((n,i)=>n*[.21,.202,.31][i]+3));
 for(let i of [16,12]){let id=d.images[i].bufferView;blocks[id]=await sharp(blocks[id]).resize({width:1024,withoutEnlargement:true}).png().toBuffer()}
 let id=d.images[24].bufferView;
 blocks[id]=await sharp({create:{width:256,height:256,channels:4,background:'#333150'}}).composite([{input:Buffer.from('<svg width="256" height="256"><path d="M128 39V217M51 84L205 172M205 84L51 172M101 59L128 86L155 59M101 197L128 170L155 197" fill="none" stroke="#e4e7ff" stroke-width="8"/><circle cx="128" cy="128" r="17" fill="#8298ff"/></svg>')}]).png().toBuffer()
}
module.exports.iris=iris;