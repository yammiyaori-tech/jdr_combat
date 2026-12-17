/* ===== Fiches en ligne (dépôt GitHub des fiches, réglé dans ghconf.js) + connexion admin (paliers) ===== */
const GH_K='jdr_gh',GH_M='jdr_gh_meta',GH_A='jdr_gh_auto';let GHL=[],GHBUSY=false,GHC={},GHT=null;
const ghJ=(k,d)=>{try{return Object.assign(d,JSON.parse(localStorage.getItem(k)||'{}'))}catch(e){return d}};
/* connexion « admin » (publication des paliers) : dépôt de l'appli + jeton saisi dans le mode Admin */
const ghCfg=()=>{const c=ghJ(GH_K,{o:'',r:'',b:'main',tok:''});
 if(!c.o&&/\.github\.io$/.test(location.hostname)){c.o=location.hostname.split('.')[0];c.r=location.pathname.split('/')[1]||c.o+'.github.io'}return c};
/* dépôt des fiches : codé dans js/ghconf.js, jeton encodé (inversé + base64) */
const ghTokF=()=>{try{return GHF.k?atob(GHF.k).split('').reverse().join(''):''}catch(e){return ''}};
const ghEncTok=t=>btoa(String(t).trim().split('').reverse().join(''));
const ghFReady=()=>!!(GHF.o&&GHF.r&&GHF.k);
const ghMeta=()=>ghJ(GH_M,{}),ghMetaSet=m=>{try{localStorage.setItem(GH_M,JSON.stringify(m))}catch(e){}};
const b64e=s=>{const u=new TextEncoder().encode(s);let r='';for(let i=0;i<u.length;i+=0x8000)r+=String.fromCharCode.apply(null,u.subarray(i,i+0x8000));return btoa(r)};
const slug=s=>String(s||'fiche').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-zA-Z0-9]+/g,'-').replace(/^-|-$/g,'').toLowerCase()||'fiche';
const hash=s=>{let h=5381;for(let i=0;i<s.length;i++)h=((h<<5)+h+s.charCodeAt(i))|0;return String(h)};
const ghAuto=()=>{try{return localStorage.getItem(GH_A)!=='0'}catch(e){return true}};
async function ghReq(path,o){o=o||{};const c=o.f?{o:GHF.o,r:GHF.r,tok:ghTokF()}:ghCfg(),h={Accept:o.raw?'application/vnd.github.raw+json':'application/vnd.github+json'};if(c.tok)h.Authorization='Bearer '+c.tok;
 const r=await fetch('https://api.github.com/repos/'+c.o+'/'+c.r+path,{method:o.method||'GET',headers:h,body:o.body?JSON.stringify(o.body):undefined,cache:'no-store'});
 if(!r.ok){const e=new Error(r.status==401?'Jeton refusé (401).':r.status==403?'Accès refusé (403) : droits insuffisants ou limite d’appels atteinte.':r.status==404?'Introuvable (404) : dépôt, dossier ou jeton incorrect.':'Erreur GitHub '+r.status);e.status=r.status;throw e}
 return o.raw?r.text():r.json()}
const ghMsg=(t,ok)=>{const e=$('#ghm');if(e)e.innerHTML=`<span class="${ok===false?'neg':ok?'pos':'muted'}">${t}</span>`};
const encP=p=>p.split('/').map(encodeURIComponent).join('/');

