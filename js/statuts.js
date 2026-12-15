/* ===== Statuts temporaires (poison, étourdi…) avec durée en tours ===== */
/* pv / ch : points par tour (− = dégâts) · arm : réducteur d'armure (+/−) · d : durée par défaut en tours */
const STATUTS=[
 {n:'Poison',i:'☠️',pv:-10,d:3},{n:'Brûlure',i:'🔥',pv:-15,d:2},{n:'Saignement',i:'🩸',pv:-8,d:3},
 {n:'Régénération',i:'💚',pv:10,d:3},{n:'Épuisement',i:'😮‍💨',ch:-10,d:3},{n:'Concentration',i:'🧘',ch:10,d:3},
 {n:'Étourdi',i:'💫',t:'Perd son action',d:1},{n:'Paralysé',i:'⚡',t:'Ne peut pas agir ni esquiver',d:1},{n:'Aveuglé',i:'🙈',t:'Malus à la précision',d:2},
 {n:'Ralenti',i:'🐌',t:'Déplacement réduit',d:2},{n:'Bouclier',i:'🛡️',arm:20,d:2},{n:'Fragilisé',i:'💔',arm:-20,d:2},{n:'Enragé',i:'😡',t:'Bonus aux dégâts',d:3}
];
let STG='me';
function stBadges(o){const L=o.c=='me'?S.actifs.filter(a=>a.sico).map(a=>({i:a.sico,t:a.tours,n:a.nom})):(o.st||[]).map(s=>({i:s.ico,t:s.tours,n:s.n}));
 return L.length?`<span class="stbs">${L.map(s=>`<i class="stb" title="${esc(s.n)}">${esc(s.i||'●')}${s.t!=null?`<b>${s.t}</b>`:''}</i>`).join('')}</span>`:''}
function openStatut(target){STG=target||'me';statutForm(STATUTS[0])}
function statutForm(p){p=Object.assign({n:'',i:'✨',d:3,pv:'',ch:'',arm:'',t:''},p||{});
 const tg=[{id:'me',n:'Moi'}].concat(S.order.filter(o=>o.c!='me').map(o=>({id:o.id,n:o.n+(o.c=='e'?' (ennemi)':o.c=='a'?' (allié)':' (clone)')})));
 $('#mb').innerHTML=`<h3>＋ Appliquer un statut</h3>
 <div class="grid" style="grid-template-columns:repeat(auto-fill,minmax(112px,1fr))">${STATUTS.map((s,k)=>`<button class="it${s.n==p.n?' on':''}" style="min-height:44px;padding:6px 8px" onclick="statutForm(STATUTS[${k}])"><b>${s.i} ${esc(s.n)}</b></button>`).join('')}</div>
 <label>Cible</label><select id="st_tg">${tg.map(t=>`<option value="${esc(t.id)}" ${t.id==STG?'selected':''}>${esc(t.n)}</option>`).join('')}</select>
 <div class="two"><div><label>Nom</label><input id="st_n" value="${esc(p.n)}" placeholder="Nom du statut"></div><div><label>Icône</label><input id="st_i" value="${esc(p.i)}" maxlength="4"></div></div>
 <div class="two"><div><label>Durée (tours, vide = jusqu’à arrêt)</label><input id="st_d" type="number" inputmode="numeric" min="1" value="${p.d??''}"></div><div><label>Réducteur d’armure (±)</label><input id="st_a" type="number" inputmode="numeric" value="${p.arm??''}"></div></div>
 <div class="two"><div><label>PV par tour (− = dégâts)</label><input id="st_pv" type="number" inputmode="numeric" value="${p.pv??''}"></div><div><label>Chakra par tour (±)</label><input id="st_ch" type="number" inputmode="numeric" value="${p.ch??''}"></div></div>
 <label>Note / effet</label><input id="st_t" value="${esc(p.t||'')}" placeholder="ex : perd son action">
 <p class="muted" style="font-size:12px">Sur toi, les PV, le chakra et l’armure sont appliqués automatiquement à chaque « Valider le tour ». Pour un ennemi ou un allié, le statut est surtout un rappel avec compte à rebours.</p>
 <div class="two"><button onclick="closeM()">Annuler</button><button class="p" onclick="statutApply()">Appliquer</button></div>`;$('#modal').style.display='flex'}
function statutApply(){const g=i=>$('#'+i).value,n=g('st_n').trim();if(!n){alert('Donne un nom au statut.');return}
 const tg=g('st_tg'),dur=g('st_d')===''?null:Math.max(1,Math.round(+g('st_d')||1)),ico=g('st_i').trim()||'✨',pv=+g('st_pv')||0,ch=+g('st_ch')||0,arm=+g('st_a')||0,txt=g('st_t').trim();
 snap();
 if(tg=='me'){S.actifs.push({nom:ico+' '+n,sico:ico,tours:dur,now:false,fx:[],armure:arm,pvT:pv,chT:ch,coutT:0,bonus:txt})}
 else{const o=S.order.find(x=>x.id==tg);if(!o){closeM();return}(o.st=o.st||[]).push({id:uid(),n,ico,tours:dur,txt})}
 STG='me';save();closeM()}
/* statuts d'un ennemi / allié / clone (fenêtre « acteur ») */
function actorStatuts(o){const L=o.st||[];return `<div class="sub">Statuts</div>${L.length?L.map(s=>`<div class="chip"><span>${esc(s.ico||'')} <b>${esc(s.n)}</b> · ${s.tours!=null?s.tours+' tour(s)':'jusqu’à arrêt'}${s.txt?`<br><small class="muted">${esc(s.txt)}</small>`:''}</span><button class="sm d" onclick="statutDel('${o.id}','${s.id}')">✕</button></div>`).join(''):'<p class="muted" style="margin:0 0 6px">Aucun statut.</p>'}<button class="sm" onclick="openStatut('${o.id}')">＋ Statut</button>`}
function statutDel(oid,sid){const o=S.order.find(x=>x.id==oid);if(!o)return;snap();o.st=(o.st||[]).filter(s=>s.id!=sid);save();openActor(oid)}
