// Rest coordinates use millimetres, as seen from the front.
const {PI,sin,cos,hypot,min,max,abs,exp}=Math, T=PI*2;
const clamp=x=>max(0,min(1,x)),smooth=x=>(x=clamp(x),x*x*(3-2*x));
const xyz=([x,y,z])=>[-x*.001,y*.001,-z*.001],sub=(a,b)=>a.map((x,i)=>x-b[i]);
function path(points,t){
 const s=clamp(t)*(points.length-1),i=min(Math.floor(s),points.length-2),u=s-i;
 const [p,q,r,z]=[-1,0,1,2].map(k=>points[min(points.length-1,max(0,i+k))]);
 return q.map((a,k)=>a+.5*u*(r[k]-p[k]+u*(2*p[k]-5*a+4*r[k]-z[k]+u*(3*(a-r[k])+z[k]-p[k]))))
}
module.exports=function hair({d,vr,get,blocks}){
 const skin=d.skins[2],head=skin.joints.indexOf(20),iv=skin.inverseBindMatrices,original=get(iv),mat=[...original];
 const origin=[...original.slice(head*16+12,head*16+15)].map(x=>-x);
 function replace(id,array){let a=d.accessors[id];a.count=array.length/({SCALAR:1,MAT4:16}[a.type]);blocks[a.bufferView]=Buffer.from(array.buffer,array.byteOffset,array.byteLength)}
 const p0=d.meshes[2].primitives[0],idx=get(p0.indices);
 if(idx.length!==36816)throw Error('Use the 0.8 source mesh');
 // Remove the sixteen old tails. All other strips, including the ears, stay.
 replace(p0.indices,new Uint32Array([...idx.slice(0,20148),...idx.slice(29364)]));
 const groups=vr.secondaryAnimation.boneGroups;
 function chain(label,points){
   let parent=20,world=origin,out=[head],first;
   for(let [k,pt] of points.entries()){
     const point=xyz(pt),id=d.nodes.push({name:'Silk_'+label+'_'+k,translation:sub(point,world),children:[]})-1;
     first??=id;d.nodes[parent].children.push(id);parent=id;world=point;
     out.push(skin.joints.push(id)-1);mat.push(1,0,0,0,0,1,0,0,0,0,1,0,...point.map(x=>-x),1);
   }
   delete d.nodes[parent].children;
   groups.push({...groups[3],comment:'Snowdrop '+label,stiffiness:.87,dragForce:.56,gravityPower:.05,hitRadius:.012,bones:[first]});
   return out
 }
 const back=[-1,0,1].map((k,i)=>chain('Back'+i,[[k*81,1500,-78],[k*118,1380,-116],[k*130,1260,-143],[k*133,1140,-153],[k*148,1020,-155]]));
 const side=[-1,1].map((k,i)=>chain('Side'+i,[[k*94,1485,51],[k*106,1390,75],[k*112,1295,99],[k*114,1200,131],[k*127,1105,148]]));
 replace(iv,new Float32Array(mat));
 function bind(list,y){
   if(!list)return [[head,0,0,0],[1,0,0,0]];
   const onFront=list===side[0]||list===side[1];
   let f=min(4.9999,max(0,(onFront?(1550-y)/95:(1570-y)/120))),i=Math.floor(f),v=f-i;
   return [[list[i],list[i+1],0,0],[1-v,v,0,0]]
 }
 // Give the braid and its small bow a separate follow-through. Keep the collar on the chest.
 const decor=d.meshes[3].primitives[0].attributes,dp=get(decor.POSITION),dj=get(decor.JOINTS_0),dw=get(decor.WEIGHTS_0);
 for(let i=0;i<dp.length/3;i++){
  let x=-1000*dp[3*i],y=dp[3*i+1]*1000,z=-1000*dp[3*i+2];
  if(dj[i*4]!==head&&y>1374&&y<1391&&abs(x)<40&&z>0)dp[i*3+2]+=.006;
  if(dj[i*4]!==head||y>=1500||abs(x)<56)continue;
  let [j,w]=bind(side[x<0?0:1],y);
  dj.set(j,i*4);dw.set(w,i*4);
  if(x<0&&y<1430){dp[i*3]-=.012*smooth((1500-y)/65);dp[i*3+2]-=.012*smooth((1500-y)/80)}
 }
 const pos=[],uv=[],js=[],ws=[],ix=[],normal=[];
 function lock(guide,bones,k,{angle=0,thin=false,dark=0,fringe=false}={}){
  const length=thin?16:30,around=thin?6:12,base=pos.length/3;
  for(let i=0;i<=length;i++){
   let v=i/length,[x,y,z,r,b]=path(guide,v),[j,w]=bind(bones,y);
   if(bones===side[0]||bones===side[1])z+=17*smooth((1340-y)/120);
   let a=angle+.22*sin(v*5+k),s=sin(a),c=cos(a);
   for(let h=0;h<=around;h++){
    const q=T*h/around,dx=sin(q),dz=cos(q),u=dx*max(.035,r),d=dz*max(.03,b);
    pos.push(...xyz([x+u*c+d*s,y,z+d*c-u*s]));normal.push(-dx*c-dz*s,0,-dz*c+dx*s);
    js.push(...j);ws.push(...w);
    const l=clamp(.22+dark+.39*abs(dx)**2+.085*sin(k*.87+3*dx)+.09*sin(5*v+k*.8)+.08*v-.23*exp(-(((y-1560-6*sin(k+dx*4))/13)**2)));
    uv.push(.024+.94*(h/around),.16+.68*(fringe?(.95-.83*l*smooth(v/.48)):1-l));
    if(i&&h){let n=base+i*(around+1)+h;ix.push(n-around-2,n-1,n,n-around-2,n,n-around-1)}
   }
  }
 }
 // Curved layers clear the back of the shoulders and spread slightly below them.
 for(let k=-9;k<=9;k++){
   const a=k/9,r=cos(13.87*k+.2),q=sin(32.7*k+.9),z=abs(a),tip=1000+45*r+74*z;
   const B=back[a<-.31?0:a>.31?2:1];
   const guide=[[a*14,1639,-17,5,2],[a*39,1621,-71+13*z*z,11,5],[a*71,1585,-115+30*z*z,16,7],[a*96,1530,-134+53*z*z,18,9],[a*111,1450,-132+44*z*z,18,10],
    [a*125+5*r,1365,-145+34*z*z+8*q,19,9],[a*150+12*r,1275,-167+25*z*z+11*q,21,10],
    [a*159+14*q,1195,-173+24*z*z+12*r,21,10],[a*163+12*r,(1195+tip)*.5,-186+30*z*z,16,8],
    [a*160+22*q,tip+38,-173+26*z*z+14*r,8,5],[a*158+31*q,tip,-165+22*z*z+19*r,.05,.07]];
   lock(guide,B,k,{angle:a*.48,dark:.015});
   if(k%2===0)lock(guide.map(([x,y,z,w,b],i)=>[x+7+8*sin(i+k),y+min(i*2,15),z-10-4*cos(k+i),w*.14,b*.24]),B,k+12,{thin:true,angle:a*.46})
 }
 for(let s of [-1,1]){
  const list=side[s<0?0:1],P=points=>points.map(([x,y,...rest])=>[x*s+(s<0?-10:0)*smooth((1520-y)/82),y,...rest]);
  for(let k=0;k<3;k++){
   let h=k*10;
   lock(P([[70,1578,47,7,4],[88+h*.36,1518,55,13,6],[88+h,1444,62-h*.4,13,7],[105+h,1377,71,12,6],
    [112+h,1324,96,14,7],[131+h,1270,104+h,15,8],[129+h,1201+h,138+h*.25,12,6],[106+h+4*sin(k*2),1155+h,148,6,4],[119+1.2*h+8*sin(k*4),1109+2*h,155,.03,.04]]),list,10+k*s,{angle:s*.6,dark:.04*k});
  }
  lock(P([[81,1532,66,2,1],[109,1471,61,3,2],[126,1394,66,3,2],[115,1331,112,2,1],[134,1275,132,2,1],[159,1237,110,.04,.05]]),list,s*6,{thin:true});
  lock(P([[68,1582,66,5,2],[80,1531,75,10,5],[80,1480,75,9,4],[78,1445,77,6,3],[69,1426,82,.035,.05]]),list,s*4,{angle:s*.4});
 }
 // Split the pointed centre fringe into softer overlapping locks.
 for(const [k,x] of [-1,1].entries()){
  lock([[x*3,1632,62,2,1],[x*12,1607,89,11,4],[x*16,1588,103,15,6],[x*24,1554,110,14,6],[x*38,1523,105,10,5],[x*57,1507+k*6,94,.03,.05]],null,5+k,{angle:x*.19,fringe:true});
  lock([[x*12,1629,63,2,1],[x*29,1603,89,10,3],[x*46,1578,96,14,7],[x*61,1540,92,12,6],[x*74,1500,76,6,3],[x*65,1479,81,.04,.03]],null,9+k,{angle:x*.44,fringe:true});
 }
 d.meshes[1].primitives[3].material=12;
 const P=get(108);
 for(let k=0;k<P.length;k+=3){
   const x=P[k],y=P[k+1],z=P[k+2];
   if(y<1.61&&z<-.06&&abs(x)<.095){
    let a=smooth((1.585-y)/.086)*smooth((.097-abs(x))/.036)*smooth((-z-.06)/.028);
    P[k]+=a*.014;P[k+1]+=a*.002;
   }
 }
 // Fine front strands break up the fringe at the eyebrows.
 for(const s of [-1,1]){
   lock([[s*14,1598,95,1,.8],[s*32,1558,117,3,2],[s*40,1525,114,2,1.4],[s*62,1503,91,.08,.04]],null,8+s,{thin:true,angle:.16*s,dark:.15});
   lock([[s*65,1559,88,1,.6],[s*77,1509,94,2.7,1],[s*85,1469,85,2,1],[s*67,1436,81,.05,.04]],null,9+s,{thin:true,angle:.37*s,dark:.18})
 }
 if(pos.length/3>65535)throw Error('index limit');
 function add(a,type,ints=false){
   const data=ints?Uint16Array.from(a):Float32Array.from(a);
   const k={SCALAR:1,VEC2:2,VEC3:3,VEC4:4}[type];
   const view=d.bufferViews.push({buffer:0,byteLength:data.byteLength,target:type==='SCALAR'?34963:34962})-1;blocks.push(Buffer.from(data.buffer));
   return d.accessors.push({bufferView:view,type,componentType:ints?5123:5126,count:data.length/k})-1
 }
 const attributes={POSITION:add(pos,'VEC3'),NORMAL:add(normal,'VEC3'),TEXCOORD_0:add(uv,'VEC2'),JOINTS_0:add(js,'VEC4',true),WEIGHTS_0:add(ws,'VEC4')};
 d.meshes[2].primitives.push({indices:add(ix,'SCALAR',true),attributes,material:12,mode:4});
 for(let id of [108,decor.POSITION,attributes.POSITION]){
  let a=d.accessors[id],arr=get(id);a.min=[Infinity,Infinity,Infinity];a.max=a.min.map(n=>-n);
  arr.forEach((x,i)=>{let k=i%3;a.min[k]=min(a.min[k],x);a.max[k]=max(a.max[k],x)})
 }
 // Correct the common root for the skinned meshes.
 for(let s of d.skins)s.skeleton=2;
 console.log('New hair vertices',pos.length/3,'triangles',ix.length/3,'hair skin',skin.joints.length);
}