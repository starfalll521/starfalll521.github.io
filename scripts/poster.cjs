// Recreate the exact paused opening pose using the same rig as the scroll animation.
// A phone can display this frame without downloading and decoding both action sheets.
'use strict';
const path=require('node:path');
const sharp=require('sharp');
const {Path2D,createCanvas,loadImage}=require('@napi-rs/canvas');
global.Path2D=Path2D;
const assets=path.resolve(__dirname,'../assets');
for(const name of ['stage','wind','rooftop'])require('../'+name+'.js');
async function poster(){
 const read=async name=>loadImage(await sharp(path.join(assets,name+'.avif')).png().toBuffer());
 const [sheet,mid,hero]=await Promise.all(['sheet0','mid0','hero0'].map(read));
 const rig=BStage.build(0,sheet,mid,createCanvas);
 const seat=BStage.makeSeat(rig,hero),frame=createCanvas(1050,1575);
 rig.draw(frame.getContext('2d'),0,1050,1575,0,'seat',seat.cover(0,0,3));
 const data=frame.toBuffer('image/png');
 for(const format of ['webp','avif']){
  const image=sharp(data);
  if(format==='avif')image.avif({quality:74,effort:5,chromaSubsampling:'4:4:4'});
  else image.webp({quality:91,alphaQuality:96});
  const result=await image.toFile(path.join(assets,'seat.'+format));
  console.log(format,result.size);
 }
}
poster().catch(error=>{console.error(error);process.exitCode=1});
