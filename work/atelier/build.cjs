const fs=require('node:fs');process.chdir(__dirname);
const code=['weave','portrait','locks','ribbon','engine','export','play'].map(f=>fs.readFileSync(f+'.js','utf8')).join('\n');
new Function(code);
const page=fs.readFileSync('page.html','utf8');
fs.writeFileSync('../../outputs/Yukina-Atelier.html',page.replace('/*CODE*/',()=>code))
