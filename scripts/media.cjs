// Optional. The checked-in compressed copies are ready for GitHub Pages.
// Additional source PNGs may be kept outside the public repository.
const fs = require('node:fs');
const path = require('node:path');
const sharp = require('sharp');
const target = path.resolve(__dirname, '../assets');
const originals = process.argv[2] && path.resolve(process.argv[2]);
const jobs = [['booth-phone',74], ['booth',76]];
for (let i=0; i<4; i++) {
  for (const [kind,q] of [['hero',74],['sheet',76],['mid',76],['detail',67],['bg',66]]) jobs.push([kind+i,q]);
}
for (const n of [4,5,6]) jobs.push(['art'+n,75]);
sharp.concurrency(3);
async function encode() {
  for (const [name,quality] of jobs) {
    const file = name+'.png', dest=path.join(target,name+'.avif');
    const source=[target,originals].filter(Boolean).map(dir=>path.join(dir,file)).find(p=>fs.existsSync(p));
    if (!source && fs.existsSync(dest)) continue;
    if (!source) throw Error('Missing source for '+name);
    const {width,height,hasAlpha}=await sharp(source).metadata();
    const web=await sharp(path.join(target,name+'.webp')).metadata();
    if(width!==web.width||height!==web.height) throw Error('Image size changed for '+name);
    const result=await sharp(source).avif({quality,effort:5,chromaSubsampling:'4:4:4'}).toFile(dest);
    if (result.width!==width||result.height!==height||(hasAlpha&&result.channels!==4)) throw Error('Check output for '+name);
    console.log(name,Math.round(result.size/1024)+' KiB');
  }
}
encode().catch(e=>{console.error(e);process.exitCode=1});
