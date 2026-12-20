'use strict';
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const paths={
 wave:'M3 10v4M7.5 6v12M12 3v18M16.5 7v10M21 10v4',
 disc:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0M6 11q.5-4 5-5',
 library:'M4 4v16M9 4v16M14 5l5 15',globe:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M2 12h20M12 2Q3 12 12 22Q21 12 12 2',
 gear:'M9 4l1-2h4l1 2 2 1 2-.2 2 3.5-1.5 1.8v3.8l1.5 1.8-2 3.5-2-.2-2 1-1 2h-4l-1-2-2-1-2 .2-2-3.5 1.5-1.8v-3.8L3 8.3l2-3.5 2 .2zM15.5 12a3.5 3.5 0 1 1-7 0 3.5 3.5 0 1 1 7 0',
 plus:'M12 5v14M5 12h14',expand:'M4 9V4h5m6 0h5v5M4 15v5h5m6 0h5v-5',close:'M6 6l12 12M6 18L18 6',
 heart:'M12 21C9 18 2 14 2 8.5a5.5 5.5 0 0 1 10-3 5.5 5.5 0 0 1 10 3C22 14 15 18 12 21Z',
 play:'M7 4L20 12 7 20Z',pause:'M6 5h4v14H6zM14 5h4v14h-4Z',
 prev:'M18 5L7 12l11 7ZM5 5v14',next:'M6 5l11 7-11 7ZM19 5v14',
 shuffle:'M3 6h2c6 0 7 12 12 12h4m-3-3 3 3-3 3M3 18h2q2 0 4-3m6-8q1-1 3-1h3m-3-3 3 3-3 3',
 repeat:'M4 12V9a3 3 0 0 1 3-3h13l-3-3m3 3-3 3M20 12v3a3 3 0 0 1-3 3H4l3 3m-3-3 3-3',
 edit:'M3 6h18M3 12h12M3 18h7m5 1 6-6 1 1-6 6-2 .5Z',arrow:'M9 6l6 6-6 6',go:'M4 12h16m-6-6 6 6-6 6',
 more:'M5 12h.1m6.9 0h.1m6.9 0h.1',folder:'M2 6q0-2 2-2h6l2 3h8q2 0 2 2v9q0 2-2 2H4q-2 0-2-2Z',
 link:'M9 15l6-6M11 6l2-2a5 5 0 0 1 7 7l-2 2M6 11l-2 2a5 5 0 0 0 7 7l2-2',
 up:'M5 15l7-7 7 7',down:'M5 9l7 7 7-7',external:'M10 5H4v15h15v-6M13 4h7v7m0-7L9 15',
 music:'M9 18V5l11-2v13M9 9l11-2M9 18a3 2.5 0 1 1-6 0 3 2.5 0 1 1 6 0M20 16a3 2.5 0 1 1-6 0 3 2.5 0 1 1 6 0',
 check:'M4 12l5 5 11-11',star:'M12 2l3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1Z'
};
const icon=k=>`<svg aria-hidden="true" viewBox="0 0 24 24" fill="${['prev','next','play','pause'].includes(k)?'currentColor':'none'}" stroke="currentColor" stroke-width="${k==='wave'||k==='more'?3:1.85}" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[k==='one'?'repeat':k]}"/>${k==='one'?'<path d="M11 11l1-1v4"/>':''}</svg>`;
$$('[data-i]').forEach(b=>b.innerHTML=icon(b.dataset.i));
const audio=$('#audio'),modal=$('#modal'),esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const button=(act,label,ico,id='',cls='icon',extra='')=>`<button class="${cls}" data-act="${act}" data-id="${esc(id)}" aria-label="${esc(label)}" ${extra}>${ico?icon(ico):''}${cls==='icon'?'':esc(label)}</button>`;
const uid=()=>Array.from(crypto.getRandomValues(new Uint32Array(4)),n=>n.toString(16)).join('-'), clock=n=>Number.isFinite(n)?Math.floor(n/60)+':'+String(Math.floor(n%60)).padStart(2,'0'):'–:––';
const sample=()=>['Blue Hour','Golden Coast','Still Waters','Afterglow'].map((title,i)=>({title,id:'t'+i,art:'a'+i+'.jpg',url:'t'+i+'.mp3',artist:'Loopa Originals',dur:[96,80,120,87][i],type:'demo'}));
const prefix='loopa-1:'+new URL('./',location.href).pathname;
const defaults={songs:sample(),queue:['t0','t1','t2','t3'],current:'t0',position:0,random:false,repeat:0,lists:[],marks:[
 {title:'YouTube',url:'https://www.youtube.com/'},{title:'Spotify',url:'https://open.spotify.com/'},{title:'SoundCloud',url:'https://soundcloud.com/'},{title:'Apple Music',url:'https://music.apple.com/kr/'}],tabs:[],tab:'',light:false,filter:true};
