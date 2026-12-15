/* ===== Partage de fiches via un dépôt GitHub (API Contents) ===== */
const GH_K='jdr_gh',GH_M='jdr_gh_meta';let GHL=[],GHBUSY=false;
const ghJ=(k,d)=>{try{return Object.assign(d,JSON.parse(localStorage.getItem(k)||'{}'))}catch(e){return d}};
const ghCfg=()=>{const c=ghJ(GH_K,{o:'',r:'',b:'main',dir:'fiches',tok:'',photo:false,notes:false});
 if(!c.o&&/\.github\.io$/.test(location.hostname)){c.o=location.hostname.split('.')[0];c.r=location.pathname.split('/')[1]||c.o+'.github.io'}return c};
const ghMeta=()=>ghJ(GH_M,{}),ghMetaSet=m=>{try{localStorage.setItem(GH_M,JSON.stringify(m))}catch(e){}};
const b64e=s=>{const u=new TextEncoder().encode(s);let r='';for(let i=0;i<u.length;i+=0x8000)r+=String.fromCharCode.apply(null,u.subarray(i,i+0x8000));return btoa(r)};
const slug=s=>String(s||'fiche').normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/[^a-zA-Z0-9]+/g,'-').replace(/^-|-$/g,'').toLowerCase()||'fiche';
async function ghReq(path,o){o=o||{};const c=ghCfg(),h={Accept:o.raw?'application/vnd.github.raw+json':'application/vnd.github+json'};if(c.tok)h.Authorization='Bearer '+c.tok;
 const r=await fetch('https://api.github.com/repos/'+(o.repo||c.o+'/'+c.r)+path,{method:o.method||'GET',headers:h,body:o.body?JSON.stringify(o.body):undefined,cache:'no-store'});
 if(!r.ok){const e=new Error(r.status==401?'Jeton refusé (401). Vérifie le jeton.':r.status==403?'Accès refusé (403) : jeton sans droit « Contents » en écriture, ou limite d’appels atteinte.':r.status==404?'Introuvable (404) : dépôt, dossier ou jeton incorrect.':'Erreur GitHub '+r.status);e.status=r.status;throw e}
 return o.raw?r.text():r.json()}
const ghMsg=(t,ok)=>{const e=$('#ghm');if(e)e.innerHTML=`<span class="${ok===false?'neg':ok?'pos':'muted'}">${t}</span>`};
function openShare(){const c=ghCfg(),ok=c.o&&c.r;
 $('#mb').innerHTML=`<h3>☁️ Partage GitHub</h3>
 <p class="muted" style="font-size:12px;margin:0 0 6px">Les fiches sont enregistrées comme fichiers .json dans un dépôt GitHub. Chacun peut envoyer ses fiches et importer celles des autres.</p>
 <div class="two"><div><label>Compte / organisation</label><input id="gh_o" value="${esc(c.o)}" autocapitalize="off"></div><div><label>Dépôt</label><input id="gh_r" value="${esc(c.r)}" autocapitalize="off"></div></div>
 <div class="two"><div><label>Branche</label><input id="gh_b" value="${esc(c.b)}" autocapitalize="off"></div><div><label>Dossier</label><input id="gh_d" value="${esc(c.dir)}" autocapitalize="off"></div></div>
 <label>Jeton d’accès (pour envoyer ; inutile pour seulement importer d’un dépôt public)</label><input id="gh_t" type="password" value="${esc(c.tok)}" autocomplete="off" autocapitalize="off" placeholder="github_pat_…">
 <label class="ck"><input type="checkbox" id="gh_p" ${c.photo?'checked':''}>Inclure la photo (fichier plus lourd)</label><label class="ck"><input type="checkbox" id="gh_n" ${c.notes?'checked':''}>Inclure les notes de session</label>
 <details class="help2"><summary>🔑 Comment créer le jeton (mobile)</summary><p style="font-size:13px">GitHub → ton profil → Settings → Developer settings → Personal access tokens → <b>Fine-grained tokens</b> → Generate. Limite-le à <b>ce seul dépôt</b>, permission <b>Contents : Read and write</b>. Le jeton reste stocké sur cet appareil uniquement. ⚠ Dans un dépôt public, tout le monde peut lire les fiches.</p></details>
 <div class="two"><button onclick="ghSaveCfg(true)">💾 Enregistrer</button><button onclick="ghTest()">🔌 Tester</button></div>
 <div class="two"><button onclick="ghCfgCopy()">📋 Copier la config</button><button onclick="ghCfgPaste()">📥 Coller la config</button></div>
 <div class="two"><button class="p" onclick="ghPush(false)" ${ok?'':'disabled'}>⬆ Envoyer cette fiche</button><button onclick="ghPush(true)" ${ok?'':'disabled'}>⬆ Envoyer toutes</button></div>
 <button style="width:100%;margin-top:8px" onclick="ghPull()" ${ok?'':'disabled'}>⬇ Voir / importer les fiches du dépôt</button>
 <button style="width:100%;margin-top:8px" onclick="ghLink()" ${ok?'':'disabled'}>🔗 Lien de partage de cette fiche</button>
 <p id="ghm" style="margin:10px 0 0;font-size:13px"></p><div id="ghl"></div>
 <button class="p" style="width:100%;margin-top:10px" onclick="closeM()">Fermer</button>`;$('#modal').style.display='flex'}
