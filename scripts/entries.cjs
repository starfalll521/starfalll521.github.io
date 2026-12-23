// Build directory entries so refresh, a shared URL and "open in new tab"
// work without a server rewrite rule. Relative assets also work on a subpath.
const fs=require('node:fs'),path=require('node:path');
const dir=path.resolve(process.argv[2]||path.resolve(__dirname,'..'));
const source=fs.readFileSync(path.join(dir,'index.html'),'utf8');
const names=['个人博客','资源库','个人作品','关于我'];
const pages=['blog','library','works','about'];
const keys=['notes','links','work','about'];
const descriptions=['跟着纸飞机翻开博客，读一篇关于配色、动效或音乐的手记。','翻找角色画稿、配色和动作分镜，也可以存下自己的文件与链接。','试试双色网点、配色采样器和八拍鼓机，用喜欢的一帧印一张海报。','读读建站手记，在雨里写一张可以带走的明信片。'];
for(const [i,slug] of pages.entries()){
 const sub=path.join(dir,slug);fs.mkdirSync(sub,{recursive:true});
 const html=source.replace('class="in-lot" data-volume="home"','data-volume="'+keys[i]+'"')
   .replace(/<title>[^<]+<\/title>/,'<title>'+names[i]+' · B 面</title>')
   .replace(/<meta name="description"[^>]*>/,'<meta name="description" content="'+descriptions[i]+'">')
   .replace(/<meta property="og:title"[^>]*>/,'<meta property="og:title" content="'+names[i]+' · B 面">')
   .replace(/<meta property="og:description"[^>]*>/,'<meta property="og:description" content="'+descriptions[i]+'">')
   .replaceAll('https://starfalll521.github.io/"','https://starfalll521.github.io/'+slug+'/"')
   .replace(/^<link rel="preload".*>\s*$/gm,'')
   .replace('<link rel="stylesheet"', '<link rel="preload" as="image" href="assets/hero'+i+'.webp">\n<link rel="stylesheet"')
   .replace(/(<(?:script|source|img|link) [^>]*?(?:src|srcset|href)=")(?!data:|https?:|\/|#)/g,'$1../')
   .replaceAll('fetchpriority="high"','loading="lazy" fetchpriority="low"')
 fs.writeFileSync(path.join(sub,'index.html'),html,'utf8')
}
// Old project links still arrive on this origin. The destination always
// comes from the four known chapter paths, never from a query parameter.
for(const slug of ['',...pages]){
 const out=path.join(dir,'b-side',slug);
 fs.mkdirSync(out,{recursive:true});
 const dest=slug?'/'+slug+'/':'/';
 const html=[
  '<!doctype html>',
  '<html lang="zh-CN"><head><meta charset="utf-8">',
  '<meta name="viewport" content="width=device-width,initial-scale=1">',
  '<meta name="robots" content="noindex">',
  '<title>B 面 · 试听室</title>',
  '<link rel="canonical" href="https://starfalll521.github.io'+dest+'">',
  '<script>location.replace('+JSON.stringify(dest)+'+location.search+location.hash)</script>',
  '<noscript><meta http-equiv="refresh" content="0;url='+dest+'"></noscript>',
  '</head><body><a href="'+dest+'">前往 B 面试听室</a></body></html>',''
 ].join('\n');
 fs.writeFileSync(path.join(out,'index.html'),html,'utf8');
}
console.log(pages.join(' '));
