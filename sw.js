const prefix='loopa:'+self.registration.scope+':';
const key=prefix+'1.3.0';
const files=['./','index.html','app.js','style.css','manifest.webmanifest','icon180.png','icon192.png','icon512.png',...Array.from({length:4},(_,i)=>['a'+i+'.jpg','t'+i+'.mp3']).flat()];
const urls=new Set(files.map(f=>new URL(f,self.registration.scope).href));
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const c=await caches.open(key);
 await c.addAll([...urls].map(u=>new Request(u,{cache:'reload'})));
 await self.skipWaiting()
})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 for(const k of await caches.keys())if(k.startsWith(prefix)&&k!==key)await caches.delete(k);
 await self.clients.claim()
})()));
// iOS may request just the first bytes to check whether seeking is supported.
async function partial(res,range){
 const m=/^bytes=(\d*)-(\d*)$/.exec(range);
 if(!m||(!m[1]&&!m[2]))return res;
 const file=await res.blob(),n=file.size;
 const first=m[1]?Number(m[1]):Math.max(0,n-Number(m[2]));
 const last=m[1]&&m[2]?Math.min(n-1,Number(m[2])):n-1;
 if(first>=n||first>last)return new Response(null,{status:416,headers:{'Content-Range':'bytes */'+n}});
 return new Response(file.slice(first,last+1),{status:206,headers:{'Content-Type':file.type||'audio/mpeg','Content-Length':String(last-first+1),'Content-Range':'bytes '+first+'-'+last+'/'+n,'Accept-Ranges':'bytes'}})
}
self.addEventListener('fetch',e=>{
 const r=e.request;
 if(r.method!=='GET'||!urls.has(r.url))return;
 e.respondWith((async()=>{
  const c=await caches.open(key),res=await c.match(r.url);
  if(!res)return fetch(r);
  const range=r.headers.get('range');return range?partial(res,range):res
 })())
});
