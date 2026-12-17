/* ===== Bonus de palier (réglés dans le mode Admin, communs à toutes les fiches) ===== */
const PAL=()=>Array.isArray(DB.paliers)?DB.paliers:(DB.paliers=[]);
const PSTATS=STAT.slice(1,13),PCIB=[['vieMax','Vie max'],['chakraMax','Chakra max'],...STAT.slice(1,13),['','Aucun effet chiffré (note)']];
const pName=k=>(PCIB.find(x=>x[0]==k)||[0,k])[1];
function palBonus(v){const r={};PAL().forEach(p=>{if(p.cible&&(+v[p.stat]||0)>=+p.seuil)r[p.cible]=(r[p.cible]||0)+(+p.val||0)});return r}
function palSummary(){const L=PAL();if(!L.length)return '';const B=lvAt(+S.fiche.niveau||S.lv.base0,true);
 return `<h2 style="margin-top:18px">Bonus de palier</h2><div class="muted" style="font-size:13px">${L.map(p=>{const ok=(+B[p.stat]||0)>=+p.seuil;return `<div class="chip"><span>${ok?'✅':'⬜'} ${esc(pName(p.stat))} ≥ <b>${p.seuil}</b> → ${p.cible?`<b>${p.val>0?'+':''}${p.val}</b> ${esc(pName(p.cible))}`:''}${p.txt?` <i>${esc(p.txt)}</i>`:''}</span></div>`}).join('')}</div>`}
function palCommit(){DB.palDirty=true;persist();lvCalc();save()}
let PEDIT=null;
function openAdmin(){const L=PAL(),p=PEDIT!=null?L.find(x=>x.id==PEDIT):null,opt=(a,sel)=>a.map(x=>`<option value="${x[0]}" ${x[0]==sel?'selected':''}>${esc(x[1])}</option>`).join('');
 $('#mb').innerHTML=`<h3>🛠 Mode Admin</h3><p class="muted" style="font-size:12px;margin:0 0 8px">Règles communes à toutes tes fiches. Elles s’appliquent automatiquement aux niveaux (onglet Niveaux) dès qu’un seuil est atteint.</p>
 <section class="set"><h4><span>🏆</span>Bonus de palier (${L.length})</h4>
 ${L.map(x=>`<div class="chip"><span>${esc(pName(x.stat))} ≥ <b>${x.seuil}</b> → ${x.cible?`<b>${x.val>0?'+':''}${x.val}</b> ${esc(pName(x.cible))}`:''}${x.txt?`<br><small class="muted">${esc(x.txt)}</small>`:''}</span><span><button class="sm" onclick="PEDIT='${x.id}';openAdmin()">✎</button> <button class="sm d" onclick="palDel('${x.id}')">✕</button></span></div>`).join('')||'<p class="muted" style="margin:0">Aucun palier pour l’instant.</p>'}
 </section>
 <section class="set"><h4><span>${p?'✎':'＋'}</span>${p?'Modifier le palier':'Nouveau palier'}</h4>
 <div class="two"><div><label>Quand la stat…</label><select id="pa_s">${opt(PSTATS,p?.stat||'shintai')}</select></div><div><label>atteint (≥)</label><input id="pa_t" type="number" inputmode="numeric" value="${p?p.seuil:''}" placeholder="50"></div></div>
 <div class="two"><div><label>On gagne sur…</label><select id="pa_c">${opt(PCIB,p?p.cible:'vieMax')}</select></div><div><label>Bonus (±)</label><input id="pa_v" type="number" inputmode="numeric" value="${p?p.val:''}" placeholder="100"></div></div>
 <label>Note (optionnel)</label><input id="pa_n" value="${esc(p?.txt||'')}" placeholder="ex : débloque une technique">
 <div class="two"><button onclick="PEDIT=null;openAdmin()">${p?'Annuler':'Vider'}</button><button class="p" onclick="palSave()">${p?'Enregistrer':'Ajouter'}</button></div></section>
 <section class="set"><h4><span>☁️</span>Partage avec tous les joueurs</h4><p id="pal_st" class="muted" style="font-size:13px;margin:0 0 8px">${DB.palDirty?'⚠ Modifications <b>non publiées</b> : seuls toi les vois.':(DB.palAt?'✔ Synchronisé avec la version en ligne ('+esc(new Date(DB.palAt).toLocaleString('fr-FR'))+').':'Pas encore publié.')}</p>
 <div class="fg"><button class="p" onclick="palPublish()">⬆ Publier pour tous</button><button onclick="palSync(true)">⬇ Récupérer la version en ligne</button></div><p class="muted" style="font-size:12px;margin:8px 0 0">Les paliers publiés sont lus automatiquement par tous les joueurs à l’ouverture de l’appli (dépôt GitHub réglé dans Partage GitHub, jeton requis seulement pour publier).</p></section>
 ${ghAdminUI()}
 <section class="set"><h4><span>🔁</span>Copier entre appareils / joueurs</h4><div class="fg"><button onclick="palCopy()">📋 Copier les paliers</button><button onclick="palPaste()">📥 Coller des paliers</button></div></section>
 <button class="p" style="width:100%;margin-top:6px" onclick="PEDIT=null;closeM()">Fermer</button>`;$('#modal').style.display='flex'}
