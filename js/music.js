/* ===== Musique de fond : un seul lecteur global, donc aucune coupure en changeant d'écran ===== */
const MUSIC_SRC='audio/Floruto.mp3';
const mPref=(k,d)=>{try{const v=localStorage.getItem('jdr_m_'+k);return v===null?d:v}catch(e){return d}};
const mSet=(k,v)=>{try{localStorage.setItem('jdr_m_'+k,v)}catch(e){}};
const musicOn=()=>mPref('on','1')==='1',musicVol=()=>Math.max(0,Math.min(1,+mPref('vol','0.4')||0));
let MUS=null,MUS_ERR=false;
function musicInit(){if(MUS)return MUS;MUS=new Audio();MUS.loop=true;MUS.preload='auto';MUS.volume=musicVol();
 MUS.addEventListener('error',()=>{MUS_ERR=true});
 MUS.addEventListener('loadedmetadata',()=>{const t=+mPref('t','0')||0;if(t>0&&MUS.duration&&t<MUS.duration-1){try{MUS.currentTime=t}catch(e){}}});
 MUS.src=MUSIC_SRC;return MUS}
function musicPlay(){if(!musicOn()||document.hidden)return;const a=musicInit();a.volume=musicVol();const p=a.play();if(p&&p.then)p.then(()=>musicUnkick()).catch(()=>{})}
function musicPause(){if(MUS){MUS.pause();mSet('t',MUS.currentTime||0)}}
function toggleMusic(){mSet('on',musicOn()?'0':'1');if(musicOn())musicPlay();else musicPause();openMenu()}
function setMusicVol(v){v=Math.max(0,Math.min(100,+v||0));mSet('vol',v/100);if(MUS)MUS.volume=v/100;const l=$('#mvl');if(l)l.textContent=v+'%';if(v>0&&musicOn()&&(!MUS||MUS.paused))musicPlay()}
/* les navigateurs exigent un geste de l'utilisateur : on démarre au premier toucher */
const musicKick=()=>musicPlay();
const KEVS=['pointerdown','touchstart','keydown','click'];
function musicUnkick(){KEVS.forEach(e=>removeEventListener(e,musicKick,true))}
KEVS.forEach(e=>addEventListener(e,musicKick,true));
document.addEventListener('visibilitychange',()=>{if(document.hidden)musicPause();else if(musicOn())musicPlay()});
addEventListener('pagehide',()=>{if(MUS)mSet('t',MUS.currentTime||0)});
setInterval(()=>{if(MUS&&!MUS.paused)mSet('t',MUS.currentTime||0)},3000);
if(musicOn())musicPlay();
