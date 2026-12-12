/* ===== Textures prédéfinies, sets prêts à l'emploi, partage d'un set ===== */
/* fixed:true = la texture impose sa palette (h = teinte, s = saturation %, l1/l2 = clair/foncé, tc = couleur du chiffre) ; sinon la couleur choisie est conservée */
const TEX={
 none:{n:'Aucune (couleur unie)'},
 steel:{n:'Acier brossé',fixed:true,h:215,s:9,l1:82,l2:50,tc:'#0f141b'},
 stone:{n:'Pierre',fixed:true,h:32,s:7,l1:70,l2:46,tc:'#17130f'},
 wood:{n:'Bois',fixed:true,h:28,s:58,l1:64,l2:42,tc:'#2a1204'},
 gold:{n:'Or',fixed:true,h:44,s:92,l1:76,l2:46,tc:'#3a2300'},
 obsidian:{n:'Obsidienne',fixed:true,h:268,s:30,l1:30,l2:10,tc:'#efe6ff'},
 marble:{n:'Marbre',fixed:true,h:215,s:8,l1:97,l2:84,tc:'#1c1f26'},
 leather:{n:'Cuir (ta couleur)'},
 carbon:{n:'Carbone (ta couleur)'}
};
const texOn=s=>!!(s&&!s.builtin&&s.tex&&s.tex!='none'&&TEX[s.tex]);
const dsCls=s=>s.builtin?' tint':texOn(s)?' tx tx-'+s.tex:'';
const texFixed=s=>texOn(s)&&TEX[s.tex].fixed;
const texPal=s=>{const t=TEX[s.tex];return`--h1:${t.h};--h2:${(t.h+350)%360};--s:${t.s}%;--l1:${t.l1}%;--l2:${t.l2}%;--tc:${t.tc}`};
const texSelect=s=>`<label>Texture des dés</label><select onchange="DEDIT.tex=this.value;renderDsEdit()">${Object.keys(TEX).map(k=>`<option value="${k}" ${(s.tex||'none')==k?'selected':''}>${TEX[k].n}</option>`).join('')}</select>`;
const tcUI=s=>{const m=/--tc:(#[0-9a-fA-F]{6})/.exec(dsStyle0(s));return`<label>Couleur des chiffres${s.tc?'':' (auto)'}</label><div style="display:flex;gap:8px"><input type="color" value="${s.tc||(m?m[1]:'#000000')}" style="height:44px;padding:3px;flex:1" oninput="DEDIT.tc=this.value;renderDsPrev()"><button class="sm" onclick="DEDIT.tc=null;renderDsEdit()">Auto</button></div>`};
/* sets prêts à l'emploi */
const DS_PRESETS=[
 {name:'Acier brossé',tex:'steel',mat:{color:'#232830',rim:'#8d98a8'}},
 {name:'Pierre runique',tex:'stone',mat:{color:'#3b3a36',rim:'#7a7468'}},
 {name:'Bois de chêne',tex:'wood',mat:{color:'#1f5c43',rim:'#6b4423'}},
 {name:'Or du Hokage',tex:'gold',mat:{color:'#4a1620',rim:'#d4a24a'}},
 {name:'Obsidienne',tex:'obsidian',mat:{color:'#150f26',rim:'#5b3fa0'}},
 {name:'Marbre blanc',tex:'marble',mat:{color:'#2d4a5e',rim:'#cfd8e0'}},
 {name:'Cuir rouge',tex:'leather',color:'#a3231f',mat:{color:'#2b1b12',rim:'#6b4423'}},
 {name:'Carbone bleu',tex:'carbon',color:'#1e6fd9',mat:{color:'#0e1626',rim:'#4b6fa8'}}
];
function dsAddPreset(i){const p=DS_PRESETS[i];if(!p)return;const s={id:uid(),name:p.name,color:p.color||'#ff9a2e',tex:p.tex,crit:{keep:false},fail:{keep:false},all:{keep:true},mat:Object.assign({},MAT0,p.mat||{})};DSETS.push(s);dsSave();dsUse(s.id);openDiceSets()}
/* partage d'un set seul (fichier .json) */
function dsExportOne(id){const s=DSETS.find(x=>x.id==id);if(!s)return;const o={app:'jdr-combat',type:'diceSet',v:1,set:s};
 dl(JSON.stringify(o),'set_des_'+(s.name||'set').normalize('NFD').replace(/[^\w -]+/g,'').trim().replace(/\s+/g,'_')+'.json')}
function dsImportOne(f){if(!f)return;if(f.size>12e6){alert('Fichier trop lourd.');return}const r=new FileReader();
 r.onload=()=>{try{const o=JSON.parse(r.result);let s=o&&o.type=='diceSet'?o.set:(o&&o.name&&(o.crit||o.all||o.tex||o.color)?o:null);if(!s)throw 0;
  s=JSON.parse(JSON.stringify(s));s.id=uid();delete s.builtin;delete s.isNew;s.name=String(s.name||'Set importé').slice(0,60);
  ['crit','fail','all'].forEach(k=>s[k]=s[k]&&typeof s[k]=='object'?s[k]:{});s.mat=Object.assign({},MAT0,s.mat||{});if(s.tex&&!TEX[s.tex])s.tex='none';if(s.tc&&!/^#[0-9a-f]{6}$/i.test(s.tc))delete s.tc;
  DSETS.push(s);dsSave();dsUse(s.id);openDiceSets()}catch(e){alert('Fichier de set de dés invalide.')}};r.readAsText(f)}
