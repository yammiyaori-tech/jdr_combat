function lvMul(t,l){const L=S.lv;let m=+(L[t+'0']??(t=='mv'?2:3));const o=L[t]||{};Object.keys(o).map(Number).filter(k=>k<=l).sort((a,b)=>a-b).forEach(k=>{if(o[k]!==''&&o[k]!=null)m=+o[k]});return m}
function lvAt(n,raw){const L=S.lv;if(L.o==null)L.o=L.base0;const ks=STAT.slice(1,13).map(x=>x[0]),P={};ks.forEach(k=>P[k]=+L.b[k]||0);let vm=+L.b.vieMax||0,cm=+L.b.chakraMax||0;
 for(let l=L.o+1;l<=n;l++){const a=L.a[l]||{};ks.forEach(k=>P[k]+=+a[k]||0);vm+=lvMul('mv',l)*P.shintai;cm+=lvMul('mc',l)*P.seishin}if(!raw){const pb=palBonus(P);ks.forEach(k=>P[k]+=pb[k]||0);vm+=pb.vieMax||0;cm+=pb.chakraMax||0}P.vieMax=vm;P.chakraMax=cm;return P}
function lvCalc(){const L=S.lv;if(L.o==null)L.o=L.base0;Object.assign(S.perso,lvAt(+S.fiche.niveau||L.base0))}
function lvBase(v){const L=S.lv;if(L.o==null)L.o=L.base0;v=Math.max(1,+v||1);const used=Object.keys(L.a).some(l=>Object.values(L.a[l]).some(x=>+x));if(!used){L.o=v;L.base0=v}else L.base0=Math.max(L.o,v);persist();render();renderLvl()}
function lvSet(t,l,k,v){const L=S.lv,w=$('#lvw'),sc=w?w.scrollLeft:0,st=w?w.scrollTop:0;
 if(t=='b')L.b[k]=+v||0;else if(t=='p')L.p[l]=+v||0;else if(t=='m0')L[k+'0']=v===''?(k=='mv'?2:3):+v;else if(t=='m'){L[k]=L[k]||{};if(v==='')delete L[k][l];else L[k][l]=+v}else(L.a[l]=L.a[l]||{})[k]=+v||0;
 persist();render();renderLvl();const w2=$('#lvw');if(w2){w2.scrollLeft=sc;w2.scrollTop=st}}
