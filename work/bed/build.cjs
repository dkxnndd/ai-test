const fs=require("node:fs"),path=require("node:path");process.chdir(__dirname);
const src=['geometry','illustrations','shell','bed','desk','render','pipeline','controls'].map(n=>fs.readFileSync(n+'.js','utf8')).join('\n');
new Function(src);
fs.writeFileSync('../../outputs/Yukina-Bedroom.html',fs.readFileSync('page.html','utf8').replace('/*MODULES*/',()=>src));
