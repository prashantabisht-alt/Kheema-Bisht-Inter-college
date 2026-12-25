// Keeps the 3D tour's own files on this device, so the next visit opens fast.
// Only the tour page uses it (see its scope in release.py). It keeps files whose
// name carries a fingerprint of their content, and the page's fonts. It never
// keeps a page: a new release brings new file names, and those are fetched.
// To switch it off for everybody, publish this file with only:
//   self.addEventListener('activate',e=>e.waitUntil(caches.delete('kbic-tour').then(()=>registration.unregister())))
const KEEP='kbic-tour',FILES=["activities-ea44f8bce398.js","bodhi-19c1f80bdb.webp","campus-039b3350244d.js","face-3dbfd243e2.webp","first-day-eb34779669.avif","first-evening-ccc79b07a7.avif","first-morning-d9ac50ad76.avif","first-night-ea67ad8a80.avif","ganesha-3b7e0dda1a.webp","hours-cloudy-2048-2445f795aa.webp","hours-cloudy-4096-9e89764380.webp","hours-evening-2048-d8afd9b38e.webp","hours-evening-4096-dda38cdb2f.webp","hours-lamps-diwali-e49389d5f6.avif","hours-lamps-night-3168baa8b1.avif","hours-moon-6e0bd64701.webp","hours-morning-2048-a31c09c7f7.webp","hours-morning-4096-9e0996e201.webp","hours-night-2048-e48c459ae3.webp","hours-night-4096-3d002fae38.webp","hours-rain-2048-aab6ccc861.webp","hours-rain-4096-01de44bd84.webp","hours-sky-5fa1bc375a.avif","hours-sun-day-37f813e556.avif","hours-sun-evening-fd3c715d7a.avif","hours-sun-morning-94ca06e807.avif","people-3d7dae6318.js","principal-66222b91de.js","saraswati-280d116202.webp","sky-day-2048-48f7bf36cc.webp","sky-day-4096-38a8019733.webp","sound-maker-0f71ace7f1.js","sports-80cf2d8146ca.js","talk-en-af53dc120c.json","talk-hi-e2ecc77809.json","three-a348a76402b2.js","v-1b6a0f6787/assembly-anthem.m4a","v-1b6a0f6787/assembly-prayer.m4a","v-1b6a0f6787/bodhi.webp","v-1b6a0f6787/clerk.webp","v-1b6a0f6787/cloth-fabric-256.webp","v-1b6a0f6787/cloth-fabric-512.webp","v-1b6a0f6787/cloth-fine.bin","v-1b6a0f6787/cloth-her-fine.js","v-1b6a0f6787/computers.webp","v-1b6a0f6787/cricket-leather.webp","v-1b6a0f6787/cricket-pitch.webp","v-1b6a0f6787/cricket-quilt.webp","v-1b6a0f6787/cricket-willow.webp","v-1b6a0f6787/east.webp","v-1b6a0f6787/faces-1280.webp","v-1b6a0f6787/faces-1920.webp","v-1b6a0f6787/faces-256.webp","v-1b6a0f6787/faces-384.webp","v-1b6a0f6787/faces-prin-1024.webp","v-1b6a0f6787/faces-prin-512.webp","v-1b6a0f6787/faces-staff-160.webp","v-1b6a0f6787/faces-staff-320.webp","v-1b6a0f6787/faces-staff-640.webp","v-1b6a0f6787/faces-staff-far-160.webp","v-1b6a0f6787/faces-staff-far-320.webp","v-1b6a0f6787/ganesha.webp","v-1b6a0f6787/garden-cut-1024.webp","v-1b6a0f6787/garden-cut-2048.webp","v-1b6a0f6787/garden-cut-4096.webp","v-1b6a0f6787/garden-hills.webp","v-1b6a0f6787/garden-land-256.webp","v-1b6a0f6787/garden-land-512.webp","v-1b6a0f6787/garden-leaf-1024.webp","v-1b6a0f6787/garden-leaf-2048.webp","v-1b6a0f6787/garden-leaf-4096.webp","v-1b6a0f6787/garden-life-1536.webp","v-1b6a0f6787/garden-life-384.webp","v-1b6a0f6787/garden-life-768.webp","v-1b6a0f6787/garden-live.js","v-1b6a0f6787/garden-trees-128.webp","v-1b6a0f6787/garden-trees-192.webp","v-1b6a0f6787/gateClass.webp","v-1b6a0f6787/hair-groom.js","v-1b6a0f6787/hair-more.js","v-1b6a0f6787/library.webp","v-1b6a0f6787/littleWords.webp","v-1b6a0f6787/moon.webp","v-1b6a0f6787/newBiology.webp","v-1b6a0f6787/newCalculus.webp","v-1b6a0f6787/newEconomics.webp","v-1b6a0f6787/newElements.webp","v-1b6a0f6787/newFractions.webp","v-1b6a0f6787/newGeometry.webp","v-1b6a0f6787/newGrammar.webp","v-1b6a0f6787/newHistory.webp","v-1b6a0f6787/newMotion.webp","v-1b6a0f6787/newOptics.webp","v-1b6a0f6787/newPlants.webp","v-1b6a0f6787/newRivers.webp","v-1b6a0f6787/nurseryIn.webp","v-1b6a0f6787/office.webp","v-1b6a0f6787/oldHindi.webp","v-1b6a0f6787/oldMaps.webp","v-1b6a0f6787/oldMath.webp","v-1b6a0f6787/oldMeasure.webp","v-1b6a0f6787/oldNature.webp","v-1b6a0f6787/oldNumbers.webp","v-1b6a0f6787/oldReading.webp","v-1b6a0f6787/oldShapes.webp","v-1b6a0f6787/oldTime.webp","v-1b6a0f6787/oldWater.webp","v-1b6a0f6787/passage.webp","v-1b6a0f6787/physics.webp","v-1b6a0f6787/playClass.webp","v-1b6a0f6787/principal.webp","v-1b6a0f6787/relief.webp","v-1b6a0f6787/rooms-light-day.webp","v-1b6a0f6787/rooms-light-more.webp","v-1b6a0f6787/rooms-light.json","v-1b6a0f6787/score-break.m4a","v-1b6a0f6787/score-dawn.m4a","v-1b6a0f6787/score-festival.m4a","v-1b6a0f6787/score-gold.m4a","v-1b6a0f6787/score-match.m4a","v-1b6a0f6787/score-mist.m4a","v-1b6a0f6787/score-overcast.m4a","v-1b6a0f6787/score-rain.m4a","v-1b6a0f6787/score-rainlight.m4a","v-1b6a0f6787/score-stars.m4a","v-1b6a0f6787/score-sun.m4a","v-1b6a0f6787/score-trail.m4a","v-1b6a0f6787/senior.webp","v-1b6a0f6787/skins-1024.webp","v-1b6a0f6787/skins-512.webp","v-1b6a0f6787/skins-soft.webp","v-1b6a0f6787/smart.webp","v-1b6a0f6787/smartChem.webp","v-1b6a0f6787/smartMath.webp","v-1b6a0f6787/sports.webp","v-1b6a0f6787/staff-banner.webp","v-1b6a0f6787/staff-people.js","v-1b6a0f6787/staff-shape.bin","v-1b6a0f6787/staff-shape.js","v-1b6a0f6787/staff.webp","v-1b6a0f6787/steps.json","v-1b6a0f6787/stone-high.webp","v-1b6a0f6787/stone-skins.avif","v-1b6a0f6787/stone-skins.webp","v-1b6a0f6787/teachers.webp","v-1b6a0f6787/upperAlgebra.webp","v-1b6a0f6787/upperAngles.webp","v-1b6a0f6787/upperCells.webp","v-1b6a0f6787/upperCircuits.webp","v-1b6a0f6787/upperCivics.webp","v-1b6a0f6787/upperClimate.webp","v-1b6a0f6787/upperData.webp","v-1b6a0f6787/upperHindi.webp","v-1b6a0f6787/upperIntegers.webp","v-1b6a0f6787/upperPoetry.webp","v-1b6a0f6787/wheels-bus.bin","v-1b6a0f6787/wheels-cycles.bin","v-1b6a0f6787/wheels-dogs.bin","v-1b6a0f6787/wheels-live.js"];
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
