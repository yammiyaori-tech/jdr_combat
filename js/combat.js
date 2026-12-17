function ev(s){if(typeof s==='number')return s;s=String(s??'').trim();if(!s)return 0;if(!/^[\w+\-*/().,\s]*$/.test(s))return 0;
 const P=S.perso,K=Object.keys(P);try{return +new Function('ceil','floor','round','min','max','ceil5',...K,'return ('+s+')')
 (Math.ceil,Math.floor,Math.round,Math.min,Math.max,x=>Math.ceil(x/5)*5,...K.map(x=>P[x]))||0}catch(e){return 0}}
const pct=(a,b)=>Math.max(0,Math.min(100,b?a/b*100:0));
const snap=()=>{S.hist.push(JSON.stringify(S,(k,v)=>k==='hist'||k==='photo'||k==='notes'?undefined:v));if(S.hist.length>20)S.hist.shift()};
function undo(){if(!S.hist.length)return;const h=S.hist,p=JSON.parse(h.pop());p.fiche.photo=S.fiche.photo;p.notes=S.notes;S=Object.assign(p,{hist:h});save()}
function newFight(){if(!confirm('Nouveau combat : PV au max, effets et journal effacés ?'))return;const c=prompt("Chakra de départ (0 si tu n'as pas pu malaxer avant)","0");if(c===null)return;snap();
 S.pv=S.perso.vieMax;S.chakra=Math.max(0,Math.min(+c||0,S.perso.chakraMax));S.reserve=S.perso.chakraMax-S.chakra;S.order=S.order.filter(o=>o.c!='k');S.pos={};S.hadCh=+c>0;S.ko='';S.tour=1;S.actifs=[];S.log=[];S.pend=[];save()}
const add=(k,i)=>{const it=(k=='t'?S.techs:S.conso)[i];let q;if(+it.pctMax>0){q=prompt('% du chakra max à insuffler (max '+it.pctMax+')',it.pctMax);if(q===null)return;q=Math.min(+q||0,+it.pctMax)}S.pend.push([k,i,q]);save()},rem=j=>{S.pend.splice(j,1);save()},stop=i=>{snap();S.actifs.splice(i,1);save()};
function validate(){snap();const L=[],P=S.perso;let pv=S.pv,ch=S.chakra,dealt=0;const act=S.actifs;
 act.forEach(a=>{if(a.coutT){ch-=a.coutT;L.push(`${a.nom} en cours : −${a.coutT} chakra`)}
  if(a.pvT){pv+=a.pvT;L.push(`${a.nom} : ${a.pvT>0?'+':''}${a.pvT} PV`)}if(a.chT){ch+=a.chT;L.push(`${a.nom} : +${a.chT} chakra`)}});
 const ign=$('#ign').checked;
 
 const m=+$('#mal').value||0;if(m){const w=r5(P.chakraMax*m/100),g=Math.min(w,S.reserve);S.reserve-=g;ch+=g;L.push(`Malaxage ${m}% : <span class=pos>+${g} chakra</span>${g<w?' (plafonné : réserve de chakra épuisée)':''}`)}
 const nv=[],newCl=[];const live=()=>[...act,...nv.filter(a=>a.now),...stA()],bs=()=>{const x={};live().forEach(a=>(a.fx||[]).forEach(f=>{if(f.t=='stat')x[f.s]=(x[f.s]||0)+f.v}));return x},df=()=>live().reduce((s,a)=>s+(a.fx||[]).filter(f=>f.t=='dmg').reduce((u,f)=>u+f.v,0),0);
 S.pend.forEach(([k,i,pc])=>{const it=(k=='t'?S.techs:S.conso)[i];if(!it)return;
  if(k=='c'){if((it.qty||0)<=0){L.push(`${it.nom} : plus en stock !`);return}it.qty--;L.push(`Utilise ${it.nom} (reste ${it.qty})`)}
  else L.push(`Lance ${it.nom}`);
  const c0=pc?Math.ceil(P.chakraMax*pc/100/5)*5:ev(it.cout),c=k=='t'?costOf(it,c0):c0;if(+it.pctMax>0&&c)newCl.push({n:'Clone '+(S.cn=(S.cn||0)+1),c:'k',id:uid(),ch:c,d:'',u:''});if(c){ch-=c;L.push(`&nbsp;&nbsp;−${c} chakra`)}
  const sp=r5(ev(it.soinPV));if(sp){pv+=sp;L.push(`&nbsp;&nbsp;+${sp} PV`)}const sc=r5(ev(it.soinCh));if(sc){ch+=sc;L.push(`&nbsp;&nbsp;+${sc} chakra`)}
  const d0=calc(it.deg,bs()),d=d0?r5(d0+df()):0;if(d){dealt+=d;L.push(`&nbsp;&nbsp;${d} dégâts infligés`)}
  const a={nom:it.nom,tours:+it.duree>0?+it.duree-(k=='t'?1:0):null,now:k=='t',fx:(it.fx||[]).map(f=>({t:f.t,s:f.s,v:ev(f.v)})).filter(f=>f.v),armure:calc(it.arm,bs())+(it.fx||[]).filter(f=>f.t=='red').reduce((u,f)=>u+ev(f.v),0),pvT:r5(ev(it.pvT)),chT:r5(ev(it.chT)),coutT:ev(it.coutT),
   bonus:String(it.bonus||'').replace(/\{([^}]*)\}/g,(_,e)=>ev(e))};
  if(a.tours==null?(a.armure||a.pvT||a.chT||a.coutT||a.bonus||a.fx.length):a.tours>0)nv.push(a)});
 const mi=S.order.findIndex(o=>o.c=='me'),bR=P.armure+stRed()+act.reduce((t,a)=>t+a.armure,0),aR=bR+nv.filter(a=>a.now).reduce((t,a)=>t+a.armure,0);
 S.order.forEach((o,x)=>{const raw=ev(o.d);if(o.c!='e'||!raw)return;const red=ign?0:(x<mi?bR:aR),net=r5(Math.max(0,raw-red));pv-=net;L.push(`${esc(o.n)} (${x<mi?'avant':'après'} moi) : ${raw} − armure ${red} = <span class=neg>−${net} PV</span>`)});
 const al=S.order.slice(mi+1).filter(o=>o.c=='a').map(o=>esc(o.n)).join(', ');nv.filter(a=>a.now&&a.bonus).forEach(a=>{if(S.order.some(o=>o.c=='a'))L.push(`Buff ${esc(a.nom)} : actif dès ce tour pour ${al||'personne'} ; dès le tour suivant pour les autres alliés`)});
 S.order=S.order.filter(c=>{if(c.c!='k')return true;const t=ev(c.d)+ev(c.u);if(t){c.ch-=t;L.push(`${esc(c.n)} : −${t} (reste ${Math.max(0,c.ch)})`)}c.d=c.u='';if(c.ch<=0){L.push(`${esc(c.n)} dissipé`);delete S.pos[c.id];return false}return true}).concat(newCl);
 S.actifs=act.filter(a=>{if(a.tours==null)return true;a.tours--;if(a.tours<=0){L.push(`${a.nom} : terminé`);return false}return true}).concat(nv);
  S.order.forEach(o=>{if(!o.st||!o.st.length)return;o.st=o.st.filter(s=>{if(s.tours==null)return true;s.tours--;if(s.tours<=0){L.push(`${esc(o.n)} : ${esc((s.ico||'')+' '+s.n)} terminé`);return false}return true})});
  if(ch<0)L.push('<span class=neg>⚠ Plus de chakra !</span>');
 pv=Math.max(0,Math.min(pv,P.vieMax));ch=Math.max(0,Math.min(ch,P.chakraMax));if(pv==0)L.push('<span class=neg>☠ PV à 0</span>');S.hadCh=S.hadCh||ch>0;S.ko=pv<=0?'PV':(ch<=0&&S.hadCh?'chakra':'');
 S.pv=pv;S.chakra=ch;S.log.unshift({t:S.tour,L,pv,ch,dealt});S.tour++;S.pend=[];
 ['mal'].forEach(i=>$('#'+i).value='');S.order.forEach(o=>o.d='');$('#ign').checked=false;if(S.autoDl)exp();save()}
