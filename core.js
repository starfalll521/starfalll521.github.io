'use strict';
if('scrollRestoration' in history)history.scrollRestoration='manual';
const $=s=>document.querySelector(s),$$=s=>Array.from(document.querySelectorAll(s)),txt=(s,t)=>$(s).textContent=t;
const root=document.documentElement, hero=$('#hero'),big=$('#big'), reader=$('#reader'), radio=$('#music'),small=$('#small'), audio=$('#audio');
const svg=id=>'<svg aria-hidden="true"><use href="#'+id+'"/></svg>',ic=id=>svg('i-'+id), mark=i=>'<svg viewBox="0 0 100 100" class="mark" aria-hidden="true">'+data[i].mark+'</svg>';
const esc=t=>String(t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x)), two=n=>String(n).padStart(2,'0');
const localArt=file=>volumes.base+'assets/'+file;
const media=window.bsideMedia || Array.from({length:7},(_,i)=>localArt('art'+i+'.png')).concat(songs.map((s,i)=>localArt('track'+i+'.mp3')));
const sourceImage=media.slice(0,7);
const crewOriginal=name=>({
 wide:media[31]||localArt('crew-wide.png'),tall:media[32]||localArt('crew-tall.png'),
 booth:media[33]||localArt('booth.png'),phone:media[34]||localArt('booth-phone.png')
}[name]);
const avifReady=!!window.bsideCodec?.naturalWidth;
const webImage=url=>{
 if(window.bsideMedia)return url;
 const compact=avifReady&&/\/(?:seat|booth(?:-phone)?|(?:hero|sheet|bg|detail|mid)[0-3]|art[456])\.png$/.test(url);
 return url.replace(/\.png$/,compact?'.avif':'.webp')
};
let dialogVisible=false;
new MutationObserver(()=>{
 const open=!!$('dialog[open]');
 if(dialogVisible===open)return;
 dialogVisible=open;
 document.dispatchEvent(new Event('bside-dialog'))
}).observe(document.body,{subtree:true,attributes:true,attributeFilter:['open']});
const images=sourceImage.map(webImage);
const sourceScene=['hero','sheet','bg','detail','mid'].flatMap((type,j)=>data.map((_,i)=>media[11+j*4+i]||localArt(type+i+'.png')));
const sceneFiles=sourceScene.map(webImage);
const covers=sceneFiles.slice(0,4);
if(!window.bsideMedia)covers[0]=webImage(localArt('seat.png'));
for(let i=0;i<4;i++){
 root.style.setProperty('--pose'+i,'url("'+covers[i]+'")');
 root.style.setProperty('--scene'+i,'url("'+sceneFiles[8+i]+'")');
 root.style.setProperty('--detail'+i,'url("'+sceneFiles[i+12]+'")');
 root.style.setProperty('--sheet'+i,'url("'+sceneFiles[4+i]+'")')
}
const artURL=i=>'url("'+images[i]+'")';
for(let i=0;i<7;i++)root.style.setProperty('--art'+i,artURL(i));
const edgeClips=['inset(0 50% 0 0)','inset(0 0 0 50%)','inset(0)','inset(0 0 0 50%)'];
function portrait(el,i){
 const a=data[i];
 el.style.setProperty('--face',artURL(a.img));
 el.style.setProperty('--focus',a.anchor);
 el.style.setProperty('--aspect',i===2?'1122/1402':'1728/910');
 el.style.setProperty('--trim',edgeClips[i]);
}
$$('[data-return]').forEach((a,i)=>portrait(a,i));
function storeGet(k,d){try{return JSON.parse(localStorage.getItem('b-side.1.'+k))??d}catch{return d}}
function storeSet(k,v){try{localStorage.setItem('b-side.1.'+k,JSON.stringify(v));return true}catch{return false}}
let popTimer=0;
function say(s){
 const n=$('.toast');let owner=$('dialog[open]')||document.body;
 if(owner!==n.parentElement)owner.append(n);
 n.textContent=s;n.classList.add('show');clearTimeout(popTimer);
 popTimer=setTimeout(()=>n.classList.remove('show'),2300)
}
async function copyText(value,msg='已复制'){
 let ok=false;
 try{await navigator.clipboard.writeText(value);ok=true}catch{
  const t=document.createElement('textarea');const focus=document.activeElement;
  t.value=value;t.style.cssText='position:fixed;opacity:0;top:0;left:0';
  ($('dialog[open]')||document.body).append(t);t.select();try{ok=document.execCommand('copy')}catch{}t.remove();focus?.focus({preventScroll:true})
 }
 if(!ok)window.prompt('请选择并复制',value);else say(msg);
}
function downloadText(filename,value,type='text/plain'){
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([value],{type:type+';charset=utf-8'}));a.download=filename;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),8000)
}
function showDialog(el){
 if(!el.open)el.showModal();
 el.scrollTop=0;el.scrollLeft=0
}
function showSmall(title,html,color){
 txt('#small-title',title);$('#small-body').innerHTML=html;
 small.style.setProperty('--accent',color||data[cur].accent);showDialog(small)
}
function dismiss(){Array.from(document.querySelectorAll('dialog[open]')).reverse().forEach(d=>d.close())}
$$('dialog').forEach(d=>{
 let out=false;
 function outside(e){let r=d.getBoundingClientRect();return e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom}
 d.addEventListener('pointerdown',e=>{out=e.target===d&&outside(e)});
 d.addEventListener('click',e=>{if(out&&e.target===d&&outside(e))d.close();out=false});
 d.addEventListener('close',()=>{if(d.querySelector('.toast'))document.body.append(d.querySelector('.toast'))})
});
const motionQuery=matchMedia('(prefers-reduced-motion: reduce)');
let cutDown=!!storeGet('reduce',false);
function less(){return cutDown||motionQuery.matches}
function applyMotion(){
 root.classList.toggle('still',less());
 $('#motion').setAttribute('aria-pressed',String(less()));txt('#motion',motionQuery.matches?'已跟随系统减弱动效':cutDown?'恢复动效':'减少动效');
 $('#motion').disabled=motionQuery.matches;
 window.motionDesk?.rebuild();
 window.driveScene?.onMotion();
 if(less())$$('[data-reveal]').forEach(el=>el.classList.add('in-view'))
}
motionQuery.addEventListener('change',applyMotion);
$('#motion').onclick=()=>{cutDown=!cutDown;storeSet('reduce',cutDown);applyMotion()};
applyMotion();
let cur=Math.max(0,volumes.start),gallery=0,activePage=volumes.start,splicing=false;
const lobby=$('#home'),openTemplate=$('.opening'),prototypeCover=openTemplate.cloneNode(true);
const faceLabels=['放飞纸飞机','递出磁带','踩板起跳','撑开雨伞'];
const cueFigures=['','<path d="M6 22V17a15 15 0 0 1 30 0v5M6 17h6v12H8a4 4 0 0 1-4-4v-4a4 4 0 0 1 2-4Zm30 0h-6v12h5a4 4 0 0 0 4-4v-4a4 4 0 0 0-3-4Z"/>','<path d="M3 19q3 4 9 2l22-9q4-2 5-7"/><circle cx="15" cy="25" r="3"/><circle cx="32" cy="18" r="3"/>','<path d="M4 18q2-13 17-13t18 13q-6-4-12 0-6-4-12 0-5-4-11 0ZM21 5V2m0 15v9a4 4 0 0 1-8 0"/>'];
// Keep a distinct document position for each cover. Only the first page
// owns the original IDs. All SVG references stay local to their own issue.
const issues=data.map((a,i)=>{
 const el=i?prototypeCover.cloneNode(true):openTemplate;
 const parts={};
 el.dataset.issue=String(i);el.style.setProperty('--accent',a.accent);
 el.querySelectorAll('[id]').forEach(node=>{
  const ref=node.id;parts[ref]=node;node.classList.add('leaf-'+ref);
  if(i)node.id=ref+'-'+a.key
 });
 if(i){
  el.querySelectorAll('use[href="#sil"]').forEach(node=>node.setAttribute('href','#'+parts.sil.id));
  parts.full.setAttribute('clip-path','url(#'+parts.slice.id+')');
  document.getElementById(a.key).before(el);
  parts['read-in-order'].querySelector('.fold-icon').innerHTML=cueFigures[i]
 }
 const h=parts.hero;
 h.style.setProperty('--anchor',a.anchor);
 h.style.setProperty('--trim',edgeClips[i]);h.dataset.person=String(i);
 h.setAttribute('aria-label',a.zh+'封面');
 parts['watch-film'].setAttribute('aria-label','播放'+a.zh+'分镜');
 parts['play-all'].setAttribute('aria-label','连播四幕，当前为'+a.zh+'封面');
 const intro=parts['read-in-order'];
 intro.querySelector('.cue-lines>span').textContent=faceLabels[i];
 intro.setAttribute('aria-label','进入第'+['一','二','三','四'][i]+'幕，向下滚动'+faceLabels[i]);
 parts['film-label'].textContent=['播放纸飞机','播放倒带','播放腾空','播放雨中来信'][i];
 parts.issue.textContent='VOL. '+a.tag;parts.strap.textContent=a.strap;parts.word.textContent=a.word;
 parts.num.textContent=a.tag;parts.title.textContent=a.zh;parts.desc.textContent=a.headline;parts.edge.textContent='SIDE B  /  '+a.tag;
 parts.pin.innerHTML=mark(i);
 parts.sil.setAttribute('d',cuts[i]);
 const pose=parts.pose;
 pose.onerror=()=>{
  if(pose.src.endsWith('.avif')){pose.src=pose.src.replace(/\.avif$/,'.webp');return}
  pose.hidden=true;parts.full.setAttribute('href',images[i])
 };
 parts.art.setAttribute('aria-label','放大'+a.who+'动作稿');
 parts.enter.href='#'+a.key;
 parts.enter.querySelector('span').textContent=['直接读博客','直达资源库','直接看作品','认识站主'][i];
 parts.enter.querySelector('use').setAttribute('href','#i-'+['book','folder','grid','mail'][i]);
 parts.latest.textContent=[posts[0].title,'封面原画和本期四色油墨','用网点实验室印一张双色海报','关于这本杂志的来路'][i];
 el.querySelectorAll('.jumps button').forEach((btn,j)=>btn.setAttribute('aria-pressed',String(i===j)));
 const proof=el.querySelector('.proof-button');
 proof.onclick=()=>{
  const yes=h.classList.toggle('colour');
  proof.setAttribute('aria-pressed',String(yes));proof.querySelector('span').textContent=yes?'网点':'原色';
  proof.setAttribute('aria-label',yes?'恢复网点印刷':'显示原色画稿')
 };
 return {el,h,parts,i,proof}
});
function navActive(i){
 activePage=i;cur=i<0?0:i;
 volumes.label(i);
 $('.bar').style.setProperty('--accent',data[cur].accent);
 root.style.setProperty('--accent',data[cur].accent);
 $$('.tabs a').forEach((x,j)=>x.setAttribute('aria-current',String(j===i+1)))
}
volumes.links();
navActive(activePage);
function changeVolume(i,transfer=false){
 if(activePage===i)return;
 navActive(i);
 window.motionDesk?.mountPage(i,transfer);
 window.driveScene?.activate(i)
}
function recordPage(id,replace=false){
 const url=volumes.href(id);
 if(replace){volumes.replace(id,null);return}
 if(new URL(url,location.href).href===location.href)return;
 window.motionDesk?.stash(id);
 history.pushState(null,'',url)
}
function preloadRole(i){
 if(!issues[i])return;
 const issue=issues[i],parts=issue.parts,pic=parts.pose;
 if(!issue.loading){
  pic.fetchPriority='high';pic.loading='eager';pic.src=covers[i];
  issue.loading=pic.decode().catch(()=>{})
 }
 return issue.loading
}
function loadPrint(i){
 const {paper,proof}=issues[i].parts;
 if(paper.hasAttribute('src'))return;
 for(const img of [paper,proof.querySelector('img')]){
  img.fetchPriority='low';
  img.onerror=()=>{if(img.src.endsWith('.avif'))img.src=img.src.replace(/\.avif$/,'.webp')};
  img.src=images[data[i].img]
 }
}
function coverBase(i){return issues[i].el.closest('.runway')||issues[i].el}
function destination(id){
 if(!id||id==='home'||id==='cover')return lobby;
 if(id.startsWith('cover/')){
  const i=data.findIndex(a=>a.key===id.slice(6));
  return i<0?null:coverBase(i)
 }
 return document.getElementById(id)
}
function destY(el){
 return el===lobby?0:Math.max(0,Math.round(el.getBoundingClientRect().top+scrollY-$('.bar').offsetHeight))
}
function scrollToTarget(id,write=true,instant=false){
 const el=destination(id);if(!el)return;
 const home=el===lobby,solo=id.startsWith('cover/');
 if(id!=='work'&&running)stopBeats();
 const i=data.findIndex(a=>a.key===(solo?id.slice(6):id));
 if(write)recordPage(home?'home':id);
 if(home||i>=0)changeVolume(home?-1:i);
 if(i>=0){preloadRole(i);window.motionDesk?.prepare(i,!solo)}
 const top=destY(el);
 window.scrollTo({top,behavior:!instant&&!less()?'smooth':'instant'});
 if(instant)window.motionDesk?.settle();
 if(write){
  const focus=home?lobby:solo?issues[i].parts.title:el.querySelector('h2');
  if(focus){focus.tabIndex=-1;focus.focus({preventScroll:true})}
 }
}
function seekCover(i){
 if(big.open){viewArt(i);return}
 jumpTo('cover/'+data[i].key)
}
function flip(step,from=cur){const base=big.open?gallery:from;seekCover((base+step+4)%4)}
let poseMode=false;
$('#toggle-pose').onclick=()=>{poseMode=!poseMode;viewArt(gallery)};
big.addEventListener('close',()=>poseMode=false);
function viewArt(i){
 gallery=i;const a=data[i];big.classList.remove('large');big.style.setProperty('--accent',a.accent);const src=poseMode?sourceScene[i]:sourceImage[i];$('#detail').src=src;$('#detail').alt=a.who+(poseMode?'动作稿':'全身原画');
 txt('#figuretitle',a.who);txt('#toggle-pose',poseMode?'看立绘':'看动作稿');$('#save').download=a.file+(poseMode?'-动作':'')+'.png';$('#save').href=src;showDialog(big)
}
$('#detail').onclick=e=>{
 const r=e.target.getBoundingClientRect(),x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height;
 const magnified=big.classList.toggle('large');
 big.scrollTo(magnified?x*e.target.clientWidth-big.clientWidth/2:0,magnified?y*e.target.clientHeight-big.clientHeight/2:0)
};
big.addEventListener('click',e=>{if(e.target===big)big.close()});
function enableSwipe(el){
 let origin;
 el.addEventListener('pointerdown',e=>{
  origin=null;if(e.button!==0||!e.isPrimary||e.target.closest('button:not(.art),a,input')||(el===big&&big.classList.contains('large')))return;
  origin={x:e.clientX,y:e.clientY,t:performance.now(),id:e.pointerId}
 });
 el.addEventListener('pointercancel',()=>origin=null);
 el.addEventListener('pointerup',e=>{
  if(!origin||e.pointerId!==origin.id)return;
  const x=e.clientX-origin.x,y=e.clientY-origin.y,t=performance.now()-origin.t;origin=null;
  if(t>1200||Math.abs(x)<42||Math.abs(x)<Math.abs(y)*1.6)return;
  flip(x>0?-1:1,Number(el.dataset.person||0));const cancel=ev=>{ev.preventDefault();ev.stopImmediatePropagation()};el.addEventListener('click',cancel,{once:true,capture:true});setTimeout(()=>el.removeEventListener('click',cancel,true),220)
 })
}
enableSwipe(big);
for(const {h:hero} of issues){
enableSwipe(hero);
let moveFrame=0,mouseX=0,mouseY=0;
hero.addEventListener('pointermove',e=>{
 if(less()||e.pointerType==='touch')return;
 mouseX=e.clientX;mouseY=e.clientY;
 if(moveFrame)return;
 moveFrame=requestAnimationFrame(()=>{
  moveFrame=0;const r=hero.getBoundingClientRect(),x=mouseX-r.left,y=mouseY-r.top,u=x/r.width-.5,v=y/r.height-.5;
  hero.style.setProperty('--px',x+'px');hero.style.setProperty('--py',y+'px');
  hero.style.setProperty('--mx',(u*16).toFixed(2)+'px');hero.style.setProperty('--my',(v*10).toFixed(2)+'px');
  const hit=document.elementFromPoint(mouseX,mouseY);
  hero.classList.toggle('peeking',!!hit?.closest('.ink,.lens'))
 })
});
hero.addEventListener('pointerleave',()=>{cancelAnimationFrame(moveFrame);moveFrame=0;hero.classList.remove('peeking');hero.style.setProperty('--mx','0px');hero.style.setProperty('--my','0px')});
}
