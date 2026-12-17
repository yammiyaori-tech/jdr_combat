/* Service worker Floruto JDR — hors-ligne + mises à jour automatiques.
   Stratégie : réseau d'abord (les modifications arrivent dès qu'on est en ligne), cache en secours. */
const VERSION='v18';
const CACHE='floruto-jdr-'+VERSION;
const CORE=['./','index.html','style.css','manifest.json','icon-192.png',
 'js/welcome.js','js/morph.js','js/theme.js','js/core.js','js/storage.js','js/combat.js','js/tech.js','js/ui.js','js/fiche.js','js/niveaux.js','js/traps.js','js/menu.js','js/map.js','js/backups.js','js/notes.js','js/statuts.js','js/partie.js','js/ghconf.js','js/share.js','js/paliers.js','js/extras.js','js/dice3d.js','js/dicetex.js','js/diceset.js','js/dicerender.js','js/fx.js','js/music.js','audio/Floruto.mp3','js/diceui.js','js/main.js',
 'images/mokuton-branche.png','images/tanuki-marionnette.gif',
 'images/bg.png','images/parchemin.png','images/spirale.png','images/feuille.png','images/rouleau.png','images/bandeau.png',
 'images/scroll1.png','images/scroll2.png','images/scroll3.png','images/scrollmap1.png','images/scrollmap2.png','images/scrollmap3.png','images/scrollbas1.png','images/scrollbas2.png','images/scrollbas3.png',
 'images/perso.png','images/allie.png','images/ennemi.png','images/clone.png','images/ko.png','images/fiche.png','images/combat.png','images/map.png','images/des.png','images/techniques.png','images/niveaux.png','images/menu.png','images/lapin.png','images/loup.png','images/ours.png','images/oni.png','images/bijuu.png'];
self.addEventListener('install',e=>{
 e.waitUntil((async()=>{const c=await caches.open(CACHE);
  await Promise.all(CORE.map(async u=>{try{const res=await fetch(new Request(u,{cache:'reload'}));if(res.ok&&!/text\/html/.test(res.headers.get('Content-Type')||'')||/index\.html|^\.\/$/.test(u))await c.put(u,res)}catch(e){}}));   // ignore les fichiers absents (et les fausses pages 404 renvoyées en HTML)   // un fichier absent n'empêche pas l'installation
  await self.skipWaiting()})());
});
self.addEventListener('activate',e=>{
 e.waitUntil((async()=>{for(const k of await caches.keys())if(k.startsWith('floruto-jdr-')&&k!==CACHE)await caches.delete(k);await self.clients.claim()})());
});
/* lecture audio : le navigateur demande des morceaux (Range) ; on les sert depuis le cache pour le hors-ligne */
async function ranged(req,res){const buf=await res.arrayBuffer(),m=/bytes=(\d*)-(\d*)/.exec(req.headers.get('range')||''),size=buf.byteLength;
 const s=m&&m[1]?+m[1]:0,e=Math.min(m&&m[2]?+m[2]:size-1,size-1);
 return new Response(buf.slice(s,e+1),{status:206,headers:{'Content-Type':res.headers.get('Content-Type')||'audio/mpeg','Content-Range':`bytes ${s}-${e}/${size}`,'Content-Length':String(e-s+1)}})}
self.addEventListener('fetch',e=>{
 const r=e.request;if(r.method!=='GET'||new URL(r.url).origin!==location.origin)return;
 if(r.headers.has('range')){e.respondWith((async()=>{const c=await caches.open(CACHE),hit=await c.match(r.url,{ignoreSearch:true});return hit&&!/text\/html/.test(hit.headers.get('Content-Type')||'')?ranged(r,hit):fetch(r)})());return}
 e.respondWith((async()=>{
  const c=await caches.open(CACHE);
  try{const res=await fetch(r,{cache:'no-cache'});if(res&&res.ok&&res.type==='basic')c.put(r,res.clone());return res}
  catch(err){const hit=await c.match(r,{ignoreSearch:true});if(hit)return hit;if(r.mode==='navigate'){const idx=await c.match('index.html');if(idx)return idx}throw err}
 })());
});
