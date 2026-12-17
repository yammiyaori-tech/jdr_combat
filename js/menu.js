/* ===== Paramètres (anciennement « Menu ») ===== */
const setOpen=()=>{try{return JSON.parse(localStorage.getItem('jdr_setopen')||'null')||{'Jeu':1,'Fiches en ligne':1}}catch(e){return{'Jeu':1,'Fiches en ligne':1}}};
function setTog(t,o){const m=setOpen();m[t]=o?1:0;try{localStorage.setItem('jdr_setopen',JSON.stringify(m))}catch(e){}}
const setSec=(ico,t,b)=>`<details class="set"${setOpen()[t]?' open':''} ontoggle="setTog('${t}',this.open)"><summary><span>${ico}</span>${t}</summary>${b}</details>`;
const zmVal=()=>{try{return +localStorage.getItem('jdr_zoom')||100}catch(e){return 100}};
function applyZoom(){const z=zmVal();document.documentElement.style.zoom=z==100?'':z/100}
function setZoom(v){try{localStorage.setItem('jdr_zoom',v)}catch(e){}applyZoom();const e=$('#zml');if(e)e.textContent=v+'%'}
applyZoom();
const setBtn=(l,f,c)=>`<button${c?` class="${c}"`:''} onclick="${f}">${l}</button>`;
function openMenu(){const vib=navigator.vibrate?`<label>Vibrations : <b id="vlbl">${VIB_TXT[vibeLevel()]}</b></label><input type="range" min="0" max="4" step="1" value="${vibeLevel()}" oninput="setVibeLevel(this.value)">`:'';
 $('#mb').innerHTML=`<h3>⚙️ Paramètres</h3>
 ${setSec('🎮','Jeu',`<div class="fg">${setBtn('🎮 Mode partie','closeM();partieOn(true)','p')}${setBtn('📝 Notes de session','closeM();openNotes()')}${setBtn('🦝 Piste des pièges',"closeM();showView('p')")}${setBtn('🎲 Sets de dés','closeM();openDiceSets()')}</div>`)}
 ${setSec('👤','Fiche active',`<div class="fg">${setBtn('＋ Nouvelle fiche','closeM();addProfile()')}${setBtn('✎ Renommer','closeM();renameProfile()')}${setBtn('↶ Annuler la dernière action','closeM();undo()')}${setBtn('🗑 Supprimer la fiche','closeM();deleteProfile()','d')}</div>`)}
 ${setSec('💾','Fiches en ligne',`<div class="fg">${setBtn('⬇ Importer un personnage','openShare()','p')}${setBtn('⬆ Envoyer ma fiche','openShare();ghPush(false)')}${setBtn('🛟 Sauvegardes locales','closeM();openBackups()')}</div>`)}
 ${setSec('🎨','Affichage',`${themeUI()}<label>Taille du texte et des boutons : <b id="zml">${zmVal()}%</b></label><input type="range" min="90" max="130" step="5" value="${zmVal()}" onchange="setZoom(this.value)" oninput="$('#zml').textContent=this.value+'%'"><label>Assombrir le fond (image)</label><input type="range" min="0" max="95" value="${veil()}" oninput="setVeil(this.value)"><div class="fg" style="margin-top:8px">${setBtn('✨ Animations : '+(animOff()?'OFF':'ON'),'toggleAnim()')}${setBtn('🦝 Tanuki : '+(tanukiOff()?'OFF':'ON'),'toggleTanuki()')}</div>`)}
 ${setSec('🔊','Son & vibrations',`<div class="fg">${setBtn('🔊 Sons : '+(soundOn()?'ON':'OFF'),'toggleSound()')}${setBtn('🎵 Musique : '+(musicOn()?'ON':'OFF'),'toggleMusic()')}</div><label>Volume de la musique : <b id="mvl">${Math.round(musicVol()*100)}%</b></label><input type="range" min="0" max="100" value="${Math.round(musicVol()*100)}" oninput="setMusicVol(this.value)">${musicOn()?'<button class="sm" style="margin-top:6px" onclick="musicPlay(true)">▶ Lancer / relancer la musique</button>':''}${vib}`)}
 ${setSec('🧰','Aide & avancé',`<div class="fg">${setBtn('❓ Aide','closeM();openHelp()')}${setBtn('🛠 Mode Admin','closeM();openAdmin()')}</div>`)}
 <p class="muted" style="text-align:center;font-size:12px;margin:10px 0 0">Version ${APP_VER}</p><button class="p" style="width:100%;margin-top:10px" onclick="closeM()">Fermer</button>`;$('#modal').style.display='flex'}
