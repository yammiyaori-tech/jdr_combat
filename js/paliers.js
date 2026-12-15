/* ===== Bonus de palier (réglés dans le mode Admin, communs à toutes les fiches) ===== */
const PAL=()=>Array.isArray(DB.paliers)?DB.paliers:(DB.paliers=[]);
const PSTATS=STAT.slice(1,13),PCIB=[['vieMax','Vie max'],['chakraMax','Chakra max'],...STAT.slice(1,13),['','Aucun effet chiffré (note)']];
const pName=k=>(PCIB.find(x=>x[0]==k)||[0,k])[1];
function palBonus(v){const r={};PAL().forEach(p=>{if(p.cible&&(+v[p.stat]||0)>=+p.seuil)r[p.cible]=(r[p.cible]||0)+(+p.val||0)});return r}
function palSummary(){const L=PAL();if(!L.length)return '';const B=lvAt(+S.fiche.niveau||S.lv.base0,true);
 return `<h2 style="margin-top:18px">Bonus de palier</h2><div class="muted" style="font-size:13px">${L.map(p=>{const ok=(+B[p.stat]||0)>=+p.seuil;return `<div class="chip"><span>${ok?'✅':'⬜'} ${esc(pName(p.stat))} ≥ <b>${p.seuil}</b> → ${p.cible?`<b>${p.val>0?'+':''}${p.val}</b> ${esc(pName(p.cible))}`:''}${p.txt?` <i>${esc(p.txt)}</i>`:''}</span></div>`}).join('')}</div>`}
function palCommit(){persist();lvCalc();save()}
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