let s=defaults,view='player',filter='all',editing=false,toastId,sourceId='',objectURL='',generation=0,restoring=false,dbPromise,drag=false,lastSave=0;
try{s={...defaults,...JSON.parse(localStorage.getItem(prefix)||'{}')}}catch{}
const byId=id=>s.songs.find(t=>t.id===id),current=()=>byId(s.current);
function toast(m){clearTimeout(toastId);$('#toast').textContent=m;$('#toast').hidden=false;toastId=setTimeout(()=>$('#toast').hidden=true,3400)}
function save(){try{localStorage.setItem(prefix,JSON.stringify(s))}catch{toast('저장 공간이 부족해 변경 사항을 저장하지 못했습니다.')}}
function db(mode,id,value){
 if(!dbPromise)dbPromise=new Promise((resolve,reject)=>{
  let op=indexedDB.open(prefix,1);op.onupgradeneeded=()=>op.result.createObjectStore('music');op.onerror=()=>reject(op.error);op.onsuccess=()=>resolve(op.result)
 });
 return dbPromise.then(d=>new Promise((resolve,reject)=>{
  const tx=d.transaction('music',mode==='get'?'readonly':'readwrite'),store=tx.objectStore('music');
  const op=mode==='put'?store.put(value,id):store[mode](id);
  tx.oncomplete=()=>resolve(op.result);tx.onabort=()=>reject(tx.error);
 }))
}
function show(title,html){
 $('#sheet').innerHTML=`<div class="heading"><h2>${esc(title)}</h2>${button('close','닫기','close')}</div>`+html;
 if(!modal.open)modal.showModal();
}
modal.addEventListener('click',e=>{if(e.target===modal&&e.target.getBoundingClientRect().top<e.clientY&&e.clientY<e.target.getBoundingClientRect().bottom)return;if(e.target===modal)modal.close()});
function form(title,fields,ok,run){
 show(title,`<form id="entry">${fields}<p id="warn" role="alert" class="danger"></p><button class="primary">${ok}</button></form>`);
 $('#entry').onsubmit=e=>{e.preventDefault();try{run(Object.fromEntries(new FormData(e.target)));modal.close()}catch(err){$('#warn').textContent=err.message}}
}
const field=(label,name,placeholder='',value='',required=true)=>`<label>${label}<input name="${name}" placeholder="${esc(placeholder)}" value="${esc(value)}" maxlength="${name==='url'?4096:100}" ${name==='url'?'inputmode="url" autocapitalize="none"':''} ${required?'required':''}></label>`;
const Item=(act,label,ico,id='')=>button(act,label,ico,id,'item');
function info(t){return `<div class="info"><div class="name">${esc(t.title)}</div><div class="by">${esc(t.artist)}</div></div>`}
function rows(ids,edit=false){
 return ids.map((id,i)=>{
  const t=byId(id),a=id===s.current;
  return `<div class="row ${a?'active':''}"><button class="item" data-act="track" data-id="${id}"><span class="num">${a?icon('wave'):i+1}</span><img alt="" src="${t.art}">${info(t)}</button>${edit?button('up','위로','up',id,'icon',i?'':'disabled')+button('down','아래로','down',id,'icon',i<ids.length-1?'':'disabled')+button('remove','대기열에서 제외','close',id):`<span class="dur">${t.dur?clock(t.dur):t.type==='url'?'URL':'—'}</span>${button('options','곡 메뉴','more',id)}`}</div>`
 }).join('')||'<div class="empty">곡을 추가해 보세요.</div>'
}
function renderLibrary(){
 let list=s.lists.find(l=>l.id===filter);
 let ids=selection();
 $('#library').innerHTML=`<div class="heading"><h2>보관함</h2>${button('list','새 재생목록','plus','','text')}</div>
 <div class="chips">${[{id:'all',title:'전체 곡'},{id:'liked',title:'좋아요'},...s.lists].map(l=>button('filter',l.title,l.id==='liked'?'heart':'',l.id,'pill'+(filter===l.id?' active':''))).join('')}</div>
 <div class="stackline"><div class="inline">${button('playAll','전체 재생','play','','secondary',ids.length?'':'disabled')}<span class="sub">${ids.length}곡</span></div>${list?button('listEdit','목록 편집','edit',list.id,'text'):''}</div>${rows(ids)}`
}
function selection(){return s.lists.find(l=>l.id===filter)?.ids||s.songs.filter(t=>filter!=='liked'||t.liked).map(t=>t.id)}
function progress(){
 const d=current()?.dur, t=sourceId&&sourceId===s.current&&!restoring?audio.currentTime:s.position;
 if(!drag){$('#seek').value=d?1000*t/d:0;$('#time').textContent=clock(t)}
 $('#seek').disabled=!d;$('#seek').style.setProperty('--p',$('#seek').value/10+'%');
 $('#duration').textContent=d?clock(d):audio.duration===Infinity?'LIVE':'–:––'
}
function playIcons(){
 $$('[data-act=play]').forEach(b=>{b.innerHTML=icon(audio.paused?'play':'pause');b.setAttribute('aria-label',audio.paused?'재생':'일시정지')});
 if('mediaSession'in navigator)navigator.mediaSession.playbackState=audio.paused?'paused':'playing';
}
function render(){
 document.documentElement.classList.toggle('light',s.light);
 $('meta[name=theme-color]').content=s.light?'#f2f2f7':'#101016';
 const t=current();
 $('#title').textContent=t?.title||'음악을 추가하세요';$('#artist').textContent=t?.artist||'Loopa';
 $('#art').src=t?.art||'a0.jpg';$('#like').innerHTML=icon('heart');$('#like').classList.toggle('on',!!t?.liked);
 $('#like').setAttribute('aria-pressed',!!t?.liked);$('#like').disabled=!t;
 $('#random').classList.toggle('on',s.random);$('#repeat').classList.toggle('on',!!s.repeat);$('#repeat').innerHTML=icon(s.repeat===2?'one':'repeat');
 $('#random').setAttribute('aria-pressed',s.random);$('#repeat').setAttribute('aria-label',['반복 꺼짐','전체 반복','한 곡 반복'][s.repeat]);
 $('#count').textContent=s.queue.length;$('#tracks').innerHTML=rows(s.queue,editing);
 $('[data-act=queueEdit]').innerHTML=editing?icon('check')+'완료':icon('edit')+'편집';
 $('#mini').hidden=view==='player'||!t;
 if(t)$('#mini').innerHTML=`<button class="item" data-act="page" data-id="player"><img src="${t.art}" alt="">${info(t)}</button>${button('play','재생','play')}${button('next','다음 곡','next')}`;
 if(view==='library')renderLibrary();
 playIcons();progress()
}
function page(id){
 searchRun++;
 view=id;document.body.classList.remove('focus');editing=false;
 $$('main section').forEach(p=>p.hidden=p.id!==id);$$('nav button').forEach(b=>b.classList.toggle('active',b.dataset.id===id));
 if(id!=='web')$('#frame').innerHTML='';else renderWeb();
 render();window.scrollTo(0,0)
}
function capture(){
 if(sourceId&&sourceId===s.current&&!restoring&&audio.readyState&&Number.isFinite(audio.currentTime)){
  s.position=audio.ended?0:audio.currentTime;save();lastSave=Date.now()
 }
}
function unload(){
 generation++;sourceId='';audio.pause();audio.removeAttribute('src');audio.load();restoring=false;
 if(objectURL)URL.revokeObjectURL(objectURL);objectURL='';
}
function media(t){
 if(!('mediaSession' in navigator&&'MediaMetadata' in window))return;
 navigator.mediaSession.metadata=new MediaMetadata({title:t.title,artist:t.artist,album:'Loopa',artwork:[{src:new URL(t.art,location.href).href,type:'image/jpeg'}]});
}
async function start(id=s.current,autoplay=true,restart=false){
 let t=byId(id);if(!t){if(autoplay)add();return}
 if(s.current!==id||restart)s.position=0;
 s.current=id;
 if(!s.queue.includes(id))s.queue.push(id);
 if(autoplay && $('#frame iframe')){
  if($('#ytmount'))$('#ytmount').innerHTML=button('ytPreview','영상 다시 열기','play','','secondary');
  else $('#frame iframe').remove()
 }
 save();
 if(sourceId!==id||audio.error){
  unload();const token=generation;
  let url=t.url;
  if(t.type==='file'){
   render();
   try{const file=await db('get',id);if(token!==generation)return;
    if(!file)throw Error();url=objectURL=URL.createObjectURL(file)
   }catch{render();toast('기기에 저장된 파일을 찾을 수 없어요. 파일을 다시 추가해 주세요.');return}
  }
  sourceId=id;restoring=s.position>0;audio.loop=s.repeat===2;audio.src=url;media(t)
 }else if(restart)audio.currentTime=0;
 render();
 if(autoplay)try{await audio.play()}catch(e){if(e.name==='NotAllowedError')toast('재생 버튼을 한 번 더 눌러 주세요.');else if(e.name!=='AbortError')toast('재생할 수 없어요. 음원 주소와 파일 형식을 확인하세요.')}
}
let historyIds=[];
function skip(step,auto=false){
 const q=s.queue;if(!q.length)return add();
 let i=q.indexOf(s.current), next=i+step;
 if(s.random&&q.length>1){
  if(step<0&&historyIds.length){const p=historyIds.pop();if(q.includes(p))return start(p,true,true)}
  const others=q.filter(id=>id!==s.current&&!historyIds.includes(id));
  if(!others.length){historyIds=[];if(auto&&!s.repeat)return}
  const pool=others.length?others:q.filter(id=>id!==s.current);
  historyIds.push(s.current);return start(pool[Math.floor(Math.random()*pool.length)],true,true)
 }
 if(auto&&next>=q.length&&!s.repeat){s.position=0;save();return}
 start(q[(next+q.length)%q.length],true,true)
}
function seek(t){if(!current()?.dur)return;s.position=Math.max(0,Math.min(t,current().dur));if(sourceId===s.current&&audio.readyState){audio.currentTime=s.position;restoring=false}else if(sourceId)restoring=true;save();progress()}
$('#seek').oninput=e=>{drag=true;$('#time').textContent=clock(e.target.value/1000*current().dur);progress()};
$('#seek').onchange=e=>{drag=false;seek(e.target.value/1000*current().dur)};
$('#seek').onblur=()=>{drag=false};
audio.onloadedmetadata=()=>{
 let t=current();if(!t||t.id!==sourceId||!audio.readyState)return;
 t.dur=Number.isFinite(audio.duration)?audio.duration:null;
 if(restoring&&t.dur&&s.position<t.dur)audio.currentTime=s.position;
 restoring=false;save();render()
};
audio.ontimeupdate=()=>{if(!restoring&&sourceId===s.current){progress();if(Date.now()-lastSave>3500)capture()}};
audio.onpause=()=>{capture();playIcons()};audio.onplay=playIcons;audio.onended=()=>skip(1,true);
audio.onerror=()=>{if(sourceId)toast('재생 오류 · HTTPS 음원 직링크 또는 지원되는 파일을 확인하세요.')};
window.addEventListener('pagehide',capture);document.addEventListener('visibilitychange',()=>{if(document.hidden)capture()});
if('mediaSession'in navigator){
 for(const [name,fn] of Object.entries({play:()=>start(),pause:()=>audio.pause(),previoustrack:()=>skip(-1),nexttrack:()=>skip(1),seekto:e=>seek(e.seekTime),seekforward:e=>seek(audio.currentTime+(e.seekOffset||10)),seekbackward:e=>seek(audio.currentTime-(e.seekOffset||10))})){
  try{navigator.mediaSession.setActionHandler(name,fn)}catch{}
 }
}
function add(){show('음악 추가',Item('files','기기에서 음악 파일 선택','folder')+Item('url','음원 URL 추가','link')+Item('site','웹사이트 열기','globe')+'<p>기기에서 고른 파일은 이 브라우저에만 저장됩니다. 웹페이지 주소는 웹 탭에서 열어 주세요.</p>')}
function insert(t){s.songs.push(t);s.queue.push(t);save()}
$('#files').onchange=async e=>{
 let files=Array.from(e.target.files);e.target.value='';if(!files.length)return;
 let count=0,first;
 for(let file of files){
  const id=uid();
  try{await db('put',id,file);insert({id,type:'file',title:file.name.replace(/\.[^.]+$/,''),artist:'내 기기',art:'a'+(s.songs.length%4)+'.jpg'});count++;if(!first)first=id}catch{}
 }
 if(count){page('player');if(audio.paused)start(first,false)}
 toast(count+'곡 저장 완료'+(count<files.length?' · 저장 실패 '+(files.length-count)+'개, 여유 공간을 확인하세요.':''))
};
function normalize(raw){
 let url;const str=raw.trim();if(/^(youtube|유튜브)$/i.test(str))return new URL(ytHome);if(!str)throw Error('주소를 입력하세요.');
 try{url=new URL(/^[a-z][a-z0-9+.-]*:/i.test(str)?str:'https://'+str)}catch{throw Error('주소를 확인하세요.')}
 if(url.protocol!=='https:'||url.username||url.password||!url.hostname.includes('.'))throw Error('로그인 정보가 없는 HTTPS 주소만 사용할 수 있어요.');
 if(url.hostname==='accounts.google.com')throw Error('웹 탭에서 웹 로그인 버튼을 이용하세요. 로그인 링크는 저장하지 않습니다.');
 if(s.filter&&/(^|\.)(doubleclick\.net|googlesyndication\.com|adnxs\.com|googleadservices\.com|adsrvr\.org|taboola\.com|outbrain\.com)$/i.test(url.hostname))throw Error('광고 주소를 차단했습니다.');
 return url
}
function addURL(url,title){
 if(isYT(url))return openTab(url);
 let t=s.songs.find(t=>t.url===url.href);
 if(!t){let name=url.pathname.split('/').pop();try{name=decodeURIComponent(name)}catch{}
  t={id:uid(),type:'url',title:title.trim()||name||url.hostname,url:url.href,artist:url.hostname,art:'a'+s.songs.length%4+'.jpg'};insert(t)}
 page('player');start(t.id)
}
function urlForm(kind,preset=''){
 let isAudio=kind==='url',isMark=kind==='bookmark';
 form(isAudio?'음원 URL 추가':isMark?'즐겨찾기 추가':'웹사이트 열기',
  (isAudio?'<p>MP3, M4A 또는 호환되는 라디오 스트림의 직접 주소를 입력하세요. YouTube 링크는 웹 탭으로 연결됩니다.</p>':'')+
  field('주소','url','https://…',preset)+(isMark||isAudio?field('이름 (선택)','title','제목','',false):''),isAudio?'추가하고 재생':isMark?'저장':'열기',v=>{
   const url=normalize(v.url);
   if(isAudio)addURL(url,v.title);
   else if(isMark){mark(url,v.title);toast('즐겨찾기에 저장했습니다.')}
   else openTab(url)
  })
}
function mark(u,title=''){
 s.marks=s.marks.filter(m=>m.url!==u.href);s.marks.unshift({url:u.href,title:title.trim()||u.hostname});save();marks()
}
// Keep sign-in on Google's site. Loopa never handles Google credentials or tokens.
const ytHome='https://www.youtube.com/';
const ytLogin=ytHome;
function isYT(u){
 return ['youtube.com','www.youtube.com','m.youtube.com','music.youtube.com','youtu.be','www.youtu.be','www.youtube-nocookie.com','youtube-nocookie.com'].includes(u.hostname)
}
function ytMedia(u){
 if(!isYT(u))return null;
 const parts=u.pathname.split('/').filter(Boolean),params=u.searchParams;
 let id='';
 if(['youtu.be','www.youtu.be'].includes(u.hostname))id=parts[0];
 else if(parts[0]==='watch')id=params.get('v');
 else if(['shorts','live','embed','v'].includes(parts[0]))id=parts[1];
 const video=/^[\w-]{11}$/.test(id||'');
 const list=params.get('list');
 const playlist=/^[\w-]{2,128}$/.test(list||'')&&(video||parts[0]==='playlist'||parts[1]==='videoseries');
 if(!video&&!playlist)return null;
 const player=new URL('https://www.youtube.com/embed/'+(video?id:'videoseries'));
 player.searchParams.set('playsinline','1');
 if(playlist)player.searchParams.set('list',list);
 const time=params.get('t')||params.get('start')||'';
 const hms=/^(?:(\d+)h)?(?:(\d+)m)?(\d+)s?$/.exec(time);
 if(hms){
  const seconds=Number(hms[1]||0)*3600+Number(hms[2]||0)*60+Number(hms[3]);
  if(Number.isSafeInteger(seconds)&&seconds>0)player.searchParams.set('start',String(seconds))
 }
 return {src:player.href,label:video?'YouTube 영상':'YouTube 재생목록'}
}
// All Loopa YouTube controls stay in this document. The official player
// is loaded only for individual embeddable videos and playlists.
const ytPicks=[
 ['o26qoCYLdS8','카페 재즈','Cafe Music BGM channel'],
 ['QQ-WACJqc4Y','편안한 피아노','Peder B. Helland'],
 ['MVPTGNGiI-4','신스웨이브 라디오','Lofi Girl']
];
let ytKey='',searchRun=0,ytResults=[],ytQuery='',ytNext='';
const watchURL=id=>'https://www.youtube.com/watch?v='+id;
const ytID=u=>ytMedia(u)?.src.split('/embed/')[1].split('?')[0];
function ytTitle(u){
 const id=ytID(u);
 return [...ytResults,...ytPicks].find(row=>row[0]===id)?.[1]||s.tabs.find(t=>t.url===u.href)?.ytTitle||ytMedia(u)?.label;
}
function ytRows(rows){
 return rows.map(([id,title,channel])=>`<button type="button" class="yt-row item" data-act="ytPick" data-id="${esc(id)}">
 <span class="yt-photo">${icon('play')}<img loading="lazy" referrerpolicy="no-referrer" alt="" src="https://i.ytimg.com/vi/${esc(id)}/mqdefault.jpg"></span>
 ${info({title,artist:channel})}${icon('play')}</button>`).join('')
}
function ytChoices(){
 const existing=[...s.marks.map(m=>({...m,source:'즐겨찾기'})),...s.tabs.slice().reverse().map(t=>({...t,source:'열어 본 탭'}))];
 const known=new Set(),out=[];
 for(const m of existing){
  const u=new URL(m.url);if(!ytMedia(u)||known.has(u.href))continue;
  known.add(u.href);
  const label=m.title&&m.title!==u.hostname?m.title:ytTitle(u);
  out.push(`<button type="button" class="item yt-row" data-act="ytSaved" data-id="${esc(u.href)}">${icon('play')}${info({title:label,artist:m.source+' · '+(u.searchParams.get('list')||ytID(u))})}</button>`);
  if(out.length===5)break
 }
 return out.length?'<h3>내 영상</h3>'+out.join(''):''
}
function ytCatalog(){
 return (ytResults.length?'<div class="stackline"><h3>검색 결과</h3>'+button('ytClear','닫기','close')+'</div>'+ytRows(ytResults)+(ytNext?button('ytMore','결과 더 보기','down','','secondary'):''):'')+
 ytChoices()+'<h3>추천 음악</h3>'+ytRows(ytPicks);
}
function ytPanel(u){
 const media=ytMedia(u);
 const term=u.pathname==='/results'?u.searchParams.get('search_query')||'':ytQuery;
 const title=media?ytTitle(u):'YouTube';
 const caption=media?'YouTube · Loopa에서 보기':'Loopa에서 보기';
 const extra=!media&&u.pathname!=='/'?'<p>채널·검색 페이지 전체는 아래에서 주소를 복사해 Safari로 볼 수 있어요.</p>':'';
 return `<article class="yt-panel">
 <div class="stackline"><div class="item">${badge({url:ytHome})}${info({title,artist:caption})}</div>${media?button('ytHome','목록','library','','text'):''}${button('ytStar','현재 탭 즐겨찾기','star')}</div>
 ${media?'<div id="ytmount"></div><p class="yt-help">영상 안의 재생 버튼을 누르세요. 재생이 제한된 영상은 아래에서 웹 주소를 복사하세요.</p>':''}
 <form class="address yt-search">
 ${icon('link')}<input name="q" placeholder="YouTube 링크 또는 검색어" value="${esc(term)}" aria-label="YouTube 링크 또는 검색어" required maxlength="4096" autocomplete="off" autocapitalize="none" autocorrect="off"><button aria-label="Loopa 안에서 열기">${icon('go')}</button></form>
 <div class="yt-util">${button('ytCopy','웹 주소 복사','link','','text')}${button('ytLogin','웹 로그인','globe','','text')}${button('ytSettings','검색 설정','gear','','text')}</div>
 <div class="yt-msg" role="status"></div>${extra}
 <div class="yt-catalog">${ytCatalog()}</div>
 </article>`
}
function ytPreview(){
 const t=s.tabs.find(z=>z.id===s.tab), mount=$('#ytmount');
 if(!t||!mount)return;
 const media=ytMedia(new URL(t.url));if(!media)return;
 const frame=document.createElement('iframe');
 frame.title=media.label;
 frame.referrerPolicy='strict-origin-when-cross-origin';
 if(!frame.referrerPolicy)frame.referrerPolicy='origin';
 frame.allow='encrypted-media; fullscreen; picture-in-picture';
 frame.allowFullscreen=true;frame.src=media.src;
 audio.pause();mount.textContent='';mount.append(frame)
}
function ytBar(){
 return `<div class="yt-bar">${button('ytHome','YouTube · 내부 탭','play','','text')}${button('ytLogin','웹 로그인','globe','','text on')}</div>`
}
function shortcut(m,i){
 return `<button class="short" aria-label="${esc(m.title)}" data-act="open" data-id="${i}">${badge(m)}<span>${esc(m.title)}</span></button>`
}
function ytMessage(msg){
 const box=$('.yt-msg');if(box)box.textContent=msg
}
function ytRedraw(){
 const catalog=$('.yt-catalog');if(catalog)catalog.innerHTML=ytCatalog()
}
function ytToClipboard(url,login=false){
 // No location change or click on a YouTube universal link.
 const help=login?'Safari에서 YouTube 웹에 로그인하려면 주소를 복사하고 Safari 주소창에 직접 붙여넣은 뒤 이동하고 YouTube에서 로그인을 누르세요. 로그인 정보는 Loopa에 저장되지 않습니다.':'Safari 주소창에 직접 붙여넣고 이동하세요. 복사가 안 되면 아래 주소를 길게 눌러 복사하세요.';
 show(login?'YouTube 웹 로그인':'웹 주소 복사',`<p>${help}</p><label>Safari에 붙여넣을 주소<input id="copyURL" readonly value="${esc(url)}"></label><button class="primary" id="copyNow">주소 복사</button><p role="status" id="copyMsg"></p>`);
 const copy=async()=>{
  const field=$('#copyURL'),msg=$('#copyMsg');let ok=false;
  try{await navigator.clipboard.writeText(url);ok=true}catch{
   if(!field?.isConnected)return;
   field.focus();field.select();field.setSelectionRange(0,url.length);
   try{ok=document.execCommand('copy')}catch{}
  }
  if(msg)msg.textContent=ok?'복사했습니다. Safari 주소창에 붙여넣으세요.':'주소를 길게 눌러 직접 복사하세요.'
 };
 $('#copyURL').onclick=e=>e.target.select();$('#copyNow').onclick=copy;
 if(!login)copy()
}
function ytConfig(){
 show('YouTube 검색 설정',`<p>영상 링크와 추천 음악은 설정 없이 이용할 수 있어요. 전체 영상 검색을 쓰려면 본인의 YouTube Data API v3 키가 필요합니다.</p>
 <p>Google Cloud에서 웹사이트를 <strong>${esc(location.origin)}/*</strong> 로, API를 YouTube Data API v3로 제한하세요. 키는 이 화면을 새로고침하면 사라지며 검색할 때만 Google에 전송합니다.</p>
 <label>브라우저용 API 키<input id="ytKey" type="password" autocomplete="off" autocapitalize="none" spellcheck="false" placeholder="${ytKey?'현재 연결됨 · 새 키 입력':'이 기기에서만 입력'}"></label>
 <button class="primary" id="ytSet">이용 설정</button>${ytKey?button('ytForget','키 지우기','close','','item'):''}<p id="ytWarning" role="alert"></p>`);
 const k=$('#ytKey');
 $('#ytSet').onclick=()=>{
  if(!/^[\w-]{20,150}$/.test(k.value.trim())){$('#ytWarning').textContent='브라우저용 API 키를 확인하세요.';return}
  ytKey=k.value.trim();k.value='';modal.close();ytMessage('검색어를 입력하고 화살표를 눌러 주세요.')
 };
 modal.addEventListener('close',()=>{k.value=''},{once:true})
}
async function ytFind(term,next=''){
 const query=term.trim();if(!query)return;
 if(!next)searchRun++;
 if(!next&&(/^(https?:\/\/|(?:www\.|m\.|music\.)?youtube\.com\/|youtu\.be\/)/i.test(query))){
  try{
   const u=normalize(query);
   if(!isYT(u))throw Error('YouTube 링크를 입력하세요.');
   openTab(u);
  }catch(e){ytMessage(e.message)}
  return
 }
 if(!ytKey){
  const str=query.toLowerCase();
  const local=ytPicks.filter(row=>row.join(' ').toLowerCase().includes(str));
  const target=new URL('results',ytHome);target.searchParams.set('search_query',query);
  ytMessage(local.length?'추천 음악에서 찾았습니다. 전체 검색은 검색 설정에서 켤 수 있어요.':'전체 검색에는 API 키가 필요해요. 영상 링크는 바로 열 수 있어요.');
  $('.yt-catalog').innerHTML=button('ytCopySearch','Safari용 검색 주소 복사','link',target.href,'secondary')+(local.length?ytRows(local):ytCatalog());
  return
 }
 const run=++searchRun;
 const api=new URL('https://www.googleapis.com/youtube/v3/search');
 api.search=new URLSearchParams({part:'snippet',type:'video',q:query,maxResults:'10',videoEmbeddable:'true',videoSyndicated:'true',relevanceLanguage:'ko',...(next?{pageToken:next}:{})});
 ytMessage('YouTube 검색 중…');
 try{
  const res=await fetch(api,{headers:{'X-Goog-Api-Key':ytKey},credentials:'omit',redirect:'error',referrerPolicy:'strict-origin-when-cross-origin'});
  const data=await res.json();if(run!==searchRun)return;
  if(!res.ok)throw Error();
  const rows=(data.items||[]).filter(x=>/^[\w-]{11}$/.test(x.id?.videoId||'')).map(x=>[x.id.videoId,x.snippet.title,x.snippet.channelTitle]);
  ytQuery=query;ytNext=data.nextPageToken||'';ytResults=next?ytResults.concat(rows):rows;
  ytMessage(rows.length?'':'검색 결과가 없습니다.');ytRedraw()
 }catch{if(run===searchRun)ytMessage('검색하지 못했어요. 인터넷 연결, 키 제한과 할당량을 확인하세요.')}
}
function bindYT(u){
 $('.yt-search').onsubmit=e=>{e.preventDefault();const input=e.target.querySelector('input');input.blur();ytFind(input.value)};
 if(ytMedia(u))ytPreview()
}

