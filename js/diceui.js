/* ===== Écran Dés ===== */
let DICE={n:1,f:20,m:0,h:[],mode:(()=>{try{return localStorage.getItem('jdr_dice_mode')||'sum'}catch(e){return'sum'}})()};
const SHAPE={4:'polygon(50% 4%,96% 92%,4% 92%)',6:'inset(0 round 16px)',8:'polygon(50% 0,100% 50%,50% 100%,0 50%)',10:'polygon(50% 0,100% 38%,82% 100%,18% 100%,0 38%)',12:'polygon(50% 0,93% 25%,93% 75%,50% 100%,7% 75%,7% 25%)',20:'polygon(50% 0,100% 25%,100% 75%,50% 100%,0 75%,0 25%)',100:'circle(50%)'};
const dieHTML=(v,f,cls)=>`<div class="dw ${cls||''}"><div class="die" style="--shape:${SHAPE[f]}">${v}</div></div>`,dcls=(v,f)=>v==f?'ok':v==1?'ko':'';
const dMod=m=>m?(m>0?'+':'')+m:'';
function dTotal(){const l=DICE.last;if(!l)return'<p class="muted" style="text-align:center">Choisis un dé et lance-le.</p>';
 const{r,f,m}=l,n=r.length,one=n==1,sum=r.reduce((a,b)=>a+b,0),ok=r.filter(v=>v==f).length,ko=r.filter(v=>v==1).length,
 crit=one&&ok?' · <b style="color:#4ade80">RÉUSSITE CRITIQUE !</b>':one&&ko?' · <b style="color:#ff6b5b">ÉCHEC CRITIQUE</b>':!one&&(ok||ko)?' · '+[ok&&ok+' réussite(s) critique(s)',ko&&ko+' échec(s) critique(s)'].filter(Boolean).join(' · '):'';
 if(DICE.mode=='sep'&&n>1)return`<div class="dsep">${r.map((v,i)=>`<div class="dcard ${dcls(v,f)}"><small>Dé ${i+1}</small><b>${v+m}</b>${m?`<small>${v} ${m>0?'+':'−'} ${Math.abs(m)}</small>`:''}<button class="sm rr" title="Relancer ce dé" onclick="rerollOne(${i})">↻</button></div>`).join('')}</div><p class="muted" style="text-align:center">${n}d${f}${m?` (${dMod(m)} par dé)`:''} séparés · somme ${sum+m*n}${crit}${rrTxt(l)}</p>`;
 return`<div class="dbig ${one?dcls(r[0],f):''}">${sum+m}</div><p class="muted" style="text-align:center">${n}d${f}${dMod(m)} : [${r.join(', ')}]${crit}${rrTxt(l)}</p>${n>1?`<div class="rrrow"><small class="muted">Relancer un dé :</small>${r.map((v,i)=>`<button class="sm rr" title="Relancer ce dé" onclick="rerollOne(${i})">↻ ${v}</button>`).join('')}</div>`:''}`}
