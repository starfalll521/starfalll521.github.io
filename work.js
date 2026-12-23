let project=0,ink=2,running=false,ac=null,beatTimer=0,step=0,beatNext=0,stampBeat=0;
function openProject(i){
 if(i!==2)stopBeats();
 project=i;if(!i)window.printDesk?.refresh();
 $$('.project').forEach((el,j)=>el.hidden=i!==j);
 $$('[data-project]').forEach(el=>el.setAttribute('aria-pressed',String(+el.dataset.project===i)));
 const el=$$('.project')[i];
 if(!less())el.animate([{opacity:.6,clipPath:'polygon(0 0,35% 0,12% 100%,0 100%)'},{opacity:1,clipPath:'polygon(0 0,125% 0,100% 100%,0 100%)'}],{duration:385,easing:'cubic-bezier(.21,.82,.16,1)'})
}
$$('[data-project]').forEach(b=>b.onclick=()=>openProject(+b.dataset.project));
function pressCode(i=ink,pitch=+$('#pitch').value){
 const c=data[i].accent.toUpperCase();
 return '/* B 面 / '+inkNames[i]+'  ·  <div class="print"><img src="image.png"></div> */\n.print {\n  position: relative;\n  isolation: isolate;\n  background: '+c+';\n}\n.print img {\n  display: block; width: 100%;\n  mix-blend-mode: multiply;\n  filter: grayscale(1) contrast(1.7);\n}\n.print::after {\n  content: ""; position: absolute; inset: 0;\n  pointer-events: none; mix-blend-mode: screen;\n  background: radial-gradient('+c+' 27%, transparent 30%) 0 0 / '+pitch+'px '+pitch+'px;\n  opacity: .75;\n}'
}
function setPrint(i){
 ink=i;const pitch=$('#pitch').value,c=data[i].accent;
 $('.print-screen').style.setProperty('--d',pitch+'px');
 $('#lab').style.setProperty('--paint',c);txt('#hex',c.toUpperCase());txt('#pitch-out',pitch+' px');
 $$('.swatch').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.ink===i)));
 $('#compare').setAttribute('aria-pressed','false');$('#print-screen').classList.remove('compare');txt('#compare span','看原色');window.printDesk?.refresh()
}
$('#pitch').oninput=()=>setPrint(ink);
$$('.swatch').forEach(b=>b.onclick=()=>setPrint(+b.dataset.ink));
$('#compare').onclick=()=>{const see=$('#print-screen').classList.toggle('compare');$('#compare').setAttribute('aria-pressed',String(see));txt('#compare span',see?'看印刷':'看原色');window.printDesk?.refresh()};
$('#copy-preset').onclick=()=>copyText(pressCode(),'已复制本次印刷效果的 CSS');
setPrint(2);
const hexFor=(h,s,l)=>{
 s/=100;l/=100;h=(h+360)%360;
 const a=s*Math.min(l,1-l);
 function c(n){const k=(n+h/30)%12;return Math.round((l-a*Math.max(-1,Math.min(k-3,9-k,1)))*255).toString(16).padStart(2,'0')}
 return '#'+c(0)+c(8)+c(4)
};
let colors=[];
function tint(){
 const h=+$('#hue').value,s=+$('#saturate').value;
 txt('#hue-val',h+'°');txt('#sat-val',s+'%');
 colors=[[h-12,s*.34,12],[h,s,42],[h,s,70],[h+32,s*.82,82],[h+174,s*.74,78]].map(v=>hexFor(...v).toUpperCase());
 $('.colors-art').innerHTML=colors.map((c,j)=>'<button data-color="'+c+'" aria-label="复制 '+c+'" style="--clr:'+c+';--fg:'+(j===0||(j===1&&!((h>45&&h<200)&&s>28))?'white':'var(--ink)')+'"><span>'+c+'</span>'+ic('copy')+'</button>').join('')
}
$('.colors-art').onclick=e=>{const b=e.target.closest('[data-color]');if(b)copyText(b.dataset.color,'已复制 '+b.dataset.color)};
$('#hue').oninput=$('#saturate').oninput=tint;
$('#copy-colors').onclick=()=>copyText(colors.join('  '),'已复制五种颜色');
$('#random-colors').onclick=()=>{$('#hue').value=Math.floor(Math.random()*360);$('#saturate').value=50+Math.floor(Math.random()*50);tint();$$('#swatchlab input').forEach(paintRange)};
tint();
function padPattern(){return [[1,0,0,0,1,0,0,1],[0,0,1,0,0,0,1,0],[0,1,0,1,0,1,0,1],[1,0,1,1,0,1,0,0]]}
let pattern=padPattern();
const voices=['底鼓','拍手','踩镲','贝斯'];
function drawPads(){
 $('#pads').innerHTML=pattern.map((row,i)=>'<div class="drum-row"><span>'+voices[i]+'</span>'+row.map((s,j)=>'<button class="pad" data-voice="'+i+'" data-step="'+j+'" aria-pressed="'+!!s+'" aria-label="'+voices[i]+'第 '+(j+1)+' 拍"></button>').join('')+'</div>').join('');
 txt('#beat-status','待播放')
}
function trigger(i,t,j){
 const envelope=ac.createGain();envelope.connect(ac.destination);
 envelope.gain.setValueAtTime([.46,.12,.075,.2][i],t);
 const length=[.31,.15,.07,.32][i];envelope.gain.exponentialRampToValueAtTime(.0001,t+length);
 let node;
 if(i===0||i===3){
  node=ac.createOscillator();node.type=i===0?'sine':'triangle';node.frequency.setValueAtTime(i===0?150:[98,98,116.54,130.81,110,98,77.78,87.31][j],t);
  if(!i)node.frequency.exponentialRampToValueAtTime(46,t+.085);node.connect(envelope)
 }else{
  const f=ac.createBiquadFilter();f.type=i===1?'bandpass':'highpass';f.frequency.value=i===1?1600:7000;
  node=ac.createBufferSource();node.buffer=ac.createBuffer(1,Math.ceil(ac.sampleRate*length),ac.sampleRate);
  const d=node.buffer.getChannelData(0);for(let k=0;k<d.length;k++)d[k]=Math.random()*2-1;
  node.connect(f);f.connect(envelope)
 }
 node.start(t);node.stop(t+length)
}
function lightPads(j){
 $$('.pad').forEach(b=>b.classList.toggle('current-step',+b.dataset.step===j));
 txt('#beat-status',j<0?'已停止':two(j+1)+' / 08')
}
function beats(){
 if(!running)return;
 const seq=stampBeat;
 if(beatNext<ac.currentTime-.08)beatNext=ac.currentTime;
 while(beatNext<ac.currentTime+.10){
  const j=step;
  pattern.forEach((row,i)=>{if(row[j])trigger(i,beatNext,j)});
  setTimeout(()=>{if(seq===stampBeat)lightPads(j)},Math.max(0,(beatNext-ac.currentTime)*1000));
  step=(step+1)%8;beatNext+=30/(+$('#tempo').value)
 }
 beatTimer=setTimeout(beats,32)
}
function stopBeats(){
 if(!running)return;stampBeat++;clearTimeout(beatTimer);running=false;$('#beat-play').innerHTML=ic('play')+' 播放节奏';lightPads(-1);
 if(ac&&ac.state==='running')ac.suspend()
}
$('#beat-play').onclick=async()=>{
 if(running)return stopBeats();
 try{
  if(!ac)ac=new(window.AudioContext||window.webkitAudioContext)();
  await ac.resume();if(project!==2)return;
  audio.pause();running=true;step=0;stampBeat++;beatNext=ac.currentTime+.04;$('#beat-play').innerHTML=ic('pause')+' 停止节奏';beats()
 }catch{say('当前浏览器未开启音频')}
};
$('#beat-reset').onclick=()=>{stopBeats();pattern=padPattern();$('#tempo').value=98;$('#tempo').oninput();paintRange($('#tempo'));drawPads()};
$('#pads').onclick=e=>{
 const b=e.target.closest('.pad');if(!b)return;
 const i=+b.dataset.voice,j=+b.dataset.step;
 pattern[i][j]=+!pattern[i][j];b.setAttribute('aria-pressed',String(!!pattern[i][j]))
};
$('#tempo').oninput=()=>txt('#speed',$('#tempo').value+' BPM');
drawPads();document.addEventListener('visibilitychange',()=>{if(document.hidden)stopBeats()});
$$('input[type=range]').forEach(el=>{paintRange(el);el.addEventListener('input',()=>paintRange(el))});