function badge(m){
 const h=new URL(m.url).hostname;
 if(isYT(new URL(m.url)))return '<b class="badge" style="background:#ff3146;color:white">'+icon('play')+'</b>';
 if(h==='open.spotify.com')return '<b class="badge" style="background:#20d771;color:#092617"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><path d="M2 7q10-4 20 1M4 12q8-3 16 1M5 17q7-2.5 13 1"/></svg></b>';
 if(h==='soundcloud.com')return '<b class="badge" style="background:#ff751e;color:white">'+icon('wave')+'</b>';
 if(h==='music.apple.com')return '<b class="badge" style="background:linear-gradient(#ff7487,#ed2551);color:white">'+icon('music')+'</b>';
 return '<b class="badge on">'+esc(m.title[0].toUpperCase())+'</b>'
}
function marks(){
 $('#shortcuts').innerHTML=s.marks.slice(0,4).map(shortcut).join('')+`<button class="short" data-act="bookmark"><b class="badge plus">${icon('plus')}</b><span>추가</span></button>`;
 $('#webmarks').innerHTML='<h3>웹 즐겨찾기</h3>'+s.marks.map((m,i)=>`<div class="stackline"><button class="item" data-act="open" data-id="${i}">${badge(m)}${info({...m,artist:new URL(m.url).hostname})}</button>${isYT(new URL(m.url))?button('ytCopyMark','웹 주소 복사','link',i):external(m.url)}${button('unmark','즐겨찾기 삭제','close',i)}</div>`).join('')
}
const external=url=>`<a class="icon" href="${esc(url)}" target="_blank" rel="noopener noreferrer" aria-label="외부 브라우저에서 열기">${icon('external')}</a>`;
function openTab(url){
 if(url.origin===location.origin&&url.pathname.startsWith(new URL('./',location.href).pathname))throw Error('앱 자체 주소는 웹 탭에서 열 수 없어요.');
 let t=s.tabs.find(t=>t.url===url.href);
 if(!t){t={id:uid(),url:url.href};if(ytMedia(url))t.ytTitle=ytTitle(url);s.tabs.push(t)}
 s.tab=t.id;save();page('web')
}
function tabTitle(url){
 const u=new URL(url),media=ytMedia(u);
 if(media)return media.label+' · '+(u.searchParams.get('v')||u.searchParams.get('list')||u.pathname.split('/').filter(Boolean).pop()).slice(0,6);
 return u.hostname.replace(/^www[.]/,'')
}
function renderWeb(){
 searchRun++;
 let t=s.tabs.find(t=>t.id===s.tab);
 $('#tabs').innerHTML=s.tabs.map(z=>`<div class="tab ${t===z?'active':''}">${button('tab',tabTitle(z.url),'',z.id,'tabName')}${button('closeTab','탭 닫기','close',z.id)}</div>`).join('');
 const strip=$('#tabs'),active=strip.querySelector('.active');
 if(active)strip.scrollLeft+=active.getBoundingClientRect().left-strip.getBoundingClientRect().left-8;
 const frame=$('#frame');
 const u=t?new URL(t.url):null;
 const address=$('#web > form.address input');
 address.value=t?.url||'';
 address.onfocus=()=>address.select();
 address.onblur=()=>{if(!address.value.trim()&&t)address.value=t.url};
 address.autocomplete='off';
 if(u&&isYT(u)){frame.innerHTML=ytPanel(u);bindYT(u);marks();return}
 if(u?.hostname==='accounts.google.com'){
  frame.innerHTML=ytBar()+'<p>Google 계정 로그인은 공식 사이트에서 진행합니다.</p>';marks();return
 }
 frame.innerHTML=t?`<div class="sub">${esc(t.url)}</div><div class="stackline"><div class="inline">${button('preview','앱에서 열기','globe','','secondary')}<a href="${esc(t.url)}" class="secondary" target="_blank" rel="noopener noreferrer">${icon('external')}브라우저로 열기</a></div>${button('star','현재 탭 즐겨찾기','star')}</div><p>앱 내 표시를 차단하는 사이트는 브라우저로 열어 주세요. 웹 탭은 처음 입력한 주소를 기억하며 다른 화면으로 이동하면 미리보기가 닫힙니다.</p>
 ${button('useStream','직접 음원 주소로 재생해 보기','music','','text on')}`:'<p>사이트 주소를 입력하거나 즐겨찾기를 선택하세요. MP3 등 음원 주소는 플레이어로 연결됩니다.</p>';
 frame.insertAdjacentHTML('beforeend',ytBar());
 marks()
}
function preview(){
 let t=s.tabs.find(t=>t.id===s.tab);if(!t)return;
 let url=normalize(t.url);
 if(isYT(url))return renderWeb();
 if(url.origin===location.origin)return window.open(url.href,'_blank','noopener,noreferrer');
 let frame=document.createElement('iframe');frame.title=url.hostname;frame.referrerPolicy='no-referrer';
 frame.setAttribute('sandbox','allow-scripts allow-forms allow-same-origin');frame.allow='fullscreen';frame.src=url.href;
 $('#frame iframe')?.remove();$('#frame').append(frame);audio.pause();frame.scrollIntoView({block:'nearest'});
}
$$('.address').forEach(f=>f.onsubmit=e=>{
 e.preventDefault();let input=f.querySelector('input');
 try{let url=normalize(input.value);if(/\.(mp3|aac|wav|m4a|flac|ogg|opus|m3u8)$/i.test(url.pathname))addURL(url,'');else openTab(url);if(!f.closest('#web'))input.value='';input.blur()}catch(e){toast(e.message)}
});
function listForm(track){
 form('재생목록 만들기',field('이름','title','예: 밤 산책'),'만들기',v=>{
  if(!v.title.trim())throw Error('이름을 입력하세요.');
  let list={title:v.title.trim(),id:uid(),ids:track?[track]:[]};
  s.lists.push(list);save();filter=list.id;page('library');
  if(!track)setTimeout(()=>editList(list),0)
 })
}
function editList(list){
 form('재생목록 편집',field('이름','title','',list.title)+
 s.songs.map(t=>`<label class="stackline">${esc(t.title)}<input type="checkbox" name="song_${t.id}" ${list.ids.includes(t.id)?'checked':''}></label>`).join('')+
 `<button type="button" class="danger" data-act="deleteList" data-id="${list.id}">목록 삭제</button>`,'저장',v=>{
  if(!v.title.trim())throw Error('이름을 입력하세요.');
  list.title=v.title.trim();list.ids=s.songs.filter(t=>v['song_'+t.id]).map(t=>t.id);save();render()
 })
}
function options(id){
 const t=byId(id);
 show(t.title,Item('like',t.liked?'좋아요 해제':'좋아요','heart',id)+Item('enqueue','다음 곡으로 예약','next',id)+Item('choose','재생목록에 추가','library',id)+Item('rename','곡 정보 편집','edit',id)+
 (s.queue.includes(id)?Item('remove','대기열에서 제외','close',id):'')+button('delete','보관함에서 삭제','',id,'item danger'))
}
function remove(id){
 let k=s.queue.indexOf(id);
 if(k<0)return;
 s.queue.splice(k,1);historyIds=[];
 if(id===s.current){
  const wasPlaying=!audio.paused;unload();s.current=s.queue[k]||s.queue[0]||'';s.position=0;
  if(s.current)start(s.current,wasPlaying);else if('mediaSession'in navigator)navigator.mediaSession.metadata=null
 }
}
function settings(){
 show('설정',`<label class="stackline">다크 모드<input type="checkbox" id="theme" ${s.light?'':'checked'}></label>
 <label class="stackline">일부 광고 주소 차단<input type="checkbox" id="ad" ${s.filter?'checked':''}></label>
 <p>입력한 주소가 주요 광고 도메인인 경우 열지 않습니다. 앱 안의 웹 미리보기는 팝업을 항상 제한합니다. 외부 사이트 내부 광고와 Safari에는 적용되지 않습니다.</p>
 <h3>오프라인 재생</h3><p id="offline">${offline}</p><p>기기에서 추가한 음악은 로컬에 저장됩니다. 원본 파일은 따로 보관하세요.</p>
 <h3>iPhone에서 사용하기</h3><p>Safari → 공유 → 홈 화면에 추가 → 웹 앱으로 열기 → 추가를 선택하세요. 홈 화면에서 실행하고 음악을 재생한 뒤 화면을 잠가 보세요. 잠금 화면 제어와 연속 재생은 iOS와 음원에 따라 달라집니다.</p>
 ${Item('restore','기본 연주곡 복원','music')}<div class="sub">Loopa 1.2.0</div>`);
 $('#theme').onchange=e=>{s.light=!e.target.checked;save();render()};
 $('#ad').onchange=e=>{s.filter=e.target.checked;save()}
}
document.addEventListener('click',e=>{
 const b=e.target.closest('button[data-act]');if(!b)return;
 const {act,id}=b.dataset,tid=id||s.current,t=byId(tid),k=s.queue.indexOf(id),list=s.lists.find(l=>l.id===id);
 if(modal.open)modal.close();
 try{
 switch(act){
 case 'close':return;
 case 'page':return page(id);
 case 'settings':return settings();
 case 'focus':b.innerHTML=icon(document.body.classList.toggle('focus')?'close':'expand');b.setAttribute('aria-label',document.body.classList.contains('focus')?'확대 종료':'플레이어 확대');window.scrollTo(0,0);return;
 case 'play':if(!current())return add();return audio.paused?start():audio.pause();
 case 'track':if(view==='library'){s.queue=[...selection()];historyIds=[]}return start(id);
 case 'next':return skip(1);
 case 'prev':return skip(-1);
 case 'random':historyIds=[];s.random=!s.random;toast(s.random?'셔플 켜짐':'셔플 꺼짐');break;
 case 'repeat':s.repeat=(s.repeat+1)%3;audio.loop=s.repeat===2;toast(['반복 꺼짐','전체 반복','한 곡 반복'][s.repeat]);break;
 case 'like':t.liked=!t.liked;break;
 case 'queueEdit':editing=!editing;break;
 case 'up':case 'down':{const n=k+(act==='up'?-1:1);if(k>=0&&s.queue[n])[s.queue[k],s.queue[n]]=[s.queue[n],s.queue[k]];break}
 case 'add':return add();
 case 'files':return $('#files').click();
 case 'url':case 'site':case 'bookmark':return urlForm(act);
 case 'filter':filter=id;break;
 case 'playAll':s.queue=[...selection()];historyIds=[];page('player');return start(s.queue[0],true,true);
 case 'options':return options(id);
 case 'remove':remove(id);break;
 case 'enqueue':
  if(id===s.current)return toast('현재 선택된 곡입니다.');
  s.queue=s.queue.filter(k=>k!==id);s.queue.splice(s.queue.indexOf(s.current)+1,0,id);
  if(!s.current)start(id,false);toast('다음 곡으로 예약했습니다.');break;
 case 'list':return listForm(id);
 case 'listEdit':return editList(list);
 case 'deleteList':return show('이 목록을 삭제할까요?','<p>보관함의 음악은 그대로 남습니다.</p>'+button('confirmList','목록 삭제','',id,'primary'));
 case 'confirmList':s.lists=s.lists.filter(l=>l.id!==id);filter='all';break;
 case 'choose':return show('재생목록에 추가',Item('list','새 재생목록','plus',id)+s.lists.map(l=>Item('append',l.title,l.ids.includes(id)?'check':'library',l.id+':'+id)).join(''));
 case 'append':{const [lid,sid]=id.split(':'),l=s.lists.find(l=>l.id===lid);if(!l.ids.includes(sid))l.ids.push(sid);toast('재생목록에 저장했습니다.');break}
 case 'rename':return form('곡 정보 편집',field('제목','title','',t.title)+field('아티스트','artist','',t.artist,false),'저장',v=>{
  if(!v.title.trim())throw Error('제목을 입력하세요.');
  t.title=v.title.trim();t.artist=v.artist.trim();if(t.id===sourceId)media(t);save();render()
 });
 case 'delete':return show('보관함에서 삭제할까요?','<p>'+esc(t.title)+' 곡을 재생목록과 앱 저장 공간에서도 삭제합니다. 기기의 원본은 유지됩니다.</p>'+button('confirmDelete','삭제','',id,'primary'));
 case 'confirmDelete':
  remove(id);s.songs=s.songs.filter(t=>t.id!==id);s.lists.forEach(l=>l.ids=l.ids.filter(k=>k!==id));
  if(t.type==='file')db('delete',id).catch(()=>toast('로컬 파일 삭제에 실패했습니다.'));break;
 case 'restore':for(let a of sample()){if(!byId(a.id))s.songs.push(a);if(!s.queue.includes(a.id))s.queue.push(a.id)}if(!s.current)start(s.queue[0],false);toast('기본 연주곡을 대기열에 추가했습니다.');break;
 case 'open':return openTab(normalize(s.marks[Number(id)].url));
 case 'unmark':s.marks.splice(Number(id),1);marks();break;
 case 'newTab':s.tab='';save();renderWeb();$('#web > .address input').focus();return;
 case 'tab':s.tab=id;save();return renderWeb();
 case 'closeTab':s.tabs=s.tabs.filter(z=>z.id!==id);if(id===s.tab)s.tab=s.tabs[s.tabs.length-1]?.id||'';save();return renderWeb();
 case 'star':mark(normalize(s.tabs.find(t=>t.id===s.tab).url));toast('즐겨찾기에 저장했습니다.');return;
 case 'useStream':return urlForm('url',s.tabs.find(t=>t.id===s.tab).url);
 case 'ytHome':return openTab(new URL(ytHome));
 case 'ytPick':if(/^[\w-]{11}$/.test(id))return openTab(new URL(watchURL(id)));return;
 case 'ytSaved':{const u=normalize(id);if(ytMedia(u))openTab(u);return}
 case 'ytStar':{const u=normalize(s.tabs.find(t=>t.id===s.tab).url);mark(u,ytTitle(u)||'YouTube');ytRedraw();toast('즐겨찾기에 저장했습니다.');return}
 case 'ytCopyMark':return ytToClipboard(s.marks[Number(id)].url);
 case 'ytCopy':return ytToClipboard(s.tabs.find(t=>t.id===s.tab)?.url||ytHome);
 case 'ytCopySearch':return ytToClipboard(id);
 case 'ytLogin':return ytToClipboard(ytLogin,true);
 case 'ytSettings':return ytConfig();
 case 'ytForget':ytKey='';searchRun++;ytQuery='';ytResults=[];ytNext='';ytMessage('키를 지웠습니다.');ytRedraw();return;
 case 'ytMore':return ytFind(ytQuery,ytNext);
 case 'ytClear':searchRun++;ytQuery='';ytResults=[];ytNext='';ytRedraw();ytMessage('');$('.yt-search input').value='';return;
 case 'ytPreview':return ytPreview();
 case 'preview':return preview();
 }
 save();render()
 }catch(err){toast(err.message)}
});
let offline='오프라인 준비 중입니다. 인터넷 연결을 유지해 주세요.';
function statusText(msg){offline=msg;if($('#offline'))$('#offline').textContent=msg}
if('serviceWorker' in navigator){
 navigator.serviceWorker.register('./sw.js').then(()=>navigator.serviceWorker.ready).then(()=>statusText('앱 화면과 기본 연주곡 4곡이 저장되었습니다. 외부 음원은 인터넷 연결이 필요합니다.')).catch(()=>statusText('오프라인 저장에 실패했습니다. HTTPS 연결을 확인하세요.'));
}else statusText('이 환경에서는 오프라인 저장을 지원하지 않습니다.');
$('#web > .address').insertAdjacentHTML('afterend','<div class="tab-tools">'+button('newTab','새 탭','plus','','text')+'</div>');
$('#shortcuts').insertAdjacentHTML('afterend','<div class="yt-quick">'+button('ytLogin','YouTube 웹 로그인','globe','','text on')+'</div>');
document.addEventListener('error',event=>{
 if(event.target?.matches?.('.yt-photo img'))event.target.hidden=true
},true);
marks();page('player');if(current()&&current().type!=='url')start(s.current,false);
