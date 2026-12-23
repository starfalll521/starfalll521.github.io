// The preview and the downloaded PNG share one canvas. Asset originals stay separate.
(()=>{
 'use strict';
 const {bar,cellHTML,control,frameWords}=window.motionPaper;
 const lab=$('#print-screen'),imagesCache=new Map(),out=$('#print-canvas'),pad=$('#frame-picker'),toggle=$('#flip-skate'),save=$('#save-print');
 const label=['纸飞机','倒带','腾空','雨中来信'],titles=[['PAPER','PLANE'],['MIX','TAPE'],['AIR','TIME'],['RAIN','MAIL']];
 const night='#15131e',paper='#fff8f3',pink='#f78daf',body='"Microsoft YaHei UI","PingFang SC",sans-serif';
 const topic=['NOTES & DIARY','LINKS & FILES','PROJECTS & TOOLS','BIO & CONTACT'];
 const img=url=>{
  if(imagesCache.has(url))return imagesCache.get(url);
  const picture=new Image();picture.decoding='async';picture.src=url;
  const res=picture.decode().then(()=>picture).catch(err=>{imagesCache.delete(url);throw err});
  imagesCache.set(url,res);return res
 };
 const proof=document.createElement('dialog');
 proof.className='panel delivered';proof.setAttribute('aria-labelledby','proof-caption');
 proof.innerHTML='<div class="modal-header proof-header"><b id="proof-caption">成品预览</b><button type="button" class="close-output" aria-label="关闭成品预览"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 5 14 14M19 5 5 19"/></svg></button></div><div class="proof-scroll"><img alt=""></div><div class="output-save"><div><b></b><small>也可以长按或右键保存图片</small></div><button type="button" class="keep-print">存到本机资源库</button><a class="solid">'+ic('download')+' 下载 PNG</a></div>';
 document.body.append(proof);
 const keep=proof.querySelector('.keep-print'),hint=proof.querySelector('small');
 hint.setAttribute('role','status');
 const photo=proof.querySelector('img'),file=proof.querySelector('a');
 let blobUrl='';
 proof.querySelector('button').onclick=()=>proof.close();
 proof.addEventListener('close',()=>{
  if(blobUrl){const prev=blobUrl;setTimeout(()=>URL.revokeObjectURL(prev),30000);blobUrl=''}
  keep.onclick=null;photo.removeAttribute('src');file.removeAttribute('href')
 });
 proof.onclick=e=>{if(e.target===proof&&e.target.getBoundingClientRect){const {left,right,top,bottom}=proof.getBoundingClientRect();if(e.clientX<left||e.clientX>right||e.clientY<top||e.clientY>bottom)proof.close()}};
 function present(blob,name,dimensions,kind,recipe,owned=false){
  if(proof.open)return;
  const print=kind==='海报';
  blobUrl=URL.createObjectURL(blob);
  proof.classList.toggle('card-result',!print);
  proof.style.setProperty('--accent',data[recipe?.ink??(print?2:3)].accent);
  txt('#proof-caption',owned?name:kind+'已生成');
  txt('.output-save b','PNG · '+dimensions.join(' × ')+' · '+Math.ceil(blob.size/1024)+' KB');
  photo.width=dimensions[0];photo.height=dimensions[1];
  proof.style.setProperty('--paper-ratio',dimensions[1]/dimensions[0]);
  photo.src=file.href=blobUrl;photo.alt=owned?name:print?out.getAttribute('aria-label'):'雨中来信明信片';
  file.download=name+'.png';
  hint.textContent=owned?'本机收藏，仅此浏览器可见':'也可以长按或右键保存图片';
  keep.hidden=owned&&!recipe;keep.disabled=false;
  keep.textContent=owned?'继续调色':'存到本机资源库';
  keep.onclick=owned?()=>{
   if(!recipe)return;
   proof.close();openProject(0);
   $('#pitch').value=recipe.pitch;
   window.printDesk.select(recipe.role,recipe.frame,recipe.action,recipe.t);
   setPrint(recipe.ink);
   if(recipe.original)$('#compare').click();
   jumpTo('work')
  }:async()=>{
   const key=blobUrl;
   keep.disabled=true;keep.textContent='正在保存';
   try{
    const record={id:keyId(),name:name.replace(/^B面-/,''),blob:new File([blob],file.download,{type:'image/png'}),created:Date.now(),kind:'本机',url:'',ext:'PNG',tag:kind+(recipe?' · '+label[recipe.role]+' · '+(recipe.original?'原色':inkNames[recipe.ink]):' · 雨中来信'),press:{dimensions,kind,recipe}};
    await dbAction('add',record);
    // A new item can increase the height of the resource index above the editor.
    const anchor=$(print?'#work':'#about'),y=anchor.getBoundingClientRect().top;
    await readLocal();
    const delta=anchor.getBoundingClientRect().top-y;
    if(delta&&Math.abs(y)<innerHeight)window.scrollBy({top:delta,behavior:'instant'});
    if(key!==blobUrl)return;
    hint.textContent='已保存到「资源库 › 本机」，仅此浏览器可见';
    keep.textContent='在资源库查看';keep.disabled=false;
    keep.onclick=()=>{dismiss();chooseFacet('本机',true);jumpTo('links')}
   }catch{
    if(key!==blobUrl)return;
    hint.textContent='本机存储不可用，请下载 PNG 留存';
    keep.disabled=false;keep.textContent='重试保存'
   }
  };
  showDialog(proof);$('.proof-scroll').scrollTop=0;file.focus({preventScroll:true})
 }
 window.viewPrint=row=>present(row.blob,row.name,row.press.dimensions,row.press.kind,row.press.recipe,true);
 function download(canvas,name){
  const print=canvas===out;
  const recipe=print?{role:id,action,frame:index,t:takeTime,ink,pitch:+$('#pitch').value,original:lab.classList.contains('compare')}:null;
  const dimensions=[canvas.width,canvas.height];
  return new Promise((resolve,reject)=>{
   canvas.toBlob(blob=>{
    if(!blob){reject(new Error('empty output'));return}
    present(blob,name,dimensions,print?'海报':'明信片',recipe);resolve()
   },'image/png')
  })
 }
 function poly(c,points,fill,line,width=4){
  c.beginPath();for(const [x,y] of points)c.lineTo(x,y);c.closePath();if(fill){c.fillStyle=fill;c.fill()}
  if(line){c.strokeStyle=line;c.lineWidth=width;c.stroke()}
 }
 function area(c,col,x,y,w,h){
  c.fillStyle=col;c.fillRect(x,y,w,h)
 }
 function fit(c,text,x,y,w,h,font,fill,edge=0){
  c.save();c.translate(x,y);c.font=font;c.textBaseline='alphabetic';c.lineJoin='round';
  const box=c.measureText(text);
  c.scale(w/(box.width||w),h/((box.actualBoundingBoxAscent||h)+(box.actualBoundingBoxDescent||0)));
  if(edge){c.lineWidth=edge;c.strokeStyle=night;c.strokeText(text,0,0)}
  c.fillStyle=fill;c.fillText(text,0,0);c.restore()
 }
 function frame(c,im,n,x,y,width){
  const w=im.width/2,h=im.height/2;
  c.drawImage(im,n%2*w,n%4>=2?h:0,w,h,x,y,width,width)
 }
 function fill(c,im,x,y,w,h,ax=.5,ay=.5){
  const ratio=Math.max(w/im.width,h/im.height);
  const sw=w/ratio,sh=h/ratio;
  c.drawImage(im,(im.width-sw)*ax,(im.height-sh)*ay,sw,sh,x,y,w,h)
 }
 function cut(c,x,y,w,h){
  c.beginPath();c.rect(x,y,w,h);c.clip()
 }
 function dotScreen(c,pitch,col){
  const tile=document.createElement('canvas');tile.width=pitch;tile.height=pitch;
  const n=tile.getContext('2d');
  n.fillStyle=col;n.beginPath();n.arc(pitch/2,pitch/2,pitch*.237,0,2*Math.PI);n.fill();
  c.save();c.globalCompositeOperation='screen';c.globalAlpha=.83;
  c.fillStyle=c.createPattern(tile,'repeat');c.fillRect(0,0,1536,1024);c.restore()
 }
 const W=1536,H=1024;
 const source=document.createElement('canvas');source.width=W;source.height=H;
 const sheet=source.getContext('2d',{alpha:false});
 const paperOut=out.getContext('2d',{alpha:false});
 function poster(n,action,pose,fg,bg,col,step,original,t){
  const c=sheet;
  c.resetTransform();c.globalCompositeOperation='source-over';c.filter='none';
  area(c,paper,0,0,W,H);
  c.save();cut(c,0,0,W,H);c.imageSmoothingQuality='high';
  if(action){
   fill(c,bg,0,0,W,H,.46,.51);
   c.fillStyle='rgba(255,249,254,.166)';c.fillRect(0,0,W,H);
   poly(c,[[0,0],[768,0],[424,H],[0,H]],'#f8f3ef');
   const scale=[1.046,1.052,.962,1.054][n]*H;
   if(t!==null)fg.draw(c,t,W,H,0,'poster');
   else frame(c,fg,pose,[512,518,503,516][n],n===2?32:0,scale)
  }else{
   const dx=n===1||n===3?.5:0,sw=fg.width*(n===2?1:.5),sh=fg.height;
   const factor=Math.max(1090/sw,1260/sh);
   c.drawImage(fg,dx*fg.width,0,sw,sh,421,-59,sw*factor,sh*factor);
   poly(c,[[0,0],[606,0],[386,H],[0,H]],paper)
  }
  c.restore();
  c.save();
  poly(c,[[0,0],[583,0],[519,218],[427,208],[467,276],[310,H],[0,H]],paper);
  c.restore();
  const a=paperOut;
  a.imageSmoothingQuality='high';a.save();area(a,col,0,0,W,H);
  if(!original){a.globalCompositeOperation='multiply';a.filter='grayscale(1) contrast(1.57) brightness(1.085)'}
  a.drawImage(source,0,0);a.restore();
  if(!original)dotScreen(a,step*3,col);
  const type='260px "Anton",Impact,sans-serif',barType='800 68px "Barlow Condensed",Impact,sans-serif';
  a.save();
  const frameType=t!==null&&n===0&&t<.557;
  if(frameType){a.translate(51,303);a.scale(.739,.806)}else a.translate(83,231);
  a.rotate(-.104);a.transform(1,0,-.16,1,0,0);
  const [one,twoLine]=titles[n],line1=one.length>3?654:555,line2=twoLine.length>4?738:665;
  area(a,night,-1,-51,308,66);fit(a,'B SIDE',21,-1,130,37,barType,paper);
  fit(a,two(n+1),178,-1,49,37,barType,col);
  for(let j=0;j<6;j++)area(a,col,245+j*7,-37,j%2?3:5,37);
  fit(a,one,11,266,line1,222,type,night,7);fit(a,one,0,253,line1,222,type,night);
  fit(a,twoLine,12,517,line2,245,type,night,19);fit(a,twoLine,-4,501,line2,245,type,original?col:paper,15);
  area(a,night,119,532,401,53);
  fit(a,topic[n],141,572,354,29,barType,paper);
  a.restore();
  // Screen-printed process marks run along the outer trim.
  area(a,night,0,0,1536,19);area(a,night,0,1005,1536,19);area(a,night,0,0,19,1024);area(a,night,1517,0,19,1024);
  const word=t!==null?'TAKE '+takePct(t)+'%':action?'FRAME '+two(motionDesk.frames(n).indexOf(pose)+1):'PORTRAIT';
  a.save();a.translate(1492,t!==null?590:47);a.rotate(1.571);
  area(a,night,0,0,218,53);fit(a,word,13,39,191,29,barType,paper);a.restore();
  for(let j=0;j<8;j++)poly(a,[[38+j*24,900],[54+j*24,900],[44+j*24,957],[28+j*24,957]],night);
  a.save();area(a,night,1192,902,296,67);
  fit(a,original?'FULL COLOUR':col.toUpperCase()+' / '+step+' PX',1214,953,251,35,barType,paper);a.restore()
 }
 let id=2,index=1,pose=0,takeTime=null,action=false,act,drawRequest=0,exposed=false,manual=false,caught=5,current=Promise.resolve();
 function refresh(){
  if(!exposed)return;
  const seq=++drawRequest,n=id,k=pose,active=action,t=takeTime;
  const fg=active?sceneFiles[(k>=4?16:4)+n]:images[data[n].img];
  const col=data[ink].accent,step=+$('#pitch').value,original=lab.classList.contains('compare');
  const jobs=[t===null?img(fg):motionDesk.artwork(n),active?img(sceneFiles[8+n]):null,document.fonts.ready];
  current=Promise.all(jobs).then(([hero,bg])=>{
   if(seq!==drawRequest)return;
   poster(n,active,k,hero,bg,col,step,original,t);
   out.setAttribute('aria-label',label[n]+(t!==null?'，动作进度 '+takePct(t)+'%':active?'，第'+index+'帧，'+frameWords[n][index-1]:'，肖像')+(original?'，原色':'，'+inkNames[ink]+'油墨，网点间距 '+step+' 像素'));
   lab.classList.add('inked')
  }).catch(()=>{if(seq===drawRequest){lab.classList.remove('inked');say('画稿加载失败，请再选一次。')}})
 }
 // Capture a sub-frame pose from the reel. The eight original drawings
 // are still available as a separate set of print plates.
 const takePct=t=>clamp((t-.272)/.728*100,0,100).toFixed(1);
 function posePicker(n,chosen,t){
  let raf=0;
  const setPose=(v)=>{
   takeTime=clamp(v,.272,1);
   const progress=takePct(takeTime);
   slider.value=Math.round(+progress*10);
   slider.style.setProperty('--v',progress+'%');
   count.value=progress+'%';
   slider.setAttribute('aria-valuetext',label[n]+'，进度 '+progress+'%')
  };
  index=clamp(chosen,1,8);
  pose=motionDesk.frames(n)[index-1];
  pad.classList.add('live-plate');
  pad.innerHTML='<span>取景</span><input type="range" aria-label="微调'+label[n]+'动作进度" min="0" max="1000" step="1"><output></output><button type="button" aria-label="查看八张原画">原画</button>';
  const slider=pad.querySelector('input'),count=pad.querySelector('output');
  const stop=()=>{cancelAnimationFrame(raf);raf=0};
  slider.oninput=()=>{
   setPose(.272+.728*slider.value/1000);
   if(!raf)raf=requestAnimationFrame(()=>{raf=0;refresh()})
  };
  pad.querySelector('button').onclick=()=>{
   select(n,index,true,true);
   pad.querySelector('input').focus({preventScroll:true})
  };
  setPose(t);refresh();
  return {stop}
 }
 function select(n,chosen=1,isAction=action,user=true,t=null){
  takeTime=Number.isFinite(t)&&isAction?t:null;
  if(user)manual=true;id=n;action=isAction;
  $$('#cast-picker button').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.sitter===n)));
  act?.stop();pad.hidden=!action;pad.className='cel-tools';
  $('.stockprint').innerHTML=cellHTML(n);pad.innerHTML=bar(n);
  lab.classList.toggle('skate-proof',action);toggle.setAttribute('aria-pressed',String(action));txt('#flip-skate span',action?'换回肖像':'试印动作');
  if(takeTime!==null){
   act=posePicker(n,chosen,takeTime);return
  }
  act=control(n,$('.stockprint .cel-box'),pad,(j,f)=>{index=j;pose=f;refresh()});
  act.set(chosen)
 }
 $('#cast-picker').innerHTML=label.map((l,n)=>'<button data-sitter="'+n+'" type="button" style="--foil:'+data[n].accent+'">'+l+'</button>').join('');
 $('#cast-picker').onclick=e=>{
  const el=e.target.closest('[data-sitter]');if(!el)return;
  select(+el.dataset.sitter,index,action,true,takeTime);setPrint(id)
 };
 toggle.onclick=()=>{
  const active=!action;
  select(id,id===2?caught:5,active,true,active?[.432,.615,.615,.91][id]:null);
  if(active)pad.querySelector('input').focus({preventScroll:true})
 };
 save.onclick=async()=>{
  act.stop();save.disabled=true;
  try{
   exposed=true;refresh();await current;
   if(!lab.classList.contains('inked'))return;
   await download(out,'B面-'+label[id]+'-'+(takeTime!==null?'取景-'+takePct(takeTime)+'%':action?two(index)+(frameWords[id][index-1]===label[id]?'':'-'+frameWords[id][index-1]):'肖像')+'-'+(lab.classList.contains('compare')?'原色':inkNames[ink]));

  }catch{say('当前浏览器无法保存图片。')}finally{save.disabled=false}
 };
 $$('.work-tabs button').forEach(b=>b.addEventListener('click',()=>act.stop()));
 document.addEventListener('visibilitychange',()=>{if(document.hidden)act.stop()});
 select(2,5,false,false);
 if('IntersectionObserver' in window){
  const io=new IntersectionObserver(entries=>{if(entries[0].isIntersecting){exposed=true;refresh();io.disconnect()}},{rootMargin:'65% 0px'});io.observe(lab)
 }else{exposed=true;refresh()}
 window.printDesk={select(n,k,a,t=null){exposed=true;select(n,k,a,true,t);setPrint(n)},refresh,capture(f){
  if(manual)return;
  const at=motionDesk.frames(2).indexOf(f);
  if(at>=0){caught=at+1;if(!action&&f===2){select(2,caught,true,false,.624)}}
 }};

 // A private card, printed on-device from the rain illustration. The back grows with the note.
 function linesOf(c,str,w){
  const lines=[];let line='';
  for(const ch of str.replace(/\r\n?/g,'\n')){
   if(ch==='\n'){lines.push(line);line='';continue}
   if(c.measureText(line+ch).width>w&&line){lines.push(line);line=''}
   line+=ch
  }
  if(line||!lines.length)lines.push(line);return lines
 }
 function card(canvas,letter,person,bg){
  const width=1440;const c=canvas.getContext('2d',{alpha:false});
  const note=letter.trim()||'愿你路过的每一场雨，都有地方可以躲。';
  const noteFont='500 '+(note.length>172?32:38)+'px '+body;
  c.font=noteFont;
  const lines=linesOf(c,note,734),pitch=note.length>172?51:62;
  const height=Math.max(938,292+lines.length*pitch+114);
  if(height>15000)throw new RangeError('long-message');
  canvas.width=width;canvas.height=height;
  area(c,paper,0,0,width,height);
  const lilac='#bd99f0',slate='#1b182c';
  c.save();cut(c,0,0,548,height);
  area(c,slate,0,0,556,height);
  fill(c,bg,0,0,548,938,.704,.51);
  c.save();cut(c,0,0,548,938);area(c,'#31185333',0,0,548,938);
  fill(c,person,0,152,548,810,.43,.09);c.restore();
  if(height>938)for(let i=0;i<height-938;i+=11)area(c,'#342e45',0,945+i,548,2);
  c.save();c.rotate(-.078);c.transform(1,0,-.085,1,0,0);
  fit(c,'RAIN',27,125,260,88,'144px "Anton",Impact',paper,6);
  fit(c,'MAIL',27,218,281,90,'144px "Anton",Impact',lilac,6);
  c.restore();
  c.save();area(c,slate,21,861,490,58);fit(c,'B SIDE    /    POST OFFICE',43,905,433,31,'800 60px "Barlow Condensed",Impact',paper);c.restore();
  c.restore();
  area(c,night,548,0,9,height);area(c,night,0,0,width,10);area(c,night,0,height-10,width,10);area(c,night,width-10,0,10,height);area(c,night,0,0,10,height);
  c.save();c.translate(1264,121);c.rotate(.101);
  c.fillStyle=lilac;c.fillRect(-84,-82,168,170);
  c.strokeStyle=night;c.lineWidth=5;c.setLineDash([7,4]);c.strokeRect(-84,-82,168,170);
  fit(c,'B',-39,51,83,100,'120px "Anton",Impact',night);
  c.restore();
  c.fillStyle=night;c.font='900 43px '+body;c.fillText('雨中来信',622,114);
  c.font='700 31px "Barlow Condensed",Impact';c.fillText('POSTCARD     /     SIDE B',624,160);
  for(let j=0;j<3;j++){
   c.beginPath();c.strokeStyle=night;c.lineWidth=3;for(let x=1054;x<=1264;x++)c.lineTo(x,135+13*j+sinWave(x)*7);c.stroke()
  }
  c.font=noteFont;c.fillStyle=slate;
  for(let j=0;j<Math.max(lines.length,Math.floor((height-333)/pitch));j++){
   const y=279+j*pitch;
   area(c,'#cbc6ce',622,y+12,747,2);if(lines[j]){c.fillStyle=slate;c.fillText(lines[j],626,y,732)}
  }
  c.fillStyle=night;c.font='700 28px "Barlow Condensed", Impact';c.fillText('23:17   —   RAIN MAIL',622,height-59);
  for(let j=0;j<34;j++)area(c,slate,1175+j*5.67,height-96,1+(j*17%4),41)
 }
 const sinWave=x=>Math.sin(x*.055);
 window.cardDesk=(initial,onChange)=>{
  const valid=/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(publicMail);
  showSmall('雨中来信','<div class="write card-compose"><div class="card-proof"><canvas aria-label="明信片预览" width="1440" height="938"></canvas></div><label for="draft">写在背面</label><textarea id="draft" rows="3" maxlength="3000" placeholder="写几行字，或者留下一首歌的名字。"></textarea><div class="card-tools"><button id="save-card" class="solid" disabled>'+ic('download')+' 保存明信片</button><button id="save-draft" class="tile">存为文本</button><button class="tile" id="copy-note">'+ic('copy')+' 复制</button></div>'+(valid?'<a class="underlink" id="draft-email">用邮件发给 '+esc(publicMail)+'</a>':'<small class="foot-hint">内容只留在当前页面。保存图片或文字后，可以自己转发。</small>')+'</div>',data[3].accent);
  const draft=$('#draft'),canvas=$('.card-compose canvas'),take=$('#save-card');
  let frames,raf=0;draft.value=initial;
  function draw(){
   if(!frames)return;
   try{card(canvas,draft.value,frames[0],frames[1]);take.disabled=false}
   catch{take.disabled=true;say('分行太多，建议存为文本。')}
  }
  draft.oninput=()=>{
   onChange(draft.value);
   if(valid)$('#draft-email').href='mailto:'+publicMail+'?subject='+encodeURIComponent('来自 B 面')+'&body='+encodeURIComponent(draft.value);
   cancelAnimationFrame(raf);raf=requestAnimationFrame(draw)
  };
  draft.oninput();
  Promise.all([img(sceneFiles[3]),img(sceneFiles[11]),document.fonts.ready]).then(r=>{frames=r;draw()}).catch(()=>say('图片没加载好，仍可保存文字。'));
  const payload=()=>draft.value.trim()||'愿你路过的每一场雨，都有地方可以躲。';
  take.onclick=async()=>{draw();if(!take.disabled)try{await download(canvas,'B面-雨中来信')}catch{say('图片保存失败，可以先存为文本。')}};
  $('#copy-note').onclick=()=>copyText(payload());
  $('#save-draft').onclick=()=>downloadText('写给B面.txt',payload());
  if(!less())$('.card-proof').animate([{transform:'perspective(950px) rotateY(-69deg)',opacity:.17},{transform:'perspective(950px) rotateY(0)',opacity:1}],{duration:466,easing:'cubic-bezier(.21,.8,.15,1)'});
  if(matchMedia('(pointer:fine)').matches)draft.focus({preventScroll:true})
 };
})();