/* ---------- Fiches en ligne ---------- */
function openShare(){const ok=ghFReady();
 $('#mb').innerHTML=`<h3>☁️ Fiches en ligne</h3>
 ${ok?'':'<p class="neg" style="font-size:13px">Le partage n’est pas encore configuré (fichier js/ghconf.js).</p>'}
 <div class="two"><button class="p" onclick="ghPush(false)" ${ok?'':'disabled'}>⬆ Envoyer ma fiche</button><button onclick="ghPush(true)" ${ok?'':'disabled'}>⬆ Envoyer toutes</button></div>
 <label class="ck"><input type="checkbox" ${ghAuto()?'checked':''} onchange="try{localStorage.setItem(GH_A,this.checked?'1':'0')}catch(e){}">Envoi automatique de la fiche active après chaque modification</label>
 <p id="ghm" style="margin:8px 0;font-size:13px"></p>
 <section class="set"><h4><span>⬇</span>Importer un personnage</h4><div id="ghl"><p class="muted" style="margin:0">Chargement…</p></div></section>
 <p class="muted" style="font-size:11px;text-align:center;margin:6px 0">Config : ${esc(GHF.o||'?')}/${esc(GHF.r||'?')} · jeton ${ghTokF()?'lu ('+ghTokF().length+' car.)':'ABSENT ou illisible'} · ${APP_VER}</p>
 <button class="p" style="width:100%;margin-top:6px" onclick="closeM()">Fermer</button>`;$('#modal').style.display='flex';
 const x=DB.characters.find(k=>k.id==DB.activeId);if(x&&GHC[x.id])ghMsg('⚠ La version en ligne de « '+esc(x.label)+' » a changé : l’envoi automatique est suspendu. « Envoyer ma fiche » te propose d’écraser, ou importe-la ci-dessous.',false);
 if(ok)ghPull()}
const ghPath=x=>(GHF.dir?GHF.dir+'/':'')+slug(x.label)+'-'+slug(x.id).slice(-8)+'.json';
const ghChar=x=>Object.assign({id:x.id,label:x.label},JSON.parse(JSON.stringify(charOnly(x))));
const ghPayload=x=>JSON.stringify({app:'jdr-combat',type:'fiche',v:1,savedAt:new Date().toISOString(),character:ghChar(x)},null,1);
async function ghPut(x,M,confirmOverwrite){const m=M[x.id]||{},path=m.path||ghPath(x),url='/contents/'+encP(path),body={message:'Fiche '+x.label,content:b64e(ghPayload(x)),branch:GHF.b||'main'};
 if(m.sha)body.sha=m.sha;let r;
 try{r=await ghReq(url,{f:1,method:'PUT',body})}catch(e){if(e.status!=409&&e.status!=422)throw e;
  let cur=null;try{cur=await ghReq(url+'?ref='+encodeURIComponent(GHF.b||'main'),{f:1})}catch(_){}
  if(!cur)throw e;if(!confirmOverwrite)return 'conflict';
  if(!confirm('« '+x.label+' » existe déjà en ligne et a pu être modifié depuis un autre appareil.\nÉcraser la version en ligne ?'))return 'skip';
  body.sha=cur.sha;r=await ghReq(url,{f:1,method:'PUT',body})}
 M[x.id]={path,sha:r.content.sha,h:hash(JSON.stringify(ghChar(x)))};ghMetaSet(M);delete GHC[x.id];try{localStorage.setItem('jdr_last_export',Date.now())}catch(e){}return 'ok'}
async function ghPush(all){if(GHBUSY)return;if(!ghFReady()){ghMsg('Partage non configuré.',false);return}
 if(!$('#ghm'))openShare();syncDB();const L=all?DB.characters:DB.characters.filter(x=>x.id==DB.activeId),M=ghMeta();GHBUSY=true;let n=0;
 try{for(const x of L){ghMsg('Envoi de '+esc(x.label)+'…');if(await ghPut(x,M,true)=='ok')n++}
  ghPull(true);ghMsg(n+' fiche(s) envoyée(s) ✔',true)}catch(e){ghMsg(esc(e.message),false)}GHBUSY=false}
