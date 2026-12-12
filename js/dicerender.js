/* ===== Rendu des faces ===== */
const dsTf=x=>{const z=+x.zoom||1,dx=+x.dx||0,dy=+x.dy||0;return z==1&&!dx&&!dy?'':` style="transform:translate(${dx}%,${dy}%) scale(${z})"`};
function d3Faces(f,S,sp,set){const g=d3Geo(f),cell=(lab,sz,fs)=>{const t=sp.fn(lab),kd=sp.kind(lab),sl=set[kd]&&set[kd].img?set[kd]:set.all&&set.all.img?set.all:null,u=/^[69]$/.test(t)?' u':'';
  if(!sl)return`<span class="num${u}">${t}</span>`;return`<span class="fc" style="width:${sz.toFixed(1)}px;height:${sz.toFixed(1)}px"><img class="sk" src="${dsUrl(sl.img)}" alt=""${dsTf(sl)}>${sl.keep?`<i class="num ov${u}">${t}</i>`:''}</span>`};
 return g.faces.map((fa,i)=>{const bw=fa.bx1-fa.bx0,bh=fa.by1-fa.by0,cx=(fa.bx0+fa.bx1)/2,cy=(fa.by0+fa.by1)/2,
  P=k=>fa.q.map(p=>`${((p[0]*k-fa.bx0)/bw*100).toFixed(1)}% ${((p[1]*k-fa.by0)/bh*100).toFixed(1)}%`).join(','),
  o=fa.c.map((x,k)=>(x+fa.u[k]*cx+fa.w[k]*cy)*S),m=`matrix3d(${[...fa.u,0,...fa.w,0,...fa.n,0,...o,1].map(x=>+(+x).toFixed(4)).join(',')})`,
  head=`<i class="df" style="width:${(bw*S).toFixed(1)}px;height:${(bh*S).toFixed(1)}px;margin:${(-bh*S/2).toFixed(1)}px 0 0 ${(-bw*S/2).toFixed(1)}px;clip-path:polygon(${P(1)});transform:${m};--k:${((i*37)%9)-4}">`;
  if(f==4){const fs=Math.max(8,fa.rin*S*.95);return head+`<b class="d4" style="clip-path:polygon(${P(.92)});font-size:${fs.toFixed(1)}px">${fa.q.map(q=>{const x=q[0]*.6,y=q[1]*.6,a=Math.atan2(x,-y)*180/Math.PI;return`<span class="c4" style="left:${((x-fa.bx0)/bw*100).toFixed(1)}%;top:${((y-fa.by0)/bh*100).toFixed(1)}%;transform:translate(-50%,-50%) rotate(${a.toFixed(0)}deg)">${cell(q[2]+1,fs*1.25)}</span>`}).join('')}</b></i>`}
  const t=sp.fn(fa.lab),fs=Math.max(8,fa.rin*S*(t.length>1?1.05:1.3));
  return head+`<b style="clip-path:polygon(${P(.9)});font-size:${fs.toFixed(1)}px"><span style="transform:translate(${(-cx*S).toFixed(1)}px,${(-cy*S).toFixed(1)}px)">${cell(fa.lab,fa.rin*2*S*1.45)}</span></b></i>`}).join('')}
/* ===== Arène ===== */
const MAT0={color:'#1f5c43',rim:'#6b4423'};
function matCss(s){const m=Object.assign({},MAT0,s.mat||{}),bg=m.img?`${m.color} url(${dsUrl(m.img)}) center/cover`:`radial-gradient(ellipse at 50% 45%,color-mix(in srgb,${m.color} 72%,#fff),${m.color} 85%)`;return`background:${bg};box-shadow:inset 0 0 0 5px ${m.rim},inset 0 0 30px #000b`}
const dGeom=box=>({W:Math.max(220,Math.min(640,(box.clientWidth||340)*.82)),D:330});
function d3Build(box,bs,W,D,set){const css=dsStyle(set);box.className='arena';
 box.innerHTML=`<div class="scene"><div class="floor" style="${matCss(set)};width:${W}px;height:${D}px;margin:${-D/2}px 0 0 ${-W/2}px"></div>${bs.map(b=>`<div class="sh" style="--s:${b.S}px"></div>`).join('')}${bs.map(b=>`<div class="d3m"><div class="d3${dsCls(set)}" style="${css}">${d3Faces(b.sp.f,b.S,b.sp,set)}</div></div>`).join('')}</div>`;
 const sh=box.querySelectorAll('.sh'),m=box.querySelectorAll('.d3m'),e3=box.querySelectorAll('.d3');bs.forEach((b,i)=>{b.sh=sh[i];b.el=m[i];b.e3=e3[i]})}
