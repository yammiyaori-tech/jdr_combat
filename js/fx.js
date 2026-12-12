/* ===== Effets des dés : sons (synthétisés), vibrations, bannière critique ===== */
const fxPref=(k,d)=>{try{const v=localStorage.getItem('jdr_fx_'+k);return v===null?d:v==='1'}catch(e){return d}};
const fxSet=(k,v)=>{try{localStorage.setItem('jdr_fx_'+k,v?'1':'0')}catch(e){}};
const soundOn=()=>fxPref('sound',true),vibeOn=()=>fxPref('vibe',true);
function toggleSound(){fxSet('sound',!soundOn());if(soundOn())fxBeep();openMenu()}
function toggleVibe(){fxSet('vibe',!vibeOn());if(vibeOn())fxVib([60]);openMenu()}
let FXAC=null;
function fxCtx(){if(!soundOn())return null;try{if(!FXAC)FXAC=new(window.AudioContext||window.webkitAudioContext)();if(FXAC.state==='suspended')FXAC.resume();return FXAC}catch(e){return null}}
function fxVib(p){if(vibeOn()&&navigator.vibrate){try{navigator.vibrate(p)}catch(e){}}}
function fxBeep(){const c=fxCtx();if(!c)return;fxTone(c,c.currentTime,660,.12,'triangle',.2)}
function fxTone(c,t,f0,dur,type,vol,f1){const o=c.createOscillator(),g=c.createGain();o.type=type||'sine';o.frequency.setValueAtTime(f0,t);if(f1)o.frequency.exponentialRampToValueAtTime(f1,t+dur);
 g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(vol||.2,t+.008);g.gain.exponentialRampToValueAtTime(.0001,t+dur);o.connect(g).connect(c.destination);o.start(t);o.stop(t+dur+.02)}
let NB=null;
function fxClick(c,t,vol){if(!NB){NB=c.createBuffer(1,c.sampleRate*.03,c.sampleRate);const d=NB.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/d.length,2)}
 const s=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain();s.buffer=NB;f.type='bandpass';f.frequency.value=1400+Math.random()*2600;f.Q.value=1.4;g.gain.value=vol;s.connect(f).connect(g).connect(c.destination);s.start(t)}
/* cliquetis de dés qui roulent (≈ 0,9 s) */
function sndRoll(short){const c=fxCtx();if(!c)return;const t0=c.currentTime,n=short?5:14;let t=t0;for(let i=0;i<n;i++){fxClick(c,t,.35*(1-i/(n*1.3)));t+=(short?.05:.035)+i*(short?.012:.008)+Math.random()*.02}}
function sndLand(){const c=fxCtx();if(!c)return;fxTone(c,c.currentTime,150,.12,'sine',.28,60)}
function sndCrit(){const c=fxCtx();if(!c)return;const t=c.currentTime;[523.25,659.25,783.99,1046.5].forEach((f,i)=>fxTone(c,t+i*.09,f,.28,'triangle',.22))}
function sndFail(){const c=fxCtx();if(!c)return;const t=c.currentTime;fxTone(c,t,230,.5,'sawtooth',.16,70);fxTone(c,t+.02,115,.5,'square',.08,45)}
/* bannière animée */
function fxBanner(ok,ko,one){const lines=[];
 if(ok)lines.push(`<div class="cfx ok">${one?'RÉUSSITE CRITIQUE !':ok+' RÉUSSITE'+(ok>1?'S':'')+' CRITIQUE'+(ok>1?'S':'')}</div>`);
 if(ko)lines.push(`<div class="cfx ko">${one?'ÉCHEC CRITIQUE':ko+' ÉCHEC'+(ko>1?'S':'')+' CRITIQUE'+(ko>1?'S':'')}</div>`);
 if(!lines.length)return;document.querySelectorAll('.critfx').forEach(e=>e.remove());
 const el=document.createElement('div');el.className='critfx'+(ok&&!ko?' win':ko&&!ok?' lose':'');el.innerHTML=lines.join('');document.body.appendChild(el);setTimeout(()=>el.remove(),animOff()?1400:2200)}
/* appelé à la fin de chaque lancer (only = indices relancés) */
function fxResult(r,f,only){const idx=only||r.map((_,i)=>i),ok=idx.filter(i=>r[i]==f).length,ko=idx.filter(i=>r[i]==1).length,one=r.length==1;
 sndLand();
 if(ok){sndCrit();fxVib([40,50,40,50,160])}else if(ko){sndFail();fxVib([260])}else fxVib([25]);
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