async function ghPull(quiet){if(!quiet)ghMsg('Lecture…');
 try{const r=await ghReq('/contents/'+encP(GHF.dir||'')+'?ref='+encodeURIComponent(GHF.b||'main'),{f:1});
  GHL=(Array.isArray(r)?r:[]).filter(f=>f.type=='file'&&/\.json$/i.test(f.name));const M=ghMeta(),mine=Object.values(M).map(m=>m.path);
  const el=$('#ghl');if(el)el.innerHTML=GHL.length?GHL.map((f,i)=>`<div class="chip"><span>${esc(f.name.replace(/-[a-z0-9]{1,8}\.json$/i,'').replace(/\.json$/i,'').replace(/-/g,' '))}${mine.includes(f.path)?' <small class="muted">· sur cet appareil</small>':''}</span><button class="sm" onclick="ghImport(${i})">Importer</button></div>`).join(''):'<p class="muted" style="margin:0">Aucune fiche en ligne pour l’instant.</p>'}
 catch(e){const el=$('#ghl');if(el)el.innerHTML='';if(e.status==404){try{await ghReq('',{f:1});if(el)el.innerHTML='<p class="muted" style="margin:0">Aucune fiche en ligne pour l’instant.</p>';return}catch(e2){e=e2}}ghMsg(esc(e.message)+' <small>(dépôt '+esc(GHF.o+'/'+GHF.r)+')</small>',false)}}
async function ghFetch(path){const t=await ghReq('/contents/'+encP(path)+'?ref='+encodeURIComponent(GHF.b||'main'),{f:1,raw:true});
 const d=JSON.parse(t);if(!d||d.app!='jdr-combat'||!d.character)throw new Error('Ce fichier n’est pas une fiche valide.');return d.character}
async function ghImport(i){const f=GHL[i];if(!f)return;ghMsg('Téléchargement…');
 try{const ch=await ghFetch(f.path);await ghApply(ch,f.path,f.sha);ghMsg('Fiche « '+esc(ch.label||'?')+' » importée ✔',true)}catch(e){ghMsg(esc(e.message),false)}}
async function ghApply(ch,path,sha,force){syncDB();const M=ghMeta();let id=Object.keys(M).find(k=>M[k].path==path&&DB.characters.some(x=>x.id==k)),upd=false;
 if(id){upd=force||confirm('Tu as déjà cette fiche (« '+(DB.characters.find(x=>x.id==id).label)+' »).\nOK = la mettre à jour avec la version en ligne (une sauvegarde est faite avant)\nAnnuler = l’importer comme nouvelle fiche')}
 try{await snapAdd(JSON.stringify(DB),'Avant import GitHub',true)}catch(e){}
 const cl=charOnly(ch);let item;
 if(upd){const old=DB.characters.find(x=>x.id==id);if(!cl.fiche.photo&&old.fiche&&old.fiche.photo)cl.fiche.photo=old.fiche.photo;item=Object.assign({id,label:ch.label||old.label},cl);DB.characters=DB.characters.map(x=>x.id==id?item:x)}
 else{id='perso-'+Date.now();item=Object.assign({id,label:ch.label||'Fiche importée'},cl);DB.characters.push(item)}
 M[id]={path,sha,h:hash(JSON.stringify(ghChar(item)))};ghMetaSet(M);delete GHC[id];DB.activeId=id;S=Object.assign(seed(),charOnly(item),freshRuntime());resetCombat();save();profileUI()}

/* ---------- Envoi automatique de la fiche active (après 20 s sans modification) ---------- */
async function ghAutoRun(){if(!ghAuto()||!ghFReady()||GHBUSY||document.getElementById('welcome-screen'))return;syncDB();
 const x=DB.characters.find(k=>k.id==DB.activeId),M=ghMeta(),m=x&&M[x.id];if(!x||!m||!m.sha||GHC[x.id])return;if(m.h==hash(JSON.stringify(ghChar(x))))return;
 GHBUSY=true;try{const r=await ghPut(x,M,false);if(r=='conflict'){GHC[x.id]=1;const sv=$('#sv');if(sv)sv.textContent='⚠ fiche en ligne modifiée ailleurs'}else if(r=='ok'){const sv=$('#sv');if(sv)sv.textContent='☁ fiche envoyée '+new Date().toLocaleTimeString('fr-FR',{hour:'2-digit',minute:'2-digit'})}}catch(e){}GHBUSY=false}
