const fs=require('fs');process.chdir(__dirname);
const js=['importer.js','skin.js','view.js'].map(f=>fs.readFileSync(f,'utf8')).join('\n');
new Function(js);fs.writeFileSync('../../outputs/Yukina-ModelRoom-06.html',fs.readFileSync('screen.html','utf8').replace('/*CODE*/',()=>js))