function renderLvl(){
 const L=S.lv,ks=STAT.slice(1,13),
 cols=[...Array(30).keys()].map(i=>L.base0+i),
 cur=+S.fiche.niveau||L.base0,
 pointsNiveau=S.fiche.race=='Non-humain'?9:10;
 const ab=n=>n.replace(/^Spécialisation (\d)$/,'Spé. $1'),I=(v,h)=>`<input type="number" step="any" style="width:56px;min-width:56px;padding:6px" value="${v??''}" onchange="${h}">`,
 th=`<tr><th>Niveau</th>${cols.map(l=>`<th style="${l==cur?'background:#2e5bd8':''}">${l}</th>`).join('')}</tr>`;
 if(L.o==null)L.o=L.base0;const B=lvAt(L.base0,true),ed=L.base0==L.o,cum={};ks.forEach(([k])=>cum[k]=B[k]);let vm=B.vieMax,cm=B.chakraMax;const val=ks.map(()=>[]),vr=[],cr=[],rest=[];
 cols.forEach((l,i)=>{const a=L.a[l]||{};if(i){ks.forEach(([k])=>cum[k]+=+a[k]||0);vm+=lvMul('mv',l)*(+cum.shintai||0);cm+=lvMul('mc',l)*(+cum.seishin||0)}const pb=palBonus(cum);ks.forEach(([k],j)=>val[j].push(cum[k]+(pb[k]||0)));vr.push(vm+(pb.vieMax||0));cr.push(cm+(pb.chakraMax||0));rest.push(i?pointsNiveau-ks.reduce((t,[k])=>t+(+a[k]||0),0):'')});
 const T=(r)=>`<td>${r}</td>`,
 mrow=(t,lab)=>`<tr><td>${lab}</td><td>${I(L[t+'0']??(t=='mv'?2:3),`lvSet('m0',0,'${t}',this.value)`)}</td>${cols.slice(1).map(l=>`<td><input type="number" step="any" style="width:56px;min-width:56px;padding:6px" value="${(L[t]||{})[l]??''}" placeholder="${lvMul(t,l)}" onchange="lvSet('m',${l},'${t}',this.value)"></td>`).join('')}</tr>`;
 $('#lvl').mhtml=`<div class="pad" style="max-width:none"><section><h2>Montée de niveaux</h2><div style="max-width:220px"><label>Niveau de départ de ce personnage</label><input type="number" value="${L.base0}" onchange="lvBase(this.value)"></div><p class="muted">Stats d'origine saisies au niveau ${L.o}. À chaque niveau : Vie max += multiplicateur Vie × Shintaï, Chakra max += multiplicateur Chakra × Seishin. Les multiplicateurs se règlent dans la ligne dédiée : la 1ʳᵉ colonne est la valeur de départ, une case vide d'un niveau reprend celle du niveau précédent (la valeur héritée s'affiche en grisé).</p><div id="lvw"><table><tr><th class="sec" colspan=31 style="text-align:left">Multiplicateurs</th></tr>${th}
${mrow('mv','Mult.Vie')}${mrow('mc','Mult.Chakra')}
<tr><th class="sec" colspan=31 style="text-align:left;padding-top:12px">Points à répartir</th></tr>${th}
<tr><td>Points disponibles</td><td></td>${cols.slice(1).map(l=>T(pointsNiveau)).join('')}</tr>
<tr><td>Points restants</td>${rest.map(r=>`<td class="${r<0?'neg':'pos'}">${r}</td>`).join('')}</tr>
${ks.map(([k,n])=>`<tr><td>${ab(n)}</td><td>${ed?I(L.b[k],`lvSet('b',0,'${k}',this.value)`):`<b>${B[k]}</b>`}</td>${cols.slice(1).map(l=>T(I((L.a[l]||{})[k],`lvSet('a',${l},'${k}',this.value)`))).join('')}</tr>`).join('')}
<tr><td>Vie Max</td><td>${ed?I(L.b.vieMax,"lvSet('b',0,'vieMax',this.value)"):`<b>${B.vieMax}</b>`}</td></tr><tr><td>Chakra Max</td><td>${ed?I(L.b.chakraMax,"lvSet('b',0,'chakraMax',this.value)"):`<b>${B.chakraMax}</b>`}</td></tr>
<tr><th class="sec" colspan=31 style="text-align:left;padding-top:12px">Valeurs après répartition</th></tr>${th}
${ks.map(([k,n],j)=>`<tr><td>${ab(n)}</td>${val[j].map(T).join('')}</tr>`).join('')}<tr><td>Vie max</td>${vr.map(T).join('')}</tr><tr><td>Chakra max</td>${cr.map(T).join('')}</tr></table></div>${palSummary()}</section></div>`}
let VIEW='c';
const uid=()=>Math.random().toString(36).slice(2,8),r5=x=>Math.ceil((+x||0)/5)*5;
function ensureIds(){S.order.forEach(o=>{if(!o.id)o.id=o.c=='me'?'me':uid()})}
function alerts(){const P=S.perso;let ch=S.chakra;const A=[];
 S.pend.forEach(([k,i,q])=>{const it=(k=='t'?S.techs:S.conso)[i];if(!it)return;ch-=q?r5(P.chakraMax*q/100):(k=='t'?costOf(it):ev(it.cout));const D=+it.duree>0?+it.duree-(k=='t'?1:0):null;if(ev(it.coutT)&&(D==null||D>0))A.push({coutT:ev(it.coutT),chT:ev(it.chT),tours:D})});
 S.actifs.forEach(a=>A.push(a));let tot=ch;
 for(let t=1;t<=2;t++){A.forEach(a=>{if(a.tours==null||a.tours>=t)tot+=(a.chT||0)-(a.coutT||0)});if(tot<0)return[`⚠ Chakra à sec dans ${t} tour${t>1?'s':''} si tu maintiens tes techniques (il manquera ${-tot}).`]}
 return[]}
