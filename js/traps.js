// ---------- mini-jeu : la piste des pièges
const TRAP_TYPES=[
 {id:'lapin',name:'Piège à lapin',cells:[[0,0]],icon:'images/lapin.png',count:8},
 {id:'loup',name:'Piège à loup',cells:[[0,0],[0,1]],icon:'images/loup.png',count:6},
 {id:'ours',name:'Piège à ours',cells:[[0,0],[0,1],[1,0],[1,1]],icon:'images/ours.png',count:4},
 {id:'oni',name:'Piège à Oni',cells:[[0,0],[0,1],[0,2],[1,0],[1,1],[1,2]],icon:'images/oni.png',count:3},
 // Neuf cases en carré : 3 × 3.
 {id:'bijuu',name:'Piège à Bijû',cells:[[0,0],[0,1],[0,2],[1,0],[1,1],[1,2],[2,0],[2,1],[2,2]],icon:'images/bijuu.png',count:2}
];
const TRAP_W=16,TRAP_H=16;
let TRAP_GAME=null,TRAP_FLAG=false,TRAP_SELECTED='lapin';
const trapType=id=>TRAP_TYPES.find(t=>t.id===id);
const trapImg=(id,cls='trap-icon')=>`<img class="${cls}" src="${trapType(id)?.icon||''}" alt="${trapType(id)?.name||'Piège'}" onerror="this.style.display='none'">`;
function trapNew(){
 const g={w:TRAP_W,h:TRAP_H,cells:Array.from({length:TRAP_H},()=>Array(TRAP_W).fill(null)),revealed:Array.from({length:TRAP_H},()=>Array(TRAP_W).fill(false)),flags:Array.from({length:TRAP_H},()=>Array(TRAP_W).fill(null)),over:false,won:false,first:true,started:Date.now(),moves:0};
 const occupied=new Set();
 for(const type of TRAP_TYPES){
  for(let k=0;k<type.count;k++){
   let placed=false;
   for(let tries=0;tries<3000&&!placed;tries++){
    const rot=Math.random()<.5,shape=type.cells.map(([y,x])=>rot?[x,y]:[y,x]);
    const maxY=Math.max(...shape.map(a=>a[0])),maxX=Math.max(...shape.map(a=>a[1]));
    const oy=Math.floor(Math.random()*(g.h-maxY)),ox=Math.floor(Math.random()*(g.w-maxX));
    const coords=shape.map(([y,x])=>[oy+y,ox+x]);
    if(coords.some(([y,x])=>occupied.has(y+','+x)))continue;
    coords.forEach(([y,x])=>{occupied.add(y+','+x);g.cells[y][x]=type.id});placed=true;
   }
   if(!placed)console.warn('Impossible de placer un piège :',type.id);
  }
 }
 g.counts=Array.from({length:g.h},(_,y)=>Array.from({length:g.w},(_,x)=>{
  let n=0;for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){if(!dx&&!dy)continue;const yy=y+dy,xx=x+dx;if(yy>=0&&yy<g.h&&xx>=0&&xx<g.w&&g.cells[yy][xx])n++}return n;
 }));
 TRAP_GAME=g;TRAP_FLAG=false;TRAP_SELECTED='lapin';renderTraps();
}
function trapCheckWin(){const g=TRAP_GAME;if(!g)return;let safe=0,done=0,total=0,correct=0,flagged=0;for(let y=0;y<g.h;y++)for(let x=0;x<g.w;x++){if(g.cells[y][x]){total++;if(g.flags[y][x]===g.cells[y][x])correct++}else{safe++;if(g.revealed[y][x])done++}if(g.flags[y][x])flagged++}if(done===safe&&correct===total&&flagged===total){g.over=true;g.won=true}}
function trapReveal(y,x){const g=TRAP_GAME;if(!g||g.over||g.revealed[y][x]||g.flags[y][x])return;
 if(g.first&&g.cells[y][x]){trapNew();return}g.first=false;g.moves++;
 if(g.cells[y][x]){g.over=true;g.hit=[y,x];renderTraps();return}
 const flood=(yy,xx)=>{if(yy<0||yy>=g.h||xx<0||xx>=g.w||g.revealed[yy][xx]||g.flags[yy][xx]||g.cells[yy][xx])return;g.revealed[yy][xx]=true;if(g.counts[yy][xx]===0)for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++)if(dx||dy)flood(yy+dy,xx+dx)};
 flood(y,x);
 trapCheckWin();renderTraps();
}
function trapSetFlagType(id){TRAP_FLAG=true;TRAP_SELECTED=id;renderTraps()}
function trapFlagMode(){TRAP_FLAG=!TRAP_FLAG;renderTraps()}
function trapToggleFlag(y,x){const g=TRAP_GAME;if(!g||g.over||g.revealed[y][x])return;
 const current=g.flags[y][x];g.flags[y][x]=current===TRAP_SELECTED?null:TRAP_SELECTED;
 trapCheckWin();renderTraps();
}
function trapCell(y,x){const g=TRAP_GAME,open=g.revealed[y][x],flag=g.flags[y][x],id=g.cells[y][x],isHit=g.hit&&g.hit[0]===y&&g.hit[1]===x;
 let cls='trap-cell',label='',data='';
 if(flag){cls+=' flag';if(g.over&&flag!==id)cls+=' wrong-flag';label=trapImg(flag)}
 else if(open){cls+=' open';const n=g.counts[y][x];if(n){cls+=' safe';label=n;data=` data-n="${n}"`}}
 else if(g.over&&id){cls+=' hit';label=trapImg(id)}
 else if(isHit){cls+=' hit';label='✹'}
 const action=TRAP_FLAG?`trapToggleFlag(${y},${x})`:`trapReveal(${y},${x})`;
 return `<button class="${cls}"${data} ${g.over?'disabled':''} aria-label="Case ${y+1}, ${x+1}" onclick="${action}">${label}</button>`;
}
function renderTraps(){const root=$('#traps');if(!root)return;if(!TRAP_GAME)trapNew();const g=TRAP_GAME;
 const total=TRAP_TYPES.reduce((n,t)=>n+t.cells.length*t.count,0),flagged=g.flags.flat().filter(Boolean).length;
 const correct=g.flags.flat().reduce((n,id,i)=>{const y=Math.floor(i/g.w),x=i%g.w;return n+(id&&id===g.cells[y][x]?1:0)},0);
 root.mhtml=`<div class="pad" style="max-width:1000px"><section><div class="hd"><h2>La piste des pièges</h2><div class="btns"><button class="sm" onclick="trapNew()">↻ Nouvelle partie</button></div></div>
 <p class="muted">Explore le terrain sans marcher sur un piège. Les chiffres indiquent le nombre de cases piégées dans les 8 cases voisines. Pour désamorcer un piège, active le mode drapeau, choisis son type puis marque chacune de ses cases avec le bon symbole. Il faut identifier toutes les cases et leur type exact pour gagner.</p>
 <div class="trap-legend">${TRAP_TYPES.map(t=>`<div><span class="trap-symbol">${trapImg(t.id)}</span><span><b>${t.name}</b><br>${t.cells.length} case${t.cells.length>1?'s':''} · ${t.count} pièges</span></div>`).join('')}</div>
 <div class="trap-stats"><span class="pill">Cases identifiées <b>${correct} / ${total}</b></span><span class="pill">Marquages <b>${flagged}</b></span><span class="pill">Coups <b>${g.moves}</b></span><button class="sm ${TRAP_FLAG?'p':''}" onclick="trapFlagMode()">${TRAP_FLAG?'✓ Mode désamorçage':'⚑ Mode désamorçage'}</button></div>
 ${TRAP_FLAG?`<p class="muted" style="margin:12px 0 4px">Sélectionne le type de piège à marquer :</p><div class="trap-tools">${TRAP_TYPES.map(t=>`<button class="${TRAP_SELECTED===t.id?'selected':''}" onclick="trapSetFlagType('${t.id}')">${trapImg(t.id)} ${t.name}</button>`).join('')}</div>`:''}
 <div class="trap-board-wrap"><div id="trapBoard">${Array.from({length:g.h},(_,y)=>Array.from({length:g.w},(_,x)=>trapCell(y,x)).join('')).join('')}</div></div>
 ${g.over?`<div class="alr" style="text-align:center">${g.won?'🏆 Bravo ! Tu as identifié et désamorcé tous les pièges !':'💥 Tu as déclenché un piège ! La chasse s’arrête ici.'}<br><button class="p" style="margin-top:8px" onclick="trapNew()">Rejouer</button></div>`:`<p class="muted" style="text-align:center">${TRAP_FLAG?'Clique sur les cases occupées par le type de piège sélectionné. Reclique sur une case marquée pour retirer son marquage.':'Clique sur une case pour la révéler. Tu peux passer en mode désamorçage à tout moment.'}</p>`}
 </section></div>`;
}
