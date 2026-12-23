let sessionDraft='';
function openContact(){window.cardDesk(sessionDraft,v=>{sessionDraft=v})}
if(publicMail){txt('#contact span','联系我');$('.letter-action small').hidden=true}
let jumpSeq=0, intTimer;
function jumpTo(id,playAfter=false){
 const dest=destination(id);if(!dest)return;
 const n=++jumpSeq,el=$('#jump-cut');
 clearTimeout(intTimer);el.className='';
 motionDesk.stop();crewDesk.cancel();
 const solo=id.startsWith('cover/'),home=dest===lobby;
 const index=volumes.at(id);
 const switching=(home?-1:index)!==activePage;
 const delta=switching?Infinity:destY(dest)-scrollY,distance=Math.abs(delta);
 if(index>=0){preloadRole(index);motionDesk.prepare(index,!solo||!!playAfter)}
 function go(){
  if(n!==jumpSeq)return;
  scrollToTarget(id,true,true);syncScroll();
  if(solo&&!less()){
   const h=issues[index].h;
   h.classList.remove('landing');void h.offsetWidth;h.classList.add('landing')
  }
 }
 function done(){if(n!==jumpSeq)return;if(playAfter==='lead')motionDesk.lead(index);else if(playAfter)motionDesk.marathon();else motionDesk.markPlace()}
 if(less()||(!switching&&distance<5)){go();done();return}
 if(solo||home||switching){
  crewDesk.cut(home?-1:index,go,done);return
 }
 if(distance<innerHeight*.72){scrollToTarget(id);return}
 el.style.setProperty('--hue',data[index<0?cur:index].accent);
 txt('#jump-cut b',data[index<0?cur:index].word);
 void el.offsetWidth;el.className='cutting'+(delta<0?' back':'');
 setTimeout(go,247);
 intTimer=setTimeout(()=>{el.className='';done()},600)
}
function latest(i){
 if(i===0)openPost(0);
 else if(i===1){chooseFacet('全部',true);jumpTo('links')}
 else if(i===2){openProject(0);jumpTo('work')}
 else{$('.bio details').open=true;jumpTo('about')}
}
for(const {i,parts} of issues)parts.latest.onclick=()=>latest(i);
$('#crew-run').onclick=()=>jumpTo('cover/notes',true);
document.addEventListener('click',e=>{
 const el=e.target.closest('button,a');if(!el)return;
 if(el.matches('[data-close]')){el.closest('dialog')?.close();return}
 const source=Number(el.closest('.opening')?.dataset.issue??cur);
 if(el.matches('[data-dir]'))return flip(+el.dataset.dir,source);
 if(el.matches('[data-page]'))return seekCover(+el.dataset.page);
 if(el.dataset.modal==='big'){poseMode=el.classList.contains('art');return viewArt(source)}
 if(el.dataset.modal==='music')return openMusic();
 if(el.dataset.modal==='contact')return openContact();
 if(el.matches('a[data-open],a[href^="#"]')&&!e.metaKey&&!e.ctrlKey&&!e.altKey&&!e.shiftKey){
   const id=el.dataset.open||el.getAttribute('href').slice(1);if(!id)return;
   e.preventDefault();dismiss();if(el.closest('.catalog-foot')&&id==='work')openProject(0);jumpTo(id)
 }
});
function visibleIssue(){
 if(activePage<0)return null;
 const page=issues[activePage],rect=page.h.getBoundingClientRect();
 return rect.top<innerHeight*.43&&rect.bottom>innerHeight*.48&&!page.h.closest('[inert]')?page:null
}
document.addEventListener('keydown',e=>{
 if(e.metaKey||e.ctrlKey||e.altKey||e.target.closest('input,textarea,select,[contenteditable]'))return;
 if(e.key==='Escape'&&splicing){e.preventDefault();crewDesk.cancel();return}
 if($('dialog[open]')&&!big.open)return;
 const page=visibleIssue();
 if(e.key==='Escape'&&page?.h.classList.contains('colour')&&!big.open){page.proof.click();return}
 if(['ArrowRight','ArrowLeft'].includes(e.key)&&(big.open||page)){
   e.preventDefault();if(!e.repeat)flip(e.key==='ArrowLeft'?-1:1)
 }
 if(e.key==='/'&&!big.open){
  e.preventDefault();++jumpSeq;crewDesk.cancel();motionDesk.stop();scrollToTarget('links',true,true);$('#q').focus({preventScroll:true})
 }
});
const readingLine=$('.bar .progress'),nativeLine=CSS.supports('animation-timeline:scroll(root block)');
let frame;
function syncScroll(){
 frame=0;
 if(running){
  const r=$('#groove').getBoundingClientRect();
  if(r.bottom<=$('.bar').offsetHeight||r.top>=innerHeight)stopBeats()
 }
 if(!nativeLine&&readingLine)readingLine.style.transform='scaleX('+clamp(scrollY/Math.max(1,root.scrollHeight-innerHeight),0,1)+')'
}
function onScroll(){if(!frame&&(!nativeLine||running))frame=requestAnimationFrame(syncScroll)}
addEventListener('scroll',onScroll,{passive:true});addEventListener('resize',onScroll);
if('IntersectionObserver'in window&&!less()){
 const observer=new IntersectionObserver(entries=>{
  for(const v of entries)if(v.isIntersecting){v.target.classList.add('in-view');observer.unobserve(v.target)}
 },{threshold:.025,rootMargin:'0px 0px -3% 0px'});
 $$('[data-reveal]').forEach(el=>observer.observe(el));root.classList.add('reveal-ready')
}
function route(){
 motionDesk.stop();crewDesk.cancel();
 jumpSeq++;$('#jump-cut').className='';
 const key=volumes.current();
 volumes.replace(key,history.state);
 if(key.startsWith('film/')){
  const idx=data.findIndex(a=>a.key===key.slice(5));if(!motionDesk.locate(idx))scrollToTarget('home',false,true)
 }else if(key.startsWith('read/')){
  const i=posts.findIndex(p=>p.id===key.slice(5));scrollToTarget('notes',false,true);if(i>=0)openPost(i,true)
 }else{
  const id=destination(key)?key:'home';
  scrollToTarget(id,false,true);
  if(document.activeElement!==document.body&&document.activeElement!==document.documentElement){
   const i=data.findIndex(a=>id==='cover/'+a.key);
   const focus=i>=0?issues[i].parts.title:id==='home'?lobby:destination(id)?.querySelector('h2');
   if(focus){focus.tabIndex=-1;focus.focus({preventScroll:true})}
  }
 }
 syncScroll()
}
if('scrollRestoration'in history)history.scrollRestoration='manual';
addEventListener('popstate',()=>{
 const seq=++jumpSeq;motionDesk.stop();crewDesk.cancel();clearTimeout(intTimer);$('#jump-cut').className='';dismiss();
 // A native fragment jump lands on the sticky child. Resolve it once
 // layout has finished so the complete chapter is aligned below the bar.
 requestAnimationFrame(()=>{
  if(seq!==jumpSeq)return;
  const back=history.state?.noteIndex;
  if(back&&back.genre!==genre)filterNotes(back.genre);
  if(!location.hash.startsWith('#read/')&&window.motionDesk?.restore())syncScroll();
  else route();
  if(back){
   const dest=back.from==='entry'?$('[data-read="'+back.post+'"]'):document.getElementById(back.from||'');
   dest?.focus({preventScroll:true});
   const {noteIndex,...rest}=history.state;history.replaceState(rest,'',location.href)
  }
 })
});
volumes.replace(volumes.current(),history.state);
if(!history.state?.page||location.hash.startsWith('#read/')||!window.motionDesk?.restore(false))route();
else syncScroll();
if(!less()&&activePage>=0)issues[activePage].h.classList.add('landing');
// Start the chosen cover on contact, including the transparent character hit areas.
document.addEventListener('pointerdown',event=>{
 if(event.button!==0||!event.isPrimary||dialogVisible)return;
 const target=event.target.closest?.('[data-face],.crew-label,.rail [data-dir],.rail [data-page]');
 if(!target)return;
 const d=target.dataset;
 const index=d.dir?(cur+Number(d.dir)+4)%4:Number(d.face??d.role??d.page);
 preloadRole(index)
},{passive:true});

// Share a public location only. Local preferences and drafts stay in this browser.
$('.share-link').addEventListener('click',()=>{
 const url=new URL(location.href);
 url.search='';
 if(!/^#(?:(?:cover\/|film\/)?(?:notes|links|work|about)|read\/[a-z0-9_-]+)$/i.test(url.hash))url.hash='';
 void copyText(url.href,'已复制当前页链接');
});
