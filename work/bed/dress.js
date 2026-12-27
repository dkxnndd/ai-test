// 人物尺寸使用米。关节编号随每个顶点写入静态网格，姿势在着色器里更新。
let joint=0;
const skin='ffded0',peach='f4b8af',blanc='fff9f3',lace='f8f8ff',silk='e2e2f1',deep='222238',navy='323247',onyx='161624',fog='aaaec9',gold='e5b777',azure='659fd0',aqua='9ce3e4',purple='8377b3';
const SATIN=1,RIBBON=2,SKIN=3,HAIR=4,GILT=5,IRIS=6,SHOE=7,KNIT=8,JEWEL=9,ACCENT=10,OUTLINE=11;
const spline=(list,t)=>{
 let q=clamp(t)*(list.length-1),i=min(list.length-2,Math.floor(q)),s=q-i;
 const a=list[max(i-1,0)],b=list[i],c=list[i+1],d=list[min(i+2,list.length-1)];
 return b.map((x,j)=>x+.5*s*(c[j]-a[j]+s*(2*a[j]-5*x+4*c[j]-d[j]+s*(3*(x-c[j])+d[j]-a[j]))))
};
const pathLine=(points,r,c,m,s=9)=>curve(points.length*5,u=>spline(points,u),r,c,m,s);
function part(id,fn){let prev=joint;joint=id;fn();joint=prev}
function torso(profile,c,m=SATIN,n=56,k=26,edit=null){
 surf(n,k,(u,v)=>{
  let [y,rx,rz,z=0,x=0]=spline(profile,v),a=tau*(u-.5);
  let p=[x+sin(a)*rx,y,z+cos(a)*rz,u,v];
  return edit?edit(p,a,v):p
 },c,m)
}
function strip(surface,v,r,c,m=GILT,n=82){curve(n,u=>surface(u,v).slice(0,3),r,c,m,6)}
function gem(x,y,z,s){
 oval(x,y,z,s,s*1.26,s*.44,gold,GILT);oval(x,y,z+.004,.8*s,s*1.05,s*.48,'579ed2',JEWEL);
 oval(x-s*.21,y+s*.4,z+.004+s*.46,s*.17,s*.21,s*.075,'fbffff',ACCENT,10,6);
}
function bow(x,y,z,scale,rot=0,c=deep){
 group(x,y,z,0,()=>{
  for(let sign of [-1,1]){
   function loop(u,v){
    let a=v*tau,r=.012+.023*u,k=sin(u*PI/2);
    return [sign*scale*(.007+.073*k),scale*(.017*k+r*cos(a)),scale*(.014*sin(a)+.008*sin(u*4)+.004*cos(a*3)),u,v,.86+.1*sin(a*3)+.06*cos(a)]
   }
   surf(14,22,loop,c,RIBBON);curve(26,t=>loop(.8,t).slice(0,3),.00145*scale,gold,GILT,5);
   function tail(u,v){let a=2*u-1;return [sign*scale*(.011+.033*v+.018*a),scale*(-.008-.104*v-.011*abs(a)*pow(v,6)),scale*(-.003+.04*v+.01*sin(v*PI)+.005*cos(a*PI)),u,v]}
   surf(12,14,tail,c,RIBBON);strip(tail,.94,.0015*scale,gold,GILT,14)
  }
  oval(0,0,.012*scale,.02*scale,.018*scale,.013*scale,c,RIBBON)
 },0,rot)
}
function legs(){
 for(let s of [-1,1]){
  group(.083*s,0,s===1?.033:-.032,s*.115,()=>{
   torso([[.053,.028,.026,0],[.11,.029,.034,0],[.157,.031,.035,-.004],[.29,.049,.055,-.02],[.375,.049,.05,-.008],[.443,.044,.045,.011],[.475,.048,.049,.012],[.571,.062,.066,.002],[.74,.075,.079,0],[.827,.072,.065,0]],'39384f',KNIT,36,38);
   for(let y of [.511,.534])cyl(0,y,.003,.059,.008,'59556a',KNIT,.06);
   // 有鞋跟的圆头搭带皮鞋
   torso([[.013,.047,.097,.043],[.022,.051,.109,.046],[.034,.051,.11,.045],[.05,.05,.109,.043],[.068,.047,.091,.029],[.082,.041,.059,.004],[.096,.035,.042,-.003]],'292337',SHOE,42,25);
   torso([[.006,.044,.068,.089],[.014,.05,.073,.088],[.024,.05,.071,.087]],onyx,SHOE,32,8);
   box(0,.018,-.018,.076,.036,.073,onyx,SHOE,.012);
   curve(24,t=>[.041*cos(t*PI),.054+.05*sin(t*PI),.032+.009*sin(t*PI)],.008,navy,SHOE);
   oval(.043*s,.065,.032,.006,.011,.011,gold,GILT,12,8)
  })
 }
}
function frock(){
 // 四层不同波长的裙褶、裙里和镶边
 const shape=(u,v,k=0)=>{
  let a=tau*(u-.5),r=.112+.224*pow(v,.79),f=sin(a*18+.13)*.016+sin(a*9+.6)*.008;
  let x=sin(a)*(r+v*f+k),z=cos(a)*(.86*r+v*f+k)-.011*v;
  return [x,1.021-.472*v+(.009*cos(9*a)+.003*sin(18*a))*v*v,z,u,v,.94+.076*cos(18*a)]
 };
 surf(182,27,shape,navy,SATIN,-1);
 for(let v of [.905,.92,.986])strip(shape,v,.0024,v===.92?gold:'9692ae',GILT,185);
 for(let j=0;j<2;j++){
  let f=(u,v)=>{let [x,y,z]=shape(u,.982,-.014-j*.021),a=tau*u,d=.013*v+.008*sin(48*a)*(.55+v*.45);
   return [x+d*sin(a-PI),y+.012-j*.018-v*.049+.004*v*cos(48*a),z+d*cos(a-PI),u,v,.91-.065*cos(48*a)]};
  surf(296,5,f,j?'9d9bb8':lace,SATIN);strip(f,.98,.0019,j?navy:blanc,SATIN,290)
 }
 
 // 遮住裙底内层
 surf(72,2,(u,v)=>[sin(tau*u)*.32*v,.559,cos(tau*u)*.277*v-.01],deep,SATIN);
 let apron=(u,v)=>{
  let a=(2*u-1)*(.95-.075*v-.15*pow(v,12)),t=.068+v*(.786-.109*pow(abs(2*u-1),5));
  let p=shape(.5+a/tau,t,.015);
  p[2]+=.007;p[3]=u;p[4]=v;p[5]=.976+.03*cos(18*a);return p
 };
 surf(84,26,apron,blanc,SATIN);
 for(let v of [.947,.969])strip(apron,v,.0016,v>.96?'bdc1d7':gold,GILT,86);
 const side=(t)=>t<.263?[0,t/.263]:t>.737?[1,1-(t-.737)/.263]:[(t-.263)/.474,1];
 surf(276,6,(t,h)=>{
  let [u,v]=side(t),p=apron(u,v),a=tau*43*t;
  return [p[0]+(2*u-1)*h*.019,p[1]-h*(.021+.004*cos(a))*pow(v,4),p[2]+.004+.006*h*sin(a),t,h,.92+.07*sin(a)]
 },lace,SATIN);
 group(0,1,-.126,PI,()=>bow(0,0,0,1.63,0,'e4e4ef'));
}
function outfit(){
 torso([[.977,.118,.096],[1.034,.109,.093],[1.10,.126,.104],[1.178,.153,.125,.011],[1.214,.154,.126,.009],[1.265,.162,.104],[1.297,.189,.088,-.005],[1.327,.13,.07],[1.342,.058,.052]],deep,SATIN,64,32);
 // 胸前的白色围裙，肩部到腰部的双层荷叶边
 function bib(u,v){
  let [y,w,d,k]=spline([[1.021,.072,.099,.032],[1.097,.082,.109,.027],[1.188,.11,.144,.035],[1.232,.121,.134,.034],[1.279,.126,.099,.028],[1.323,.12,.074,.024]],v);
  let a=2*u-1;
  return [w*a,y,d-k*a*a+.0025*cos(5*PI*a),u,v]
 }
 surf(48,27,bib,blanc,SATIN);
 for(let s of [-1,1]){
  let f=(u,v)=>{let p=bib(s>0?1:0,v),a=v*PI*21;
   return [p[0]+s*(.003+.034*u*(.61+.45*v)),p[1]+.004*u*cos(a),p[2]+.003+.01*u*sin(a)+.008*sin(u*PI),u,v,.94+.05*cos(a)]};
  surf(6,98,f,lace,SATIN);curve(50,t=>f(0,t).slice(0,3),.003,gold,GILT,6);
  curve(90,t=>f(.95,t).slice(0,3),.002,'d4d2e2',SATIN,6);
  pathLine([[s*.114,1.314,.077],[s*.118,1.342,.018],[s*.117,1.314,-.052],[s*.074,1.18,-.11],[s*.051,1.021,-.086]],.017,lace,SATIN)
 }
 for(let v of [.118,.295,.45,.573]){let [x,y,z]=bib(.5,v);oval(x,y,z+.004,.0067,.0067,.004,gold,GILT,15,9)}
 const waistband=(u,v)=>{
  let a=u*tau;
  return [(.155-.034*v)*sin(a),.989+.054*v,(.15-.037*v)*cos(a),u,v]
 };
 surf(86,10,waistband,navy,RIBBON);
 for(let h of [.125,.90])strip(waistband,h,.00185,gold,GILT,96);
 gem(0,1.015,.137,.015);
 torso([[1.298,.057,.052],[1.335,.041,.044],[1.42,.042,.043]],skin,SKIN);
 torso([[1.293,.071,.064],[1.312,.062,.058],[1.341,.053,.046],[1.353,.052,.049]],navy,RIBBON,40,9);
 curve(68,t=>[.054*sin(t*tau),1.35,.051*cos(t*tau)],.0026,gold,GILT);
 for(let s of [-1,1]){
  let collar=(u,v)=>{
   let a=u*(1-u)*4;
   return [s*(.012+.128*u),1.327-.011*u-(.021+.034*a)*v,.081-.025*u+.027*v+.006*a,u,v]
  };
  surf(28,10,collar,silk,SATIN);
  strip(collar,.964,.00175,'c3bfd0',SATIN,36)
 }
 bow(0,1.294,.119,.965,0,'353956');gem(0,1.291,.145,.016)
}
function hands(s){
 // 独立的指节、手掌与拇指
 torso([[.708,.026,.013,.084,s*.308],[.719,.033,.019,.079,s*.308],[.753,.032,.021,.073,s*.307],[.778,.023,.018,.068,s*.306],[.801,.022,.017,.065,s*.305]],skin,SKIN,28,14);
 for(let i=0;i<4;i++){
  let x=s*(.308+(i-1.5)*.0154),d=s*(i-1.5)*.0035,h=[.064,.069,.062,.05][i],r=[.0087,.0086,.0081,.0075][i];
  let v=[[x,.722,.081],[x+d*.47,.703,.084],[x+d,.718-h*.61,.087],[x+d*1.53,.718-h,.097]];
  tube(v,[r,r*.99,r*.9,r*.77],skin,SKIN,10);
  oval(...v[3],r*.78,r*.84,r*.8,skin,SKIN,10,7)
 }
 tube([[s*.288,.757,.079],[s*.276,.738,.081],[s*.263,.722,.094],[s*.259,.702,.105]],[.014,.012,.01,.0086],skin,SKIN,11);oval(s*.259,.702,.105,.009,.01,.009,skin,SKIN,12,7)
}
function arms(){
 for(let s of [-1,1]){
  const i=s<0?4:7;
  part(i,()=>{
   torso([[1.021,.038,.039,.016,s*.27],[1.10,.046,.046,.015,s*.242],[1.21,.05,.051,0,s*.211],[1.289,.047,.049,0,s*.182]],navy,SATIN,32,14);
   torso([[1.154,.053,.057,.007,s*.226],[1.194,.069,.073,.008,s*.225],[1.245,.078,.081,0,s*.213],[1.299,.068,.069,-.004,s*.202],[1.331,.049,.051,0,s*.189],[1.337,.008,.013,0,s*.177]],navy,SATIN,54,23,(p,a,v)=>{
    p[0]+=.005*sin(a)*cos(a*11)*sin(v*PI);p[2]+=.005*cos(a)*cos(a*11)*sin(v*PI);p[5]=.965+.045*cos(a*11);return p
   });
   group(.23*s,1.162,.007,0,()=>{
    cyl(0,0,0,.061,.034,blanc,SATIN,.063);
    for(let h of [-.013,.012])cyl(0,h,0,.063,.004,gold,GILT);
    bow(0,-.016,.055,.412,-.15*s,deep)
   },0,s*.246)
  });
  part(i+1,()=>{
   oval(.267*s,1.031,.016,.038,.046,.041,navy,SATIN);
   torso([[.795,.024,.027,.065,.304*s],[.864,.032,.034,.048,.295*s],[.957,.039,.043,.028,.279*s],[1.039,.038,.04,.016,.265*s]],navy,SATIN,30,16);
   group(.302*s,.808,.062,0,()=>{
    cyl(0,.006,0,.037,.055,blanc,SATIN,.034);
    cyl(0,.01,0,.038,.014,deep,RIBBON);cyl(0,.008,0,.039,.003,gold,GILT);
    surf(90,5,(u,v)=>{let a=tau*u,r=.034+v*(.014+.004*sin(14*a));return [r*sin(a),-.017-v*.023+.003*cos(a*14),r*cos(a),u,v]},lace,SATIN);
    gem(0,.009,.038,.007)
   },-.18,s*.12)
  });
  part(i+2,()=>hands(s))
 }
}
