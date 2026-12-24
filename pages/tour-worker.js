// Keeps the 3D tour's own files on this device, so the next visit opens fast.
// Only the tour page uses it (see its scope in release.py). It keeps files whose
// name carries a fingerprint of their content, and the page's fonts. It never
// keeps a page: a new release brings new file names, and those are fetched.
// To switch it off for everybody, publish this file with only:
//   self.addEventListener('activate',e=>e.waitUntil(caches.delete('kbic-tour').then(()=>registration.unregister())))
const KEEP='kbic-tour',FILES=["bodhi-19c1f80bdb.webp","ganesha-3b7e0dda1a.webp","saraswati-280d116202.webp","sky-8fe956e5f3.webp","clouds-45d4767a2b.webp","people-1c1eecc32f.js","principal-21a7757636.js","face-3dbfd243e2.webp","sports-870b53bb0e.js","activities-cacba9c9d633.js","score-break-7b14f0337c.m4a","score-dawn-b7937b5cdd.m4a","score-festival-5bd3297e40.m4a","score-gold-b362a3ae05.m4a","score-match-de40ff555b.m4a","score-mist-00f508d884.m4a","score-overcast-3c5f8594ed.m4a","score-rain-489e91e6e0.m4a","score-rainlight-d1fe06b922.m4a","score-stars-cbf88f3814.m4a","score-sun-1786d0dc05.m4a","score-trail-cefd8365c3.m4a","first-morning-213488b776.avif","first-day-05b465830a.avif","first-evening-cb76a60529.avif","first-night-b05ec853f5.avif","campus-11266feb5ce0.js","three-79368630e168.js"];
const folder=new URL('../assets/tour/',self.location).href;
const fixed=url=>url.startsWith(folder)&&/^[\w-]+-[0-9a-f]{10,12}\.\w+$/.test(url.slice(folder.length));
const font=url=>/^https:\/\/fonts\.(gstatic|googleapis)\.com\//.test(url);
async function fresh(e,url,how){
  // Fonts come from another site. Ask for a readable copy, so its size is counted as it is.
  const r=await fetch(url,font(url)?{mode:'cors',credentials:'omit',...how}:how);
  if(r.status===200){
    const copy=r.clone();
    e.waitUntil(caches.open(KEEP).then(c=>c.put(url,copy)).catch(()=>{}));
  }
  return r;
}
self.addEventListener('install',e=>{
  self.skipWaiting();
  // The page itself always comes straight from the website, without waking this worker.
  try{e.addRoutes?.({condition:{requestMode:'navigate'},source:'network'})?.catch?.(()=>{})}catch{}
});
self.addEventListener('activate',e=>e.waitUntil((async()=>{
  const c=await caches.open(KEEP),now=new Set(FILES.map(f=>folder+f));
  for(const q of await c.keys())if(!now.has(q.url))await c.delete(q);
  await self.clients.claim();
})().catch(()=>{})));
self.addEventListener('fetch',e=>{
  const q=e.request,url=q.url;
  if(q.method!=='GET'||q.mode==='navigate'||q.headers.has('range')||!(fixed(url)||font(url)))return;
  e.respondWith(caches.match(url,{cacheName:KEEP,ignoreVary:true}).catch(()=>{}).then(hit=>hit||fresh(e,url)).catch(()=>fetch(q)));
});
// On a first visit the files arrive before this worker does. The page then names
// them, and they are copied from the browser's own cache.
self.addEventListener('message',e=>{
  if(!Array.isArray(e.data?.keep))return;
  e.waitUntil((async()=>{
    const c=await caches.open(KEEP);
    for(const url of e.data.keep)if(typeof url==='string'&&(fixed(url)||font(url))&&!await c.match(url))await fresh(e,url,{cache:'force-cache'}).catch(()=>{}); /* a blocked font must not keep the rest from being stored */
  })().catch(()=>{}));
});
