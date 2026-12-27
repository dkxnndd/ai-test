const fs=require('node:fs');process.chdir(__dirname);
const geometry=fs.readFileSync('geometry.js','utf8').replace(/\bpart\b/g,'meshPart').replace('vert.push(...loc(p),...dir(n),...C,m,u,v)','vert.push(...loc(p),...dir(n),...C,m+100*joint,u,v)');
const code=[geometry,...['dress','hair','face','studio','pose'].map(n=>fs.readFileSync(n+'.js','utf8'))].join('\n');
new Function(code);
fs.writeFileSync('../../outputs/Yukina-Preview.html',fs.readFileSync('preview.html','utf8').replace('/*PREVIEW*/',()=>code))
