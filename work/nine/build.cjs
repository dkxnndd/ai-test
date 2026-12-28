const fs=require('fs');process.chdir(__dirname);
const avatar=require('../eight/parts.cjs')('../../outputs/Yukina-08.vrm');
const {d,vr,get,save}=avatar;
if(vr.meta.version!=='0.8')throw Error('Requires Yukina-08.vrm');
require('./hair.cjs')(avatar);
vr.meta.title='Yukina / Snowfall 0.9';vr.meta.version='0.9';
save('../../outputs/Yukina-09.vrm');
