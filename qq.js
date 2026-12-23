// One audio element for the whole site. Keep login data in this closure only.
webMusic=(()=>{
 const el=id=>document.getElementById(id),visible=(id,on)=>{el(id).hidden=!on};
 const label=(id,value)=>{el(id).textContent=value};
 const names={flac:'无损 FLAC','320':'高品质 320K'};
 const membership={super:'SVIP 超级会员',green:'绿钻会员',vip:'已标记会员',free:'普通账号',unknown:'等级未确认'};
 const later=ms=>new Promise(resolve=>setTimeout(resolve,ms));
 const missing=new Set(),denied=new Set();
 const mb=n=>Number.isFinite(n)&&n>0?(n/1e6).toFixed(1)+' MB':'曲库未标注';
 let generation=0,room='',account='',login=false,opening=false;
 let modes=[],channels=[],quality='',attempt='',qr='',method='qq',expiry=0;
 let songs=[],selected=null,playing=null,page=1,query='',finding=false,canMore=false;
 let pending='',playId=0,resultsId=0,infoId=0;
 function notice(message=''){label('qq-notice',message);visible('qq-notice',!!message)}
 function proof(message='',detail='',tone=''){
   visible('q-proof',!!message);
   label('q-verdict',message);label('q-info',detail);el('q-proof').dataset.tone=tone;
 }
 const key=(s,mode)=>s.mid+'/'+mode;
 function state(song,mode){
   const n=song?.sizes?.[mode];
   if(!song)return 'unknown';
   if(missing.has(key(song,mode))||n===0&&(song.hasCatalogSizes||Object.values(song.sizes).some(x=>Number.isFinite(x)&&x>0)))return 'missing';
   if(denied.has(key(song,mode)))return 'denied';
   return n>0?'listed':'unknown';
 }
 const absent=()=>state(selected,quality)==='missing';
 async function send(op,body={},keepalive=false){
   const controller=new AbortController();
   const timer=setTimeout(()=>controller.abort(),34000);
   try{
     const r=await fetch('https://bside-needle-music.vividcrest514.chatgpt.site/api/music/'+op,{method:'POST',cache:'no-store',credentials:'omit',redirect:'error',
       signal:controller.signal,keepalive,referrerPolicy:'no-referrer',
       headers:{'Content-Type':'application/json'},
       body:JSON.stringify({...body,...(room?{room}:{}),...(account&&['profile','play'].includes(op)?{account}:{})})});
     if(!r.headers.get('content-type')?.includes('application/json'))throw Error('invalid response');
     const result=await r.json();
     if(!r.ok){
       const e=new Error(result.message||'请求暂时未完成。');
       e.status=r.status;e.kind=result.reason;throw e;
     }
     return result;
   }catch(e){
     if(e.status)throw e;
     throw new Error(e.name==='AbortError'?'音乐服务响应较慢，请稍后重试。':'暂时无法连接 QQ 音乐。可以重试，或切换到原创 / 本地继续听。');
   }finally{clearTimeout(timer)}
 }
 function expired(error){
   if(error.status!==410&&error.status!==401)return false;
   reset(true,'登录已过期，请重新扫码。');return true;
 }
 function authState(){
   visible('qq-connect',opening);visible('qq-browser',room&&!attempt);
   visible('qq-auth',room&&!login&&!attempt);visible('qq-user',login);
   visible('qq-scan',!!attempt);visible('q-audio',login&&selected);
   visible('qq-signin',channels.includes('qq'));visible('wx-signin',channels.includes('wechat'));
   el('q-query').disabled=false;
   el('q-query').placeholder='歌名、歌手或歌曲链接';
   el('q-find').disabled=finding;

   label('q-edition','QQ 音乐');
   label('q-support','最高无损 FLAC · 不自动降级');
 }
 async function open(){
   if(room||opening)return;
   const id=++generation;
   opening=true;authState();visible('qq-offline',false);
   try{
     const init=await send('open');
     if(id!==generation)return;
     if(!init.sid||!init.modes?.length||!init.channels?.length)throw Error('当前没有可用的扫码登录通道。');
     room=init.sid;modes=init.modes.filter(m=>Object.hasOwn(names,m));
     quality=modes[0];channels=init.channels;
     opening=false;authState();buildModes();
     void search('周杰伦 晴天',1,true);
   }catch(e){
     if(id!==generation)return;
     opening=false;authState();visible('qq-offline',true);label('qq-error',e.message);
   }
 }
 function leave(closed=false){
   if(attempt)cancel(false);
   // Closing the drawer keeps the user's explicit play request alive.
   if(!closed&&pending){playId++;pending='';proof();sync()}
 }
 function reset(reopen=false,msg=''){
   const closing=!!room;
   if(closing)void send('close',{},true).catch(()=>{});
   generation++;resultsId++;infoId++;clearTimeout(expiry);
   opening=false;login=false;attempt=qr=account=room='';channels=[];modes=[];
   release();denied.clear();missing.clear();songs=[];selected=null;quality='';
   finding=false;canMore=false;el('q-query').value='';el('music-qr').removeAttribute('src');
   label('qq-name','');label('qq-level','');delete el('q-sleeve').dataset.mid;label('q-title','');label('q-album','');
   for(const id of ['q-songs','q-tiers','q-sleeve'])el(id).replaceChildren();
   visible('q-select',false);visible('qq-record',false);visible('q-more',false);proof();notice(msg);
   authState();drawTracks();
   if(reopen&&radio.open&&soundSource==='qq')void open();
 }
 function cancel(focus=true){
   const last=attempt,code=qr;
   attempt='';qr='';el('music-qr').removeAttribute('src');visible('music-qr',false);
   authState();
   if(last)void send('cancel',{attempt:last,qr:code}).catch(()=>{});
   if(focus)el(method==='qq'?'qq-signin':'wx-signin').focus({preventScroll:true});
 }
 function scanError(message){
   label('qr-message',message);el('music-qr').removeAttribute('src');visible('music-qr',false);
   el('qq-scan').dataset.step='error';visible('qr-retry',true);qr='';
   el('qr-retry').focus({preventScroll:true});
 }
 async function signIn(channel){
   if(!room||login||!channels.includes(channel))return;
   method=channel;
   const attemptId=attempt=crypto.randomUUID();
   const app=method==='qq'?'手机 QQ':'微信';
   notice();qr='';authState();radio.scrollTop=0;el('qq-scan').dataset.step='loading';
   label('qr-heading',app+' 扫码登录');label('qr-message','正在获取二维码…');
   visible('music-qr',false);visible('qr-retry',false);el('qr-cancel').focus({preventScroll:true});
   try{
     const code=await send('begin',{channel,attempt:attemptId});
     if(attempt!==attemptId)return;
     if(!code.image)throw Error('二维码暂不可用，请重新获取。');
     qr=code.qr||'';el('music-qr').src=code.image;visible('music-qr',true);
     el('qq-scan').dataset.step='waiting';
     const waiting='请打开'+app+'，使用「扫一扫」';
     label('qr-message',waiting);
     let retry=0;
     const until=Date.now()+150000;
     while(attempt===attemptId&&Date.now()<until){
       await later(channel==='qq'?1850:1350);
       if(attempt!==attemptId)return;
       let result;
       try{result=await send('check',{attempt:attemptId,qr});retry=0}
       catch(e){
         if(attempt!==attemptId)return;
         if((!e.status||e.status>=500)&&retry++<2){label('qr-message','正在重新检查扫码状态…');continue}
         throw e;
       }
       if(attempt!==attemptId)return;
       if(result.state==='signedIn'){
         if(!result.account)throw Error('授权信息未返回，请重试。');
         attempt=qr='';account=result.account||'';login=true;denied.clear();
         el('music-qr').removeAttribute('src');visible('music-qr',false);
         label('qq-name','正在核对账号');label('qq-level','正在核对会员');
         authState();render();void getProfile();
         expiry=setTimeout(()=>reset(true,'本页授权已满 45 分钟，请重新扫码。'),45*60000);
         if(selected&&!absent())el('q-play').focus({preventScroll:true});
         else el('q-query').focus({preventScroll:true});
         return;
       }
       if(['cancelled','expired'].includes(result.state))return scanError(result.message||'二维码已失效，请重试。');
       label('qr-message',result.state==='confirm'?'已扫码，请在手机上确认':waiting);
     }
     if(attempt===attemptId)scanError('二维码已过期。');
   }catch(e){if(attempt===attemptId&&!expired(e))scanError(e.message)}
 }
 async function getProfile(){
   if(!login)return;
   const id=++infoId;
   el('qq-verify').disabled=true;
   try{
     const r=await send('profile');if(id!==infoId)return;
     label('qq-name',r.verified?(r.name||'已登录'):'登录待核实');
     label('qq-level',membership[r.level]||membership.unknown);
   }catch(e){if(id===infoId&&!expired(e)){label('qq-name','登录待核实');label('qq-level',membership.unknown)}}
   finally{if(id===infoId)el('qq-verify').disabled=false}
 }
 function cover(s,parent,large=false){
   parent.replaceChildren();
   parent.dataset.empty='true';
   if(!/^[A-Za-z0-9]{14}$/.test(s?.albumMid||''))return;
   const image=new Image();image.alt='';image.referrerPolicy='no-referrer';image.loading=large?'eager':'lazy';
   image.addEventListener('error',()=>image.remove(),{once:true});
   image.addEventListener('load',()=>{if(image.parentElement===parent)parent.dataset.empty='false'},{once:true});
   image.src='https://y.gtimg.cn/music/photo_new/T002R'+(large?'300x300':'150x150')+'M000'+s.albumMid+'.jpg';
   parent.append(image);
 }
 function buildModes(){
   const wrap=el('q-tiers');wrap.replaceChildren();wrap.dataset.count=String(modes.length);
   for(const m of modes){
     const b=document.createElement('button');b.type='button';b.dataset.mode=m;
     const title=document.createElement('b');title.textContent=names[m];b.append(title,document.createElement('small'));
     b.onclick=()=>{
       if(!selected||m===quality||state(selected,m)==='missing')return;
       release();quality=m;notice();proof();render();drawTracks();
     };
     wrap.append(b);
   }
 }
 function renderModes(){
   if(!selected)return;
   for(const b of el('q-tiers').children){
     const m=b.dataset.mode;
     const status=state(selected,m);b.dataset.state=status;
     b.disabled=status==='missing'||!!pending;
     b.setAttribute('aria-pressed',String(m===quality&&status!=='missing'));
     b.querySelector('small').textContent=status==='missing'?'本版暂无':status==='denied'?'未获授权':mb(selected.sizes?.[m]);
     b.title=status==='missing'?'当前版本暂无'+names[m]:status==='unknown'?'曲库未提供大小，可尝试核对':status==='denied'?'上次未获播放授权，可再次核对':'曲库大小约 '+mb(selected.sizes[m]);
   }
   const s=state(selected,quality);
   const hint=el('q-tip');hint.dataset.state=s;
   hint.textContent=s==='missing'?'本版暂无「'+names[quality]+'」，请选择其他音质或版本。':
     s==='denied'?'上次未获得播放授权，可以重试或换个版本。':
     s==='unknown'?'曲库尚未标注大小，登录后可以核对。':
     '';
   hint.hidden=!hint.textContent;
 }
 const span=(className,value='')=>{const n=document.createElement('span');n.className=className;n.textContent=value;return n};
 function list(){
   const box=el('q-songs');box.replaceChildren();
   for(const song of songs){
     const row=document.createElement('button');row.type='button';row.className='q-row';
     const art=span('q-thumb');cover(song,art);
     const title=span('q-row-name',song.title);
     const artist=span('q-row-info',[song.artist,song.album].filter(Boolean).join(' · '));
     const data=span('q-row-copy');data.append(title,artist);
     const control=span('q-row-icon');
     row.append(art,data,span('q-seconds',timecode(song.seconds)),control);
     row.onclick=()=>select(song,true);
     box.append(row);
   }
   rows();
 }
 function rows(){
   Array.from(el('q-songs').children).forEach((row,i)=>{
     const song=songs[i],chosen=song.mid===selected?.mid,none=state(song,quality)==='missing';
     const on=song.mid===playing?.song.mid&&mediaOwner==='qq'&&!audio.paused;
     const action=login&&!none?(on?'暂停':'播放'):'选择';
     row.disabled=!!pending;
     const desc=[song.artist,song.album].filter(Boolean).join(' · ');
     const note=none?'暂无「'+names[quality]+'」':state(song,quality)==='denied'?'未获授权':'';
     row.classList.toggle('q-missing',none);row.setAttribute('aria-pressed',String(chosen));
     row.setAttribute('aria-label',[action+' '+song.title,desc,timecode(song.seconds),note].filter(Boolean).join('，'));
     row.querySelector('.q-row-info').textContent=note?note+' · '+desc:desc;
     row.querySelector('.q-row-icon').innerHTML=on?eqMark:ic(none?'minus':login?'play':chosen?'check':'note');
   });
 }
 function render(){
   visible('q-select',!!selected);visible('qq-record',!!selected);
   if(selected){
     if(el('q-sleeve').dataset.mid!==selected.mid){
       el('q-sleeve').dataset.mid=selected.mid;cover(selected,el('q-sleeve'),true);
     }
     label('q-title',selected.title);
     label('q-album',[selected.artist,selected.album].filter(Boolean).join(' · '));
     label('q-track-time',timecode(selected.seconds));visible('q-paid',!!selected.paid);
     visible('q-audio',login);renderModes();
   }
   sync();progress();
 }
 async function search(q,n=1,initial=false){
   if(!room||!q.trim())return;
   const id=++resultsId;
   finding=!initial;el('q-find').disabled=!initial;el('q-more').disabled=true;label('q-result','搜索中…');notice();
   try{
     const data=await send('search',{q:q.trim(),page:n,samples:initial});
     if(id!==resultsId)return;
     query=q;page=n;
     if(n===1)songs=[];
     const previous=songs.length;
     for(const s of data.songs||[])if(s?.mid&&!songs.some(t=>t.mid===s.mid))songs.push(s);
     canMore=!!data.more&&songs.length>previous;
     if(n===1&&!playing&&!pending){
       selected=songs[0]||null;
       proof();
       if(!selected){el('q-sleeve').replaceChildren();delete el('q-sleeve').dataset.mid}
     }else if(!selected&&songs.length)selected=songs[0];
     label('q-heading',initial?'示例曲目':'搜索结果');
     label('q-result',!songs.length?'没有匹配的歌曲':
       canMore&&data.total>songs.length?'已显示 '+songs.length+' / '+data.total+' 首':
       canMore?'已显示 '+songs.length+' 首 · 还有更多':songs.length+' 首');
     label('q-more','加载更多歌曲');
     label('q-hint',!songs.length?'可以换个关键词，或粘贴 QQ 音乐歌曲详情页链接。':
       initial?'可按歌名、歌手或组合关键词搜索。':
       n>1&&songs.length===previous?'没有更多不重复的歌曲了。':'不同版本可用的音质可能不同，播放以账号授权为准。');
     list();render();
     if(!initial&&!attempt&&soundSource==='qq'&&radio.open){
       if(n>1&&songs.length>previous){
         const firstNew=el('q-songs').children[previous];
         firstNew.focus({preventScroll:true});
         firstNew.scrollIntoView({block:'nearest',behavior:'instant'});
       }else if(n===1)el('q-search').scrollIntoView({block:'start',behavior:'instant'});
     }
   }catch(e){
     if(id!==resultsId||expired(e))return;
     if(n===1){
       songs=[];query='';page=1;canMore=false;
       if(!playing&&!pending){selected=null;proof()}
       list();render();
       label('q-heading',initial?'示例曲目':'搜索结果');
       label('q-hint',e.message);
     }else label('q-hint','本页未能载入，已保留前面的歌曲。可再次点加载更多。');
     label('q-result',n===1?'读取失败':'加载失败，可重试');
     notice(e.message);
   }
   finally{
     if(id===resultsId){finding=false;el('q-find').disabled=false;el('q-more').disabled=false;visible('q-more',canMore)}
   }
 }
 function release(){
   ++playId;pending='';playing=null;
   if(mediaOwner==='qq'){
     sourceChange++;mediaOwner='deck';trackPicked=false;
     audio.pause();audio.removeAttribute('src');audio.load();
     audio.loop=el('repeat').getAttribute('aria-pressed')==='true';
     audio.dispatchEvent(new Event('trackchange'));
     el('seek').value=0;paintRange(el('seek'));label('elapsed','0:00');
   }
   visible('q-proof',false);
   sync();
 }
 function select(song,activate){
   if(pending)return;
   const same=song.mid===selected?.mid;
   if(!same){release();selected=song;notice();render();drawTracks()}
   if(absent()){
     el('q-tiers').querySelector('button:enabled')?.focus({preventScroll:true});
     el('q-select').scrollIntoView({block:'nearest',behavior:'instant'});return;
   }
   if(!login){
     radio.scrollTop=0;
     el(channels.includes('qq')?'qq-signin':'wx-signin').focus({preventScroll:true});
     return;
   }
   if(activate&&(!same||!pending))void toggle();
   el('q-audio').scrollIntoView({block:'nearest',behavior:'instant'});
 }
 function step(delta){
   if(!songs.length||pending)return;
   const i=songs.findIndex(s=>s.mid===selected?.mid);
   select(songs[i<0?(delta>0?0:songs.length-1):(i+delta+songs.length)%songs.length],true);
 }
 function sync(){
   const active=mediaOwner==='qq'&&!!playing,live=active&&!audio.paused;
   el('qq-record').classList.toggle('on',live);
   el('q-play').disabled=!selected||absent()||!!pending;
   el('q-play').innerHTML=pending==='play'?'<i class="scan-wheel"></i>':ic(live?'pause':'play');
   el('q-play').setAttribute('aria-label',pending==='play'?'请求播放中':live?'暂停':active?'继续播放':'播放');
   el('q-inspect').disabled=!selected||!!pending||absent()||live;
   label('q-inspect',pending==='inspect'?'核对中':'只核对');
   for(const id of ['q-prev','q-next'])el(id).disabled=songs.length<2||!!pending;
   el('q-seek').disabled=!active||!Number.isFinite(audio.duration)||!audio.duration;
   rows();renderModes();
 }
 function volume(){
   el('q-volume').value=audio.muted?0:audio.volume*100;paintRange(el('q-volume'));
   const mute=audio.muted||!audio.volume;
   el('q-mute').innerHTML=ic(mute?'muted':'sound');
   el('q-mute').setAttribute('aria-label',mute?'打开声音':'静音');
 }
 function progress(){
   const owns=mediaOwner==='qq'&&!!playing;
   const duration=owns&&Number.isFinite(audio.duration)?audio.duration:selected?.seconds||0;
   const current=owns?audio.currentTime:0;
   label('q-elapsed',timecode(current));label('q-duration',timecode(duration));
   el('q-seek').value=duration&&current?100*current/duration:0;
   el('q-seek').setAttribute('aria-valuetext',timecode(current));paintRange(el('q-seek'));
 }
 function metadata(){
   if(!playing||mediaOwner!=='qq')return;
   if(playing.song.seconds&&Number.isFinite(audio.duration)&&Math.abs(audio.duration-playing.song.seconds)>2.5){
     release();progress();drawTracks();
     proof('音频时长与所选版本不符，已停止。','','warn');return;
   }
   sync();progress();
 }
 function ended(){
   if(!playing||mediaOwner!=='qq')return;
   const full=audio.played.length===1&&audio.played.start(0)<.5&&audio.played.end(0)>=audio.duration-.65&&
     playing.song.seconds&&Math.abs(audio.duration-playing.song.seconds)<=2.5;
   proof(full?'已从头完整播放 · '+timecode(audio.duration):'本曲已结束，未核实连续完整播放。',playing.detail,full?'ok':'');
   progress();drawTracks();
 }
 async function resume(id){
   if(running)stopBeats();
   try{await audio.play()}
   catch(e){
     if(id!==playId||mediaOwner!=='qq'||e.name==='AbortError')return;
     if(e.name==='NotAllowedError'){proof('音频已就绪，请再点一次播放。',playing?.detail);return}
     release();drawTracks();
     proof('浏览器无法播放该音频，请重试或另选音质。','','warn');
   }
 }
 async function toggle(){
   if(!selected||absent()||!login||pending)return;
   if(mediaOwner==='qq'&&playing){
     if(!audio.paused){audio.pause();return}
     if(audio.ended)audio.currentTime=0;
     return resume(playId);
   }
   return requestTrack(false);
 }
 function details(result){
   const f=result.fmt||{};
   const desc=[names[result.delivered]];
   if(f.rate)desc.push(Number((f.rate/1000).toFixed(2))+' kHz');
   if(f.bits)desc.push(f.bits+' bit');
   if(f.channels)desc.push(f.channels===2?'立体声':f.channels+' 声道');
   if(f.bytes)desc.push(mb(f.bytes));
   if(result.sizeMatch===true)desc.push('大小吻合');
   if(!result.confirmed)desc.push(result.delivered==='320'?'码率未核实':'音质待核实');
   return desc.join(' · ');
 }
 async function requestTrack(inspectOnly){
   if(!login||!selected||pending||absent())return;
   const id=++playId,song=selected,mode=quality;

   pending=inspectOnly?'inspect':'play';sync();notice();proof('正在核对「'+names[mode]+'」…');
   try{
     const r=await send('play',{mid:song.mid,quality:mode,inspectOnly});

     if(id!==playId||selected?.mid!==song.mid||quality!==mode)return;
     denied.delete(key(song,mode));
     if(r.mid!==song.mid||r.kind!=='candidate'||r.delivered!==mode||r.sizeMatch===false)
       throw Error(r.reason||'未核实本次音质，已停止。没有自动降级。');
     const detail=details(r);
     proof(inspectOnly?(r.confirmed?'音质已核对，尚未播放。':'已取得授权，实际音质待核实。'):
       (r.confirmed?'已核对所选音质':'已取得所选档位，实际音质待核实。'),detail,r.confirmed?'ok':'');
     if(inspectOnly)return;
     const media=new URL(r.media);
     if(media.protocol!=='https:'||media.username||media.password||media.port||!media.hostname.endsWith('.qq.com'))
       throw Error('音频地址未通过核对。');
     if(running)stopBeats();
     sourceChange++;audio.pause();trackPicked=false;mediaOwner='qq';playing={song,mode,detail};
     audio.loop=el('q-repeat').getAttribute('aria-pressed')==='true';
     audio.src=media.href;audio.dispatchEvent(new Event('trackchange'));
     label('elapsed','0:00');el('seek').value=0;paintRange(el('seek'));
     pending='';progress();drawTracks();
     await resume(id);
   }catch(e){
     if(id!==playId||expired(e))return;
     if(e.kind==='missing')missing.add(key(song,mode));
     if(e.kind==='denied'||/（10400[34]）/.test(e.message))denied.add(key(song,mode));
     proof(e instanceof TypeError?'平台未返回可用音频，请重试。':e.message,'','warn');
     if(!radio.open)say('QQ 音乐未取得所选音频，请打开随身听查看。');
   }finally{

     if(id===playId)pending='';
     sync();
   }
 }
 el('q-seek').oninput=()=>{if(mediaOwner==='qq'&&playing&&Number.isFinite(audio.duration))audio.currentTime=audio.duration*el('q-seek').value/100};
 el('q-volume').oninput=()=>{audio.volume=el('q-volume').value/100;audio.muted=false;syncVol()};
 el('q-mute').onclick=()=>el('mute').click();
 el('q-repeat').onclick=()=>{
   const on=el('q-repeat').getAttribute('aria-pressed')!=='true';
   el('q-repeat').setAttribute('aria-pressed',String(on));if(mediaOwner==='qq')audio.loop=on;
   say(on?'已开启单曲循环':'本曲播完后停止');
 };
 el('q-play').onclick=()=>void toggle();
 el('q-inspect').onclick=()=>void requestTrack(true);
 el('q-prev').onclick=()=>step(-1);el('q-next').onclick=()=>step(1);
 el('q-search').onsubmit=e=>{e.preventDefault();void search(el('q-query').value)};
 el('q-more').onclick=()=>void search(query,page+1);
 el('qq-reconnect').onclick=()=>void open();el('qq-signin').onclick=()=>void signIn('qq');
 el('wx-signin').onclick=()=>void signIn('wechat');
 el('qr-cancel').onclick=()=>cancel();el('qr-retry').onclick=()=>void signIn(method);
 el('qq-verify').onclick=()=>void getProfile();
 el('qq-exit').onclick=()=>reset(true,'已退出本页的 QQ 音乐账号。');
 audio.addEventListener('error',()=>{
   if(mediaOwner!=='qq'||!playing)return;
   release();progress();drawTracks();proof('未能读取音频，请重试或换个档位。','','warn');
 });
 audio.addEventListener('volumechange',volume);
 window.addEventListener('pagehide',()=>reset(false));
 window.addEventListener('pageshow',e=>{if(e.persisted&&radio.open&&soundSource==='qq')void open()});
 volume();
 return {open,leave,release,sync,volume,toggle,progress,metadata,ended,title:()=>playing?.song.title};
})();
