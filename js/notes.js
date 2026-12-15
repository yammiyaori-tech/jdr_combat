/* ===== Notes de session (par fiche, sauvegardées avec la fiche) ===== */
let NQ='';
const todayISO=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
const fmtD=iso=>{try{return new Date(iso+'T12:00:00').toLocaleDateString('fr-FR',{weekday:'short',day:'numeric',month:'short',year:'numeric'})}catch(e){return iso}};
const noteById=id=>(S.notes||[]).find(n=>n.id==id);
function notesList(){const q=NQ.trim().toLowerCase(),L=(S.notes||[]).slice().sort((a,b)=>(b.d||'').localeCompare(a.d||'')||(b.c||0)-(a.c||0)).filter(n=>!q||((n.t||'')+' '+(n.x||'')).toLowerCase().includes(q));
 return L.length?L.map(n=>`<div class="note"><div class="nh"><input class="nt" value="${esc(n.t||'')}" placeholder="Titre de la session" oninput="noteSet('${n.id}','t',this.value)"><input type="date" class="nd" value="${esc(n.d||'')}" onchange="noteSet('${n.id}','d',this.value)"></div>
 <textarea rows="${Math.max(5,Math.min(14,(n.x||'').split('\n').length+2))}" placeholder="Ce qui s'est passé, PNJ rencontrés, objectifs, indices…" oninput="noteSet('${n.id}','x',this.value)">${esc(n.x||'')}</textarea>
 <div class="na"><button class="sm" onclick="noteTour('${n.id}',this)">⏱ Insérer « Tour ${S.tour} »</button><button class="sm d" onclick="noteDel('${n.id}')">Supprimer</button></div></div>`).join(''):`<p class="muted">${q?'Aucune note ne correspond.':'Aucune note pour l’instant : crée la première session.'}</p>`}
function openNotes(){if(!S.notes)S.notes=[];
 $('#mb').innerHTML=`<h3>📝 Notes de session</h3><div class="two" style="margin-top:0"><button class="p" onclick="noteNew()">＋ Nouvelle session</button><input type="search" placeholder="Rechercher…" value="${esc(NQ)}" oninput="NQ=this.value;$('#nl').mhtml=notesList()"></div><div id="nl" style="margin-top:10px">${notesList()}</div><button style="width:100%;margin-top:10px" onclick="closeM()">Fermer</button>`;$('#modal').style.display='flex'}
function noteNew(){if(!S.notes)S.notes=[];const n=S.notes.filter(x=>x.t&&/^Session \d+/.test(x.t)).length+1;S.notes.push({id:uid(),d:todayISO(),t:'Session '+n,x:'',c:Date.now()});persist();NQ='';openNotes();const a=document.querySelector('#nl textarea');if(a)a.focus()}
function noteSet(id,k,v){const n=noteById(id);if(!n)return;n[k]=v;persist()}
function noteTour(id,btn){const n=noteById(id);if(!n)return;const ta=btn.closest('.note').querySelector('textarea');n.x=(n.x?n.x.replace(/\s*$/,'')+'\n':'')+'Tour '+S.tour+' : ';ta.value=n.x;ta.focus();ta.setSelectionRange(n.x.length,n.x.length);persist()}
function noteDel(id){const n=noteById(id);if(!n||!confirm('Supprimer « '+(n.t||'cette note')+' » ?'))return;syncDB();flush();snapAdd(JSON.stringify(DB),'Avant suppression de note',true);S.notes=S.notes.filter(x=>x.id!=id);persist();$('#nl').mhtml=notesList()}
