/* Coordinates are in the two original photographs' authored spaces. Each
   outline, the record label and the target of the camera travel together. */
const crewDesk=(()=>{
 'use strict';
 const stage=$('.room-stage'),frame=$('.room-optics'),hit=$('.booth-hit'),shutter=$('.crew-shutter');
 const cap=$('.lot-motion'),labels=$$('.crew-label'),pins=$$('.focal-pins span');
 const vinyl=$('.spin-vinyl'),wheel=$('.ink-wheel'),dust=$('.sun-motes'),ctx=dust.getContext('2d');
 const prefersPortrait=matchMedia('(max-aspect-ratio:1/1)');
 const clamp01=t=>clamp(t,0,1),ease=t=>t*t*(3-2*t),mix=(a,b,t)=>a+(b-a)*t;
 // Each role has a face centre and width, then a pin and the clickable silhouette.
 const wide={
  w:1846,h:852,record:[1050,787,338,68],
  people:[
   [408,222,309,456,544,'M0 261 Q99 190 159 96 L254 0H568Q648 119 633 294L575 489 Q686 550 628 725L348 739 240 768 50 778 0 764Z'],
   [858,366,165,746,486,'M570 486L625 372 646 243 695 202 Q760 90 901 162L986 238 978 303 1001 410 Q1057 421 1068 474L1127 546 1123 616 1080 680 628 689Q684 558 570 486Z'],
   [1150,155,119,1260,289,'M991 377L991 199Q1001 150 1050 192L1062 244 1074 194Q1050 138 1113 96Q1070 60 1146 53L1165 76Q1280 71 1279 205L1358 235 1350 317 1367 363 1306 398 1293 468 1108 439 1068 422 1007 395Z M1161 517Q1196 436 1253 507L1267 579 1251 664 1196 665Z'],
   [1452,308,168,1510,511,'M1262 669L1256 563 1300 495Q1273 390 1360 363L1354 256Q1360 107 1494 91Q1609 69 1661 251L1682 331 1727 366 1735 269 1761 244 1774 185Q1827 145 1832 215L1809 218 1804 186 1775 254 1801 279 1767 411 1782 461 1827 486 1846 546 1846 633 1690 647 1601 624 1280 633Z']
  ]
 };
 const tall={
  w:941,h:1672,record:[570,1462,258,97],
  people:[
   [312,870,245,323,1138,'M0 861L123 727Q222 574 354 610Q479 639 488 820L498 931 450 1085Q596 1179 515 1305L263 1339 240 1360 67 1369 0 1358Z'],
   [705,865,148,797,988,'M445 1081L500 922 480 749 527 715Q631 564 780 706L833 813 823 880 872 907 941 994 941 1136 762 1180 541 1182 521 1144Z'],
   [290,347,148,401,513,'M95 609L75 373Q95 300 171 395L180 459 208 422Q126 358 233 264Q191 224 282 211L304 246Q438 241 456 347L392 434 520 466 490 568 510 599 475 714 404 653Q269 553 126 671L102 649Z'],
   [687,413,135,725,554,'M519 663L512 574 549 504Q548 456 604 430Q585 298 702 263Q762 238 829 394L843 453 865 466 849 407 879 381Q876 323 930 362L930 389 912 389 911 367 895 387 924 422 903 526Q976 612 915 669L837 658 744 632 631 634Z']
  ]
 };
 let W=0,H=0,art=wide,scale=1,originY=0,over=-1,dx=0,dy=0,mx=0,my=0,focusAmount=0;
 let ticking=0,anim=0,layoutFrame=0,prev=0,transition=null,lens=null,startLens=null;
 let angle=0,rpm=0,filmClock=0,grainTime=0,moteTimer=0,bounds=null;
 const rings=pins.map((_,i)=>({x:0,y:0,delay:5.1-i*.63,color:data[i].accent}));
 let ringRadius=16;
 const sparks=Array.from({length:39},(_,i)=>({
  x:(i*.618034+.37)%1,y:(i*.893131+.1)%1,z:(i*.74317+.39)%1
 }));
 function motes(dt){
  if(!ctx)return;
  ctx.clearRect(0,0,W,H);
  if(less())return;
  filmClock+=dt*.001;
  // The four staggered locator pulses share this paint. No continuously
  // animated pseudo-elements or per-frame style reads on a stationary page.
  if(!splicing)rings.forEach(({x,y,delay,color},i)=>{
   const t=((filmClock+delay)%5.8)/5.8;
   if(i===over||t<=.70||t>=.95)return;
   const amt=(t-.70)*4;
   ctx.globalAlpha=.84*Math.min(1,amt/.16)*(1-Math.max(0,(amt-.16)/.84))*(over<0?1:.24);
   ctx.beginPath();ctx.strokeStyle=color;ctx.lineWidth=1.15;
   ctx.arc(x,y,ringRadius*(.62+.94*amt*(2-amt)),0,2*Math.PI);ctx.stroke()
  });
  ctx.globalAlpha=1;
  for(const p of sparks){
   const d=1.1-p.z,t=filmClock*(.3+.25*d);
   const u=((p.x+.012*t*d)%1),v=((p.y+1-.022*t*d)%1+1)%1;
   const light=clamp01(1-Math.abs(u+.33*v-(u>.55?1.01:.33))*4);
   if(!light)continue;
   const px=u*W+(Math.sin(t+p.y*22)*9-24*mx)*d,py=v*H-18*my*d;
   ctx.beginPath();ctx.fillStyle='rgba(255,217,154,'+(light*(.2+.36*d)*(.7+Math.sin(t*3.2+p.x*40)*.3))+')';
   ctx.arc(px,py,(.32+d*1.2)*Math.min(1.65,Math.max(.78,W/1350)),0,Math.PI*2);ctx.fill()
  }
 }
 function rotate(dt){
  if(less())return;
  rpm=mix(rpm,audio.paused?0:1,1-Math.exp(-dt/(audio.paused?210:90)));
  if(rpm<.002)return;
  angle=(angle+.2*dt*rpm)%360;
  wheel.setAttribute('transform','rotate('+angle.toFixed(2)+' 200 200)')
 }
 function discState(){
  vinyl.title=(audio.paused?'播放':'暂停')+' · '+currentTrackTitle();
  vinyl.setAttribute('aria-label',vinyl.title);
  vinyl.setAttribute('aria-pressed',String(!audio.paused));request()
 }
 vinyl.addEventListener('click',()=>playTrack());
 hit.querySelector('.wax-hit').addEventListener('click',()=>vinyl.click());
 for(const event of ['play','pause','loadedmetadata','trackchange'])audio.addEventListener(event,discState);
 function setFocus(i){
  const [x,y,w]=art.people[i],s=frame.style;
  s.setProperty('--eye-x',x+'px');s.setProperty('--eye-y',y+'px');
  s.setProperty('--radius',(w*1.6+art.w*.09)+'px');
  s.setProperty('--v-radius',(w*1.8+art.h*.12)+'px')
 }
 function enter(i){
  if(splicing||i===over)return;
  over=i;stage.classList.toggle('framing',i>=0);
  if(i>=0)setFocus(i);
  labels.forEach((el,j)=>{el.classList.toggle('picked',i===j);pins[j].classList.toggle('active',i===j)});
  request()
 }
 function put(x,y,k){
  if(lens&&lens.x===x&&lens.y===y&&lens.k===k&&!splicing)return;
  lens={x,y,k};
  frame.style.transform='translate3d('+x+'px,'+y+'px,0) scale('+k+')';
  if(splicing&&startLens)return;
  art.people.forEach((p,i)=>{
   const s=pins[i].style;
   const ring=rings[i];
   ring.x=clamp(x+p[3]*k,24,W-24);ring.y=clamp(y+p[4]*k,28,H-24);
   s.setProperty('--px',ring.x+'px');s.setProperty('--py',ring.y+'px')
  })
 }
 function draw(){
  if(!W||!H)return;
  const k=scale*(1+focusAmount*.023+.009*(Math.abs(mx)+Math.abs(my)));
  const gapX=art.w*k-W,gapY=art.h*k-H;
  const point=art.people[over];
  const nudge=point?(point[0]/art.w-.5)*.039*W*focusAmount:0;
  const x=clamp(-gapX*.5-mx*W*.011-nudge,-gapX,0);
  const y=clamp(-originY-(k-scale)*art.h*.46-my*H*.013,-gapY,0);
  put(x,y,k)
 }
 function push(t,i){
  const [x,y,w]=art.people[i];
  const endK=clamp(Math.min(W*.56,H*.69)/w,scale*1.63,scale*3.6);
  const a=startLens;
  // Interpolate the on-screen eye position independently of the lens.
  const k=Math.exp(mix(Math.log(a.k),Math.log(endK),t));
  const px=mix(a.x+a.k*x,W*.50,t),py=mix(a.y+a.k*y,H*.49,t);
  put(clamp(px-x*k,W-art.w*k,0),clamp(py-y*k,H-art.h*k,0),k)
 }
 function layout(){
  if(activePage!==-1||!stage.clientWidth||!stage.clientHeight)return;
  W=stage.clientWidth;H=stage.clientHeight;bounds=stage.getBoundingClientRect();
  ringRadius=pins[0].querySelector('i').offsetWidth/2+5;
  art=prefersPortrait.matches?tall:wide;
  scale=Math.max(W/art.w,H/art.h);
  const excess=art.h*scale-H;
  // Leave headroom for the tools while showing the yellow disc on short phones.
  const headroom=W<=360?85:W<=570?104:132;
  originY=art===wide?Math.min(excess*.68,91*scale):Math.min(excess*.45,Math.max(0,scale*art.people[2][1]-headroom));
  frame.style.width=art.w+'px';frame.style.height=art.h+'px';
  hit.setAttribute('viewBox','0 0 '+art.w+' '+art.h);
  for(const path of hit.querySelectorAll('path[data-face]'))path.setAttribute('d',art.people[+path.dataset.face][5]);
  const [x,y,w,h]=art.record;
  hit.querySelector('.wax-hit').setAttribute('d',art===wide?
   'M362 852Q483 709 1053 709Q1432 703 1637 765L1576 852Z':
   'M108 1672Q98 1502 277 1408Q458 1285 846 1350L782 1487 670 1590 717 1630 813 1574 844 1484 901 1392 941 1410V1672Z');
  Object.assign(vinyl.style,{left:x+'px',top:y+'px',width:w+'px',height:h+'px'});
  vinyl.tabIndex=y*scale-originY>H-6?-1:0;
  if(over>=0)setFocus(over);
  const ratio=Math.min(1.25,window.devicePixelRatio||1,1800/Math.max(W,H));
  const width=Math.round(W*ratio),height=Math.round(H*ratio);
  if(dust.width!==width||dust.height!==height){dust.width=width;dust.height=height}
  if(less())ctx?.clearRect(0,0,W,H);
  ctx?.setTransform(ratio,0,0,ratio,0,0);
  lens=null;draw();request()
 }
 function invalidate(){
  cancelAnimationFrame(layoutFrame);layoutFrame=requestAnimationFrame(layout)
 }
 function request(){
  clearTimeout(moteTimer);
  if(!ticking&&!document.hidden&&!dialogVisible&&activePage===-1&&!less())ticking=requestAnimationFrame(tick)
 }
 function tick(now){
  ticking=0;
  if(document.hidden||dialogVisible||activePage!==-1||less())return;
  const dt=prev?clamp(now-prev,1,110):16;
  prev=now;
  const moving=mx!==dx||my!==dy||focusAmount!==(over<0?0:1);
  if(moving&&!splicing){
   const damp=(a,b)=>Math.abs(a-b)<.0008?b:mix(a,b,1-Math.exp(-dt/142));
   mx=damp(mx,dx);my=damp(my,dy);focusAmount=damp(focusAmount,over<0?0:1);
   draw()
  }
  rotate(dt);grainTime+=dt;
  if(grainTime>=32){motes(grainTime);grainTime=0}
  // Keep touch, camera and record motion responsive. Only dust needs an idle tick.
  if((moving&&!splicing)||!audio.paused||rpm>=.002)request();
  else moteTimer=setTimeout(request,W<720?50:32)
 }
  function wire(el,i){
  el.addEventListener('pointerenter',e=>{if(e.pointerType!=='touch')enter(i)});
  el.addEventListener('pointerleave',e=>{if(e.pointerType!=='touch'&&!labels[i].matches(':focus-visible'))enter(-1)})
 }
 labels.forEach((el,i)=>{
  el.id='meet-'+data[i].key;el.style.setProperty('--key',data[i].accent);
  pins[i].style.setProperty('--tone',data[i].accent);wire(el,i);
  el.addEventListener('focus',()=>{if(el.matches(':focus-visible'))enter(i)});
  el.addEventListener('blur',()=>enter(-1))
 });
 for(const el of $$('.booth-hit [data-face]')){
  const i=Number(el.dataset.face);
  wire(el,i);
  el.addEventListener('click',e=>{
   if(e.button!==0||splicing)return;
   e.preventDefault();
   const a=labels[i];
   if(e.metaKey||e.ctrlKey||e.shiftKey){window.open(a.href,'_blank','noopener');return}
   a.focus({preventScroll:true});a.click()
  })
 }
 stage.addEventListener('pointermove',e=>{
  if(e.pointerType==='touch'||less()||splicing)return;
  const r=bounds||stage.getBoundingClientRect();
  dx=clamp((e.clientX-r.left)/W*2-1,-1,1);
  dy=clamp((e.clientY-r.top)/H*2-1,-1,1);request()
 },{passive:true});
 stage.addEventListener('pointerleave',()=>{dx=dy=0;enter(-1);request()});
 function onMotion(){
  const system=motionQuery.matches;
  cap.disabled=system;
  cap.querySelector('span').textContent=less()?'恢复动效':'减少动效';
  cap.setAttribute('aria-pressed',String(less()));
  cap.setAttribute('aria-label',system?'已跟随系统减弱动效':cap.textContent.trim());
  cap.title=cap.ariaLabel;
  dx=dy=mx=my=focusAmount=0;
  if(less()&&transition){const pending=transition;cancel();if(!pending.committed)pending.commit();pending.complete()}
  if(activePage===-1)layout()
 }
 cap.onclick=()=>$('#motion').click();
 function activate(i){
  clearTimeout(moteTimer);cancelAnimationFrame(ticking);ticking=prev=0;
  mx=my=dx=dy=focusAmount=0;
  if(i===-1){layout();invalidate();discState()}
 }
 function cancel(){
  const moving=splicing;
  cancelAnimationFrame(anim);anim=0;transition=startLens=null;splicing=false;
  root.classList.remove('riding');
  stage.classList.remove('zooming');
  shutter.hidden=true;shutter.style.clipPath='';
  if(moving){lens=null;enter(-1);if(activePage===-1)draw()}
 }
 function cut(i,commit,complete){
  if(splicing)cancel();
  const fromLot=activePage===-1&&i>=0;
  if(fromLot&&!lens)layout();
  const owner=i<0?cur:i;
  const step=transition={commit,complete,committed:false};
  const ink=shutter.querySelector('b');
  shutter.style.setProperty('--key',data[owner].accent);
  ink.innerHTML=i<0?'<span>B-SIDE</span>':mark(owner);
  const length=fromLot?1170:515;
  const range=(n,a,b)=>ease(clamp01((n-a)/(b-a)));
  if(fromLot){
   startLens={...lens};
   setFocus(i);stage.classList.add('zooming');root.classList.add('riding');
  }
  splicing=true;
  let start;
  function advance(now){
   if(start===undefined)start=now;
   const t=Math.min(1,(now-start)/length);
   if(fromLot&&!step.committed)push(range(t,0,.738),i);
   const wipe=fromLot?clamp01((t-.54)/.46):t;
   if(wipe>0){
    const a=-33+158*range(wipe,.534,1),b=-30+164*range(wipe,0,.438);
    shutter.style.clipPath='polygon('+(a+19)+'% 0,'+(b+19)+'% 0,'+(b+5)+'% 53%,'+(b+13)+'% 49%,'+b+'% 100%,'+a+'% 100%,'+(a+9)+'% 52%,'+(a+2)+'% 56%)';
    shutter.style.setProperty('--slide',(9-wipe*18)+'%');
    shutter.hidden=false
   }
   if(wipe>=.445&&!step.committed){step.committed=true;root.classList.remove("riding");commit()}
   if(t===1){cancel();complete();return}
   anim=requestAnimationFrame(advance)
  }
  anim=requestAnimationFrame(advance)
 }
 addEventListener('resize',invalidate,{passive:true});
 if('ResizeObserver' in window)new ResizeObserver(invalidate).observe(stage);
 document.fonts.ready.then(invalidate);
 document.addEventListener('bside-dialog',()=>{prev=0;request()});
 document.addEventListener('visibilitychange',()=>{if(!document.hidden&&activePage===-1){invalidate();request()}});
 onMotion();
 prefersPortrait.addEventListener('change',invalidate);
 $('.room-shot img').addEventListener('load',invalidate);
 const prints=$('#photo-print'),picture=prints.querySelector('img');
 const switcher=prints.querySelector('[data-orientation]'),series=prints.querySelector('[data-series]'),save=prints.querySelector('a');
 let tallPrint=false,roof=false;
 function print(){
  const name=roof?(tallPrint?'tall':'wide'):(tallPrint?'phone':'booth'),caption=tallPrint?'竖版':'横版';
  const url=crewOriginal(name),title=roof?'天台合照':'试听室';
  save.href=url;save.download='B面-'+title+'-'+caption+'.png';
  switcher.textContent=tallPrint?'看横版':'看竖版';
  series.textContent=roof?'试听室':'天台合照';
  txt('#photo-heading',title);
  picture.src=url;picture.alt=caption+' · '+title
 }
 function openPhoto(vertical,isRoof=false){tallPrint=vertical;roof=isRoof;print();showDialog(prints)}
 $('.crew-camera').addEventListener('click',()=>openPhoto(prefersPortrait.matches));
 switcher.addEventListener('click',()=>{tallPrint=!tallPrint;print()});
 series.addEventListener('click',()=>{roof=!roof;print()});
 discState();
 return {cancel,cut,onMotion,activate,openPhoto}
})();
window.driveScene=crewDesk;
