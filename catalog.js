// Local shelf. Built-ins are immutable, user files & links are local to this origin.
const builtIns=[
 {id:'booth-wide',crew:'booth',name:'B 面试听室 · 横版',kind:'画稿',ext:'PNG',tag:'首页 立体 唱片 黑胶 原图 壁纸 横屏 四人 1846 × 852'},
 {id:'booth-tall',crew:'phone',name:'B 面试听室 · 竖版',kind:'画稿',ext:'PNG',tag:'首页 立体 唱片 黑胶 原图 壁纸 竖屏 四人 941 × 1672'},
 {id:'crew-wide',crew:'wide',name:'四人天台合照 · 横版',kind:'画稿',ext:'PNG',tag:'首页 封面 壁纸 电脑 横屏 原图 角色 合影 1672 × 941'},
 {id:'art0',name:'黑粉长直 · 单人全身原画',kind:'画稿',ext:'PNG',tag:'黑粉 01 角色',art:0},
 {id:'crew-tall',crew:'tall',name:'四人天台合照 · 竖版',kind:'画稿',ext:'PNG',tag:'首页 封面 壁纸 手机 竖屏 原图 角色 合影 941 × 1672'},
 {id:'colour',name:'B 面 · 四种封面专色',kind:'配色',ext:'CSS',tag:'色盘 调色板 色板 RGB HEX 色卡'},
 {id:'art2',name:'冰蓝白发 · 单人全身原画',kind:'画稿',ext:'PNG',tag:'白发 冰蓝 03 角色',art:2},
 {id:'cyber',name:'边缘行者 · 斜切分镜参考',kind:'灵感',ext:'WEB',tag:'动画 交互 赛博朋克 Edgerunners',url:'https://www.cyberpunk.net/zh-cn/edgerunners'},
 {id:'art1',name:'黑绿耳机 · 单人全身原画',kind:'画稿',ext:'PNG',tag:'耳机 薄荷绿 02 角色',art:1},
 {id:'art3',name:'雾紫侧辫 · 单人全身原画',kind:'画稿',ext:'PNG',tag:'侧长辫 紫色 04 角色',art:3},
 {id:'zenless',name:'绝区零 · 角色画风参考',kind:'灵感',ext:'WEB',tag:'官网 绝区零 ZZZ 米哈游',url:'https://zenless.hoyoverse.com/zh-cn/'},
 {id:'white',name:'白发 · 双色印刷底稿',kind:'画稿',ext:'PNG',tag:'冰蓝 白发 平面 2D 二维 单人半身 色彩 原稿',art:5},
 {id:'layout',name:'印刷网点 · 样式片段',kind:'配色',ext:'CSS',tag:'网点 CSS 双色'}
];
const collections=['黑粉 · 纸飞机','黑绿 · 倒带','白发 · 腾空','雾紫 · 雨中来信'].map((s,i)=>({id:'motion'+i,cine:i,name:s+'动作分镜',kind:'画稿',ext:'8 帧',tag:'角色 动作 分镜 逐帧 动画 贴图 '+data[i].who+' '+['天台','磁带 耳机','滑板 起跳','撑伞'][i]}));
builtIns.splice(1,0,collections[1]);
builtIns.push(collections[0],collections[2],collections[3]);
let shelf=[],facet='全部',expanded=false,dbp=null;
function db(){
 if(!dbp)dbp=new Promise((resolve,reject)=>{
  if(!window.indexedDB){reject(Error('IndexedDB unavailable'));return}
  const req=indexedDB.open('bside-collection',1);
  req.onupgradeneeded=()=>req.result.createObjectStore('items',{keyPath:'id'});
  req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error);req.onblocked=()=>reject(Error('blocked'))
 });
 return dbp
}
async function dbAction(method,item){
 const store=await db();
 return new Promise((resolve,reject)=>{
  const tx=store.transaction('items',method==='getAll'?'readonly':'readwrite');
  const os=tx.objectStore('items'),req=method==='getAll'?os.getAll():os[method](item);
  tx.oncomplete=()=>resolve(req.result);tx.onerror=tx.onabort=()=>reject(tx.error)
 })
}
async function readLocal(){shelf=(await dbAction('getAll')).sort((a,b)=>b.created-a.created);results()}
function isURL(u){try{return ['https:','http:'].includes(new URL(u).protocol)}catch{return false}}
function fileLabel(f){return (f.name.includes('.')?f.name.split('.').pop().slice(0,5):'FILE').toUpperCase()}
function keyId(){return 'mine-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,7)}
function chooseFacet(v,clear=false){facet=v;expanded=false;if(clear)$('#q').value='';results()}
function filtered(){
 const keys=$('#q').value.trim().toLowerCase().split(/\s+/).filter(Boolean);
 return [...shelf,...builtIns].filter(row=>(facet==='全部'||facet===row.kind)&&keys.every(k=>[row.name,row.kind,row.ext,row.tag,row.url||'',row.blob?.name||''].join(' ').toLowerCase().includes(k)))
}
function results(){
 const list=filtered(),batch=expanded?list:list.slice(0,5);
 window.dropPress?.shelf(batch);
 $$('#facets button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.filter===facet)));
 txt('#matches',list.length+' 项');
 $('#results').innerHTML=batch.map(row=>{
  const local=row.kind==='本机',ext=esc(row.ext),name=esc(row.name),attr=row.url&&isURL(row.url),link=attr?'a':'button',act=attr?'打开':row.cine!=null?'播放':'下载';
  const day=row.cine!=null?' style="--c:'+data[row.cine].accent+'"':row.art!=null?' style="--c:'+data[row.art===5?2:row.art].accent+'"':'';
  const icon=attr?svg('ext'):row.cine!=null?ic('play'):ic('download');
  const label=(row.crew||row.press||row.cine!=null||row.id==='colour'||row.id==='layout'||row.art!=null)?'查看':act;
  return '<div class="asset" data-key="'+esc(row.id)+'"><'+link+' class="asset-file" aria-label="'+label+' '+name+'" '+(attr?'href="'+esc(row.url)+'" target="_blank" rel="noopener noreferrer"':'data-file="open"')+'><span class="asset-icon"'+day+'>'+ext+'</span><span class="asset-name"><strong>'+name+'</strong>'+(local?'<small>'+esc(row.tag||'保存在本机')+'</small>':'')+'</span></'+link+'>'+(local?'<button class="asset-opt" data-file="edit" aria-label="编辑收藏 '+name+'">'+ic('pen')+'</button>':'')+'<'+link+' class="asset-opt" aria-label="'+act+' '+name+'" '+(attr?'href="'+esc(row.url)+'" target="_blank" rel="noopener noreferrer"':'data-file="get"')+'>'+icon+'</'+link+'></div>'
 }).join('')||'<div class="empty"><b>'+(facet==='本机'&&!shelf.length?'收藏夹还是空的':'没有找到相关资源')+'</b><p>'+(facet==='本机'&&!shelf.length?'可以把一个链接或文件放进这里。':'换个词或试试其他分类。')+'</p><button class="underlink" id="reset-filter">显示全部</button></div>';
 if($('#reset-filter'))$('#reset-filter').onclick=()=>chooseFacet('全部',true);
 $('#more-results').hidden=list.length<=5;
 $('#more-results').innerHTML=expanded?ic('minus')+'收起':ic('plus')+'展开全部 '+list.length+' 项'
}
function colorCode(){return ':root {\n'+data.map((r,i)=>'  --'+['pink','mint','ice','lilac'][i]+': '+r.accent+';').join('\n')+'\n}'}
function getAsset(row){
 if(row.cine!=null)return window.celViewer(row.cine,true);
 if(row.id==='colour')return downloadText('B面-封面专色.css',colorCode(),'text/css');
 if(row.id==='layout')return downloadText('B面-印刷网点.css',pressCode(2,5),'text/css');
 const a=document.createElement('a');
 if(row.crew){
   a.href=crewOriginal(row.crew);a.download=row.name.replace(' · ','-')+'.png'
 }else if(row.art!=null){
   a.href=sourceImage[row.art];a.download=row.art===5?'冰蓝白发-二维画稿.png':data[row.art].file+'.png'
 }else if(row.blob){a.href=URL.createObjectURL(row.blob);a.download=row.blob.name||row.name;setTimeout(()=>URL.revokeObjectURL(a.href),12000)}
 else return;
 a.click()
}
function displayAsset(row){
 if(row.crew)return crewDesk.openPhoto(['phone','tall'].includes(row.crew),['wide','tall'].includes(row.crew));
 if(row.press&&row.blob)return window.viewPrint(row);
 if(row.cine!=null)return window.celViewer(row.cine,false);
 if(row.art!=null&&row.art<4)return viewArt(row.art);
 if(row.id==='colour'){
  showSmall('封面专色', '<div class="color-list">'+data.map((d,i)=>'<button data-copy="'+d.accent+'"><i style="background:'+d.accent+'"></i>'+inkNames[i]+'<b>'+d.accent.toUpperCase()+'</b>'+ic('copy')+'</button>').join('')+'</div><button class="solid" id="get-palette">'+ic('download')+' 下载 CSS 色板</button>',data[1].accent);
  $('#get-palette').onclick=()=>getAsset(row);$$('[data-copy]').forEach(b=>b.onclick=()=>copyText(b.dataset.copy));return
 }
 if(row.id==='layout'||row.art===5){
  const art=row.art===5;
  showSmall(row.name,(art?'<img class="sample" alt="冰蓝白发二维画稿" src="'+images[5]+'">':'<pre>'+esc(pressCode(2,5))+'</pre>')+'<div class="duo"><button id="get-style" class="solid">'+ic('download')+' 下载 '+row.ext+'</button><button class="tile" id="go-print">试印</button></div>',data[2].accent);
  $('#get-style').onclick=()=>getAsset(row);$('#go-print').onclick=()=>{small.close();openProject(0);window.printDesk?.select(2,5,false);window.motionDesk?.stash('work');scrollToTarget('work',true,true)};return
 }
 getAsset(row)
}
function editAsset(row=null){
 const edit=!!row,urlMode=!row||!!row.url;
 showSmall(edit?'编辑本机收藏':'添加到资源库','<form id="asset-form"><div class="filters" role="group" aria-label="收藏类型"><button type="button" data-kind="url">链接</button><button type="button" data-kind="file">文件</button></div><label class="form-block" id="url-label">网址<input id="url" maxlength="2048" type="url" placeholder="https://" value="'+esc(row?.url||'')+'"></label><label class="form-block" id="file-label">文件<input id="upload" type="file"><small>'+(row?.blob?'保留现有文件 '+esc(row.blob.name)+' 或选择新文件':'文件保存在当前浏览器中。')+'</small></label><label class="form-block">名称<input id="resource-name" placeholder="留空则使用域名或文件名" maxlength="80" value="'+esc(row?.name||'')+'"></label><label class="form-block">标签<input id="resource-tag" maxlength="90" placeholder="例如 插画、开发、灵感" value="'+esc(row?.tag||'')+'"></label><p class="foot-hint">仅存到本机的当前浏览器。清除站点数据会移除这些收藏，请保留文件原件。</p><div class="duo"><button class="solid" id="store-item">'+ic('check')+'保存收藏</button>'+(edit?'<button type="button" class="tile" id="drop-item">'+ic('trash')+'移除</button>':'')+'</div><div id="status" role="status"></div></form>',data[1].accent);
 let mode=urlMode?'url':'file';
 function choose(m){
  mode=m;$('#url-label').hidden=m==='file';$('#file-label').hidden=m==='url';
  $('#url').disabled=m==='file';$('#url').required=m==='url';
  $('#upload').required=m==='file'&&!row?.blob;
  $$('[data-kind]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.kind===mode)));txt('#status','')
 }
 choose(mode);
 $$('[data-kind]').forEach(b=>b.onclick=()=>choose(b.dataset.kind));
 const error=()=>{txt('#status','浏览器未能保存，请查看空间或存储权限。');$('#store-item').disabled=false};
 if(edit)$('#drop-item').onclick=()=>{
  $('#drop-item').innerHTML='确认移除？';
  $('#drop-item').onclick=async()=>{
   try{await dbAction('delete',row.id);await readLocal();small.close();say('已移除本机收藏')}catch{error()}
  }
 };
 $('#asset-form').onsubmit=async e=>{
  e.preventDefault();const url=mode==='url'?$('#url').value.trim():'',file=mode==='file'?$('#upload').files[0]||row?.blob:null;
  if(mode==='url'&&!isURL(url)){txt('#status','请使用以 https:// 或 http:// 开头的网址');return}
  const name=$('#resource-name').value.trim()||(file?file.name:new URL(url).hostname),tag=$('#resource-tag').value.trim();
  const record={name,tag,kind:'本机',url,blob:file||null,created:Date.now(),ext:file?fileLabel(file):'WEB',id:row?.id||keyId()};
  if(row?.press&&file===row.blob)record.press=row.press;
  $('#store-item').disabled=true;
  try{await dbAction('put',record);await readLocal();chooseFacet('本机',true);small.close();say('收藏已保存在本机')}catch{error()}
 }
}
$('#new-link').onclick=()=>editAsset();
$('#facets').onclick=e=>{let b=e.target.closest('button');if(b)chooseFacet(b.dataset.filter)};
$('#q').oninput=()=>{expanded=false;results()};
$('#more-results').onclick=()=>{expanded=!expanded;results();if(!expanded)scrollToTarget('links',false)};
$('#results').onclick=e=>{
 const target=e.target.closest('button[data-file]');if(!target)return;
 const row=[...shelf,...builtIns].find(a=>a.id===target.closest('.asset').dataset.key);if(!row)return;
 const action=target.dataset.file;
 if(action==='edit')editAsset(row);else if(action==='open')displayAsset(row);else getAsset(row)
};
results();readLocal().catch(()=>txt('.local-caption','浏览器存储不可用，仍可查找公开资源'));
