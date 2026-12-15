/* ===== Mode partie : écran unique, compact, pour jouer sans changer d'onglet ===== */
let PARTIE=false,PLAST=null,PWL=null;
try{PARTIE=localStorage.getItem('jdr_partie')=='1'}catch(e){}
function partieOn(on){PARTIE=on;try{localStorage.setItem('jdr_partie',on?'1':'0')}catch(e){}
 let o=$('#partie');if(on&&!o){o=document.createElement('div');o.id='partie';document.body.appendChild(o)}
 if(o)o.style.display=on?'block':'none';document.body.style.overflow=on?'hidden':'';
 if(on){partieWake();renderPartie()}else{if(PWL){try{PWL.release()}catch(e){}PWL=null}render()}}
function partieWake(){try{if(navigator.wakeLock&&!PWL)navigator.wakeLock.request('screen').then(l=>{PWL=l;l.addEventListener('release',()=>{PWL=null})}).catch(()=>{})}catch(e){}}
document.addEventListener('visibilitychange',()=>{if(PARTIE&&!document.hidden)partieWake()});
function pAdj(k,d){const key=k=='pv'?'pv':'chakra',m=k=='pv'?S.perso.vieMax:S.perso.chakraMax;snap();S[key]=Math.max(0,Math.min(S[key]+d,m));if(key=='chakra')S.reserve=Math.max(0,m-S[key]);
 if(S.pv<=0)S.ko='PV';else if(S.chakra<=0&&S.hadCh)S.ko='chakra';else S.ko='';S.hadCh=S.hadCh||S.chakra>0;save()}
function pRoll(k){const v=1+Math.floor(Math.random()*12),b=ev(k=='a'?S.fiche.bAtt:S.fiche.bEsq),t=v+b;
 PLAST={k,v,b,t};try{sndRoll&&sndLand();}catch(e){}try{fxResult([v],12)}catch(e){}renderPartie()}
