/* ===== Sauvegardes sécurisées (écriture groupée, copies internes, restauration) ===== */
const LSK='jdr_fiches_v1';
let SAVE_T=null,SAVE_MAX=null,DIRTY=false,STALE=false,BOOTED=false,LASTJS='',CORRUPT=null,LAST_SNAP_T=0;
const LOADED=(()=>{let raw=null;try{raw=localStorage.getItem(LSK)}catch(e){}
 if(raw){try{const r=JSON.parse(raw);if(r&&Array.isArray(r.characters)&&r.characters.length)return true;throw 0}catch(e){CORRUPT=raw;try{localStorage.setItem('jdr_corrupt_'+Date.now(),raw)}catch(e2){}}}
 return /^JDR1/.test(window.name)})();
function persist(){lvCalc();S.perso.armure=AB();syncDB();DIRTY=true;const sv=$('#sv');if(sv)sv.textContent='… enregistrement';
 clearTimeout(SAVE_T);SAVE_T=setTimeout(flush,400);if(!SAVE_MAX)SAVE_MAX=setTimeout(flush,2500)}
function flush(){clearTimeout(SAVE_T);clearTimeout(SAVE_MAX);SAVE_T=SAVE_MAX=null;if(!DIRTY||!BOOTED||STALE)return;
 if(!DB.characters||!DB.characters.length)return;let js;try{js=JSON.stringify(DB)}catch(e){return}DIRTY=false;
 let ok=false;try{localStorage.setItem(LSK,js);ok=true}catch(e){}LASTJS=js;
 if(js.length<400000){try{window.name='JDR1'+js}catch(e){}}
 const sv=$('#sv'),hm=()=>new Date().toLocaleTimeString('fr-FR',{hour:'2-digit',minute:'2-digit'});
 idbSet('db',js).then(()=>{if(sv)sv.textContent='✔ fiches sauvegardées '+hm()+(ok?'':' (copie interne)')}).catch(()=>{if(sv)sv.textContent=ok?'✔ fiches sauvegardées '+hm():'⚠ sauvegarde impossible : exporte maintenant !'});
 if(Date.now()-LAST_SNAP_T>9e5)snapAdd(js,'Auto',false);
 fileWriteSoon()}
let SNQ=Promise.resolve();
const snapAdd=(js,label,force)=>SNQ=SNQ.then(async()=>{try{let a=(await idbGet('snaps'))||[];const l=a[0];if(!force&&l&&Date.now()-l.t<9e5)return;if(l&&l.js===js)return;a.unshift({t:Date.now(),label,js});LAST_SNAP_T=Date.now();await idbSet('snaps',a.slice(0,12))}catch(e){}});
['visibilitychange','pagehide','beforeunload'].forEach(ev=>addEventListener(ev,()=>{if(ev!='visibilitychange'||document.visibilityState=='hidden'){flush();if(FH&&FW_T){clearTimeout(FW_T);fileWrite()}}}));
addEventListener('storage',e=>{if(e.key==LSK&&e.newValue&&e.newValue!==LASTJS&&!STALE){STALE=true;try{snapAdd(JSON.stringify(DB),'Avant conflit (autre onglet)',true)}catch(x){}
 $('#warn').insertAdjacentHTML('beforeend','<div class="alr">⚠ Les fiches ont été modifiées dans un autre onglet. Cet onglet n’écrit plus pour ne rien écraser. <button class="sm" onclick="location.reload()">Recharger</button></div>')}});
async function bootStore(){try{
  if(CORRUPT)await snapAdd(CORRUPT,'Données illisibles mises de côté',true);
  const a=(await idbGet('snaps'))||[];if(a[0])LAST_SNAP_T=a[0].t;
  const js=await idbGet('db');let r=null;try{r=js&&JSON.parse(js)}catch(e){}
  if(!LOADED&&r&&Array.isArray(r.characters)&&r.characters.length){
   if(confirm('Des fiches ont été retrouvées dans la sauvegarde interne du navigateur :\n\n'+r.characters.map(c=>'• '+(c.label||'Personnage')).join('\n')+'\n\nLes restaurer ?'))applyData(r);else await snapAdd(js,'Copie interne mise de côté',true)}
 }catch(e){}
 BOOTED=true;flush();fileRestore();backupReminder()}
function backupReminder(){let last=0;try{last=+localStorage.getItem('jdr_last_export')||0;if(!last){last=+localStorage.getItem('jdr_first_seen')||0;if(!last){last=Date.now();localStorage.setItem('jdr_first_seen',last)}}}catch(e){return}
 const d=Math.floor((Date.now()-last)/864e5);if(d>=7&&$('#warn'))$('#warn').insertAdjacentHTML('beforeend',`<div class="alr" id="bkr">☁ Ta fiche n’a pas été envoyée en ligne depuis ${d} jours. <button class="sm" onclick="openShare();ghPush(false)">Envoyer</button> <button class="sm" onclick="this.parentNode.remove()">Plus tard</button></div>`)}
function applyData(data){DB=data;delete DB.app;delete DB.exportedAt;DB.characters=DB.characters.map((x,i)=>Object.assign({id:x.id||'perso-'+(i+1),label:x.label||'Personnage '+(i+1)},charOnly(x)));const x=DB.characters.find(c=>c.id===DB.activeId)||DB.characters[0];DB.activeId=x.id;S=Object.assign(seed(),charOnly(x),freshRuntime());resetCombat();save();profileUI();showView('f')}
function save(){persist();render()}