function ghSaveCfg(say){const g=i=>($('#'+i)?.value||'').trim(),c={o:g('gh_o'),r:g('gh_r'),b:g('gh_b')||'main',dir:g('gh_d').replace(/^\/+|\/+$/g,''),tok:g('gh_t'),photo:$('#gh_p').checked,notes:$('#gh_n').checked};
 try{localStorage.setItem(GH_K,JSON.stringify(c))}catch(e){}if(say)ghMsg('Réglages enregistrés.',true);return c}
async function ghTest(){const c=ghSaveCfg();ghMsg('Test…');try{const r=await ghReq('');ghMsg('Dépôt trouvé : '+esc(r.full_name)+(r.permissions&&!r.permissions.push?' — ⚠ lecture seule avec ce jeton':''),true)}catch(e){ghMsg(esc(e.message),false)}}
const ghPath=(x)=>{const c=ghCfg();return (c.dir?c.dir+'/':'')+slug(x.label)+'-'+slug(x.id).slice(-8)+'.json'};
function ghPayload(x){const c=ghCfg(),ch=JSON.parse(JSON.stringify(charOnly(x)));if(!c.photo&&ch.fiche)delete ch.fiche.photo;if(!c.notes)ch.notes=[];
 return JSON.stringify({app:'jdr-combat',type:'fiche',v:1,savedAt:new Date().toISOString(),character:Object.assign({id:x.id,label:x.label},ch)},null,1)}
async function ghPush(all){if(GHBUSY)return;const c=ghSaveCfg();if(!c.tok){ghMsg('Il faut un jeton pour envoyer.',false);return}
 syncDB();const L=all?DB.characters:DB.characters.filter(x=>x.id==DB.activeId),M=ghMeta();GHBUSY=true;let n=0;
 try{for(const x of L){const path=ghPath(x),m=M[x.id]||{};ghMsg('Envoi de '+esc(x.label)+'…');
   const body={message:'Fiche '+x.label,content:b64e(ghPayload(x)),branch:c.b};if(m.path==path&&m.sha)body.sha=m.sha;
   const put=()=>ghReq('/contents/'+path.split('/').map(encodeURIComponent).join('/'),{method:'PUT',body});let r;
   try{r=await put()}catch(e){if(e.status!=409&&e.status!=422)throw e;
    let cur=null;try{cur=await ghReq('/contents/'+path.split('/').map(encodeURIComponent).join('/')+'?ref='+encodeURIComponent(c.b))}catch(_){}
    if(!cur)throw e;if(!confirm('« '+x.label+' » existe déjà dans le dépôt et a pu être modifié par quelqu’un d’autre.\nÉcraser la version en ligne ?'))continue;
    body.sha=cur.sha;r=await put()}
   M[x.id]={path,sha:r.content.sha};ghMetaSet(M);n++}
  ghMsg(n+' fiche(s) envoyée(s) ✔',true)}catch(e){ghMsg(esc(e.message),false)}GHBUSY=false}
async function ghPull(){const c=ghSaveCfg();ghMsg('Lecture du dépôt…');
 try{const r=await ghReq('/contents/'+c.dir.split('/').map(encodeURIComponent).join('/')+'?ref='+encodeURIComponent(c.b));
  GHL=(Array.isArray(r)?r:[]).filter(f=>f.type=='file'&&/\.json$/i.test(f.name));const M=ghMeta(),mine=Object.values(M).map(m=>m.path);
  ghMsg(GHL.length?GHL.length+' fiche(s) :':'Aucune fiche dans ce dossier.',!!GHL.length);
  $('#ghl').innerHTML=GHL.map((f,i)=>`<div class="chip"><span>${esc(f.name.replace(/\.json$/i,''))}${mine.includes(f.path)?' <small class="muted">· liée</small>':''}</span><button class="sm" onclick="ghImport(${i})">Importer</button></div>`).join('')}
 catch(e){ghMsg(esc(e.message),false)}}
