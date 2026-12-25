// Keeps the 3D tour's own files on this device, so the next visit opens fast.
// Only the tour page uses it (see its scope in release.py). It keeps files whose
// name carries a fingerprint of their content, and the page's fonts. It never
// keeps a page: a new release brings new file names, and those are fetched.
// To switch it off for everybody, publish this file with only:
//   self.addEventListener('activate',e=>e.waitUntil(caches.delete('kbic-tour').then(()=>registration.unregister())))
const KEEP='kbic-tour',FILES=["activities-bdd8dbfebfcd.js","bodhi-19c1f80bdb.webp","campus-e7bbf0584f96.js","face-3dbfd243e2.webp","first-day-eb34779669.avif","first-evening-ccc79b07a7.avif","first-morning-d9ac50ad76.avif","first-night-ea67ad8a80.avif","ganesha-3b7e0dda1a.webp","hours-cloudy-2048-2445f795aa.webp","hours-cloudy-4096-9e89764380.webp","hours-evening-2048-d8afd9b38e.webp","hours-evening-4096-dda38cdb2f.webp","hours-lamps-diwali-e49389d5f6.avif","hours-lamps-night-3168baa8b1.avif","hours-moon-6e0bd64701.webp","hours-morning-2048-a31c09c7f7.webp","hours-morning-4096-9e0996e201.webp","hours-night-2048-e48c459ae3.webp","hours-night-4096-3d002fae38.webp","hours-rain-2048-aab6ccc861.webp","hours-rain-4096-01de44bd84.webp","hours-sky-5fa1bc375a.avif","hours-sun-day-37f813e556.avif","hours-sun-evening-fd3c715d7a.avif","hours-sun-morning-94ca06e807.avif","people-3d7dae6318.js","principal-66222b91de.js","saraswati-280d116202.webp","sky-day-2048-48f7bf36cc.webp","sky-day-4096-38a8019733.webp","sound-maker-0f71ace7f1.js","sports-007a2332be3c.js","talk-en-af53dc120c.json","talk-hi-e2ecc77809.json","three-a348a76402b2.js","v-e78fa0f575/assembly-anthem.m4a","v-e78fa0f575/assembly-prayer.m4a","v-e78fa0f575/bodhi.webp","v-e78fa0f575/clerk.webp","v-e78fa0f575/cloth-fabric-256.webp","v-e78fa0f575/cloth-fabric-512.webp","v-e78fa0f575/cloth-fine.bin","v-e78fa0f575/cloth-her-fine.js","v-e78fa0f575/computers.webp","v-e78fa0f575/cricket-leather.webp","v-e78fa0f575/cricket-pitch.webp","v-e78fa0f575/cricket-quilt.webp","v-e78fa0f575/cricket-willow.webp","v-e78fa0f575/east.webp","v-e78fa0f575/faces-1280.webp","v-e78fa0f575/faces-1920.webp","v-e78fa0f575/faces-256.webp","v-e78fa0f575/faces-384.webp","v-e78fa0f575/faces-prin-1024.webp","v-e78fa0f575/faces-prin-512.webp","v-e78fa0f575/faces-staff-160.webp","v-e78fa0f575/faces-staff-320.webp","v-e78fa0f575/faces-staff-640.webp","v-e78fa0f575/faces-staff-far-160.webp","v-e78fa0f575/faces-staff-far-320.webp","v-e78fa0f575/ganesha.webp","v-e78fa0f575/garden-cut-1024.webp","v-e78fa0f575/garden-cut-2048.webp","v-e78fa0f575/garden-cut-4096.webp","v-e78fa0f575/garden-hills.webp","v-e78fa0f575/garden-land-256.webp","v-e78fa0f575/garden-land-512.webp","v-e78fa0f575/garden-leaf-1024.webp","v-e78fa0f575/garden-leaf-2048.webp","v-e78fa0f575/garden-leaf-4096.webp","v-e78fa0f575/garden-life-1536.webp","v-e78fa0f575/garden-life-384.webp","v-e78fa0f575/garden-life-768.webp","v-e78fa0f575/garden-live.js","v-e78fa0f575/garden-trees-128.webp","v-e78fa0f575/garden-trees-192.webp","v-e78fa0f575/gateClass.webp","v-e78fa0f575/hair-groom.js","v-e78fa0f575/hair-more.js","v-e78fa0f575/library.webp","v-e78fa0f575/littleWords.webp","v-e78fa0f575/moon.webp","v-e78fa0f575/newBiology.webp","v-e78fa0f575/newCalculus.webp","v-e78fa0f575/newEconomics.webp","v-e78fa0f575/newElements.webp","v-e78fa0f575/newFractions.webp","v-e78fa0f575/newGeometry.webp","v-e78fa0f575/newGrammar.webp","v-e78fa0f575/newHistory.webp","v-e78fa0f575/newMotion.webp","v-e78fa0f575/newOptics.webp","v-e78fa0f575/newPlants.webp","v-e78fa0f575/newRivers.webp","v-e78fa0f575/nurseryIn.webp","v-e78fa0f575/office.webp","v-e78fa0f575/oldHindi.webp","v-e78fa0f575/oldMaps.webp","v-e78fa0f575/oldMath.webp","v-e78fa0f575/oldMeasure.webp","v-e78fa0f575/oldNature.webp","v-e78fa0f575/oldNumbers.webp","v-e78fa0f575/oldReading.webp","v-e78fa0f575/oldShapes.webp","v-e78fa0f575/oldTime.webp","v-e78fa0f575/oldWater.webp","v-e78fa0f575/passage.webp","v-e78fa0f575/physics.webp","v-e78fa0f575/playClass.webp","v-e78fa0f575/principal.webp","v-e78fa0f575/relief.webp","v-e78fa0f575/rooms-light-day.webp","v-e78fa0f575/rooms-light-more.webp","v-e78fa0f575/rooms-light.json","v-e78fa0f575/score-break.m4a","v-e78fa0f575/score-dawn.m4a","v-e78fa0f575/score-festival.m4a","v-e78fa0f575/score-gold.m4a","v-e78fa0f575/score-match.m4a","v-e78fa0f575/score-mist.m4a","v-e78fa0f575/score-overcast.m4a","v-e78fa0f575/score-rain.m4a","v-e78fa0f575/score-rainlight.m4a","v-e78fa0f575/score-stars.m4a","v-e78fa0f575/score-sun.m4a","v-e78fa0f575/score-trail.m4a","v-e78fa0f575/senior.webp","v-e78fa0f575/skins-1024.webp","v-e78fa0f575/skins-512.webp","v-e78fa0f575/skins-soft.webp","v-e78fa0f575/smart.webp","v-e78fa0f575/smartChem.webp","v-e78fa0f575/smartMath.webp","v-e78fa0f575/sports.webp","v-e78fa0f575/staff-banner.webp","v-e78fa0f575/staff-people.js","v-e78fa0f575/staff-shape.bin","v-e78fa0f575/staff-shape.js","v-e78fa0f575/staff.webp","v-e78fa0f575/steps.json","v-e78fa0f575/stone-high.webp","v-e78fa0f575/stone-skins.avif","v-e78fa0f575/stone-skins.webp","v-e78fa0f575/teachers.webp","v-e78fa0f575/upperAlgebra.webp","v-e78fa0f575/upperAngles.webp","v-e78fa0f575/upperCells.webp","v-e78fa0f575/upperCircuits.webp","v-e78fa0f575/upperCivics.webp","v-e78fa0f575/upperClimate.webp","v-e78fa0f575/upperData.webp","v-e78fa0f575/upperHindi.webp","v-e78fa0f575/upperIntegers.webp","v-e78fa0f575/upperPoetry.webp","v-e78fa0f575/wheels-bus.bin","v-e78fa0f575/wheels-cycles.bin","v-e78fa0f575/wheels-dogs.bin","v-e78fa0f575/wheels-live.js"];
const folder=new URL('../assets/tour/',self.location).href;
const fixed=url=>url.startsWith(folder)&&/^(v-[0-9a-f]{10}\/[\w.-]+|[\w-]+-[0-9a-f]{10,12}\.\w+)$/.test(url.slice(folder.length));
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
