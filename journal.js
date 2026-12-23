// The selected cover and rows share one current article.
let bookmarks=storeGet('bookmarks',[]),readAt=storeGet('scroll',{}),currentNote=-1,genre='全部',preview=-1;
function previewMarkup(i){
 return '<span class="story-plate print-'+i+'"><i class="illu"></i><i class="crease"></i><i class="pull-strip"></i><span class="plate-tag">B 面 &nbsp; / &nbsp; '+posts[i].edition+'</span><strong aria-hidden="true">'+['2D','CUT!','88','INK'][i]+'</strong>'+mark(0)+'</span>'
}
function showPreview(i){
 if(preview===i)return;
 const btn=$('#story-cover');preview=i;
 btn.innerHTML=previewMarkup(i)+'<span class="caption"><span>'+posts[i].short+'</span><span>阅读全文 '+ic('book')+'</span></span>';
 btn.setAttribute('aria-label','阅读'+posts[i].title);
 window.dropPress?.read(i);
 $$('.entry').forEach(row=>row.classList.toggle('hot',+row.dataset.post===i))
}
function renderEntries(){
 const list=posts.map((v,i)=>i).filter(i=>genre==='全部'||(genre==='书签'?bookmarks.includes(posts[i].id):posts[i].type===genre));
 $$('.note-filters button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.notes===genre)));
 $('#entries').innerHTML=list.length?list.map(i=>{
  const p=posts[i],v=bookmarks.includes(p.id);
  return '<div class="entry" data-post="'+i+'"><button class="open-post" data-read="'+i+'"><span class="type">'+p.type+'</span><span class="entry-name">'+p.title+'</span></button><button class="heart" data-book="'+i+'" aria-label="'+(v?'移除书签':'加入书签')+'，'+p.title+'" aria-pressed="'+v+'">'+ic('bookmark')+'</button></div>'
 }).join(''):'<div class="empty"><b>还没有书签</b><p>点标题旁的爱心，就能把文章留在这里。</p><button class="underlink" id="all-notes">看全部文章</button></div>';
 $$('.entry').forEach((row,j)=>{
  const show=()=>showPreview(list[j]);
  row.onpointerenter=e=>{if(e.pointerType==='mouse')show()};
  row.onfocusin=show
 });
 if(!list.length)$('#all-notes').onclick=()=>filterNotes('全部');
 $('#story-cover').hidden=!list.length;
 $('.journals').classList.toggle('nothing',!list.length);
 preview=-1;showPreview(list[0]??0)
}
function filterNotes(v){genre=v;renderEntries()}
function showBookState(){
 if(currentNote<0)return;
 const saved=bookmarks.includes(posts[currentNote].id);
 $('#save-post').setAttribute('aria-pressed',String(saved));txt('#save-post span',saved?'已加书签':'加入书签');
}
function toggleBook(i){
 const key=posts[i].id,v=bookmarks.includes(key);
 bookmarks=v?bookmarks.filter(k=>k!==key):bookmarks.concat(key);
 if(v)delete readAt[key];
 const added=storeSet('bookmarks',bookmarks);storeSet('scroll',readAt);
 if(genre==='书签')renderEntries();
 else{
  const btn=$('[data-book="'+i+'"]');
  if(btn){btn.setAttribute('aria-pressed',String(!v));btn.setAttribute('aria-label',(v?'加入书签':'移除书签')+'，'+posts[i].title)}
 }
 showBookState();say(v?'已移除书签':added?'已加书签，下次从这里接着读':'书签只在本次浏览生效')
}
function rememberRead(){
 if(currentNote<0||!reader.open)return;
 const ratio=clamp(reader.scrollTop/(reader.scrollHeight-reader.clientHeight||1),0,1);
 $('.read-progress').style.transform='scaleX('+ratio+')';
 if(bookmarks.includes(posts[currentNote].id))readAt[posts[currentNote].id]=ratio
}
function openPost(i,fromRoute=false){
 if(reader.open)rememberRead();
 const p=posts[i];if(!p)return;
 if(!fromRoute){
  const target='#read/'+p.id;
  if(reader.open||location.hash.startsWith('#read/'))history.replaceState(history.state,'',target);
  else{
   window.motionDesk?.stash('read/'+p.id);
   const b=document.activeElement,from=b?.dataset?.read!=null?'entry':b?.id;
   history.replaceState({...history.state,noteIndex:{genre,from,post:i}},'',location.href);
   history.pushState({readerEntry:true},'',target)
  }
 }
 currentNote=i;
 $('#post').innerHTML='<div class="article-head"><span class="article-type">'+p.type+' &nbsp; / &nbsp; '+p.edition+'</span><h2 id="post-title">'+p.title+'</h2><p>'+p.short+'</p></div>'+previewMarkup(i)+'<div class="bodycopy">'+p.body.map(([h,s])=>(h?'<h3>'+h+'</h3>':'')+(s.startsWith('//')?'<blockquote>'+s.slice(2)+'</blockquote>':'<p>'+s+'</p>')).join('')+'<button id="related" class="post-link">'+mark(p.cue==='links'?1:p.cue==='music'?0:2)+p.link+'</button></div>';
 $('#related').onclick=()=>{
  rememberRead();reader.close();
  if(p.cue==='links'){chooseFacet('画稿',true);scrollToTarget('links')}
  else if(p.cue==='music'){
   history.replaceState(null,'','#notes');scrollToTarget('notes',false,true);openMusic('deck');playTrack(0,true)
  }
  else{openProject(p.cue==='work'?0:1);scrollToTarget('work')}
 };
 window.dropPress?.features(i);
 const saved=readAt[p.id]||0;
 showBookState();showDialog(reader);
 if(saved>.02&&saved<.98&&bookmarks.includes(p.id))reader.scrollTop=saved*(reader.scrollHeight-reader.clientHeight);
 rememberRead()
}
reader.addEventListener('scroll',rememberRead,{passive:true});
addEventListener('pagehide',()=>storeSet('scroll',readAt));
reader.onclose=()=>{
 storeSet('scroll',readAt);if(reader.open)return;
 const previous=posts[currentNote];currentNote=-1;
 if(!previous||location.hash!=='#read/'+previous.id)return;
 if(history.state?.readerEntry)history.back();
 else history.replaceState(null,'','#notes')
};
$('#save-post').onclick=()=>{toggleBook(currentNote);rememberRead()};
$('.note-filters').onclick=e=>{const b=e.target.closest('button');if(b)filterNotes(b.dataset.notes)};
$('#entries').onclick=e=>{
 const b=e.target.closest('button');if(!b)return;
 if(b.dataset.read!=null)openPost(+b.dataset.read);
 if(b.dataset.book!=null)toggleBook(+b.dataset.book)
};
$('#story-cover').onclick=()=>openPost(preview);renderEntries();