const COL={me:'#34d399',a:'#60a5fa',e:'#f87171',k:'#9aa0b4'};
function av(o){const gen=o.c=='e'?'images/ennemi.png':o.c=='a'?'images/allie.png':null,ph=S.fiche.photo,src=gen||ph||(o.c=='me'?'images/perso.png':'images/clone.png'),ic=gen||!ph;
 const l=o.c=='me'?(S.fiche.prenom||'M')[0]:o.c=='k'?'C':((o.n||'?')[0]);
 return `<span class="av ${o.c}" style="--c:${COL[o.c]}"><b>${esc(String(l).toUpperCase())}</b><img class="${ic?'ic':''}" src="${src}" alt="" draggable="false" onerror="this.remove()"></span>`}
function render(){ensureIds();const P=S.perso,red=P.armure+stRed()+S.actifs.reduce((s,a)=>s+a.armure,0);
 $('#pvt').textContent=`PV ${S.pv} / ${P.vieMax}`;$('#pvb').style.width=pct(S.pv,P.vieMax)+'%';
 $('#cht').textContent=`Chakra ${S.chakra} / ${P.chakraMax}`;$('#chb').style.width=pct(S.chakra,P.chakraMax)+'%';
 $('#tour').textContent=S.tour;$('#red').textContent=red+(red>P.armure?` (base ${P.armure})`:'');
 $('#gs').mhtml=S.etats.length?`<div class="sub">États</div><div class="grid">${S.etats.map(e=>{const on=S.etatOn.includes(e.id);return `<button class="it st${on?' on':''}" onclick="togEtat('${e.id}')">${on?'● ':'○ '}${esc(e.n)}${fxTxt(e)?`<small>${esc(fxTxt(e))}</small>`:''}</button>`}).join('')}</div>`:'';
 $('#gt').mhtml=S.techs.map((t,i)=>!reqOk(t)?'':`<button class=it onclick="add('t',${i})"><b>${esc(t.nom)}${rk(t)}</b><small>${+t.pctMax>0?'jusqu\'à '+t.pctMax+' % du chakra max':costOf(t)+' chakra'}</small>${xinfo(t)}</button>`).join('')||'<span class="muted">Aucune technique : ajoute-en dans l\'onglet Techniques.</span>';
 $('#gc').mhtml=S.conso.map((t,i)=>`<button class=it onclick="add('c',${i})"><b>${esc(t.nom)}</b><small>× ${t.qty||0}</small>${fxTxt(t)?`<small>${esc(fxTxt(t))}</small>`:''}</button>`).join('')||'<span class="muted">Aucun consommable.</span>';
 $('#pend').mhtml=S.pend.length?S.pend.map(([k,i,q],j)=>`<div class=chip><span>${esc((k=='t'?S.techs:S.conso)[i]?.nom)}${q?' ('+q+' %)':''}</span><button class="sm" onclick="rem(${j})">Retirer</button></div>`).join(''):'<span class="muted">Rien pour l\'instant.</span>';
 $('#act').mhtml=S.actifs.length?S.actifs.map((a,i)=>`<div class=chip><span><b>${esc(a.nom)}</b> · ${a.tours!=null?a.tours+' tour(s) restant(s)':'jusqu\'à arrêt'}<br><small class="muted">${[a.armure&&'armure +'+a.armure,a.coutT&&'−'+a.coutT+' chakra/tour',a.pvT&&(a.pvT>0?'+':'')+a.pvT+' PV/tour',a.chT&&'+'+a.chT+' chakra/tour',a.bonus,...(a.fx||[]).map(fxLbl)].filter(Boolean).map(esc).join(' · ')}</small></span><button class="sm" onclick="stop(${i})">Arrêter</button></div>`).join(''):'<span class="muted">Aucun effet actif.</span>';
 $('#log').mhtml=S.log.map(e=>`<div class=log><b>Tour ${e.t}</b> — PV ${e.pv} · Chakra ${e.ch}${e.dealt?` · ${e.dealt} dégâts infligés`:''}<br>${e.L.join('<br>')||'<i>Rien</i>'}</div>`).join('')||'<span class="muted">Aucun tour joué.</span>';
 $('#rsv').textContent=S.reserve;
 const mi=S.order.findIndex(o=>o.c=='me');
 $('#tl').mhtml=`<div class="tl">${S.order.map((o,i)=>`<div class="tln ${o.c}${S.sel==o.id?' sel':''}" onpointerdown="tlDown(event,${i})"><span class="num">${i+1}</span>${av(o)}${o.d||o.u?`<span class="dm">${esc(o.d||o.u)}</span>`:''}<small>${o.c=='me'?esc(S.fiche.prenom||'Moi'):esc(o.n)}${o.c=='k'?' · '+Math.max(0,o.ch):''}</small>${stBadges(o)}</div>`).join('')}</div>`;
 if(typeof KOSEEN==='undefined')window.KOSEEN=!!S.ko;else if(S.ko&&!KOSEEN)sndKO();KOSEEN=!!S.ko;
 $('#ko').style.display=S.ko?'flex':'none';$('#kop').textContent=S.ko=='PV'?'Tes PV sont tombés à 0.':'Tu n’as plus de chakra.';
 $('#alr').mhtml=alerts().map(x=>`<div class="alr">${x}</div>`).join('');
 $('#pcount').textContent=S.pend.length?S.pend.length+' action(s) prête(s)':'Aucune action lancée'}