function d3Paint(bs){for(const b of bs){d3World(b);let my=-1e9;for(const P of b.VW)if(P[1]>my)my=P[1];const h=Math.max(0,-my);
 b.el.style.transform=`translate3d(${b.p[0].toFixed(1)}px,${b.p[1].toFixed(1)}px,${b.p[2].toFixed(1)}px)`;b.e3.style.transform=qm.css(b.q);
 b.sh.style.transform=`translate3d(${b.p[0].toFixed(1)}px,-.6px,${b.p[2].toFixed(1)}px) rotateX(90deg) scale(${(1+h/(b.S*5)).toFixed(2)})`;b.sh.style.opacity=Math.max(.2,.8-h/(b.S*5)).toFixed(2)}}
function d3Mark(bs,r,f){bs.forEach(b=>{const c=dcls(r[b.sp.i],f);if(c){b.sh.classList.add(c);b.e3.classList.add(c)}})}
function d3ShowRest(box,f,n,vals,set){const sp=d3SpecList(f,n),S=dsize(sp.length,f),{W,D}=dGeom(box),bs=sp.map(s=>d3Body(s,S)),cols=Math.min(bs.length,Math.max(1,Math.floor(W/(S*2.7))));
 bs.forEach((b,k)=>{const v=vals[b.sp.i],lab=f==100?(b.sp.part=='t'?(Math.floor((v%100)/10)||10):((v%10)||10)):v,row=Math.floor(k/cols),col=k%cols,inRow=Math.min(cols,bs.length-row*cols),rs=d3Rest(b.sp.f,lab,.5*Math.sin(k*2.3+1));
  b.q=rs.q;b.p=[(col-(inRow-1)/2)*S*2.6,-rs.h*S,(row-(Math.ceil(bs.length/cols)-1)/2)*S*2.6]});
 d3Build(box,bs,W,D,set);d3Paint(bs);return bs}
function d3Throw(box,f,n,set,done){const sp=d3SpecList(f,n),S=dsize(sp.length,f),{W,D}=dGeom(box),bs=sp.map(s=>d3Body(s,S));d3Launch(bs,W,D);d3Build(box,bs,W,D,set);d3Paint(bs);
 let last=performance.now(),acc=0,simT=0,quiet=0,nud=0,fin=false;
 const end=()=>{if(fin)return;fin=true;bs.forEach(b=>{b.v=[0,0,0];b.w=[0,0,0]});let rd=bs.map(d3Read);
  rd.forEach((x,i)=>{if(!x.flat){const b=bs[i],rs=d3Rest(b.sp.f,x.val,0),yw=Math.atan2(b.M[2],b.M[0]);b.q=d3Rest(b.sp.f,x.val,yw).q;b.p[1]=Math.min(b.p[1],-rs.h*b.S)}});
  d3Paint(bs);rd=bs.map(d3Read);done(d3Values(f,n,bs,rd),bs)};
 const frame=now=>{if(fin)return;if(!box.isConnected){end();return}const dt=Math.min(.05,(now-last)/1000);last=now;acc+=dt;let k=0;
  while(acc>=DT&&k<12){d3Step(bs,W,D,DT);acc-=DT;simT+=DT;k++;
   const q=bs.every(b=>Math.hypot(b.v[0],b.v[1],b.v[2])<14&&Math.hypot(b.w[0],b.w[1],b.w[2])<.9);quiet=q?quiet+DT:0;
   if(simT>3.5)bs.forEach(b=>{b.v=b.v.map(x=>x*.97);b.w=b.w.map(x=>x*.95)})}
  d3Paint(bs);
  if(quiet>.4){const rd=bs.map(d3Read);if(rd.every(x=>x.flat)||nud>=6)return end();nud++;bs.forEach((b,i)=>{if(!rd[i].flat){b.v=[(Math.random()-.5)*160,-420,(Math.random()-.5)*160];b.w=[(Math.random()-.5)*10,(Math.random()-.5)*10,(Math.random()-.5)*10]}});quiet=0}
  if(simT>10)return end();requestAnimationFrame(frame)};
 requestAnimationFrame(frame)}
