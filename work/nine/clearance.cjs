// Surface clearance check. Rasterize the posed blouse in XY at 2 mm resolution,
// then compare sampled strand positions with the nearest and farthest fabric.
const fs=require('fs'),assert=require('node:assert/strict');process.chdir(__dirname);
let file=fs.readFileSync('../../outputs/Yukina-09.vrm'),js=fs.readFileSync('motion.js','utf8');
let init=new Function('buffer',fs.readFileSync('../bed/importer.js','utf8')+'\n'+js.slice(js.indexOf('let o,t='),js.indexOf('function select'))+js.slice(js.indexOf('function pose'),js.indexOf('function reset'))+
'\no=read(buffer);start=0;return (actionID,x)=>{action=actionID;t=x;pose(1/24);return o}')(file.buffer.slice(file.byteOffset,file.byteOffset+file.length));
function pos(q,i){
 const M=q.skin.bones,v=[0,0,0],x=q.a[i*3],y=q.a[i*3+1],z=q.a[i*3+2];
 for(let k=4*i;k<4*i+4;k++){const w=q.w[k]*1000;if(!w)continue;let j=q.j[k]*16;for(let c=0;c<3;c++)v[c]+=w*(x*M[j+c]+y*M[j+4+c]+z*M[j+8+c]+M[j+12+c])}
 return v
}
const front=new Float32Array(320*180),back=new Float32Array(320*180);
function body(q){
 front.fill(-Infinity);back.fill(Infinity);
 const p=Array.from({length:q.a.length/3},(_,i)=>pos(q,i));
 for(let i=0;i<q.cnt;i+=3){
  let [[x,y,z],[u,v,w],[a,b,c]]=[0,1,2].map(k=>p[q.idx[i+k]]);
  let D=(u-x)*(b-y)-(v-y)*(a-x);
  if(Math.abs(D)<1e-6)continue;
  let mx=Math.min(318,Math.max(x,u,a)),my=Math.min(1398,Math.max(y,v,b));
  for(let r=Math.max(1040,2*Math.ceil(Math.min(y,v,b)/2));r<=my;r+=2)
   for(let s=Math.max(-320,2*Math.ceil(Math.min(x,u,a)/2));s<=mx;s+=2){
    let j=((s-x)*(b-y)-(r-y)*(a-x))/D,l=((u-x)*(r-y)-(v-y)*(s-x))/D;
    if(j<0||l<0||j+l>1)continue;
    let d=z+(w-z)*j+(c-z)*l,m=(s+320)/2+320*(r-1040)/2;
    front[m]=Math.max(front[m],d);back[m]=Math.min(back[m],d)
   }
 }
}
for(let action of [0,1,4]){
 const stats={};
 for(let i=0;i<=84;i++){
  const o=init(action,i/24);
  if(i%4)continue;
  body(o.items.find(q=>q.m===o.d.materials[10]));
  for(let q of o.items.filter(q=>q.a.length===14278*3||q.n.mesh===3)){
   for(let v=0;v<q.a.length/3;v+=3){
    const label=q.n.mesh===3?'Braid':q.a[v*3+2]<0?'Front':'Back';
    if(label==='Braid'&&q.j[v*4]===12)continue;
    const [x,y,z]=pos(q,v);
    if(y<1040||y>1397||Math.abs(x)>318)continue;
    let index=160+Math.round(x/2)+320*Math.round((y-1040)/2);
    const gap=label==='Back'?back[index]-z:z-front[index];
    if(!Number.isFinite(gap))continue;
    let s=stats[label]??={samples:0,inside:0,maxDepth:0,worst:[]};s.samples++;
    if(gap<0){s.inside++;if(-gap>s.maxDepth){s.maxDepth=Math.round(-gap*10)/10;s.worst=[i,Math.round(x),Math.round(y),Math.round(z)]}}
   }
  }
 }
 console.log(action,JSON.stringify(stats));assert(stats.Front.samples>100&&stats.Back.samples>100);assert(Object.values(stats).every(x=>x.inside===0))
}