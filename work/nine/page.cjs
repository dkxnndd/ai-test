const fs=require('fs');process.chdir(__dirname);
let read=f=>fs.readFileSync(f,'utf8');
let importer=read('../bed/importer.js').replace('const effects={};', 'const effects={};if(n.mesh===0)for(const [i,target] of p.targets.entries())effects["T"+i]=get(target.POSITION);');
let skin=read('../bed/skin.js').replace('uniform bool unlit;','uniform bool unlit;uniform vec3 faceState;')
.replace('if(unlit){',[
'float part=faceState.x;',
'if(part==5.&&faceState.z>.0001){',
' vec2 p=vec2((st.x-(st.x<.5?.252:.748))*8.18,(.503-st.y)*3.83);',
' vec2 h=(p-vec2(0.,.07))/.51;',
' float k=dot(h,h)-1.;float f=k*k*k-h.x*h.x*h.y*h.y*h.y;',
' vec3 love=mix(vec3(.45,.074,.39),vec3(1.,.59,.71),smoothstep(.9,-.81,p.y));',
' love=mix(love,vec3(1.,.97,.99),1.-smoothstep(-.015,.014,f));c.rgb=mix(c.rgb,love,faceState.z);',
'}',
'if(part==7.){vec2 q=(st-vec2(.5,.62))*vec2(4.3,9.);float blush=exp(-dot(q,q));c.rgb=mix(c.rgb,vec3(1.,.35,.51),blush*.76*faceState.y);}',
'if(unlit){'].join('\n').replace('smoothstep(.9,-.81,p.y)','(1.-smoothstep(-.81,.9,p.y))'))
.replace('eye dark unlit','eye dark unlit faceState')
.replace('g.uniformMatrix4fv(u.node','g.uniform3f(u.faceState,obj.d.materials.indexOf(q.m),effects.warm,effects.heart);g.uniformMatrix4fv(u.node')
.replace("q.m.extensions?.KHR_materials_unlit?1:0","[0,1,2,3,4,5,6,7,8,14].includes(obj.d.materials.indexOf(q.m))?1:0")
.replace('smoothstep(-.27,.1,l)','smoothstep(-.35,.28,l)').replace('vec3(.82,.78,.86)','vec3(.74,.72,.84)');
let js=[importer,skin,read('motion.js')].join('\n');
new Function(js);
const body=read('frame.html').replace('/*CODE*/',()=>js).replace('__MODEL__',()=>fs.readFileSync('../../outputs/Yukina-09.vrm').toString('base64'));
fs.writeFileSync('../../outputs/Yukina-Snowfall-09.html',body);
