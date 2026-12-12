let FH=null,FH_PENDING=null,FW_T=null,FW_BUSY=false,FW_AGAIN=false;
const fullData=()=>{syncDB();return Object.assign({},DB,{diceSets:DSETS,app:'jdr-combat',exportedAt:new Date().toISOString()})};
async function linkFile(){if(!window.showSaveFilePicker){alert("Ce navigateur ne permet pas d'écrire un fichier automatiquement (utilise Chrome ou Edge sur ordinateur/Android). Utilise « Exporter » à la place.");return}
 try{FH=await showSaveFilePicker({suggestedName:'combat_jdr.json',types:[{description:'Sauvegarde JDR',accept:{'application/json':['.json']}}]});FH_PENDING=null;try{await idbSet('fh',FH)}catch(e){}await fileWrite();openBackups()}catch(e){}}
async function fileRestore(){try{const h=await idbGet('fh');if(!h)return;const p=await h.queryPermission({mode:'readwrite'});if(p=='granted')FH=h;else FH_PENDING=h}catch(e){}}
async function fileReconnect(){try{if(FH_PENDING&&await FH_PENDING.requestPermission({mode:'readwrite'})=='granted'){FH=FH_PENDING;FH_PENDING=null;await fileWrite()}}catch(e){}openBackups()}
function fileUnlink(){FH=null;FH_PENDING=null;idbSet('fh',null).catch(()=>{});openBackups()}
function fileWriteSoon(){if(!FH)return;clearTimeout(FW_T);FW_T=setTimeout(fileWrite,4000)}
async function fileWrite(){if(!FH)return;clearTimeout(FW_T);FW_T=null;if(FW_BUSY){FW_AGAIN=true;return}FW_BUSY=true;
 try{const w=await FH.createWritable();await w.write(JSON.stringify(fullData()));await w.close();const sv=$('#sv');if(sv&&!/⚠/.test(sv.textContent))sv.textContent+=' · fichier ✔'}catch(e){const sv=$('#sv');if(sv)sv.textContent='⚠ écriture du fichier lié impossible (reconnecte-le dans Menu → Sauvegardes)';FH_PENDING=FH;FH=null}
 FW_BUSY=false;if(FW_AGAIN){FW_AGAIN=false;fileWrite()}}
/* --- écran Sauvegardes --- */
async function openBackups(){let a=[];try{a=(await idbGet('snaps'))||[]}catch(e){}
 let last=0;try{last=+localStorage.getItem('jdr_last_export')||0}catch(e){}
 const nm=s=>{try{return JSON.parse(s.js).characters.map(c=>esc(c.label||'Personnage')).join(', ')}catch(e){return'⚠ illisible (téléchargeable)'}},
 fl=FH?`<p class="muted">✔ Fichier lié : chaque modification est aussi écrite dans ton fichier (toutes les ~4 s).</p><button class="sm d" onclick="fileUnlink()">Délier</button>`:FH_PENDING?`<p class="muted">Fichier lié, mais le navigateur demande de confirmer l’accès.</p><button class="sm p" onclick="fileReconnect()">Reconnecter le fichier</button>`:window.showSaveFilePicker?`<p class="muted">Lie un fichier (ex. dans Drive/Documents) : il sera mis à jour automatiquement.</p><button class="sm p" onclick="linkFile()">🔗 Lier un fichier</button>`:`<p class="muted">Fichier automatique non disponible sur ce navigateur : exporte régulièrement.</p>`;
 $('#mb').innerHTML=`<h3>🛟 Sauvegardes</h3><p class="muted">Tes fiches sont enregistrées dans le navigateur et copiées automatiquement (jusqu’à 12 points de restauration). Un export reste la meilleure protection.</p>
 <div class="fg"><button class="p" onclick="exp();openBackups()">💾 Exporter maintenant</button><button onclick="snapNow()">📸 Créer un point</button></div>
 <p class="muted" style="margin:6px 0">Dernier export : ${last?new Date(last).toLocaleString('fr-FR'):'jamais'}</p>
 <div class="sub">Fichier automatique</div>${fl}
 <div class="sub">Points de restauration</div>${a.length?a.map((s,i)=>`<div class="chip"><span><b>${new Date(s.t).toLocaleString('fr-FR')}</b> · ${esc(s.label)}<br><small class="muted">${nm(s)} · ${Math.round(s.js.length/1024)} Ko</small></span><span style="display:flex;gap:6px"><button class="sm" onclick="bkRestore(${i})">Restaurer</button><button class="sm" onclick="bkDl(${i})">⬇</button></span></div>`).join(''):'<p class="muted">Aucun point pour l’instant.</p>'}
 <button style="width:100%;margin-top:10px" onclick="closeM()">Fermer</button>`;$('#modal').style.display='flex'}
async function snapNow(){syncDB();flush();await snapAdd(JSON.stringify(DB),'Manuel',true);openBackups()}
async function bkRestore(i){const a=(await idbGet('snaps'))||[],s=a[i];if(!s)return;let r;try{r=JSON.parse(s.js);if(!Array.isArray(r.characters)||!r.characters.length)throw 0}catch(e){alert('Ce point est illisible : utilise ⬇ pour le télécharger.');return}
 if(!confirm('Restaurer le point du '+new Date(s.t).toLocaleString('fr-FR')+' ?\nL’état actuel est sauvegardé juste avant.'))return;
 syncDB();await snapAdd(JSON.stringify(DB),'Avant restauration',true);applyData(r);closeM()}
async function bkDl(i){const a=(await idbGet('snaps'))||[],s=a[i];if(!s)return;dl(s.js,'point_'+new Date(s.t).toLocaleString('sv').slice(0,16).replace(/[: ]/g,'-')+'.json')}
function dl(txt,name){const u=URL.createObjectURL(new Blob([txt],{type:'application/json'})),a=document.createElement('a');a.href=u;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),4000)}


try{navigator.storage&&navigator.storage.persist&&navigator.storage.persist()}catch(e){}
persist();
function exp(){dl(JSON.stringify(fullData(),null,1),'fiches_perso_'+new Date().toLocaleString('sv').slice(0,16).replace(/[: ]/g,'-')+'.json');try{localStorage.setItem('jdr_last_export',Date.now())}catch(e){}const b=$('#bkr');if(b)b.remove()}
function imp(f){if(!f)return;const inp=$('#f');const r=new FileReader();r.onload=async()=>{try{const data=JSON.parse(r.result);if(!data||!Array.isArray(data.characters)||!data.characters.length)throw Error('format');
  if(!confirm('Importer « '+f.name+' » ?\n'+data.characters.length+' fiche(s) : '+data.characters.map(c=>c.label||'Personnage').join(', ')+'\n\nTes fiches actuelles sont sauvegardées juste avant (Menu → Sauvegardes).'))return;
  syncDB();flush();await snapAdd(JSON.stringify(DB),'Avant import',true);dsImport(data);applyData(data)}catch(e){alert('Fichier invalide ou ancien format. Importe un fichier fiches_perso_….json exporté depuis l’app.')}finally{if(inp)inp.value=''}};r.readAsText(f)}