function tlDown(e,i){if(e.button>0)return;const el=e.currentTarget,ns=[...document.querySelectorAll('#tl .tln')],R=ns.map(n=>n.getBoundingClientRect()),w=R.length>1?R[1].left-R[0].left:R[0].width,x0=e.clientX;let drag=false,t=i;try{el.setPointerCapture(e.pointerId)}catch(_){}
 el.onpointermove=m=>{const dx=m.clientX-x0;if(!drag&&Math.abs(dx)<8)return;drag=true;el.classList.add('drag');el.style.transform=`translateX(${dx}px)`;
  const cx=R[i].left+R[i].width/2+dx;t=R.filter((r,j)=>j!=i&&r.left+r.width/2<cx).length;
  ns.forEach((n,j)=>{if(j==i)return;let s=0;if(i<t&&j>i&&j<=t)s=-w;if(i>t&&j<i&&j>=t)s=w;n.style.transform=s?`translateX(${s}px)`:''})};
 el.onpointerup=el.onpointercancel=()=>{el.onpointermove=el.onpointerup=el.onpointercancel=null;
  if(drag&&t!=i){const[o]=S.order.splice(i,1);S.order.splice(t,0,o);save()}else if(drag)render();else selO(S.order[i].id)}}
function selO(id){S.sel=id;openActor(id)}
const setP=(k,v)=>{S.perso[k]=+v||0;persist();render()};
const setI=(k,i,f,v)=>{(k=='t'?S.techs:S.conso)[i][f]=f=='qty'?+v||0:v;persist();render()};