const dHist=()=>DICE.h.slice(1).map(x=>{const sep=x.mode=='sep'&&x.r.length>1;return`<div class="chip"><span>${x.r.length}d${x.f}${sep?(x.m?` (${dMod(x.m)}/dé)`:' séparés'):dMod(x.m)} → [${x.r.join(', ')}]</span><b>${sep?x.r.map(v=>v+x.m).join(' · '):x.r.reduce((a,b)=>a+b,0)+x.m}</b></div>`}).join('')||'<p class="muted">Rien pour l\'instant.</p>';
function pickDie(f){DICE.n=Math.max(1,Math.min(20,+$('#dn').value||1));DICE.m=+$('#dm').value||0;DICE.f=f;renderDice()}
function setDMode(m){DICE.mode=m;try{localStorage.setItem('jdr_dice_mode',m)}catch(e){}document.querySelectorAll('#dmode button').forEach(b=>b.classList.toggle('on',b.dataset.m==m));$('#dtotal').mhtml=dTotal()}
function renderDice(){const d=DICE,a=dsActive().id;$('#dice').mhtml=`<div class="pad"><section><div id="dtiles" class="arena" onclick="rollDice()"></div><div id="dtotal">${dTotal()}</div></section><section><h2>Lancer de dés</h2><div class="grid">${[4,6,8,10,12,20,100].map(f=>`<button class="it st${d.f==f?' on':''}" onclick="pickDie(${f})">d${f}</button>`).join('')}</div><div class="two"><div><label>Nombre de dés</label><input id="dn" type="number" min="1" max="20" value="${d.n}"></div><div><label>Modificateur (+/−)</label><input id="dm" type="number" value="${d.m}"></div></div>
 <label>Plusieurs dés : afficher</label><div class="seg" id="dmode"><button data-m="sum" class="${d.mode=='sum'?'on':''}" onclick="setDMode('sum')">Σ Total</button><button data-m="sep" class="${d.mode=='sep'?'on':''}" onclick="setDMode('sep')">Dé par dé</button></div><p class="muted" style="font-size:12px;margin:4px 0 0">Dé par dé : le modificateur s’ajoute à chaque dé (ex. dés de vie + Con). Tu peux changer de mode après le lancer.</p>
 <label>Set de dés</label><div style="display:flex;gap:8px"><select id="dset" onchange="dsUse(this.value)">${[DS_DEF,...DSETS].map(s=>`<option value="${s.id}" ${s.id==a?'selected':''}>${esc(s.name)}</option>`).join('')}</select><button class="sm" style="flex:none" onclick="openDiceSets()">⚙ Gérer</button></div>
 <button class="p" style="width:100%;margin-top:12px" onclick="rollDice()">🎲 Lancer</button></section><section><h2>Derniers lancers</h2><div id="dhist">${dHist()}</div></section></div>`;dShowRest()}
function dShowRest(){const d=DICE,box=$('#dtiles');if(!box)return;const l=d.last,same=l&&l.f==d.f;
 if(same&&!can3d(l.r.length,l.f)){d.bs=null;box.className='dtiles';box.innerHTML=l.r.map(v=>dieHTML(v,l.f,dcls(v,l.f))).join('');return}
 const n=same?l.r.length:(can3d(d.n,d.f)?d.n:1),vals=same?l.r:Array(n).fill(d.f),bs=d3ShowRest(box,d.f,n,vals,dsActive());d.bs=bs;if(same)d3Mark(bs,vals,d.f)}
function dFinish(r,f,m,bs){const d=DICE;d.last={r,f,m,mode:d.mode};d.h.unshift(d.last);d.h=d.h.slice(0,10);d.busy=false;if(bs){d.bs=bs;d3Mark(bs,r,f)}const t=$('#dtotal');if(t){t.mhtml=dTotal();$('#dhist').mhtml=dHist()}fxResult(r,f)}
function dRead(){const d=DICE;d.n=Math.max(1,Math.min(20,+$('#dn').value||1));d.m=+$('#dm').value||0}
function rollFlat(){const d=DICE;dRead();sndRoll();d.bs=null;const f=d.f,m=d.m,r=[];for(let i=0;i<d.n;i++)r.push(1+Math.floor(Math.random()*f));
 const box=$('#dtiles');box.className='dtiles';box.innerHTML=r.map(()=>dieHTML('?',f,'rolling')).join('');const els=[...box.querySelectorAll('.die')];d.busy=true;
 const end=()=>{els.forEach((e,i)=>{e.textContent=r[i];const w=e.parentNode;w.classList.remove('rolling');w.classList.add('pop');const c=dcls(r[i],f);if(c)w.classList.add(c)});dFinish(r,f,m)};
 if(animOff())return end();let t=0;const iv=setInterval(()=>{els.forEach(e=>e.textContent=1+Math.floor(Math.random()*f));t+=70;if(t>=900){clearInterval(iv);end()}},70)}
function rollDice(){const d=DICE;if(d.busy)return;dRead();if(!can3d(d.n,d.f))return rollFlat();
 const f=d.f,n=d.n,m=d.m,box=$('#dtiles'),set=dsActive();d.busy=true;sndRoll();fxVib([25,35,25,45,25,55,25,65,25]);
 if(animOff()){const r=[];for(let i=0;i<n;i++)r.push(1+Math.floor(Math.random()*f));const bs=d3ShowRest(box,f,n,r,set);return dFinish(r,f,m,bs)}
 try{d3Throw(box,f,n,set,(r,bs)=>dFinish(r,f,m,bs))}catch(e){d.busy=false;rollFlat()}}