async function ghFetch(path,ref,repo){const t=await ghReq('/contents/'+path.split('/').map(encodeURIComponent).join('/')+'?ref='+encodeURIComponent(ref),{raw:true,repo});
 const d=JSON.parse(t);if(!d||d.app!='jdr-combat'||!d.character)throw new Error('Ce fichier n’est pas une fiche valide.');return d.character}
async function ghImport(i,pre){const f=GHL[i];if(!f)return;const c=ghCfg();ghMsg('Téléchargement…');
 try{const ch=await ghFetch(f.path,c.b);await ghApply(ch,f.path,f.sha);ghMsg('Fiche « '+esc(ch.label||'?')+' » importée ✔',true)}catch(e){ghMsg(esc(e.message),false)}}
async function ghApply(ch,path,sha){syncDB();const M=ghMeta();let id=Object.keys(M).find(k=>M[k].path==path&&DB.characters.some(x=>x.id==k)),upd=false;
 if(id){upd=confirm('Tu as déjà cette fiche (« '+(DB.characters.find(x=>x.id==id).label)+' »).\nOK = la mettre à jour avec la version en ligne (une sauvegarde est faite avant)\nAnnuler = l’importer comme nouvelle fiche')}
 try{await snapAdd(JSON.stringify(DB),'Avant import GitHub',true)}catch(e){}
 const cl=charOnly(ch);let item;
 if(upd){const old=DB.characters.find(x=>x.id==id);if(!cl.fiche.photo&&old.fiche&&old.fiche.photo)cl.fiche.photo=old.fiche.photo;if(!(cl.notes||[]).length)cl.notes=old.notes||[];item=Object.assign({id,label:ch.label||old.label},cl);DB.characters=DB.characters.map(x=>x.id==id?item:x)}
 else{id='perso-'+Date.now();item=Object.assign({id,label:ch.label||'Fiche importée'},cl);DB.characters.push(item)}
 M[id]={path,sha};ghMetaSet(M);DB.activeId=id;S=Object.assign(seed(),charOnly(item),freshRuntime());resetCombat();save();profileUI()}
function ghLink(){const c=ghSaveCfg();syncDB();const x=DB.characters.find(k=>k.id==DB.activeId),m=ghMeta()[x.id];
 if(!m){ghMsg('Envoie d’abord cette fiche, puis demande le lien.',false);return}
 const u=location.origin+location.pathname+'?gh='+encodeURIComponent(c.o+'/'+c.r+'@'+c.b)+'&p='+encodeURIComponent(m.path);
 try{navigator.clipboard.writeText(u);ghMsg('Lien copié dans le presse-papiers (fonctionne si le dépôt est public) :<br><small style="word-break:break-all">'+esc(u)+'</small>',true)}catch(e){ghMsg('<small style="word-break:break-all">'+esc(u)+'</small>',true)}}
function ghBoot(){let q;try{q=new URLSearchParams(location.search)}catch(e){return}const g=q.get('gh'),p=q.get('p');if(!g||!p)return;
 const t=setInterval(async()=>{if(typeof BOOTED!='undefined'&&!BOOTED)return;clearInterval(t);
  const m=g.match(/^([^/]+\/[^@]+)@(.+)$/);if(!m)return;
  try{history.replaceState(null,'',location.pathname)}catch(e){}
  if(!confirm('Importer la fiche partagée « '+p.split('/').pop()+' » ?'))return;
  try{const ch=await ghFetch(p,m[2],m[1]);await ghApply(ch,p,'');alert('Fiche « '+(ch.label||'?')+' » importée.')}catch(e){alert('Import impossible : '+e.message)}},300)}

/* transfert de la configuration (jeton compris) vers un autre appareil : à coller dans l'autre appli */
function ghCfgCopy(){const c=ghSaveCfg();if(c.tok&&!confirm('Le code copié contient ton JETON. Ne le partage qu’avec toi-même (message à soi-même, par exemple). Continuer ?'))return;
 const t='JDRGH:'+btoa(unescape(encodeURIComponent(JSON.stringify(c))));try{navigator.clipboard.writeText(t);ghMsg('Config copiée. Colle-la sur l’autre appareil avec « Coller la config ».',true)}catch(e){prompt('Copie ce code :',t)}}
function ghCfgPaste(){const t=prompt('Colle le code de configuration');if(!t)return;try{const c=JSON.parse(decodeURIComponent(escape(atob(t.trim().replace(/^JDRGH:/,'')))));if(typeof c!='object'||!c)throw 0;localStorage.setItem(GH_K,JSON.stringify(Object.assign(ghCfg(),c)));openShare();ghMsg('Config importée ✔',true)}catch(e){ghMsg('Code invalide.',false)}}
