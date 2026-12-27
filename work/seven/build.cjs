const fs=require('node:fs');process.chdir(__dirname);
const code=['weave','portrait','locks','ribbon','../atelier/engine','export','../atelier/play'].map(f=>fs.readFileSync(f+'.js','utf8')).join('\n');
new Function(code);
const page=fs.readFileSync('page.html','utf8');
fs.mkdirSync('../../outputs',{recursive:true});
fs.writeFileSync('../../outputs/Yukina-Atelier-07.html',page.replace('/*CODE*/',()=>code));
const room=fs.readFileSync('../../outputs/Yukina-ModelRoom-06.html','utf8');
fs.writeFileSync('../../outputs/Yukina-ModelRoom-07.html',room.replaceAll("d.asset?.generator==='Yukina Atelier / 0.6'", "['Yukina Atelier / 0.6','Yukina Atelier / 0.7'].includes(d.asset?.generator)"));