function palSave(){const g=i=>$('#'+i).value,seuil=+g('pa_t');if(!g('pa_t')||isNaN(seuil)){alert('Indique le seuil.');return}
 const cible=g('pa_c'),val=+g('pa_v')||0;if(cible&&!val){alert('Indique le bonus.');return}
 const r={id:PEDIT||uid(),stat:g('pa_s'),seuil,cible,val,txt:g('pa_n').trim()},L=PAL();const i=L.findIndex(x=>x.id==r.id);if(i<0)L.push(r);else L[i]=r;
 L.sort((a,b)=>a.stat==b.stat?a.seuil-b.seuil:PSTATS.findIndex(x=>x[0]==a.stat)-PSTATS.findIndex(x=>x[0]==b.stat));PEDIT=null;palCommit();openAdmin()}
function palDel(id){if(!confirm('Supprimer ce palier ?'))return;DB.paliers=PAL().filter(x=>x.id!=id);palCommit();openAdmin()}
function palCopy(){const t='JDRPAL:'+btoa(unescape(encodeURIComponent(JSON.stringify(PAL()))));try{navigator.clipboard.writeText(t);alert('Paliers copiés. Colle-les dans l’appli de l’autre appareil.')}catch(e){prompt('Copie ce code :',t)}}
function palPaste(){const t=prompt('Colle le code des paliers');if(!t)return;try{const a=JSON.parse(decodeURIComponent(escape(atob(t.trim().replace(/^JDRPAL:/,'')))));if(!Array.isArray(a))throw 0;
 if(!confirm(a.length+' palier(s) reçus. Remplacer les paliers actuels ?'))return;DB.paliers=a.map(x=>({id:x.id||uid(),stat:x.stat,seuil:+x.seuil||0,cible:x.cible||'',val:+x.val||0,txt:String(x.txt||'')}));palCommit();openAdmin()}catch(e){alert('Code invalide.')}}

/* ===== Synchronisation : paliers.json à la racine du dépôt GitHub, lu par tous ===== */
const PAL_FILE='paliers.json';
const palMsg=(t,ok)=>{const e=$('#pal_st');if(e)e.innerHTML=`<span class="${ok===false?'neg':ok?'pos':'muted'}">${t}</span>`};
function palParse(t){const d=JSON.parse(t);if(!d||d.app!='jdr-combat'||d.type!='paliers'||!Array.isArray(d.paliers))throw new Error('Fichier de paliers invalide.');return d}
async function palFetch(){const c=ghCfg();
 if(c.o&&c.r){try{return palParse(await ghReq('/contents/'+PAL_FILE+'?ref='+encodeURIComponent(c.b),{raw:true}))}catch(e){if(e.status==404)return null}}
 try{const r=await fetch(PAL_FILE+'?t='+Date.now(),{cache:'no-store'});if(r.ok)return palParse(await r.text())}catch(e){}
 return undefined}
let PALT=0;
async function palSync(manual){if(!manual&&Date.now()-PALT<60000)return;PALT=Date.now();
 const d=await palFetch();if(d===undefined){if(manual)palMsg('Impossible de lire la version en ligne (dépôt non réglé ou hors ligne).',false);return}
 if(d===null){if(manual)palMsg('Aucun fichier '+PAL_FILE+' en ligne : publie-le d’abord.',false);return}
 if(d.updatedAt==DB.palAt&&!manual){return}
 if(DB.palDirty){if(!manual)return;if(!confirm('Tu as des modifications non publiées. Les remplacer par la version en ligne ?'))return}
 DB.paliers=d.paliers.map(x=>({id:x.id||uid(),stat:x.stat,seuil:+x.seuil||0,cible:x.cible||'',val:+x.val||0,txt:String(x.txt||'')}));DB.palAt=d.updatedAt;DB.palDirty=false;
 persist();lvCalc();save();if(manual)openAdmin()}
async function palPublish(){const c=ghCfg();if(!c.o||!c.r||!c.tok){alert('Renseigne d’abord le dépôt et le jeton dans Paramètres → Partage GitHub.');return}
 palMsg('Publication…');try{let cur=null;try{cur=await ghReq('/contents/'+PAL_FILE+'?ref='+encodeURIComponent(c.b))}catch(e){if(e.status!=404)throw e}
  if(cur){let rem=null;try{rem=palParse(await ghReq('/contents/'+PAL_FILE+'?ref='+encodeURIComponent(c.b),{raw:true}))}catch(e){}
   if(rem&&rem.updatedAt!=DB.palAt&&!confirm('La version en ligne a été modifiée depuis ta dernière synchronisation (par toi ou un autre admin).\nL’écraser avec la tienne ?'))return}
  const at=new Date().toISOString(),body={message:'Paliers',content:b64e(JSON.stringify({app:'jdr-combat',type:'paliers',v:1,updatedAt:at,paliers:PAL()},null,1)),branch:c.b};if(cur)body.sha=cur.sha;
  await ghReq('/contents/'+PAL_FILE,{method:'PUT',body});DB.palAt=at;DB.palDirty=false;persist();openAdmin();palMsg('Publié ✔ : tous les joueurs le recevront à l’ouverture de l’appli.',true)}
 catch(e){palMsg(esc(e.message),false)}}
(function(){const t=setInterval(()=>{if(typeof BOOTED!='undefined'&&!BOOTED)return;clearInterval(t);palSync()},400);
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)palSync()})})();
