/* Versioned, integrity-checked offline releases. Never precache stale HTTP responses. */
const PREFIX='wortgarten-pwa:'+self.registration.scope+':';
const BUILD='bd2bc259a93233fd';
const CACHE=PREFIX+BUILD;
const FILES=["./index.html", "./grammar.html", "./style.css", "./app.js", "./core.js", "./i18n.js", "./icons.js", "./reading.js", "./verbs.js", "./manifest.webmanifest", "./manifest.json", "./assets/icon-192.png", "./assets/icon-512.png", "./assets/icon.svg", "./assets/maskable-512.png", "./content/catalog.json", "./content/grammar.json", "./content/reading.json", "./content/verbs.json", "./content/vocabulary.json"];
const HASHES={"./index.html": "7431f1372289e0d5a46f7aeaa727ef3b7547c3b243628b62af76329dd81b4d30", "./grammar.html": "f05c67723f1c2b9edde8bb0134b7965b3eaf561d8350029f2abdfb7b942f5ee4", "./style.css": "95c5c3958b62f17a8c3ac7b838dbb919ba965dc1f3ab52302cccb77926df035b", "./app.js": "0be4263ccb9b6c1da84020bd0cbe9b21c39e041c1487c12909bbb746aa012640", "./core.js": "93bf21495cdc29352c3f0a8f8d4cc0a78a6597be7aefd67add6642875cfb0e7f", "./i18n.js": "718788492c74bb6a77451ff84914cf31a4bd1be270d3b24aa2e4b20a83492310", "./icons.js": "80ee35b330b3b9fff900129cc44fdfef6908659bd010a70a0b2463d0770bf17a", "./reading.js": "7108f79a56d339a94f868ff5b132ed4f1c048e069020b2dc987a249bc8bdfdf6", "./verbs.js": "a61773ba76cc9ed18bfe2c0d46413aafe642bd93353e4df4b36f955533caf16e", "./manifest.webmanifest": "a8873ea5d8760ca8e9cb75ffb1c3434122890afadb122edd330b201914a11522", "./manifest.json": "de635f44ff283bae3054ef6910280c1d4a08fcc58a86ca0d0d9b1eb7b3db26e0", "./assets/icon-192.png": "15996a62306a60c8cec2185bc1bf07b77bd47615190c2cb798c31c2fa7fb675b", "./assets/icon-512.png": "5060d242aab5cb810fd2445074fc4b354e9aa54ce173ee74053277f96eb9d911", "./assets/icon.svg": "275eecd95d3a0e8eb53bd4dea7df1ad829779608703529810d453b24589c6fec", "./assets/maskable-512.png": "5060d242aab5cb810fd2445074fc4b354e9aa54ce173ee74053277f96eb9d911", "./content/catalog.json": "d3ca550f9ea02d697f220c9d98e306cf6c8002ca4cb90c005945ea3de59a608b", "./content/grammar.json": "20bb8a58bb847c855f7448e6b9bd633b9d4e00978d5580026bea4757b4df44df", "./content/reading.json": "3055ac03786d756fb0ada683d7cf4fd87e1caa756518e04eca3c76f32fe090ce", "./content/verbs.json": "0b57379e989856e498a27320a1a9d983cf7fc66a8f313d2a295148d8fdeec4ac", "./content/vocabulary.json": "6be9df7ad23c134ddeb64085969adcc54759d8a9bab16e2f329713a9bb3b1586"};
const resolve=path=>new URL(path,self.registration.scope).href;
const ASSETS=new Set(FILES.map(path=>new URL(resolve(path)).pathname));
async function verifiedResponse(path){
 const url=new URL(resolve(path));url.searchParams.set('__wg_build',BUILD);
 const response=await fetch(new Request(url.href,{cache:'reload',credentials:'same-origin'}));
 if(!response.ok)throw Error('Offline file unavailable: '+path);
 const bytes=await response.clone().arrayBuffer();
 const digest=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),x=>x.toString(16).padStart(2,'0')).join('');
 if(digest!==HASHES[path])throw Error('Offline file does not match release: '+path);
 return response;
}
self.addEventListener('install',event=>{
 event.waitUntil((async()=>{
  const cache=await caches.open(CACHE);
  try{await Promise.all(FILES.map(async path=>cache.put(resolve(path),await verifiedResponse(path))));}
  catch(error){await caches.delete(CACHE);throw error;}
 })());
});
self.addEventListener('activate',event=>{
 event.waitUntil((async()=>{await Promise.all((await caches.keys()).filter(name=>name.startsWith(PREFIX)&&name!==CACHE).map(name=>caches.delete(name)));await self.clients.claim();})());
});
self.addEventListener('message',event=>{if(event.data?.type==='SKIP_WAITING')self.skipWaiting();});
self.addEventListener('fetch',event=>{
 const request=event.request,url=new URL(request.url);
 if(request.method!=='GET'||url.origin!==self.location.origin||!url.href.startsWith(self.registration.scope))return;
 if(request.mode==='navigate'){
  event.respondWith((async()=>{const cache=await caches.open(CACHE),stored=await cache.match(request,{ignoreSearch:true})||await cache.match(resolve('./index.html'));if(stored)return stored;try{const response=await fetch(request);if(response.ok)return response;}catch{}
   return new Response('Offline files are not ready. Please reconnect.',{status:503,headers:{'Content-Type':'text/plain'}});
  })());return;
 }
 if(ASSETS.has(url.pathname))event.respondWith((async()=>{const cache=await caches.open(CACHE),stored=await cache.match(request,{ignoreSearch:true});return stored||fetch(request);})());
});
