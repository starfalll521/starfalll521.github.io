/* The resource viewer and the print lab use the very same drawings as the story. */
(()=>{
 const motion=window.motionDesk;
 if(!motion)return;
 const frameWords=[
  ['折纸','抬手','瞄准','收肘','向前送','放飞','松手','目送'],
  ['翻找','抽带','举起','靠近','展示','收回','按耳机','点头'],
  ['下蹲','转移重心','压板','收膝','腾空','下降','着地','滑出'],
  ['接雨','转身','抬伞','推杆','半开','撑开','抬眼','伸手']
 ];
 function cellHTML(n){
  return '<div class="cel-box cel-'+n+'" aria-hidden="true"><img loading="lazy" src="'+sceneFiles[4+n]+'" alt=""><img loading="lazy" src="'+sceneFiles[16+n]+'" alt=""></div>'
 }
 function bar(n){
  return '<button type="button" class="action-play" aria-label="播放八帧动作">'+ic('play')+'</button><input type="range" aria-label="选择'+motion.title(n)+'动作帧" min="1" max="8" step="1" value="1"><output></output>'
 }
 function control(n,stage,picker,change){
  const track=motion.frames(n),pictures=[...stage.querySelectorAll('img')];
  const [button,range,out]=picker.children;
  let t,playing=false;
  function set(i){
   const c=track[i-1],f=c%4;
   const which=c>=4?1:0;
   pictures.forEach((p,j)=>p.style.opacity=+(j===which));
   pictures[which].style.transform='translate('+(f%2?-50:0)+'%,'+(f>1?-50:0)+'%)';
   stage.dataset.photo=c;
   out.value=two(i)+' / 08';
   range.value=i;range.style.setProperty('--v',((i-1)/7*100)+'%');
   range.setAttribute('aria-valuetext','第 '+i+' 帧，'+frameWords[n][i-1]);
   change?.(i,c)
  }
  function stop(){
   clearTimeout(t);playing=false;
   button.innerHTML=ic('play');button.setAttribute('aria-label','播放八帧动作')
  }
  function start(){
   stop();playing=true;
   button.innerHTML='<svg viewBox="0 0 24 24"><path d="M8 6v12m8-12v12" stroke-width="4"/></svg>';
   button.setAttribute('aria-label','暂停动作');
   let i=+range.value>=8?1:+range.value;
   function next(){
    set(i);if(i===8)return stop();
    t=setTimeout(next,[232,148,226,148,258,183,195][i++-1])
   }
   next()
  }
  button.onclick=()=>playing?stop():start();
  range.addEventListener('input',()=>{stop();set(+range.value)});
  set(1);return {set,start,stop}
 }
 window.celViewer=(i,autoplay)=>{
  const a=data[i];
  const group=[[4,'关键帧'],[16,'中间帧'],[12,'特写'],[0,'封面动作']];
  const links=group.map(([k,label])=>'<a href="'+sourceScene[k+i]+'" download="'+a.file+'-'+label+'.png">'+ic('download')+label+'</a>').join('');
  showSmall('动作分镜 · '+motion.title(i),'<div class="contact-sheet" style="--bg:var(--scene'+i+')">'+cellHTML(i)+'</div><div class="cel-tools" id="film-picker">'+bar(i)+'</div><div class="art-links">'+links+'</div><button type="button" class="solid" id="carry-take">'+ic('grid')+' 用这一帧做海报</button>',a.accent);
  const action=control(i,$('.contact-sheet .cel-box'),$('#film-picker'));
  if(autoplay&&!less())action.start();
  $('#carry-take').onclick=()=>{action.stop();const frame=+$('#film-picker input').value;small.close();openProject(0);window.motionDesk.stash('work');scrollToTarget('work',true,true);window.printDesk?.select(i,frame,true)};
  small.addEventListener('close',action.stop,{once:true})
 };
 window.motionPaper={cellHTML,bar,control,frameWords}
})();