function pSet(id,v){const el=$('#'+id);if(el)el.value=v;}
function pDmg(i,f,v){S.order[i][f]=v;persist();const e=$('#pd_sum');if(e)e.textContent=pSum()}
function pSum(){return S.order.filter(o=>o.c=='e').reduce((s,o)=>s+(ev(o.d)||0),0)}
function pOpt(id,v){const el=$('#'+id);if(!el)return;if(el.type=='checkbox')el.checked=v;else el.value=v;PO[id]=v}
let PO={mal:'',ign:false};
function pVal(){if(!confirm('Valider le tour '+S.tour+' ?'))return;$('#mal').value=PO.mal||'';$('#ign').checked=!!PO.ign;validate();PO={mal:'',ign:false};PLAST=null}
function pStop(i){snap();S.actifs.splice(i,1);save()}
function renderPartie(){const o=$('#partie');if(!o||!PARTIE)return;const P=S.perso,L=PLAST;
 const bar=(k,lab,cur,max,col)=>`<div class="pb"><div class="pbh"><b>${lab}</b><span>${cur} / ${max}</span></div><div class="pbt"><i style="width:${pct(cur,max)}%;background:${col}"></i></div><div class="pbb"><button onclick="pAdj('${k}',-10)">−10</button><button onclick="pAdj('${k}',-5)">−5</button><button onclick="pAdj('${k}',5)">+5</button><button onclick="pAdj('${k}',10)">+10</button></div></div>`;
 const act=S.actifs.map((a,i)=>`<span class="pc"><b>${esc(a.nom)}</b> ${a.tours!=null?a.tours+'t':'∞'}<i onclick="pStop(${i})">✕</i></span>`).join('');
 const pend=S.pend.map(([k,i,q],j)=>`<span class="pc on"><b>${esc((k=='t'?S.techs:S.conso)[i]?.nom||'?')}${q?' '+q+'%':''}</b><i onclick="rem(${j})">✕</i></span>`).join('');
 const tl=S.order.map((x,i)=>{if(x.c=='me')return `<div class="pt me"><b>${esc(S.fiche.prenom||'Moi')}</b>${stBadges(x)}</div>`;
  const f=x.c=='k'?'u':'d';return `<div class="pt ${x.c}" onclick="if(event.target.tagName!='INPUT')openActor('${x.id}')"><b>${esc(x.n)}</b>${x.c=='k'?`<small>${Math.max(0,x.ch)}</small>`:''}${stBadges(x)}${x.c=='e'||x.c=='k'?`<input inputmode="numeric" placeholder="${x.c=='e'?'dégâts':'−chakra'}" value="${esc(x[f]||'')}" oninput="pDmg(${i},'${f}',this.value)">`:''}</div>`}).join('');
 const techs=S.techs.map((t,i)=>!reqOk(t)?'':`<button class="pk" onclick="add('t',${i})">${esc(t.nom)}<small>${+t.pctMax>0?'≤'+t.pctMax+'%':costOf(t)}</small></button>`).join('');
 const cons=S.conso.map((t,i)=>`<button class="pk" onclick="add('c',${i})">${esc(t.nom)}<small>×${t.qty||0}</small></button>`).join('');
 o.mhtml=`<div class="phd"><b>⚔ Partie · Tour ${S.tour}</b><span class="pa"><button onclick="openNotes()">📝</button><button onclick="openStatut()">＋ Statut</button><button onclick="undo()">↶</button><button onclick="partieOn(false)">✕</button></span></div>
 <div class="pbody">${S.ko?`<div class="pko">☠ KO (${S.ko=='PV'?'PV à 0':'plus de chakra'}) — utilise ↶ ou ajuste tes PV</div>`:''}
 ${bar('pv','❤ PV',S.pv,P.vieMax,'#f87171')}${bar('ch','🌀 Chakra',S.chakra,P.chakraMax,'#60a5fa')}
 <div class="pr"><button class="pd a" onclick="pRoll('a')">⚔ Attaque<small>d12 ${ev(S.fiche.bAtt)>=0?'+':''}${ev(S.fiche.bAtt)}</small></button><button class="pd e" onclick="pRoll('e')">🛡 Défense<small>d12 ${ev(S.fiche.bEsq)>=0?'+':''}${ev(S.fiche.bEsq)}</small></button></div>
 ${L?`<div class="pres"><b>${L.k=='a'?'Attaque':'Défense'} : ${L.t}</b> <small>(d12 = ${L.v}${L.b?(L.b>0?' + ':' − ')+Math.abs(L.b):''})</small></div>`:''}
 ${act?`<div class="ps">Effets actifs</div><div class="pcs">${act}</div>`:''}
 <div class="ps">Techniques</div><div class="pks">${techs||'<span class="muted">Aucune.</span>'}</div>
 ${cons?`<div class="ps">Consommables</div><div class="pks">${cons}</div>`:''}
 <div class="ps">Prêt pour ce tour</div><div class="pcs">${pend||'<span class="muted">Rien.</span>'}</div>
 <div class="two"><div><label>Malaxage %</label><input inputmode="numeric" value="${esc(PO.mal)}" oninput="PO.mal=this.value"></div><div><label class="ck" style="margin-top:22px"><input type="checkbox" ${PO.ign?'checked':''} onchange="PO.ign=this.checked">Ignore l’armure</label></div></div>
 <div class="ps">Ordre du tour <small class="muted">· dégâts ennemis : <b id="pd_sum">${pSum()}</b></small></div><div class="ptl">${tl}</div></div>
 <div class="pf"><button class="p" onclick="pVal()">✔ Valider le tour</button></div>`}
(function(){const r=window.render;window.render=function(){r.apply(this,arguments);if(PARTIE&&!(document.activeElement&&document.activeElement.closest&&document.activeElement.closest('#partie')))renderPartie()}})();
function partieBoot(){if(PARTIE)partieOn(true)}