function ghAutoSched(){if(!ghAuto()||!ghFReady())return;clearTimeout(GHT);GHT=setTimeout(ghAutoRun,20000)}
(function(){const p=window.persist;window.persist=function(){const r=p.apply(this,arguments);ghAutoSched();return r};
 document.addEventListener('visibilitychange',()=>{if(document.hidden){clearTimeout(GHT);ghAutoRun()}else ghCheckRemote()})})();
/* Au démarrage / retour sur l'appli : une version plus récente de la fiche active est-elle en ligne (autre appareil) ? */
let GHCK=0;
async function ghCheckRemote(){if(!ghFReady()||GHBUSY||Date.now()-GHCK<60000||document.getElementById('welcome-screen'))return;GHCK=Date.now();syncDB();
 const x=DB.characters.find(k=>k.id==DB.activeId),M=ghMeta(),m=x&&M[x.id];if(!x||!m||!m.sha)return;
 try{const cur=await ghReq('/contents/'+encP(m.path)+'?ref='+encodeURIComponent(GHF.b||'main'),{f:1});if(cur.sha==m.sha)return;
  if(m.h==hash(JSON.stringify(ghChar(x)))){if(confirm('Une version plus récente de « '+x.label+' » est en ligne (modifiée sur un autre appareil ?).\nLa charger maintenant ?')){const ch=await ghFetch(m.path);await ghApply(ch,m.path,cur.sha,true)}}
  else{GHC[x.id]=1;alert('« '+x.label+' » a été modifiée ici ET en ligne. Ouvre Paramètres → Fiches en ligne pour choisir (importer ou écraser).')}}catch(e){}}
(function(){const t=setInterval(()=>{if(typeof BOOTED!='undefined'&&!BOOTED)return;clearInterval(t);setTimeout(ghCheckRemote,2500)},400)})();

/* ---------- Connexion admin (publication des paliers) : réglages affichés dans le mode Admin ---------- */
function ghAdminUI(){const c=ghCfg();return `<section class="set"><h4><span>🔌</span>Connexion GitHub (admin)</h4>
 <p class="muted" style="font-size:12px;margin:0 0 6px">Dépôt de l’APPLI et ton jeton, pour publier les paliers. Reste sur cet appareil.</p>
 <div class="two"><div><label>Compte</label><input id="gh_o" value="${esc(c.o)}" autocapitalize="off"></div><div><label>Dépôt de l’appli</label><input id="gh_r" value="${esc(c.r)}" autocapitalize="off"></div></div>
 <div class="two"><div><label>Branche</label><input id="gh_b" value="${esc(c.b)}" autocapitalize="off"></div><div><label>Jeton (admin)</label><input id="gh_t" type="password" value="${esc(c.tok)}" autocomplete="off" autocapitalize="off"></div></div>
 <div class="two"><button onclick="ghSaveCfg(true)">💾 Enregistrer</button><button onclick="ghTest()">🔌 Tester</button></div>
 <label>Jeton des joueurs (dépôt des fiches) → code à coller dans <code>js/ghconf.js</code></label><input id="gh_pt" type="password" autocomplete="off" autocapitalize="off" placeholder="github_pat_…" oninput="$('#gh_enc').textContent=this.value.trim()?ghEncTok(this.value):''">
 <p style="font-size:12px;word-break:break-all;user-select:all" id="gh_enc" class="muted"></p><p id="ghm" style="margin:6px 0 0;font-size:13px"></p></section>`}
function ghSaveCfg(say){const g=i=>($('#'+i)?.value||'').trim(),c={o:g('gh_o'),r:g('gh_r'),b:g('gh_b')||'main',tok:g('gh_t')};
 try{localStorage.setItem(GH_K,JSON.stringify(c))}catch(e){}if(say)ghMsg('Réglages enregistrés.',true);return c}
async function ghTest(){ghSaveCfg();ghMsg('Test…');try{const r=await ghReq('');ghMsg('Dépôt trouvé : '+esc(r.full_name)+(r.permissions&&!r.permissions.push?' — ⚠ lecture seule avec ce jeton':''),true)}catch(e){ghMsg(esc(e.message),false)}}
