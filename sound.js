let mediaOwner='deck',soundSource='deck',webMusic=null,sourceChange=0;
const currentTrackTitle=()=>mediaOwner==='qq'&&webMusic?.title()?webMusic.title():library[songIndex].title;
function showSource(next){
 soundSource=next;
 radio.dataset.sound=next;
 $('#deck-zone').hidden=next!=='deck';
 $('#qq-zone').hidden=next!=='qq';
 for(const button of $$('button[data-sound]'))button.setAttribute('aria-pressed',String(next===button.dataset.sound));
 if(next==='qq')webMusic?.open();else webMusic?.leave();
 drawTracks();radio.scrollTop=0;
}
let songIndex=0,trackPicked=false,userSong=null;
const library=songs.slice();
const eqMark='<i aria-hidden="true" class="eq"><i></i><i></i><i></i><i></i><i></i></i>';
function timecode(t){
 return !Number.isFinite(t)?'0:00':Math.floor(t/60)+':'+two(Math.floor(t%60))
}
function drawTracks(){
 const song=library[songIndex],i=song.local?cur:songIndex;
 radio.style.setProperty('--accent',data[i].accent);portrait($('.album'),i);
 txt('#track-name',song.title);txt('#track-info',song.local?'来自本机':song.mood+' · B 面原创 / '+song.bpm+' BPM');
 txt('#duration',timecode((mediaOwner==='deck'&&audio.duration)||song.time));
 const focusTrack=document.activeElement?.dataset?.track;
 $('#playlist').innerHTML=library.map((s,j)=>'<button data-track="'+j+'" aria-pressed="'+(mediaOwner==='deck'&&songIndex===j)+'"><span>'+(mediaOwner==='deck'&&songIndex===j&&!audio.paused?eqMark:two(j+1))+'</span><span>'+esc(s.title)+'</span><span>'+timecode(s.time)+'</span></button>').join('');
 if(focusTrack!=null)$('#playlist [data-track="'+focusTrack+'"]').focus({preventScroll:true});
 const on=!audio.paused,ourSong=mediaOwner==='deck'&&on;
 const other=$('#return-song');
 other.hidden=soundSource===mediaOwner||!audio.hasAttribute('src');
 other.textContent=(on?'正在播放':'已暂停')+' · '+currentTrackTitle()+'　查看';
 webMusic?.sync();
 root.classList.toggle('playing',on);
 txt('#listen',on?'播放中':'随身听');
 $('.player').setAttribute('aria-label',on?'正在播放'+currentTrackTitle()+'，打开随身听':'打开随身听');
 $('#listen-toggle').innerHTML=ic(ourSong?'pause':'play');$('#listen-toggle').setAttribute('aria-label',ourSong?'暂停':'播放');
}
function openMusic(next=audio.hasAttribute('src')?mediaOwner:soundSource){
 if(running)stopBeats();
 if(!trackPicked)songIndex=cur;
 showSource(next);showDialog(radio)
}
function loadSong(j){
 sourceChange++;webMusic?.release();mediaOwner='deck';
 audio.loop=$('#repeat').getAttribute('aria-pressed')==='true';
 songIndex=(j+library.length)%library.length;const song=library[songIndex];trackPicked=true;
 audio.src=song.local?song.src:media[7+songIndex];
 $('#seek').value=0;txt('#elapsed','0:00');paintRange($('#seek'));drawTracks();audio.dispatchEvent(new Event('trackchange'))
}
async function playTrack(j=songIndex,force=false){
 if(!arguments.length&&mediaOwner==='qq')return webMusic?.toggle();
 if(radio.open&&soundSource!=='deck')showSource('deck');
 if(mediaOwner!=='deck'||!trackPicked||songIndex!==j||force)loadSong(j);
 else if(!audio.paused){audio.pause();return}
 if(running)stopBeats();
 try{await audio.play()}catch(err){if(err.name!=='AbortError')say('未能播放该音频，请换一首再试。')}
}
audio.volume=.56;
audio.onplay=audio.onpause=drawTracks;
audio.onended=()=>mediaOwner==='qq'?webMusic?.ended():playTrack(songIndex+1,true);
audio.onloadedmetadata=()=>{
 if(mediaOwner==='qq')return webMusic?.metadata();
 if(Number.isFinite(audio.duration)){library[songIndex].time=audio.duration;txt('#duration',timecode(audio.duration));drawTracks()}
};
function paintRange(el){
 const n=(el.value-el.min)/(el.max-el.min||1)*100;el.style.setProperty('--v',n+'%')
}
audio.ontimeupdate=()=>{
 if(mediaOwner==='qq')return webMusic?.progress();
 const v=audio.duration?audio.currentTime/audio.duration:0;
 $('#seek').value=100*v;paintRange($('#seek'));txt('#elapsed',timecode(audio.currentTime));
 $('#seek').setAttribute('aria-valuetext',timecode(audio.currentTime))
};
$('#seek').oninput=()=>{
 const ratio=$('#seek').value/100;
 if(mediaOwner!=='deck'||!trackPicked)loadSong(songIndex);
 const change=sourceChange;
 const jump=()=>{if(sourceChange===change&&mediaOwner==='deck'&&Number.isFinite(audio.duration))audio.currentTime=ratio*audio.duration};
 if(!audio.readyState)audio.addEventListener('loadedmetadata',jump,{once:true});else jump()
};
function syncVol(){
 $('#volume').value=audio.muted?0:audio.volume*100;
 $('#mute').innerHTML=ic(audio.muted||!audio.volume?'muted':'sound');
 $('#mute').setAttribute('aria-label',audio.muted||!audio.volume?'打开声音':'静音');paintRange($('#volume'));webMusic?.volume()
}
$('#volume').oninput=()=>{audio.volume=$('#volume').value/100;audio.muted=false;syncVol()};
$('#mute').onclick=()=>{if(!audio.volume){audio.volume=.56;audio.muted=false}else audio.muted=!audio.muted;syncVol()};
$('#repeat').onclick=()=>{const loop=$('#repeat').getAttribute('aria-pressed')!=='true';if(mediaOwner==='deck')audio.loop=loop;$('#repeat').setAttribute('aria-pressed',String(loop));say(loop?'已开启单曲循环':'按顺序播放')};
$('#playlist').onclick=e=>{const t=e.target.closest('[data-track]');if(t)playTrack(+t.dataset.track)};
$('[data-skip="-1"]').onclick=()=>playTrack(songIndex-1,true);
$('[data-skip="1"]').onclick=()=>playTrack(songIndex+1,true);
$('#listen-toggle').onclick=()=>playTrack(songIndex);
$('#open-file').onclick=()=>$('#local-audio').click();
$('#local-audio').onchange=e=>{
 const f=e.target.files[0];if(!f)return;
 if(f.type&&!f.type.startsWith('audio/'))return say('请选择音频文件');
 if(userSong)URL.revokeObjectURL(userSong);
 userSong=URL.createObjectURL(f);library[4]={local:true,title:f.name,src:userSong,time:0};
 playTrack(4,true);e.target.value=''
};
syncVol();drawTracks();

for(const button of $$('button[data-sound]'))button.onclick=()=>showSource(button.dataset.sound);
$('.qq-direct').onclick=()=>openMusic('qq');
$('#qq-jump').onclick=()=>{showSource('qq');$('button[data-sound="qq"]').focus({preventScroll:true})};
$('#return-song').onclick=()=>{showSource(mediaOwner);$('button[data-sound="'+mediaOwner+'"]').focus({preventScroll:true})};
radio.addEventListener('close',()=>webMusic?.leave(true));
