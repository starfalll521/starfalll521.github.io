let songIndex=0,trackPicked=false,userSong=null;
const library=songs.slice();
const currentTrackTitle=()=>library[songIndex].title;
let changeId=0;
const eqMark='<i aria-hidden="true" class="eq"><i></i><i></i><i></i><i></i><i></i></i>';
function timecode(t){
 return !Number.isFinite(t)?'0:00':Math.floor(t/60)+':'+two(Math.floor(t%60))
}
function drawTracks(){
 const song=library[songIndex],i=song.local?cur:songIndex;
 radio.style.setProperty('--accent',data[i].accent);portrait($('.album'),i);
 txt('#track-name',song.title);txt('#track-info',song.local?'来自本机':song.mood+' · B 面原创 / '+song.bpm+' BPM');
 txt('#duration',timecode(audio.duration||song.time));
 const focusTrack=document.activeElement?.dataset?.track;
 $('#playlist').innerHTML=library.map((s,j)=>'<button data-track="'+j+'" aria-pressed="'+(songIndex===j)+'"><span>'+(songIndex===j&&!audio.paused?eqMark:two(j+1))+'</span><span>'+esc(s.title)+'</span><span>'+timecode(s.time)+'</span></button>').join('');
 if(focusTrack!=null)$('#playlist [data-track="'+focusTrack+'"]').focus({preventScroll:true});
 const on=!audio.paused;
 root.classList.toggle('playing',on);
 txt('#listen',on?'播放中':'随身听');
 $('.player').setAttribute('aria-label',on?'正在播放'+song.title+'，打开随身听':'打开随身听');
 $('#listen-toggle').innerHTML=ic(on?'pause':'play');$('#listen-toggle').setAttribute('aria-label',on?'暂停':'播放');
}
function openMusic(){
 if(running)stopBeats();
 if(!trackPicked)songIndex=cur;
 drawTracks();showDialog(radio)
}
function loadSong(j){
 changeId++;
 songIndex=(j+library.length)%library.length;const song=library[songIndex];trackPicked=true;
 audio.src=song.local?song.src:media[7+songIndex];
 $('#seek').value=0;txt('#elapsed','0:00');paintRange($('#seek'));drawTracks();audio.dispatchEvent(new Event('trackchange'))
}
async function playTrack(j=songIndex,force=false){
 if(!trackPicked||songIndex!==j||force)loadSong(j);
 else if(!audio.paused){audio.pause();return}
 if(running)stopBeats();
 try{await audio.play()}catch(err){if(err.name!=='AbortError')say('未能播放该音频，请换一首再试。')}
}
audio.volume=.56;
audio.onplay=audio.onpause=drawTracks;
audio.onended=()=>playTrack(songIndex+1,true);
audio.onloadedmetadata=()=>{
 if(Number.isFinite(audio.duration)){library[songIndex].time=audio.duration;txt('#duration',timecode(audio.duration));drawTracks()}
};
function paintRange(el){
 const n=(el.value-el.min)/(el.max-el.min||1)*100;el.style.setProperty('--v',n+'%')
}
audio.ontimeupdate=()=>{
 const v=audio.duration?audio.currentTime/audio.duration:0;
 $('#seek').value=100*v;paintRange($('#seek'));txt('#elapsed',timecode(audio.currentTime));
 $('#seek').setAttribute('aria-valuetext',timecode(audio.currentTime))
};
$('#seek').oninput=()=>{
 const ratio=$('#seek').value/100;
 if(!trackPicked)loadSong(songIndex);
 const change=changeId;
 const jump=()=>{if(change===changeId&&Number.isFinite(audio.duration))audio.currentTime=ratio*audio.duration};
 if(!audio.readyState)audio.addEventListener('loadedmetadata',jump,{once:true});else jump()
};
function syncVol(){
 $('#volume').value=audio.muted?0:audio.volume*100;
 $('#mute').innerHTML=ic(audio.muted||!audio.volume?'muted':'sound');
 $('#mute').setAttribute('aria-label',audio.muted||!audio.volume?'打开声音':'静音');paintRange($('#volume'))
}
$('#volume').oninput=()=>{audio.volume=$('#volume').value/100;audio.muted=false;syncVol()};
$('#mute').onclick=()=>{if(!audio.volume){audio.volume=.56;audio.muted=false}else audio.muted=!audio.muted;syncVol()};
$('#repeat').onclick=()=>{audio.loop=!audio.loop;$('#repeat').setAttribute('aria-pressed',String(audio.loop));say(audio.loop?'已开启单曲循环':'按顺序播放')};
$('#playlist').onclick=e=>{const t=e.target.closest('[data-track]');if(t)playTrack(+t.dataset.track)};
$('[data-skip="-1"]').onclick=()=>playTrack(songIndex-1,true);
$('[data-skip="1"]').onclick=()=>playTrack(songIndex+1,true);
$('#listen-toggle').onclick=()=>playTrack();
$('#open-file').onclick=()=>$('#local-audio').click();
$('#local-audio').onchange=e=>{
 const f=e.target.files[0];if(!f)return;
 if(f.type&&!f.type.startsWith('audio/'))return say('请选择音频文件');
 if(userSong)URL.revokeObjectURL(userSong);
 userSong=URL.createObjectURL(f);library[4]={local:true,title:f.name,src:userSong,time:0};
 playTrack(4,true);e.target.value=''
};
syncVol();drawTracks();
