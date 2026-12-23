/* Five independently addressable views. The same controller is used by the
   static per-directory entries and the portable, hash-only edition. */
const volumes=(()=>{
 const paths=['blog','library','works','about'],keys=data.map(a=>a.key);
 const file=location.protocol==='file:'||!!window.bsideMedia;
 const here=document.currentScript?.src,base=here?new URL('.',here).pathname:'/';
 // Keep picture sources relative to the site, even after history.pushState
 // changes the document directory before a lazy load or screen rotation.
 if(!file){
  for(const src of document.querySelectorAll('.room-shot source[srcset]')){
   src.srcset=new URL(src.getAttribute('srcset'),document.baseURI).pathname;
  }
  const wide=document.querySelector('.room-shot img');
  if(wide){
   // A failed transfer of the selected AVIF does not make <picture>
   // automatically try its WebP sources. Keep a usable cover on retry.
   const fallback=()=>{
    if(wide.currentSrc.endsWith('.avif')){
     wide.parentElement.querySelectorAll('source[type="image/avif"]').forEach(s=>s.remove())
    }
   };
   wide.addEventListener('error',fallback);
   if(wide.complete&&!wide.naturalWidth)fallback();
   wide.src=base+'assets/booth.webp'
  }
  // Directory entries have two early picture sources. Stabilise their
  // URLs too, before the first navigation changes the relative base.
  for(const img of document.querySelectorAll('.cover-sources img')){
   const source=img.previousElementSibling;
   source.srcset=new URL(source.srcset,document.baseURI).pathname;
   img.setAttribute('src',img.src)
  }
 }
 const at=(id)=>{
  if(!id||id==='home'||id==='cover')return -1;
  if(id.startsWith('read/'))return 0;
  const slug=id.replace(/^(cover|film)\//,'');
  const i=keys.indexOf(slug);
  return i!==-1?i:paths.indexOf(slug)
 };
 function current(){
  const hash=location.hash.slice(1);
  if(hash==='home'||hash==='cover')return 'home';
  if(hash&&at(hash)>=0)return hash;
  const bits=location.pathname.split('/').filter(Boolean);
  if(bits.at(-1)==='index.html')bits.pop();
  const i=file?-1:paths.indexOf(bits.at(-1));
  return i<0?'home':'cover/'+keys[i]
 }
 function href(id){
  const i=at(id);
  if(i<0)return file?'#home':base;
  const cover='cover/'+keys[i];
  return file?'#'+id:base+paths[i]+'/'+(id===cover?'':'#'+id)
 }
 function replace(id,state){history.replaceState(state,'',href(id))}
 const start=at(current());
 function connect(el,id){
  el.dataset.open=id;
  el.setAttribute('href',href(id));
 }
 function links(){
  document.querySelectorAll('a[href^="#"]').forEach(el=>{
   const id=el.getAttribute('href').slice(1);
   if(id==='home'||at(id)>=0)connect(el,id)
  })
 }
 function label(i){
  const page=i<0?'home':keys[i];
  const root=document.documentElement;
  root.dataset.volume=page;
  root.classList.toggle('in-lot',i<0);
  document.title=(i<0?'B 面 · 我的个人杂志':data[i].zh+' · B 面');
  const skip=document.querySelector('.skip');
  if(skip){
   connect(skip,i<0?'cover/notes':page);
   skip.textContent=i<0?'进入个人博客':'跳到'+data[i].zh+'正文'
  }
 }
 label(start);
 return {at,current,href,replace,label,links,file,start,base,paths};
})();
