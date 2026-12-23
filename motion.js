/* B 面 — native scrolling drives a sequence of drawings and independent camera tracks. */
(()=>{
'use strict';
const Stage=window.ScrollTrigger,G=window.gsap;
const spec=[
 {title:'纸飞机',en:['PAPER','PLANE'],label:'天台',time:'18:26',desc:'黑长直女生抬手蓄力，迎着晚风放飞纸飞机。',beat:[.37,.618,.848],run:187,speed:6.25,ref:0},
 {title:'倒带',en:['MIX','TAPE'],label:'唱片行',time:'21:04',desc:'短发女生从腰间拿起磁带，递到镜头前，再按住耳机听。',beat:[.376,.585,.782],run:173,speed:5.85,ref:1},
 {title:'腾空',en:['AIR','TIME'],label:'桥下',time:'14:08',desc:'白发女生弯膝蓄力，压板起跳，在半空展开双臂，然后屈膝滑过地面。',beat:[.427,.581,.793],run:173,speed:5.45,ref:2},
 {title:'雨中来信',en:['RAIN','MAIL'],label:'邮筒旁',time:'23:17',desc:'紫辫女生听见雨声，抬手撑开伞，伸出手，邀你一起避雨。',beat:[.392,.599,.847],run:185,speed:6.15,ref:3}
];
const sections=$$('.chapter'), coverset=issues[0].el;
const sel=(p,s)=>p.querySelector(s), el=(name,cls)=>{const e=document.createElement(name);e.className=cls;return e};
const fit=x=>Math.min(1,Math.max(0,x)), range=(x,a,b)=>fit((x-a)/(b-a)),smooth=t=>t*t*(3-2*t),out=t=>1-(1-t)**3;
const transform=(node,t)=>node.style.transform=t, move=(x,y)=>'translate3d('+x+'px,'+y+'px,0)';
const pictogram='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 10a9 9 0 1 1 1.85 8.05M3 3v7h7" fill="none"/></svg>';
const pauseIcon='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14m8-14v14" stroke-width="4"/></svg>';
const fontline=(str,j)=>'<svg class="strike line-'+j+'" viewBox="0 0 500 164" preserveAspectRatio="none"><text y="154" x="6" textLength="482" lengthAdjust="spacingAndGlyphs">'+str+'</text></svg>';
function drawTitle(n){
 return '<div class="calligraphy"><div class="tagline"><b>'+data[n].tag+'</b><strong>'+spec[n].title+'</strong><i></i></div>'+
 spec[n].en.map(fontline).join('')+'<div class="title-cut"><em></em><span>'+data[n].strap+'</span></div></div>'
}
function artScene(i){
 const c=spec[i],a=data[i],chapter=sections[i],previous=issues[i].el;
 const row=el('div','runway runway-'+i),pin=el('div','hold'),reel=el('section','reel frame-'+i);
 row.hidden=i!==activePage;
 row.style.setProperty('--travel',c.run+'svh');
 reel.style.cssText='--accent:'+a.accent+';--hub:var(--scene'+i+');--cast:var(--sheet'+i+');--catch:var(--pose'+i+');--detail:url("'+sceneFiles[12+i]+'")';
 reel.id='film-'+a.key;
 reel.setAttribute('aria-label','第'+(i+1)+'幕，'+c.title+'。'+c.desc);
 reel.innerHTML='<div class="projector"><div class="matte cut" aria-hidden="true"></div><div class="inkblade cut" aria-hidden="true"></div><div class="exposure cut">'+
 '<div class="live-picture" aria-hidden="true"><div class="scenery"><img class="distant" alt="" decoding="async"></div>'+
 '<div class="light"></div><div class="dot-tone"></div><div class="film-type"><div class="title-size">'+drawTitle(i)+'</div></div>'+
 '<div class="character"><div class="sprite"><img alt="" decoding="async"><img class="extra-cels" alt="" decoding="async"></div></div>'+
 '<canvas class="action-stage" hidden></canvas><canvas class="effects"></canvas><div class="safe-edge"></div><div class="cutaway" hidden><div class="scope"><i></i></div></div></div>'+
 '<div class="cinema-ui"><div class="corner" aria-hidden="true"><i></i>'+c.label+'<span>'+c.time+'</span></div>'+
 '<div class="film-controls"><button class="reprise" aria-label="重播'+c.title+'">'+pictogram+'重播</button><div class="film-track" aria-hidden="true"><div></div>'+c.beat.map(t=>'<i style="left:'+((t-.272)/.728*100)+'%"></i>').join('')+'</div><a href="#'+a.key+'" class="jump-cue">'+a.zh+'</a></div></div></div></div>';
 previous.before(row);row.append(pin,reel);pin.append(previous);
 const replay=el('button','story-ticket');
 replay.type='button';replay.setAttribute('aria-label','重播第'+(i+1)+'幕，'+c.title);
 replay.innerHTML='<span class="ticket-window" aria-hidden="true"><i></i></span><span>'+pictogram+'重播</span>';
 replay.style.cssText='--cast:var(--sheet'+i+');--hub:var(--scene'+i+')';
 sel(chapter,'.chapter-head,.cab-title').append(replay);
 const get=s=>sel(reel,'.'+s),canvas=get('effects');
 const figure=get('action-stage'),art=figure.getContext('2d');
 const env={i,c,a,chapter,reel,row,pin,previous,figure,art,canvas,ctx:canvas.getContext('2d'),replay,
 screen:get('projector'),matte:get('matte'),blade:get('inkblade'),picture:get('exposure'),back:get('scenery'),actor:get('character'),
 sprite:get('sprite img'),bridge:get('extra-cels'),cutaway:get('cutaway'),landscape:get('scope i'),light:get('light'),word:get('film-type'),title:get('calligraphy'),strap:get('title-cut'),one:get('line-0'),two:get('line-1'),
 meter:get('film-track div'),reprise:get('reprise'),controls:get('cinema-ui'),clock:{p:0},beat:-1,small:false,w:0,h:0,over:0,seed:0,
 paper:issues[i].parts.paper,outArt:sel(previous,'.hero-zoom'),outTitle:sel(previous,'.headline'),stamp:sel(previous,'.ink'),pending:false};
 // An early swipe can show the cover pose while its moving layers arrive.
 env.actor.classList.add('waiting-pose');
 env.reprise.addEventListener('click',()=>togglePlay(env));
 replay.addEventListener('click',()=>selectTake(env,env));
 return env
}
const scenes=spec.map((_,i)=>artScene(i));
let playing=null,player=null,progressId=0,canMove=false,refreshFrame=0;
const noAnimation=()=>less()||!Stage||!G;
if(G&&Stage){G.registerPlugin(Stage);Stage.clearScrollMemory('manual');Stage.config({ignoreMobileResize:true})}
// A cover needs only the still and the location. Load action sheets after
// those two images, or immediately when a reader asks to play or scroll.
function loadFrame(img,url,priority='auto'){
 return new Promise(resolve=>{
  img.fetchPriority=priority;
  const finish=ok=>{img.onload=img.onerror=null;resolve(ok)};
  img.decoding='async';
  img.onload=()=>{
   if(!img.decode){finish(true);return}
   img.decode().then(()=>finish(true),()=>finish(!!img.naturalWidth))
  };
  img.onerror=()=>{
   if(img.src.endsWith('.avif')){
    img.src=img.src.replace(/\.avif$/,'.webp');
    const bg=url.match(/\/bg([0-3])\.avif$/);
    if(bg)root.style.setProperty('--scene'+bg[1],'url("'+img.src+'")');
    return
   }
   finish(false)
  };
  img.src=url
 })
}
function prepare(i,urgent=true){
 const s=scenes[i];if(!s)return;
 if(!s.location){
  s.chapter.classList.remove('pending-ink');
  s.distant=sel(s.reel,'.distant');
  s.location=loadFrame(s.distant,sceneFiles[8+i],'high');
 }
 if(s.warmed)return s.warmed;
 if(!urgent){
  if(!s.queued){
   s.queued=true;
   Promise.all([preloadRole(i),s.location]).then(()=>{
    s.queued=false;
    if(!single(s))return;
    loadPrint(i);
    if(!navigator.connection?.saveData)prepare(i)
   })
  }
  return
 }
 loadPrint(i);
 const frames=[loadFrame(s.sprite,sceneFiles[4+i]),loadFrame(s.bridge,sceneFiles[16+i])];
 if(!i)frames.push(loadFrame(rail,sceneFiles[0]));
 s.warmed=Promise.all(frames).then(results=>{
  s.decoded=results[0]&&results[1];
  if(results[0])s.actor.classList.remove('waiting-pose');
  warm(s);
  return !!s.rig
 });
 return s.warmed
}
function closeup(s){
 if(s.detailPhoto)return;
 const img=s.detailPhoto=new Image();
 img.fetchPriority='low';img.src=sceneFiles[12+s.i]
}
function single(s){return s.i===activePage}
function measure(s){
 const {pin,screen,canvas,ctx,row,actor}=s;
 if(s.i===3)root.style.setProperty('--end-height',$('.tail').offsetHeight+'px');
 const actual=pin.offsetHeight;
 s.w=screen.offsetWidth;s.h=screen.offsetHeight;s.small=s.w<=s.h*1.09;
 s.side=actor.offsetWidth||s.side;
 if(s.holdHeight!==actual){s.holdHeight=actual;row.style.setProperty('--hold-height',actual+'px')}
 if(!s.i)frameOpening(s);
 const ratio=Math.min(1.85,devicePixelRatio||1,2048/Math.max(1,s.w,s.h));
 const w=Math.round(ratio*s.w),h=Math.round(ratio*s.h);
 // The character keeps its full resolution. The separate rain and dust
 // layer uses fewer pixels on small displays.
 const fx=s.w<750?Math.min(ratio,1.3):ratio;
 const fw=Math.round(fx*s.w),fh=Math.round(fx*s.h);
 if(canvas.width!==fw||canvas.height!==fh){canvas.width=fw;canvas.height=fh;ctx.setTransform(fx,0,0,fx,0,0)}
 if(s.figure.width!==w||s.figure.height!==h){
  s.figure.width=w;s.figure.height=h;s.art.setTransform(ratio,0,0,ratio,0,0)
 }
}
const sinArc=Math.sin,cosArc=Math.cos;
function shutter(node,t,i){
 if(t<=0){node.style.clipPath='inset(100% 0 0 0)';return}
 if(t>=1){node.style.clipPath='none';return}
 // Each prop dictates its own transition: a fold, tape pulled from a deck,
 // the sloping line of a ramp and an eight-rib canopy opening in the rain.
 if(i===1){
  const edge=120-146*t,segments=11,path=['101% -1%'];
  for(let j=0;j<segments;j++){
   const rise=5.2*sinArc(j*1.75)+3.7*sinArc(21*t+j*.052),a=j*100/segments,b=(j+1)*100/segments;
   const x=edge+rise+8*(.5-j/segments);
   path.push(x+'% '+a+'%',(x-2.3)+'% '+b+'%')
  }
  node.style.clipPath='polygon('+path.join(',')+',101% 101%)';return
 }
 if(i===2){
  const y=153-184*t;
  node.style.clipPath='polygon(-2% '+(y+18)+'%,24% '+(y+4)+'%,21% '+(y+10)+'%,61% '+(y-19)+'%,55% '+(y-12)+'%,101% '+(y-46)+'%,102% 101%,-2% 101%)';
  return
 }
 if(i===3){
  const cx=66,cy=32,r=156*t;
  const path=Array.from({length:40},(_,j)=>{
   const a=j*PI/20-.71+.34*t,rad=r*(1-.096*sinArc(PI*(j%5)/5));
   return (cx+cosArc(a)*rad).toFixed(2)+'% '+(cy+sinArc(a)*rad).toFixed(2)+'%'
  });
  node.style.clipPath='polygon('+path.join(',')+')';return
 }
 const x=-18+145*t,swap=false;
 const pts=[[x+18,0],[x-2,28],[x+8,25],[x-8,51],[x+2,49],[x-9,74],[x-4,73],[x-22,100]];
 node.style.clipPath='polygon('+(swap?'100%':'0')+' 0,'+pts.map(([a,b])=>(swap?100-a:a).toFixed(2)+'% '+b+'%').join(',')+','+(swap?'100%':'0')+' 100%)'
}
function leavePoster(s,p){
 const t=range(p,0,.29),toward=s.small?1.15:1,dir=[-1,1,-1,1][s.i];
 if(s.outArt)transform(s.outArt,s.i===0&&s.seat?'':move(s.w*t*.098*dir,s.h*t*.054*toward)+' scale('+(1+.24*t)+') rotate('+(-dir*4*t)+'deg)');
 transform(s.outTitle,move(-s.w*.26*t,0)+' scale('+(1+t*.075)+')');
 s.paper.style.translate=(-s.w*t*.082)+'px '+(-s.h*t*.045)+'px';
 s.stamp.style.scale=String(1+t*.16);
 if(!t){s.outArt.style.transform=s.outTitle.style.transform=s.paper.style.translate=s.stamp.style.scale=''}
}
// The original eight drawings remain available in the print room. They
// supply material to the rig once, never a sequence of swapped screen frames.
const drawings=[
 [[0,0],[.305,4],[.37,1],[.448,5],[.53,6],[.618,2],[.715,7],[.844,3]],
 [[0,0],[.319,4],[.387,1],[.474,5],[.586,2],[.69,6],[.79,3],[.898,7]],
 [[0,0],[.318,4],[.395,1],[.496,5],[.564,2],[.688,6],[.821,3],[.905,7]],
 [[0,0],[.321,4],[.374,1],[.422,5],[.48,6],[.558,2],[.681,7],[.805,3]]
];
// Mount the seated crop once. It uses exactly the same registration as
// the first moving pose, so the wipe only cuts the environment, never her.
const frontArt=sel(coverset,'.hero-zoom');
const bakedSeat=!window.bsideMedia;
const still=bakedSeat?issues[0].parts.pose:el('canvas','cover-performer'),rail=new Image();
if(bakedSeat)hero.classList.add('one-take');
function mount(s){
 if(!s||s.i||s.seat||!s.rig||!rail.naturalWidth)return;
 s.seat=BStage.makeSeat(s.rig,rail);
 if(!bakedSeat){
  still.width=1050;still.height=1575;still.setAttribute('aria-hidden','true');
  s.rig.draw(still.getContext('2d'),0,1050,1575,0,'seat',s.seat.cover(0,0,3));
  frontArt.append(still);hero.classList.add('one-take','with-canvas')
 }
 if(single(s)&&s.w)frameOpening(s)
}
rail.addEventListener('load',()=>mount(scenes[0]));
function frameOpening(s){
 if(!s.seat)return;
 const r=$('#art').getBoundingClientRect(),base=s.screen.getBoundingClientRect();
 const edge=getComputedStyle(still).objectPosition.split(' ')[1];
 s.coverBox={width:r.width,height:r.height,top:r.top-base.top,left:r.left-base.left,bottom:edge==='100%'||edge==='bottom'?1:.5}
}
function bridge(s,t){
 const connected=!s.i&&canMove&&s.seat;
 if(s.i)return;
 if(!s.coverBox&&connected)frameOpening(s);
 const float=!!connected&&t>0&&t<.273;
 if(float!==s.bridging){
  s.bridging=float;
  if(float){
   frameOpening(s);s.screen.append(s.figure)
  }else s.canvas.before(s.figure);
  s.figure.classList.toggle('coming-in',float);
  hero.classList.toggle('leaving-cover',float)
 }
 if(float){
  const fade=1-smooth(range(t,0,.072));
  s.figure.style.filter=fade?'drop-shadow(2px 2px rgba(255,255,255,'+fade+')) drop-shadow(-2px -2px rgba(255,255,255,'+fade+'))':''
 }else if(s.figure.style.filter)s.figure.style.filter='';
 if(connected&&t<.32)return BStage.approach(BStage.layouts[0](t,s.w,s.h,0,'stage'),t,s.seat,s.coverBox)
}
function ready(s){
 if(s.rig)return s.rig;
 if(!s.decoded)return null;
 s.rig=BStage.build(s.i,s.sprite,s.bridge);
 mount(s);return s.rig
}
async function artwork(i){
 const s=scenes[i];
 prepare(i);
 if(!ready(s))await s.warmed;
 const scene=ready(s);
 if(!scene)throw Error('Missing source artwork');
 return scene
}
function warm(s){
 if(!ready(s))return;
 if(single(s)&&s.w&&s.reel.hasAttribute('data-visible'))compose(s,s.clock.p,s.over)
}
function panels(s,p,tail){
 const {i,w,h}=s,side=i===0?1:-1;
 const k=canMove?smooth(range(tail,.075,.47)):0;
 if(s.cutaway.hidden!==(k<=.001))s.cutaway.hidden=k<=.001;
 if(k>0){
  transform(s.cutaway,move((1-k)*w*side*.134,(1-k)*h*.136));
  s.cutaway.style.clipPath='polygon('+(side>0?105-(112*k):-2)+'% 0,'+(side>0?102:-12+124*k)+'% 0,'+(side>0?102:110*k)+'% 100%,'+(side>0?117-(117*k):-2)+'% 100%)';
  transform(s.landscape,'translate3d('+(tail-.45)*11*side+'%,0,0) scale(1.12)')
 }
}
function compose(s,p,tail){
 const {w,h,small,i}=s;if(!w||!h)return;
 const flow=range(p,.075,1),arrive=out(range(p,.075,.332)),depart=smooth(tail);
 panels(s,p,tail);
 const dir=i%2?-1:1;
 const {x,y,angle,tx,zoom}=BStage.lens(i,p,w,h);
 transform(s.back,move(w*x,h*y)+' rotate('+angle+'deg) scale('+(zoom+depart*.096)+')');
 transform(s.word,move(w*(tx*(small?.26:1)),h*((1-arrive)*.085-depart*.138-y*(small?.123:.48)))+' rotate('+(-angle*.45)+'deg)');
 transform(s.one,move(w*(1-out(range(p,.102,.322)))*.494*dir,0));
 transform(s.two,move(-w*(1-out(range(p,.172,.405)))*.41*dir,0));
 transform(s.strap,move(w*.058*dir*(1-out(range(p,.21,.42))),0));
 s.strap.style.opacity=String(smooth(range(p,.21,.42)));
 const rig=ready(s),context=s.art;
 const frame=drawings[i].findLastIndex(a=>a[0]<=p),f=drawings[i][frame][1];
 const t=canMove?p:[.612,.626,.65,.875][i];
 let view;
 if(rig){
  context.clearRect(0,0,w,h);
  const intro=bridge(s,t);
  view=rig.draw(context,t,w,h,tail,'stage',intro);
  if(s.figure.hidden)s.figure.hidden=false;
  if(!s.actor.hidden)s.actor.hidden=true
 }else{
  view=BStage.layouts[i](t,w,h,tail,'stage');
  if(!s.actor.hidden)transform(s.actor,move(view.x-s.side/2,view.y-s.side/2)+' rotate('+view.angle+'deg) scale('+(view.size/Math.max(1,s.side))+')')
 }
 s.state={...view,b:view.size,z:1,r:view.angle,f,flow,tail,t};
 if(canMove&&i===2&&p>=.42&&p<.95&&s.lastSkate!==f){s.lastSkate=f;window.dropPress?.parkSkate(f)}
 s.controls.style.opacity=range(p,.216,.289)*(1-range(tail,.003,.096));
 transform(s.meter,'scaleX('+range(p,.272,1)+')');
 displayMeter(s,p);
 if(canMove)window.airMail?.pass(s,tail);
 paint(s,p)
}
// After leaving the pinned shot the SAME folded plane passes over the page.
const courier=el('canvas','courier');courier.hidden=true;
courier.setAttribute('aria-hidden','true');courier.width=640;courier.height=640;
const plane=courier.getContext('2d');document.body.append(courier);
const PI=Math.PI;
function bezier(a,b,c,d,t){return a*(1-t)**3+3*b*t*(1-t)**2+3*c*t*t*(1-t)+d*t*t*t}
function fly(s){
 const {w,h,small,state:{b,tail:t,angle,prop,angleD,dartSize,roll}}=s;
 const outside=!(t>0&&t<.998&&canMove&&prop);
 if(courier.hidden!==outside)courier.hidden=outside;
 if(courier.hidden)return;
 // It holds its heading as the page takes over, then glides beyond the right edge.
 const x=bezier(prop[0],w*.928,w*1.02,w*1.18,t);
 const y=bezier(prop[1],prop[1]+h*.041,prop[1]+h*.133,h*.67,t);
 const k=4*b/627*dartSize*(1-.35*t);
 const len=64*k;
 courier.style.width=len+'px';courier.style.height=len+'px';
 transform(courier,move(x-len*.5,y-len*.5));
 courier.style.opacity=1-smooth(range(t,.805,.998));
 plane.clearRect(0,0,640,640);plane.lineJoin='round';
 BStage.dart(plane,320,320,roll-21*t,angleD+angle+18*smooth(t),38+12*Math.sin(PI*t),2.5)
}
function paint(s,p,now=performance.now()){
 const {ctx,w,h}=s;if(!ctx||!w||!h)return;
 s.lastPaint=now;
 ctx.clearRect(0,0,w,h);
 BStage.weather(s,p,canMove?now*.001:0);
 if(!s.i)fly(s)
}
let live=null,showId=0;
function atmosphere(now){
 if(!live||!canMove||document.hidden||dialogVisible){showId=0;return}
 if(now-(live.lastPaint||0)>40)paint(live,live.clock.p,now)
 showId=requestAnimationFrame(atmosphere)
}
function ambient(s){
 if(live===s&&showId)return;
 live=s;
 if(!showId&&s&&s.i!==2&&canMove&&!dialogVisible&&!document.hidden)showId=requestAnimationFrame(atmosphere);
 if((!s||s.i===2)&&showId){cancelAnimationFrame(showId);showId=0}
}
for(const event of ['visibilitychange','bside-dialog'])document.addEventListener(event,()=>{
 if(live&&!document.hidden&&!dialogVisible)ambient(live)
});

function handoff(s,t){
 const {chapter,coat,i}=s;

 if(!coat)return;
 const complete=t>=.96||!canMove;
 const k=complete?0:1-out(range(t,.08,.96));
 // Distinct final beats carry the movement into the real article, files, print lab and letter.
 if(i===0){
  coat.style.translate=k?(k*8)+'% '+k*12+'%':'';
  coat.style.rotate=k?(-k*8)+'deg':'';
 }else if(i===1){
  coat.style.translate=k?'0 '+(-k*36)+'%':'';
  coat.style.rotate=k?k*15+'deg':'';
 }else if(i===2){
  coat.style.clipPath=k?'polygon(0 0,'+(123-k*85)+'% 0,'+(102-k*98)+'% 100%,0 100%)':'';
  coat.style.translate=k?k*12+'% 0':'';
 }else{
  coat.style.rotate=k?k*-14+'deg':'';
  coat.style.translate=k?'0 '+k*14+'%':'';
 }
 let phase=1+(t>.376)+(t>.658);
 if(phase!==s.ticketBeat){s.ticketBeat=phase;chapter.style.setProperty('--register-x',phase%2?'100%':'0%');chapter.style.setProperty('--register-y',phase>=2?'100%':'0%')}
}
function sample(s,r,force=false){
 const {pin,reel,screen}=s;
 const dist=s.dist||1, traveled=r*(dist+s.h);
 const p=canMove?fit(traveled/dist):.65,tail=canMove?fit((traveled-dist)/s.h):0;
 if(!force&&p===s.clock.p&&tail===s.over)return;
 const opening=force||p<.292||s.clock.p<.292;
 s.clock.p=p;s.over=tail;
 const here=p>.00001&&tail<1,focus=(!canMove||p>=.27)&&tail<.095;
 const opaque=canMove&&p>=.292;
 if(pin.inert!==opaque){pin.inert=opaque;pin.classList.toggle('covered',opaque)}
 reel.toggleAttribute('data-visible',here);
 reel.toggleAttribute('data-controls',focus);
 if(s.controls.inert===focus)s.controls.inert=!focus;
 if(opening)leavePoster(s,canMove?p:0);
 if(!s.i){
  if((!here||p<.618)&&!courier.hidden)courier.hidden=true;
  if(!here&&s.bridging)bridge(s,0)
 }
 if(here&&canMove&&p>.152&&tail<.975)ambient(s);
 else if(live===s)ambient(null);
 if(force||tail||s.completed!==false)handoff(s,tail);
 s.completed=tail===1;
 if(s.current!==focus){s.current=focus;cancelAnimationFrame(progressId);progressId=requestAnimationFrame(()=>window.onScroll?.())}
 if(!here&&!force){window.airMail?.clear(s);return}
 if(opening){
  shutter(s.matte,range(p,.004,.226),s.i);
  shutter(s.blade,range(p,.025,.25),s.i);
  shutter(s.picture,range(p,.054,.279),s.i)
 }
 if(here){prepare(s.i);if(p>.31)closeup(s);compose(s,p,tail)}
 else window.airMail?.clear(s);
}
function sync(s){
 if(!single(s))return;
 measure(s);
 s.dist=Math.max(1,s.reel.offsetHeight-s.h);
 if(canMove)sample(s,s.playhead.value,true);
 else {sample(s,.71,true);s.pin.inert=false;s.pin.classList.remove('covered')}
}
// Explicit play never captures native wheel or touch scroll. A gesture, navigation or
// non-music dialog invalidates a transition, even before the splice reaches the cut.
let tour=false,park=null,session=0,cutPlayer=null;
const edit=el('div','edit-splice');edit.setAttribute('aria-hidden','true');edit.hidden=true;
edit.innerHTML='<i></i><div><b></b></div><em></em>';document.body.append(edit);
const moments=[
 ['拿稳','抬手','瞄准','蓄力','向前送','放飞','松手','目送'],
 ['取带','抬腕','举起','靠近','展示','收回','按耳机','点头','按耳机'],
 ['滑行','下蹲','压板','收膝','腾空','下降','着地','滑出'],
 ['听雨','拿稳','抬伞','推杆','半开','撑开','抬眼','伸手']
];
const instructions=[
 ['蓄力','放飞纸飞机','看它飞远','读博客'],
 ['拿起磁带','把磁带递到眼前','按住耳机','逛资源库'],
 ['屈膝蓄力','踩板起跳','跟她一起落地','看作品'],
 ['抬起伞','撑开雨伞','伸手接雨','认识站主']
];
const checkpoints=[[.385,.618,.915],[.391,.684,.934],[.327,.63,.914],[.331,.632,.918]];
function cueState(s){
 const p=s.clock.p,idx=s.i;
 const stage=checkpoints[idx].filter(v=>p>=v).length;
 const on=playing===s;
 const k=(on?'run'+Number(tour):'hand')+stage;
 if(s.guide===k)return;
 s.guide=k;
 s.hint.classList.toggle('running',on);
 s.hint.classList.toggle('ending',stage===3&&!on);
 const action=instructions[idx][stage];
 if(on){
  s.hint.innerHTML='<b class="count">'+two(idx+1)+'<small> / 04</small></b><span>'+(tour?'四幕连播':'播放中')+' · <span class="wheel-text">滚动</span><span class="touch-text">滑动</span>可暂停</span>'
 }else{
  const word=stage===3?'再往下':'向下滚动';
  s.hint.innerHTML='<b class="little-arrow" aria-hidden="true">↓</b><span><span class="wheel-text">'+word+'</span><span class="touch-text">'+(stage===3?'继续上滑':'上滑屏幕')+'</span>，'+action+'</span>'
 }
}
function buttonState(s){
 cueState(s);
 const active=playing===s, end=s.clock.p>=.995;
 const label=active?'暂停':end?'重播':park===s?'继续':'播放';
 if(label===s.lastLabel&&s.lastTour===tour)return;
 s.lastLabel=label;s.lastTour=tour;
 s.reprise.innerHTML=(active?pauseIcon:end?pictogram:ic('play'))+'<span>'+label+'</span>';
 s.reprise.setAttribute('aria-label',label+((tour||park===s&&park.queue)?'四幕连播':s.c.title));
 s.reel.toggleAttribute('data-marathon',active&&tour)
}
function displayMeter(s,p){
 const v=range(p,.272,1);
 const m=drawings[s.i].findLastIndex(k=>p+.00001>=k[0]);
 const stage=Math.max(0,m);
 const value=Math.round(v*1000);
 if(!s.sliding&&s.meterValue!==value)s.slider.value=value;
 s.meterValue=value;
 if(s.moment!==stage){
  s.moment=stage;
  const word=moments[s.i][stage];
  const cel=drawings[s.i][stage][1];
  const number=drawings[s.i].findIndex(pair=>pair[1]===cel)+1;
  s.grab.dataset.frame=number;
  s.grab.setAttribute('aria-label','用当前姿势做海报，'+s.c.title+'，'+word);
  s.grab.title='把此刻的姿势印成海报';
  s.slider.setAttribute('aria-valuetext',s.c.title+'，'+word);
  s.tick.textContent=word
 }
 buttonState(s)
}
// A slow connection must not consume the first seconds of a requested take.
const buffering=el('div','film-wait');
buffering.hidden=true;buffering.setAttribute('role','status');document.body.append(buffering);
let queuedPlay=null;
function resumeQueued(){
 const q=queuedPlay;
 if(!q||!q.ready||q.id!==session||musicDrawer.open)return;
 queuedPlay=null;buffering.hidden=true;
 if(document.hidden||$('dialog[open]'))return;
 q.start()
}
function waitForFrames(s,start,switching=false){
 if(s.filmReady)return false;
 const q=queuedPlay={id:session,start,ready:false};
 buffering.textContent='正在载入「'+s.c.title+'」…';buffering.hidden=false;
 Promise.all([prepare(s.i),s.location]).then(([rig,back])=>{
  s.filmReady=rig&&back;
  if(queuedPlay!==q||q.id!==session)return;
  if(!s.filmReady){
   queuedPlay=null;buffering.hidden=true;
   if(!rig)s.warmed=null;
   if(!back)s.location=null;
   stop();
   say(switching?'「'+s.c.title+'」没加载好，请重新选择第 '+two(s.i+1)+' 幕':'分镜没加载好，请再点一次播放');
   return
  }
  q.ready=true;resumeQueued()
 });
 return true
}
function stop(hold=false){
 queuedPlay=null;buffering.hidden=true;
 const old=playing;
 if(hold===true&&old){park=old;park.queue=tour}
 else if(hold!==true){if(park)park.queue=false;park=null}
 session++;
 if(player)player.kill();
 if(cutPlayer)cutPlayer.kill();
 cutPlayer=null;edit.hidden=true;player=null;playing=null;tour=false;
 if(old)buttonState(old)
}
function at(s,p,quick=true){
 // ScrollTrigger already measures this on refresh and orientation change.
 const start=s.scroller?.start??destY(s.reel);
 const distance=s.dist||s.reel.offsetHeight-s.h;
 const y=start+clamp(p,0,1)*distance;
 window.scrollTo({top:y,behavior:'instant'});
 Stage.update();
 if(quick){
  s.scroller?.getTween()?.progress(1);
  s.timeline?.progress(s.scroller.progress);
 }
}
function localSeek(s,p){
 stop();
 prepare(s.i);
 at(s,clamp(p,.272,1));settle()
}
function selectTake(target,source=target,all=false){
 if(!canMove){scrollToTarget(target.a.key,true,true);return}
 stop();spliceTo(source,session,target,all)
}
function spliceTo(s,id,target=scenes[s.i+1],all=true){
 if(session!==id)return;
 if(!target){
  stop();
  if(s.controls.inert===false)sel(s.reel,'.jump-cue').focus({preventScroll:true});
  return
 }
 if(waitForFrames(target,()=>spliceTo(s,id,target,all),true))return;
 edit.hidden=false;
 edit.style.setProperty('--from',s.a.accent);
 edit.style.setProperty('--to',target.a.accent);
 edit.style.setProperty('--fxart','url("'+sceneFiles[12+target.i]+'")');
 sel(edit,'b').textContent=target.c.title;
 const cut={t:0};let landed=false;
 function expose(){
  const k=cut.t;
  const inAt=out(range(k,0,.45)),leaveAt=smooth(range(k,.57,1));
  const x0=-40+leaveAt*154,x1=-30+inAt*164;
  edit.style.clipPath='polygon('+x0+'% 0,'+(x1+20)+'% 0,'+(x1+2)+'% 64%,'+(x1+11)+'% 61%,'+(x1-10)+'% 100%,'+(x0-10)+'% 100%,'+(x0+9)+'% 28%,'+(x0-2)+'% 32%)';
  edit.style.setProperty('--sweep',(k-.5)*-18+'%');
  if(!landed&&k>.47){
   landed=true;
   if(!single(target)){
    recordPage('film/'+target.a.key,all&&tour);
    changeVolume(target.i,true)
   }
   at(target,.293);settle()
  }
 }
 expose();
 cutPlayer=G.to(cut,{t:1,duration:all?.79:.59,ease:'none',onUpdate:expose,onComplete:()=>{
  if(session===id)play(target,true,.293,all)
 }})
}
function play(s,focus,from=null,all=false){
 stop();prepare(s.i);
 if(!canMove){scrollToTarget(s.a.key,true,true);return}
 if(waitForFrames(s,()=>play(s,focus,from,all)))return;
 const id=session;
 if(from===null){
  const start=s.reel.getBoundingClientRect().top+scrollY-$('.bar').offsetHeight;
  from=Math.abs(scrollY-start)<=6?0:.186
 }
 playing=s;tour=all;
 if(all)prepare(s.i+1);
 buttonState(s);
 const track={n:from};
 at(s,from);settle();
 if(focus&&from>=.273)s.reprise.focus({preventScroll:true});
 player=G.to(track,{n:1,duration:s.c.speed*(1-from),ease:'none',onUpdate:()=>{
  if(session!==id)return;
  at(s,track.n);
  if(focus&&track.n>.32&&!s.controls.inert&&document.activeElement!==s.reprise&&!s.controls.contains(document.activeElement))s.reprise.focus({preventScroll:true});
 },onComplete:()=>{
  if(id!==session)return;
  if(all&&s.i<3)spliceTo(s,id);
  else {stop();if(focus)s.reprise.focus({preventScroll:true})}
 }})
}
function togglePlay(s){
 if(playing===s){stop(true);return}
 const queue=park===s&&park.queue;
 play(s,true,s.clock.p>.984?.27:Math.max(.27,s.clock.p),queue)
}
function filmSound(s){
 if(audio.muted){audio.muted=false;syncVol()}
 if(!audio.volume){audio.volume=.56;syncVol()}
 playTrack(s.i)
}
function soundIcon(){
 for(const s of scenes){
  const on=mediaOwner==='deck'&&!audio.paused&&!audio.muted&&audio.volume>0&&songIndex===s.i;
  s.sound.innerHTML=ic(on?'sound':'note');
  s.sound.setAttribute('aria-pressed',String(on));
  const label=(on?'暂停':'播放')+'配乐《'+songs[s.i].title+'》';
  s.sound.setAttribute('aria-label',label);s.sound.title=label
 }
}
function bindTransport(s){
 const track=sel(s.reel,'.film-track');
 const entry=sel(s.controls,'.jump-cue');
 const dest=['读博客','逛资源库','看作品','关于我'][s.i];
 entry.innerHTML=dest+'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 12h17M12 4l8 8-8 8"/></svg>';
 const hint=s.hint=el('div','take-hint');
 hint.setAttribute('aria-hidden','true');track.before(hint);
 track.removeAttribute('aria-hidden');
 s.slider=el('input','seek-film');s.slider.type='range';s.slider.min=0;s.slider.max=1000;s.slider.step=1;
 s.slider.setAttribute('aria-label','拖动查看'+s.c.title+'分镜');
 s.tick=el('span','key-word');s.tick.setAttribute('aria-hidden','true');track.append(s.tick,s.slider);
 s.slider.addEventListener('input',()=>{s.sliding=true;localSeek(s,.272+.728*(+s.slider.value/1000));s.sliding=false});
 s.slider.addEventListener('keydown',e=>{
  if(!['ArrowRight','ArrowLeft','ArrowUp','ArrowDown'].includes(e.key))return;
  e.preventDefault();const f=+(['ArrowRight','ArrowUp'].includes(e.key))*2-1;
  const v=drawings[s.i].map((a,k)=>k?a[0]+.004:.273);
  const n=f===1?v.find(a=>a>s.clock.p+.007)??1:v.findLast(a=>a<s.clock.p-.007)??.273;
  localSeek(s,n)
 });
 const place=el('div','place'),corner=sel(s.controls,'.corner');
 const grab=s.grab=el('button','still-frame');grab.type='button';
 grab.innerHTML='<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M2 8V3h6m8 0h6v5m0 8v5h-6M8 21H2v-5"/><circle cx="12" cy="12" r="5"/></svg><b>印这帧</b>';
 grab.onclick=()=>{
  const key=+grab.dataset.frame;
  if(!key)return;
  stop();markPlace();openProject(0);window.printDesk.select(s.i,key,true,s.state.t);
  jumpTo('work')
 };
 place.append(grab,corner);s.controls.append(place);
 const strip=el('div','take-strip');strip.setAttribute('role','group');strip.setAttribute('aria-label','跳到另一幕');
 strip.innerHTML=spec.map((c,i)=>'<button type="button" data-take="'+i+'" style="--key:'+data[i].accent+'" aria-label="切到'+c.title+'并播放" title="'+c.title+'" aria-current="'+(i===s.i)+'"><i>'+two(i+1)+'</i><span>'+c.title+'</span></button>').join('');
 s.sound=el('button','cue-music');s.sound.type='button';strip.append(s.sound);
 strip.addEventListener('click',e=>{
  const btn=e.target.closest('button');if(!btn)return;
  if(btn===s.sound){filmSound(s);return}
  const next=scenes[+btn.dataset.take];selectTake(next,s,tour)
 });
 for(const ev of ['pointerover','focusin'])strip.addEventListener(ev,e=>{
  const btn=e.target.closest('button[data-take]');if(btn)prepare(+btn.dataset.take)
 });
 s.controls.append(strip);
 const pic=s.picture;
 let gesture=null;
 pic.addEventListener('pointerdown',e=>{
  if(!canMove||!e.isPrimary||e.button!==0||e.target.closest('button,input,a')||s.clock.p<.272)return;
  gesture={id:e.pointerId,x:e.clientX,y:e.clientY,p:s.clock.p,active:false};
  if(playing)stop(true)
 });
 pic.addEventListener('pointermove',e=>{
  if(e.pointerId!==gesture?.id)return;
  const dx=e.clientX-gesture.x,dy=e.clientY-gesture.y;
  if(!gesture.active){
   if(Math.abs(dy)>Math.abs(dx)&&Math.abs(dy)>6){gesture=null;return}
   if(Math.abs(dx)<7)return;
   gesture.active=true;pic.setPointerCapture(e.pointerId);s.reel.classList.add('scrubbing')
  }
  localSeek(s,gesture.p+dx/Math.max(230,s.w*.64)*.73)
 });
 function done(){s.reel.classList.remove('scrubbing');gesture=null}
 for(const k of ['pointerup','pointercancel','lostpointercapture'])pic.addEventListener(k,done)
}
scenes.forEach(bindTransport);
for(const k of ['play','pause','volumechange','loadedmetadata'])audio.addEventListener(k,soundIcon);
soundIcon();
function marathon(i=0){
 if(i)selectTake(scenes[0],scenes[i],true);
 else play(scenes[0],true,0,true)
}

function refresh(){
 if(!canMove||activePage<0)return;
 cancelAnimationFrame(refreshFrame);
 refreshFrame=requestAnimationFrame(()=>{
  const s=scenes[activePage];if(!s?.scroller)return;
  sync(s);s.scroller.refresh();settle()
 })
}
function mountPage(i,transfer=false){
 clearTimeout(tracking);pendingPlace=null;cancelAnimationFrame(reflow);cancelAnimationFrame(refreshFrame);
 if(!transfer)stop();
 ambient(null);courier.hidden=true;
 const home=i<0;
 lobby.hidden=!home;
 $('.tail').hidden=home;
 for(const s of scenes){
  s.scroller?.kill();s.timeline?.kill();s.scroller=s.timeline=null;
  const hide=s.i!==i;
  if(hide&&s.chapter.hidden&&s.row.hidden)continue;
  s.chapter.hidden=hide;s.row.hidden=hide;
  if(hide&&s.w){
   // Release full-screen backing stores between chapters on high-DPI phones.
   s.canvas.width=s.canvas.height=s.figure.width=s.figure.height=1;
   s.w=s.h=0;s.coverBox=null
  }
  s.controls.inert=true;
  s.pin.inert=false;s.pin.classList.remove('covered');
  s.reel.removeAttribute('data-visible');s.reel.removeAttribute('data-controls');
  window.airMail?.clear(s);
  if(!s.i&&s.bridging)bridge(s,0);
  s.clock.p=0;s.over=0;s.current=false;
  s.previous.querySelector('.hero-zoom').style.transform='';
  if(hide)s.previous.querySelector('.headline').style.transform=''
 }
 if(i>=0){preloadRole(i);prepare(i,false)}
 window.scrollTo({top:0,behavior:'instant'});
 rebuild(true)
}
function rebuild(newPage=false){
 if(!newPage)stop();
 ambient(null);courier.hidden=true;
 const s=scenes[activePage];
 // Only the current page owns a scroll timeline. The other pages keep
 // their local inputs and player data without occupying any layout space.
 canMove=!noAnimation();
 root.classList.toggle('animated-edition',canMove);
 root.classList.toggle('print-edition',!canMove);
 if(!s)return;
 const anchor=!newPage&&s.chapter.getBoundingClientRect().top<innerHeight*.53?s.chapter:null;
 const offset=anchor?.getBoundingClientRect().top;
 s.scroller?.kill();s.timeline?.kill();s.scroller=s.timeline=null;
 window.airMail?.clear(s);
 s.coat=sel(s.chapter,['#story-cover','.folder-card','.station','.letter'][s.i]);
 s.playhead={value:0};
 sync(s);
 if(canMove){
  s.timeline=G.timeline({paused:true,defaults:{ease:'none'},onUpdate:()=>sample(s,s.playhead.value)});
  s.timeline.fromTo(s.playhead,{value:0},{value:1,duration:1,immediateRender:false});
  s.scroller=Stage.create({
   id:'side-b-'+s.a.key,animation:s.timeline,trigger:s.reel,
   start:()=>'top '+$('.bar').offsetHeight+'px',end:()=>'bottom '+$('.bar').offsetHeight+'px',
   scrub:.43,invalidateOnRefresh:true,onRefresh:()=>{
    if(s.screen.offsetWidth!==s.w||s.screen.offsetHeight!==s.h||s.pin.offsetHeight!==s.holdHeight)sync(s)
   }
  })
 }
 if(anchor)window.scrollTo({top:scrollY+anchor.getBoundingClientRect().top-offset,behavior:'instant'});
 if(canMove){s.scroller.refresh();settle()}
 else leavePoster(s,0)
}
function current(){
 const s=scenes[activePage];
 return canMove&&s&&s.clock.p>=.17&&s.over<.71?s.i:undefined
}
function snapshot(){
 const s=scenes[activePage];
 if(!s)return {page:{kind:'home',index:-1,offset:0},cinema:null};
 const bar=$('.bar').offsetHeight;
 const travel=bar-s.reel.getBoundingClientRect().top;
 const body=bar-s.chapter.getBoundingClientRect().top;
 const cinema=canMove&&travel>=.001*s.dist&&travel<s.dist+s.h-2?
  {i:s.i,progress:fit(travel/s.dist),tail:fit((travel-s.dist)/s.h)}:null;
 const page=body>=-2?{kind:'body',index:s.i,offset:Math.max(0,body)}:
   {kind:'cover',index:s.i,offset:Math.max(0,scrollY)};
 return {cinema,page}
}
let tracking=0,reflow=0;
let viewport=[innerWidth,innerHeight],pendingPlace=null;
function rememberMotion(){
 clearTimeout(tracking);
 // Read the already measured scroll span, not the new layout. This keeps
 // a paused shot even when the device rotates before URL state is written.
 if(canMove&&innerWidth===viewport[0]&&innerHeight===viewport[1]){
  pendingPlace=null;
  for(const s of scenes){
   if(!s.scroller)continue;
   const d=scrollY-s.scroller.start;
   if(d<.05*s.dist||d>=s.dist+s.h-1)continue;
   pendingPlace={key:location.hash,cinema:{i:s.i,progress:fit(d/s.dist),tail:fit((d-s.dist)/s.h)}};
   break
  }
 }
 tracking=setTimeout(markPlace,285)
}
function reanchor(){
 const [width,height]=viewport;
 viewport=[innerWidth,innerHeight];
 // Ignore a phone's address bar and keyboard. Rotation and desktop reflow
 // should retain the saved shot, or the beginning of the current article.
 if(width===innerWidth&&(innerWidth<850||Math.abs(height-innerHeight)<90))return;
 if(musicDrawer.open&&listeningCut?.cinema){
  cancelAnimationFrame(reflow);
  reflow=requestAnimationFrame(()=>{if(musicDrawer.open)alignMusicShot(listeningCut)});
  return
 }
 const key=location.hash,saved=pendingPlace?.key===key?pendingPlace:history.state;
 if(playing||player||cutPlayer||splicing||(!saved?.page&&!saved?.cinema)||$('dialog[open]')||$('.cutting'))return;
 clearTimeout(tracking);cancelAnimationFrame(reflow);
 reflow=requestAnimationFrame(()=>{
  if(location.hash!==key||playing||splicing||$('dialog[open]')||$('.cutting'))return;
  scenes.forEach(sync);
  if(canMove)Stage.refresh();
  restore(false,saved,true);markPlace()
 })
}
window.addEventListener('resize',reanchor);
function stash(id){
 clearTimeout(tracking);pendingPlace=null;
 if(volumes.current()===id)return;
 const origin=document.activeElement?.id||null;
 history.replaceState({...history.state,origin,...snapshot()},'',location.href)
}
function markPlace(){
 if(activePage<0||$('dialog[open]')||splicing||$('.cutting')||location.hash.startsWith('#read/'))return;
 pendingPlace=null;
 const {cinema,page}=snapshot();
 let key=page.kind==='home'?'home':(page.kind==='cover'?'cover/':'')+data[page.index].key;
 if(cinema){
   if(cinema.tail>=.52)key=data[cinema.i].key;
   else if(cinema.progress>.144)key='film/'+data[cinema.i].key
 }else if(scrollY+innerHeight>=root.scrollHeight-3)key=data[activePage].key;
 const origin=volumes.current()===key?history.state?.origin:null;
 volumes.replace(key,{...history.state,origin,cinema,page})
}
window.addEventListener('scroll',rememberMotion,{passive:true});
window.addEventListener('pagehide',markPlace);
function locate(i){
 const s=scenes[i];if(!s)return false;
 changeVolume(i);
 if(canMove){prepare(i);at(s,[.63,.601,.626,.727][i]);settle()}
 else scrollToTarget(s.a.key,false,true);
 return true
}
function restore(focusTarget=true,saved=history.state,preservePause=false){
 const mem=saved?.cinema,page=saved?.page;
 if(!mem&&!page)return false;
 const vol=mem?.i??(page.kind==='home'?-1:page.index<0?(page.cover??0):page.index);
 if(vol!==volumes.at(volumes.current()))return false;
 changeVolume(vol);
 clearTimeout(tracking);pendingPlace=null;
 stop(!!(preservePause&&park&&park.i===vol&&mem));
 let top=0,focus;
 if(mem&&canMove){
  const s=scenes[mem.i];if(!s)return false;
  prepare(mem.i);
  top=destY(s.reel)+mem.progress*s.dist+mem.tail*s.h;
  focus=mem.progress>.27&&mem.tail<.08?sel(s.reel,'.jump-cue'):null
 }else if(mem&&!canMove){scrollToTarget(data[mem.i].key,false,true);return true
 }else if(page?.kind==='home'){
  top=0;
  focus=lobby
 }else if(page?.kind==='cover'||(!page?.kind&&page?.index<0)){
  const i=page.kind==='cover'?page.index:page.cover||0;
  if(!issues[i])return false;preloadRole(i);prepare(i,false);
  top=destY(coverBase(i))+Math.min(page.offset||0,issues[i].el.offsetHeight-1);
  focus=issues[i].parts.title
 }else if(page?.index>=0){
  const node=sections[page.index];if(!node)return false;
  prepare(page.index);
  top=destY(node)+Math.min(page.offset,node.offsetHeight-1);
  focus=sel(node,'h2');focus.tabIndex=-1
 }
 window.scrollTo({top,behavior:'instant'});settle();
 if(focusTarget){
  const old=saved?.origin&&document.getElementById(saved.origin);
  (old||focus)?.focus({preventScroll:true})
 }
 return true
}
function settle(){
 if(!canMove)return;
 const s=scenes[activePage];if(!s?.scroller)return;
 Stage.update();s.scroller.getTween()?.progress(1);s.timeline.progress(s.scroller.progress)
}
window.motionDesk={lead:i=>leadIn(scenes[i]),mountPage,rebuild,locate,marathon,markPlace,stop,current,stash,restore,settle,prepare,artwork,frames:i=>drawings[i].slice(0,8).map(v=>v[1]),title:i=>spec[i].title,show:i=>selectTake(scenes[i])};
for(const {i,parts} of issues){
 const start=parts['watch-film'];
 start.onclick=()=>play(scenes[i],true,0);
 parts['play-all'].onclick=()=>marathon(i);
 for(const ev of ['pointerenter','focus'])start.addEventListener(ev,()=>prepare(i))
}
// A tap demonstrates a single movement. Native scrolling, touch, drag,
 // or a key immediately returns control to the reader.
function leadIn(s){
 stop();
 if(!canMove){scrollToTarget(s.a.key,true,true);return}
 if(waitForFrames(s,()=>leadIn(s)))return;
 const start=s.reel.getBoundingClientRect().top+scrollY-$('.bar').offsetHeight;
 const length=s.reel.offsetHeight-s.h;
 const target=start+[.428,.422,.356,.403][s.i]*length;
 const id=session,via={y:scrollY},startY=scrollY;
 player=G.to(via,{y:target,duration:clamp(Math.abs(target-startY)/innerHeight*1.58,.65,1.65),ease:'power2.inOut',
  onUpdate(){
   if(id!==session)return;
   window.scrollTo({top:via.y,behavior:'instant'});Stage.update();
   s.scroller.getTween()?.progress(1)
  },
  onComplete(){
   if(id!==session)return;
   player=null;settle();s.reprise.focus({preventScroll:true});markPlace()
  }
 })
}
for(const {i,parts} of issues)parts['read-in-order'].onclick=()=>leadIn(scenes[i]);
for(const s of scenes.slice(1)){
 const cradle=sel(sections[s.i-1],'.handoff,.catalog-foot');
 const forward=el('button','next-take');
 forward.type='button';
 forward.style.setProperty('--key',s.a.accent);
 forward.innerHTML='<span class="little-arrow" aria-hidden="true">↓</span><span>下一幕</span><strong>'+two(s.i+1)+'  '+s.c.title+'</strong>';
 forward.setAttribute('aria-label','进入下一幕，'+s.c.title);
 forward.onclick=()=>jumpTo('cover/'+s.a.key,'lead');
 cradle.insertBefore(forward,sel(cradle,'a'))
}

// The music drawer borrows focus without navigating away from the film.
let listeningCut=null;
const musicDrawer=$('#music');
function holdForMusic(){
 if(!musicDrawer.open||listeningCut)return;
 const animation=cutPlayer||player;
 const tween=animation&&!animation.paused()&&animation.progress()<1?animation:null;
 tween?.pause();
 const {cinema}=snapshot();
 listeningCut={tween,id:session,cinema,w:innerWidth,h:innerHeight};
}
function alignMusicShot(held){
 const shot=held?.cinema;
 if(!shot||held.id!==session||activePage!==shot.i||!canMove)return;
 if(held.w===innerWidth&&held.h===innerHeight)return;
 const s=scenes[shot.i];
 sync(s);Stage.refresh();settle();
 const top=destY(s.reel)+shot.progress*s.dist+shot.tail*s.h;
 window.scrollTo({top,behavior:'instant'});settle();
 held.w=innerWidth;held.h=innerHeight;
}
new MutationObserver(holdForMusic).observe(musicDrawer,{attributes:true,attributeFilter:['open']});
musicDrawer.addEventListener('close',()=>{
 if(musicDrawer.open)return;
 const held=listeningCut;listeningCut=null;
 alignMusicShot(held);resumeQueued();
 if(held?.tween&&held.id===session&&!document.hidden&&!$('dialog[open]')&&(held.tween===player||held.tween===cutPlayer))held.tween.resume();
});
for(let event of ['wheel','touchstart','pointerdown','keydown'])window.addEventListener(event,e=>{
 if(musicDrawer.open||e.target.closest?.('#music'))return;
 if(e.target.closest?.('[data-modal="music"],.qq-direct')&&(event==='pointerdown'||event==='touchstart'||event==='keydown'&&['Enter',' '].includes(e.key)))return;
 if(!playing){if(player||cutPlayer||queuedPlay)stop();return}
 const control=e.target.closest?.('.reprise,.take-strip,.still-frame');
 if(control&&(event==='pointerdown'||event==='touchstart'||event==='keydown'&&['Enter',' '].includes(e.key)))return;
 if(event==='pointerdown'&&e.target===playing.picture)return;
 if(event==='keydown'&&['Shift','Alt','Meta','Control'].includes(e.key))return;
 stop(event==='keydown'&&e.key==='Escape')
},{passive:true,capture:true});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&!musicDrawer.open)stop(true)});
window.addEventListener('pagehide',()=>{stop();ambient(null)});
window.addEventListener('pageshow',()=>{if(canMove)refresh()});
root.removeAttribute('data-boot');
mountPage(activePage);
if('ResizeObserver'in window){
 const observer=new ResizeObserver(entries=>{
  const s=scenes[activePage];if(!s)return;
  // Changing acts sends both hidden (zero) and newly shown boxes. These
  // were just measured by rebuild, so don't refresh a second time.
  for(const {target,contentRect:{width,height}} of entries){
   if(!width||!height||target!==s.pin&&target!==s.screen)continue;
   const h=target===s.pin?s.holdHeight:s.h;
   if(Math.abs(h-height)<1&&Math.abs(s.w-width)<1)continue;
   if(canMove)refresh();else sync(s);
   break
  }
 });
 scenes.forEach(s=>{observer.observe(s.pin);observer.observe(s.screen)})
}else addEventListener('resize',()=>{if(canMove)refresh();else scenes.forEach(sync)});
})();
