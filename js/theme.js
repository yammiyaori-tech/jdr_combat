/* ===== Thèmes de couleurs ===== */
const THEMES=[
 {id:'',n:'Naruto',c:['#18235a','#ff8a1f']},
 {id:'konoha',n:'Konoha',c:['#1d4a2e','#8bd450']},
 {id:'suna',n:'Suna',c:['#6b4a1f','#f2b441']},
 {id:'kiri',n:'Kiri',c:['#24506b','#5ec8e5']},
 {id:'kumo',n:'Kumo',c:['#2c2f6b','#ffd21f']},
 {id:'akatsuki',n:'Akatsuki',c:['#2a0f14','#e5233d']},
 {id:'clair',n:'Parchemin',c:['#f6ecd2','#c2570c']}
];
const themeId=()=>{try{return localStorage.getItem('jdr_theme')||''}catch(e){return''}};
function applyTheme(){const t=themeId();if(t&&THEMES.some(x=>x.id==t))document.documentElement.dataset.theme=t;else delete document.documentElement.dataset.theme;
 const m=document.querySelector('meta[name=theme-color]');if(m){const T=THEMES.find(x=>x.id==t)||THEMES[0];m.content=T.id=='clair'?'#e4600c':getComputedStyle(document.documentElement).getPropertyValue('--hd2').trim()||'#e4600c'}}
/* fond d'écran par thème : images/bg.png (Naruto), images/bg-konoha.png, bg-suna.png, bg-kiri.png, bg-kumo.png, bg-akatsuki.png, bg-clair.png ; sinon repli sur bg.png */
const bgFile=id=>'images/'+(id?'bg-'+id:'bg')+'.png';
function applyBg(){const id=themeId(),set=f=>document.documentElement.style.setProperty('--bgimg',`url(${f})`),fb=()=>{const i=new Image();i.onload=()=>set('images/bg.png');i.onerror=()=>document.documentElement.style.setProperty('--bgimg','linear-gradient(transparent,transparent)');i.src='images/bg.png'};
 if(!id)return fb();const im=new Image();im.onload=()=>set(bgFile(id));im.onerror=fb;im.src=bgFile(id)}
function setTheme(id){try{localStorage.setItem('jdr_theme',id)}catch(e){}applyTheme();applyBg();openMenu()}
const themeUI=()=>`<label>Thème de couleurs</label><div class="thm">${THEMES.map(t=>`<button class="${themeId()==t.id?'on':''}" onclick="setTheme('${t.id}')"><i style="background:linear-gradient(135deg,${t.c[0]} 50%,${t.c[1]} 50%)"></i>${t.n}</button>`).join('')}</div>`;
applyTheme();
