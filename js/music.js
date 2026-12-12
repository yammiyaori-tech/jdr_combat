/* ===== Musique de fond : un seul lecteur global, donc aucune coupure en changeant d'écran ===== */
const MUSIC_SRC='audio/Floruto.mp3';
/* chemins essayés dans l'ordre (le premier qui existe est utilisé) */
const MUSIC_TRY=[MUSIC_SRC,'Floruto.mp3','audio/floruto.mp3','floruto.mp3','images/Floruto.mp3','musique/Floruto.mp3'];
const mPref=(k,d)=>{try{const v=localStorage.getItem('jdr_m_'+k);return v===null?d:v}catch(e){return d}};
const mSet=(k,v)=>{try{localStorage.setItem('jdr_m_'+k,v)}catch(e){}};
const musicOn=()=>mPref('on','1')==='1',musicVol=()=>Math.max(0,Math.min(1,+mPref('vol','0.4')||0));
let MUS=null,MUS_ERR=false,MUS_I=0,MUS_BLOCKED=false;
function musicInit(){if(MUS)return MUS;MUS=new Audio();MUS.loop=true;MUS.preload='auto';MUS.volume=musicVol();
 MUS.addEventListener('error',()=>{if(MUS_I<MUSIC_TRY.length-1){MUS_I++;MUS.src=MUSIC_TRY[MUS_I];MUS.load();if(musicOn())musicPlay(true)}else{MUS_ERR=true;musicRefresh()}});
 MUS.addEventListener('loadedmetadata',()=>{const t=+mPref('t','0')||0;if(t>0&&MUS.duration&&t<MUS.duration-1){try{MUS.currentTime=t}catch(e){}}});
 MUS.addEventListener('playing',()=>{MUS_BLOCKED=false;MUS_ERR=false;musicRefresh()});
 MUS.addEventListener('pause',musicRefresh);
 MUS.src=MUSIC_TRY[0];return MUS}
function musicPlay(force){if(!musicOn()||(document.hidden&&!force))return;const a=musicInit();a.volume=musicVol();const p=a.play();
 if(p&&p.then)p.then(()=>musicUnkick()).catch(e=>{if(e&&e.name==='NotAllowedError'){MUS_BLOCKED=true;musicRefresh()}})}
function musicPause(){if(MUS){MUS.pause();mSet('t',MUS.currentTime||0)}}
function toggleMusic(){mSet('on',musicOn()?'0':'1');if(musicOn())musicPlay(true);else musicPause();openMenu()}
function setMusicVol(v){v=Math.max(0,Math.min(100,+v||0));mSet('vol',v/100);if(MUS)MUS.volume=v/100;const l=$('#mvl');if(l)l.textContent=v+'%';if(v>0&&musicOn()&&(!MUS||MUS.paused))musicPlay(true)}
/* texte d'état affiché dans le menu */
function musicStatus(){if(!musicOn())return'Musique désactivée.';if(MUS_ERR)return'⚠ Fichier introuvable. Place « Floruto.mp3 » dans le dossier « audio » (audio/Floruto.mp3).';if(!MUS)return'En attente…';if(!MUS.paused)return'▶ En lecture'+(MUS_I?' ('+MUSIC_TRY[MUS_I]+')':'')+'.';if(MUS_BLOCKED)return'Le navigateur attend une action de ta part : touche le bouton ci-dessous.';return'En pause / chargement…'}
function musicRefresh(){const e=$('#mst');if(e)e.textContent=musicStatus()}
/* les navigateurs exigent un geste de l'utilisateur : on démarre au premier toucher */
const musicKick=()=>musicPlay(true);
const KEVS=['pointerdown','pointerup','touchstart','touchend','keydown','click'];
function musicUnkick(){KEVS.forEach(e=>removeEventListener(e,musicKick,true))}
KEVS.forEach(e=>addEventListener(e,musicKick,true));
document.addEventListener('visibilitychange',()=>{if(document.hidden)musicPause();else if(musicOn())musicPlay()});
addEventListener('pagehide',()=>{if(MUS)mSet('t',MUS.currentTime||0)});
setInterval(()=>{if(MUS&&!MUS.paused)mSet('t',MUS.currentTime||0)},3000);
if(musicOn())musicPlay();
