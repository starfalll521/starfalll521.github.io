// Inside the issue the current article and the selected file direct the artwork.
(()=>{
 'use strict';
 // A staggered four-panel preview fits inside the existing ink plate.
 const four=document.createElement('div');four.className='rushes';four.setAttribute('aria-hidden','true');
 data.forEach((a,i)=>{
  const frame=document.createElement('i');
  frame.style.cssText='--roll:url("'+sceneFiles[12+i]+'");--roll-color:'+a.accent+';--gap:'+i*63+'ms';
  four.append(frame)
 });
 for(const {h} of issues)h.querySelector('.ink').append(four.cloneNode(true));
 let shown=null,flight=0,hold=0,slot=0;
 const files=$('#results'),stack=$('.dossier'),slip=$('.folder-card>div');
 const hot=document.createElement('button');hot.type='button';hot.className='shelf-peek';stack.append(hot);
 let selection=null,tiny=null;
 let nearShelf=!('IntersectionObserver' in window),pendingCover=null;
 if(!nearShelf){
  const reveal=new IntersectionObserver(entries=>{
   if(!entries.some(entry=>entry.isIntersecting))return;
   nearShelf=true;reveal.disconnect();pendingCover?.();pendingCover=null
  },{rootMargin:'650px 0px'});
  reveal.observe(stack)
 }
 const noteCels=[[0,4,1],[1,5,6,2],[2,7,3],[0,4,1,5]];
 function cel(node,person,frame){
  const id=frame%4;
  node.style.backgroundImage='url("'+sceneFiles[(frame>3?16:4)+person]+'")';
  node.style.backgroundPosition=(id%2?'100%':'0%')+' '+(id>1?'100%':'0%')
 }
 function read(i){
  const plate=$('#story-cover .story-plate');if(!plate)return;
  clearTimeout(flight);
  const paper=document.createElement('span');paper.className='note-illustration';paper.setAttribute('aria-hidden','true');
  paper.innerHTML='<i></i><span></span>';plate.prepend(paper);
  const cues=noteCels[i];let k=0;
  function step(){
   cel(paper.lastElementChild,0,cues[k]);k++;
   if(k<cues.length&&!less()&&document.visibilityState!=='hidden')flight=setTimeout(step,142)
  }
  step()
 }
 function features(i){
  const p=posts[i],title=p.title;
  $('.article-head').insertAdjacentHTML('beforeend','<div class="read-actions"><button type="button" id="share-note">'+ic('copy')+' 复制文章链接</button><button id="take-note" type="button">'+ic('download')+' 保存文章</button></div>');
  if(location.protocol==='file:')$('#share-note').textContent='复制正文';
  $('#share-note').onclick=()=>{
   if(location.protocol==='file:')return copyText([title,p.short,...p.body.flat()].filter(Boolean).join('\n\n'));
   const url=new URL(location.href);url.hash='read/'+p.id;url.search='';
   copyText(url.href,'链接已复制，访问权限和网站相同')
  };
  $('#take-note').onclick=()=>{
   const text=['# '+title,p.short,...p.body.flatMap(([h,s])=>[h?'## '+h:'',s.replace(/^\/\//,'> ')])].filter(Boolean).join('\n\n');
   downloadText('B面-'+title.replace(/[\\/:*?"<>|]/g,'')+'.md',text,'text/markdown')
  };
  $('#post .bodycopy').insertAdjacentHTML('beforeend','<button id="read-again" type="button"><span>下一篇</span><b>'+esc(posts[(i+1)%posts.length].title)+'</b></button>');
  $('#read-again').onclick=()=>{
   const n=(i+1)%posts.length;
   openPost(n);$('#post-title').tabIndex=-1;$('#post-title').focus({preventScroll:true})
  }
 }
 function filePreview(row){
  clearTimeout(hold);slot=0;
  const empty=!row;
  const has=!!row&&row.kind==='本机',type=has?'LOCAL':row?.ext||'';
  if(selection===row&&shown!=null)return;
  selection=row;pendingCover=null;
  if(tiny){URL.revokeObjectURL(tiny);tiny=null}
  shown=row?.id||null;
  stack.dataset.showing=shown||'';
  hot.disabled=empty;
  hot.setAttribute('aria-label',empty?'资源夹为空':(row.url?'打开 ':'查看 ')+row.name);
  hot.title=empty?'':row.name;
  const ff=$('.folder-front b');
  ff.textContent=empty?'EMPTY':type==='8 帧'?'MOTION':type==='WEB'?'LINK':type;
  slip.replaceChildren();slip.className='file-image';
  if(!less()&&!empty)$('.folder-card').animate([{translate:'0 19%',rotate:'-10deg'},{translate:'0 -11%',rotate:'6deg',offset:.56},{translate:'0 0',rotate:'0deg'}],{duration:354,easing:'cubic-bezier(.13,.69,.28,1)'});
  for(const a of files.querySelectorAll('.asset'))a.classList.toggle('on-shelf',a.dataset.key===shown);
  slip.style.backgroundImage='';slip.style.backgroundPosition='';slip.style.backgroundSize='';slip.style.backgroundColor='';
  if(empty){
   slip.classList.add('no-asset');slip.textContent='暂无匹配';return
  }
  if(row.press&&row.blob){
   tiny=URL.createObjectURL(row.blob);
   slip.style.background='url("'+tiny+'") center top/108% auto no-repeat, var(--paper)'
  }else if(row.cine!=null){
   const n=row.cine,track=motionDesk.frames(n);
   slip.style.background='var(--scene'+n+') center / cover';
   const cut=document.createElement('i');cut.className='small-drawing';slip.append(cut);
   function ex(){
    cel(cut,n,track[slot++]);
    if(slot<track.length&&!less()&&document.visibilityState!=='hidden')hold=setTimeout(ex,142)
   }ex()
  }else if(row.crew){
   const cover=webImage(crewOriginal(row.crew));
   const showCover=()=>{slip.style.background='url("'+cover+'") center 17% / cover no-repeat, var(--paper)'};
   if(nearShelf)showCover();
   else{slip.style.background='var(--paper)';pendingCover=showCover}
  }else if(row.art!=null){
   const i=row.art;
   slip.style.background='var(--art'+i+') center '+(i===5?'20%':'4%')+' / '+(i===5?'116%':'105%')+' auto no-repeat, var(--paper)'
  }else if(row.kind==='配色'){
   slip.classList.add('chips');slip.innerHTML=data.map(x=>'<i style="background:'+x.accent+'"></i>').join('')
  }else{
   slip.classList.add('file-icon');slip.innerHTML='<span>'+esc(row.url?new URL(row.url).hostname:row.ext.toUpperCase())+'</span>'+ic(row.url?'grid':'book')
  }
 }
 function shelf(batch){
  filePreview(batch[0]);
  requestAnimationFrame(()=>{
   const rows=files.querySelectorAll('.asset');
   for(const r of rows)r.classList.toggle('on-shelf',r.dataset.key===shown)
  })
 }
 function activate(e){
  const anchor=e.target.closest('.asset');if(!anchor||anchor.dataset.key===shown)return;
  const id=anchor.dataset.key;
  const f=builtIns.find(t=>t.id===id)||windowLocal(id);if(f)filePreview(f)
 }
 function windowLocal(key){return filtered().find(r=>r.id===key)}
 files.addEventListener('pointerover',e=>{if(e.pointerType!=='touch')activate(e)});
 files.addEventListener('pointerdown',activate);
 files.addEventListener('focusin',activate);
 hot.onclick=()=>{
  const el=[...files.querySelectorAll('.asset')].find(a=>a.dataset.key===selection?.id);
  el?.querySelector('.asset-file')?.click()
 };
 const search=$('#q'),field=search.parentElement;
 const clear=document.createElement('button');clear.type='button';clear.className='clear-search';clear.setAttribute('aria-label','清空搜索');
 clear.innerHTML='<svg viewBox="0 0 24 24"><path d="M5 5 19 19M5 19 19 5"/></svg>';clear.hidden=true;
 field.append(clear);
 clear.onclick=()=>{search.value='';search.focus({preventScroll:true});results()};
 window.dropPress={
  read,features,shelf(batch){
   clear.hidden=!search.value;
   field.classList.toggle('searching',!!search.value);
   shelf(batch)
  },
  parkSkate(f){window.printDesk?.capture(f)}
 };
 read(preview<0?0:preview);window.dropPress.shelf(filtered());
})();
