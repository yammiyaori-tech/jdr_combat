/* ===== Effets des dés : sons (synthétisés), vibrations, bannière critique ===== */
const fxPref=(k,d)=>{try{const v=localStorage.getItem('jdr_fx_'+k);return v===null?d:v==='1'}catch(e){return d}};
const fxSet=(k,v)=>{try{localStorage.setItem('jdr_fx_'+k,v?'1':'0')}catch(e){}};
const soundOn=()=>fxPref('sound',true);
/* vibrations : niveau 0 (off) à 4 (max) ; l'API ne règle pas la force, on allonge donc les impulsions */
const VIB_K=[0,.7,1.4,2.2,3.2],VIB_TXT=['désactivées','faibles','normales','fortes','maximales'];
const vibeLevel=()=>{try{const v=localStorage.getItem('jdr_fx_vlvl');if(v!==null)return Math.max(0,Math.min(4,+v||0));return localStorage.getItem('jdr_fx_vibe')==='0'?0:3}catch(e){return 3}};
const vibeOn=()=>vibeLevel()>0;
function setVibeLevel(v){try{localStorage.setItem('jdr_fx_vlvl',String(v))}catch(e){}const l=$('#vlbl');if(l)l.textContent=VIB_TXT[vibeLevel()];fxVib([60,50,60,50,140])}
function toggleSound(){fxSet('sound',!soundOn());if(soundOn())fxBeep();openMenu()}
let FXAC=null;
function fxCtx(){if(!soundOn())return null;try{if(!FXAC)FXAC=new(window.AudioContext||window.webkitAudioContext)();if(FXAC.state==='suspended')FXAC.resume();return FXAC}catch(e){return null}}
function fxVib(p){const k=VIB_K[vibeLevel()];if(k&&navigator.vibrate){try{navigator.vibrate(p.map((x,i)=>i%2?x:Math.min(700,Math.round(x*k))))}catch(e){}}}
function fxBeep(){const c=fxCtx();if(!c)return;fxKnock(c,c.currentTime,.5)}
function fxTone(c,t,f0,dur,type,vol,f1){const o=c.createOscillator(),g=c.createGain();o.type=type||'sine';o.frequency.setValueAtTime(f0,t);if(f1)o.frequency.exponentialRampToValueAtTime(f1,t+dur);
 g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(vol||.2,t+.008);g.gain.exponentialRampToValueAtTime(.0001,t+dur);o.connect(g).connect(c.destination);o.start(t);o.stop(t+dur+.02)}
let NB=null;
/* « toc » de bois contre bois : corps grave qui chute + petit claquement sourd */
function fxKnock(c,t,vol,pitch){const f=pitch||(150+Math.random()*110);
 fxTone(c,t,f,.09,'sine',vol,f*.5);fxTone(c,t,f*1.9,.035,'triangle',vol*.45,f*1.1);
 if(!NB){NB=c.createBuffer(1,c.sampleRate*.03,c.sampleRate);const d=NB.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/d.length,3)}
 const s=c.createBufferSource(),fl=c.createBiquadFilter(),g=c.createGain();s.buffer=NB;fl.type='lowpass';fl.frequency.value=700+Math.random()*500;g.gain.value=vol*.9;s.connect(fl).connect(g).connect(c.destination);s.start(t)}
/* dés qui roulent et s'entrechoquent sur le bois (≈ 1 s) */
function sndRoll(short){const c=fxCtx();if(!c)return;const n=short?3:11;let t=c.currentTime;for(let i=0;i<n;i++){fxKnock(c,t,(short?.45:.55)*(1-i/(n*1.25)));t+=(short?.07:.045)+i*(short?.02:.012)+Math.random()*.035}}
function sndLand(){const c=fxCtx();if(!c)return;fxKnock(c,c.currentTime,.6,110)}
function sndCrit(){const c=fxCtx();if(!c)return;const t=c.currentTime;[329.63,415.3,493.88,659.25].forEach((f,i)=>fxTone(c,t+.12+i*.1,f,.32,'triangle',.2))}
function sndFail(){const c=fxCtx();if(!c)return;const t=c.currentTime;fxTone(c,t+.1,200,.55,'sawtooth',.15,60);fxTone(c,t+.1,100,.55,'square',.08,40)}
/* KO : gong grave */
function sndKO(){const c=fxCtx();if(!c)return;const t=c.currentTime;fxTone(c,t,110,1.8,'sine',.42,38);fxTone(c,t,165,1.4,'triangle',.2,55);fxTone(c,t,82,2,'sine',.3,30);fxKnock(c,t,.7,80);fxVib([500,120,500])}
/* bannière animée */
function fxBanner(ok,ko,one){const lines=[];
 if(ok)lines.push(`<div class="cfx ok">${one?'RÉUSSITE CRITIQUE !':ok+' RÉUSSITE'+(ok>1?'S':'')+' CRITIQUE'+(ok>1?'S':'')}</div>`);
 if(ko)lines.push(`<div class="cfx ko">${one?'ÉCHEC CRITIQUE':ko+' ÉCHEC'+(ko>1?'S':'')+' CRITIQUE'+(ko>1?'S':'')}</div>`);
 if(!lines.length)return;document.querySelectorAll('.critfx').forEach(e=>e.remove());
 const el=document.createElement('div');el.className='critfx'+(ok&&!ko?' win':ko&&!ok?' lose':'');el.innerHTML=lines.join('');document.body.appendChild(el);setTimeout(()=>el.remove(),animOff()?1400:2200)}
/* appelé à la fin de chaque lancer (only = indices relancés) */
function fxResult(r,f,only){const idx=only||r.map((_,i)=>i),ok=idx.filter(i=>r[i]==f).length,ko=idx.filter(i=>r[i]==1).length,one=r.length==1;
 sndLand();
 if(ok){sndCrit();fxVib([50,50,50,50,200])}else if(ko){sndFail();fxVib([320])}else fxVib([40]);
 fxBanner(ok,ko,one)}
/* relancer un seul dé du dernier lancer */
function rerollOne(i){const d=DICE,l=d.last;if(!l||d.busy||i<0||i>=l.r.length)return;
 if(d.f!=l.f){d.f=l.f;renderDice()}
 const f=l.f,old=l.r[i];l.r[i]=1+Math.floor(Math.random()*f);l.rr=(l.rr||0)+1;
 sndRoll(true);dShowRest();
 const bs=d.bs;if(bs){bs.forEach(b=>{if(b.sp.i===i&&b.el){b.el.classList.add('rrf');setTimeout(()=>b.el&&b.el.classList.remove('rrf'),900)}})}
 else{const w=document.querySelectorAll('#dtiles .dw')[i];if(w){w.classList.remove('pop');void w.offsetWidth;w.classList.add('pop')}}
 const t=$('#dtotal');if(t)t.mhtml=dTotal();const h=$('#dhist');if(h)h.mhtml=dHist();
 setTimeout(()=>fxResult(l.r,f,[i]),250)}
const rrTxt=l=>l&&l.rr?` · ${l.rr} relance${l.rr>1?'s':''}`:'';
