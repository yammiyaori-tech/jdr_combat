/* ===== Dés 3D physiques (CSS 3D + petit moteur de corps rigides) ===== */
const D3={cache:{},PHI:(1+Math.sqrt(5))/2};
const v3={sub:(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],add:(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]],mul:(a,k)=>[a[0]*k,a[1]*k,a[2]*k],dot:(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],
 cross:(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],len:a=>Math.hypot(a[0],a[1],a[2]),norm:a=>{const l=Math.hypot(a[0],a[1],a[2])||1;return[a[0]/l,a[1]/l,a[2]/l]}};
function d3Solid(f){const P=D3.PHI,s=[-1,1];let V,N,F;
 const byN=(V,N)=>N.map(n=>{n=v3.norm(n);const m=Math.max(...V.map(v=>v3.dot(v,n)));return V.map((v,i)=>[i,v3.dot(v,n)]).filter(x=>x[1]>m-1e-6).map(x=>x[0])});
 if(f==4){V=[[1,1,1],[1,-1,-1],[-1,1,-1],[-1,-1,1]];F=byN(V,V.map(v=>v.map(x=>-x)))}
 else if(f==6){V=[];s.forEach(x=>s.forEach(y=>s.forEach(z=>V.push([x,y,z]))));F=byN(V,[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]])}
 else if(f==8){V=[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]];N=[];s.forEach(x=>s.forEach(y=>s.forEach(z=>N.push([x,y,z]))));F=byN(V,N)}
 else if(f==12){V=[];s.forEach(x=>s.forEach(y=>s.forEach(z=>V.push([x,y,z]))));s.forEach(a=>s.forEach(b=>{V.push([0,a/P,b*P]);V.push([a/P,b*P,0]);V.push([a*P,0,b/P])}));N=[];s.forEach(a=>s.forEach(b=>{N.push([0,a*P,b]);N.push([a*P,b,0]);N.push([a,0,b*P])}));F=byN(V,N)}
 else if(f==20){V=[];s.forEach(a=>s.forEach(b=>{V.push([0,a,b*P]);V.push([a,b*P,0]);V.push([a*P,0,b])}));const ed=V.flatMap((a,i)=>V.map((b,j)=>[i,j,v3.len(v3.sub(a,b))]).filter(x=>x[1]>i)),m=Math.min(...ed.map(x=>x[2])),ad=(i,j)=>Math.abs(v3.len(v3.sub(V[i],V[j]))-m)<1e-6;F=[];for(let i=0;i<12;i++)for(let j=i+1;j<12;j++)for(let k=j+1;k<12;k++)if(ad(i,j)&&ad(j,k)&&ad(i,k))F.push([i,j,k])}
 else{/* d10 : trapèdre pentagonal */const c=Math.cos(Math.PI/5),a=.105,h=a*(1+c)/(1-c);V=[[0,0,h],[0,0,-h]];for(let k=0;k<10;k++){const t=k*Math.PI/5;V.push([Math.cos(t),Math.sin(t),k%2?-a:a])}F=[];for(let k=0;k<10;k+=2){F.push([0,2+k,2+(k+1)%10,2+(k+2)%10])}for(let k=1;k<10;k+=2){F.push([1,2+k,2+(k+1)%10,2+(k+2)%10])}
  V=V.map(v=>[v[0],v[2],v[1]])}
 const R=Math.max(...V.map(v3.len));V=V.map(v=>v3.mul(v,1/R));return{V,F}}
function d3Geo(f){if(D3.cache[f])return D3.cache[f];const{V,F}=d3Solid(f);
 const faces=F.map(ids=>{let p=ids.map(i=>V[i]);const c=p.reduce(v3.add,[0,0,0]).map(x=>x/p.length);
  let n=v3.norm(v3.cross(v3.sub(p[1],p[0]),v3.sub(p[2],p[0])));if(v3.dot(n,c)<0)n=v3.mul(n,-1);
  const e=p.map((q,i)=>v3.len(v3.sub(p[(i+1)%p.length],q))),sq=p.length==4&&Math.max(...e)-Math.min(...e)<1e-6;
  let up=sq?v3.add(p[0],p[1]).map((x,i)=>x/2-c[i]):v3.sub(p[0],c);up=v3.sub(up,v3.mul(n,v3.dot(up,n)));up=v3.norm(up);
  const w=v3.mul(up,-1),u=v3.cross(w,n);
  let q=p.map((x,k)=>{const d=v3.sub(x,c);return[v3.dot(d,u),v3.dot(d,w),ids[k]]});q.sort((a,b)=>Math.atan2(a[1],a[0])-Math.atan2(b[1],b[0]));
  const bx0=Math.min(...q.map(x=>x[0])),bx1=Math.max(...q.map(x=>x[0])),by0=Math.min(...q.map(x=>x[1])),by1=Math.max(...q.map(x=>x[1])),rin=Math.min(...q.map((x,i)=>{const y=q[(i+1)%q.length],dx=y[0]-x[0],dy=y[1]-x[1];return Math.abs(x[0]*dy-x[1]*dx)/Math.hypot(dx,dy)}));
  return{c,n,u,w,q,bx0,bx1,by0,by1,rin,off:v3.dot(n,c)}});
 const N=faces.length,lab=Array(N).fill(0);let a=1;faces.forEach((fa,i)=>{if(lab[i])return;lab[i]=a;const j=faces.findIndex((g,k)=>k!=i&&!lab[k]&&v3.dot(g.n,fa.n)<-.999);if(j>=0)lab[j]=N+1-a;a++});
 faces.forEach((fa,i)=>fa.lab=lab[i]);
 return D3.cache[f]={faces,V}}
/* quaternions [x,y,z,w] */
const qm={mul:(a,b)=>[a[3]*b[0]+a[0]*b[3]+a[1]*b[2]-a[2]*b[1],a[3]*b[1]-a[0]*b[2]+a[1]*b[3]+a[2]*b[0],a[3]*b[2]+a[0]*b[1]-a[1]*b[0]+a[2]*b[3],a[3]*b[3]-a[0]*b[0]-a[1]*b[1]-a[2]*b[2]],
 ax:(x,y,z,t)=>{const l=Math.hypot(x,y,z)||1,s=Math.sin(t/2)/l;return[x*s,y*s,z*s,Math.cos(t/2)]},
 nz:q=>{const l=Math.hypot(...q);return q.map(x=>x/l)},
 mat:q=>{const[x,y,z,w]=q;return[1-2*(y*y+z*z),2*(x*y-z*w),2*(x*z+y*w),2*(x*y+z*w),1-2*(x*x+z*z),2*(y*z-x*w),2*(x*z-y*w),2*(y*z+x*w),1-2*(x*x+y*y)]},
 fromM:m=>{const t=m[0][0]+m[1][1]+m[2][2];let q;
  if(t>0){const s=Math.sqrt(t+1)*2;q=[(m[2][1]-m[1][2])/s,(m[0][2]-m[2][0])/s,(m[1][0]-m[0][1])/s,s/4]}
  else if(m[0][0]>m[1][1]&&m[0][0]>m[2][2]){const s=Math.sqrt(1+m[0][0]-m[1][1]-m[2][2])*2;q=[s/4,(m[0][1]+m[1][0])/s,(m[0][2]+m[2][0])/s,(m[2][1]-m[1][2])/s]}
  else if(m[1][1]>m[2][2]){const s=Math.sqrt(1+m[1][1]-m[0][0]-m[2][2])*2;q=[(m[0][1]+m[1][0])/s,s/4,(m[1][2]+m[2][1])/s,(m[0][2]-m[2][0])/s]}
  else{const s=Math.sqrt(1+m[2][2]-m[0][0]-m[1][1])*2;q=[(m[0][2]+m[2][0])/s,(m[1][2]+m[2][1])/s,s/4,(m[1][0]-m[0][1])/s]}return qm.nz(q)},
 css:q=>{const[x,y,z,w]=q;return`matrix3d(${1-2*(y*y+z*z)},${2*(x*y+z*w)},${2*(x*z-y*w)},0,${2*(x*y-z*w)},${1-2*(x*x+z*z)},${2*(y*z+x*w)},0,${2*(x*z+y*w)},${2*(y*z-x*w)},${1-2*(x*x+y*y)},0,0,0,0,1)`},
 rnd:()=>qm.nz([Math.random()-.5,Math.random()-.5,Math.random()-.5,Math.random()-.5])};
const mv=(m,v)=>[m[0]*v[0]+m[1]*v[1]+m[2]*v[2],m[3]*v[0]+m[4]*v[1]+m[5]*v[2],m[6]*v[0]+m[7]*v[1]+m[8]*v[2]],
 mtv=(m,v)=>[m[0]*v[0]+m[3]*v[1]+m[6]*v[2],m[1]*v[0]+m[4]*v[1]+m[7]*v[2],m[2]*v[0]+m[5]*v[1]+m[8]*v[2]];
/* orientation : les axes (u,w,n) de la face deviennent T=[Tu,Tw,Tn] dans le monde (y vers le bas) */
const T_UP=[[1,0,0],[0,0,1],[0,-1,0]],T_DOWN=[[1,0,0],[0,0,-1],[0,1,0]],T_VIEW=[[1,0,0],[0,1,0],[0,0,1]];
function d3Orient(fa,T,yaw){const B=[fa.u,fa.w,fa.n],m=[[0,0,0],[0,0,0],[0,0,0]];for(let r=0;r<3;r++)for(let c=0;c<3;c++)m[r][c]=T[0][r]*B[0][c]+T[1][r]*B[1][c]+T[2][r]*B[2][c];
 const q=qm.fromM(m);return yaw?qm.mul(qm.ax(0,1,0,yaw),q):q}
/* repos : valeur « lab » visible dessus (d4 : sommet « lab » vers le haut) */
function d3Rest(f,lab,yaw){const g=d3Geo(f);if(f==4){const fa=g.faces[lab-1];return{q:d3Orient(fa,T_DOWN,yaw),h:fa.off}}
 const fa=g.faces.find(x=>x.lab==lab)||g.faces[0];return{q:d3Orient(fa,T_UP,yaw),h:fa.off}}
/* ---- corps rigides ---- */
const G_=3800,DT=1/240;let SPIN0=7,SPIN1=13,FR=3,AD=4.5;
function d3Body(sp,S){const g=d3Geo(sp.f);return{sp,S,g,p:[0,-S,0],v:[0,0,0],q:[0,0,0,1],w:[0,0,0],I:.25*S*S,M:null,VW:null}}
function d3World(b){const M=b.M=qm.mat(b.q),S=b.S;b.VW=b.g.V.map(v=>{const r=mv(M,[v[0]*S,v[1]*S,v[2]*S]);return[r[0]+b.p[0],r[1]+b.p[1],r[2]+b.p[2]]})}
function d3Shift(b,d){b.p[0]+=d[0];b.p[1]+=d[1];b.p[2]+=d[2];b.VW.forEach(P=>{P[0]+=d[0];P[1]+=d[1];P[2]+=d[2]})}
function d3Contact(a,b,pt,n,e,mu){
 const ra=v3.sub(pt,a.p);let va=v3.add(a.v,v3.cross(a.w,ra)),rb,vb=[0,0,0];
 if(b){rb=v3.sub(pt,b.p);vb=v3.add(b.v,v3.cross(b.w,rb))}
 const vn=v3.dot(v3.sub(va,vb),n);if(vn>=0)return;
 const rna=v3.cross(ra,n),rnb=b?v3.cross(rb,n):null;let den=1+v3.dot(rna,rna)/a.I;if(b)den+=1+v3.dot(rnb,rnb)/b.I;
 const j=-(1+(vn<-90?e:0))*vn/den;
 const app=(J,nn,rna_,rnb_)=>{a.v=v3.add(a.v,v3.mul(nn,J));a.w=v3.add(a.w,v3.mul(rna_,J/a.I));if(b){b.v=v3.sub(b.v,v3.mul(nn,J));b.w=v3.sub(b.w,v3.mul(rnb_,J/b.I))}};
 app(j,n,rna,rnb);
 va=v3.add(a.v,v3.cross(a.w,ra));if(b)vb=v3.add(b.v,v3.cross(b.w,rb));
 const vr=v3.sub(va,vb),vt=v3.sub(vr,v3.mul(n,v3.dot(vr,n))),sp=v3.len(vt);
 if(sp>1e-6){const t=v3.mul(vt,1/sp),rta=v3.cross(ra,t),rtb=b?v3.cross(rb,t):null;let d2=1+v3.dot(rta,rta)/a.I;if(b)d2+=1+v3.dot(rtb,rtb)/b.I;
  const jt=Math.min(sp/d2,mu*j);app(-jt,t,rta,rtb)}}
function d3Inside(P,B){const l=mtv(B.M,v3.sub(P,B.p));let best=-1e9,bk=-1;for(let k=0;k<B.g.faces.length;k++){const fa=B.g.faces[k],d=v3.dot(fa.n,l)-fa.off*B.S;if(d>0)return null;if(d>best){best=d;bk=k}}return{depth:-best,n:mv(B.M,B.g.faces[bk].n)}}
function d3Step(bs,W,D,dt){
 for(const b of bs){b.v[1]+=G_*dt;b.p[0]+=b.v[0]*dt;b.p[1]+=b.v[1]*dt;b.p[2]+=b.v[2]*dt;
  const w=b.w;if(Math.abs(w[0])+Math.abs(w[1])+Math.abs(w[2])>1e-9){const dq=qm.mul([w[0],w[1],w[2],0],b.q);b.q=qm.nz(b.q.map((x,i)=>x+.5*dt*dq[i]))}
  d3World(b)}
 const hx=W/2,hz=D/2;
 for(const b of bs){let my=0,a=0,c=0,e=0,g=0;for(const P of b.VW){if(P[1]>my)my=P[1];if(P[0]-hx>a)a=P[0]-hx;if(-hx-P[0]>c)c=-hx-P[0];if(P[2]-hz>e)e=P[2]-hz;if(-hz-P[2]>g)g=-hz-P[2]}
  if(my||a||c||e||g)d3Shift(b,[-a+c,-my,-e+g])}
 for(let it=0;it<6;it++){
  for(const b of bs)for(const P of b.VW){
   if(P[1]>-.3)d3Contact(b,null,P,[0,-1,0],.36,.55);
   if(P[0]>hx-.3)d3Contact(b,null,P,[-1,0,0],.45,.3);if(P[0]<-hx+.3)d3Contact(b,null,P,[1,0,0],.45,.3);
   if(P[2]>hz-.3)d3Contact(b,null,P,[0,0,-1],.45,.3);if(P[2]<-hz+.3)d3Contact(b,null,P,[0,0,1],.45,.3)}
  for(let i=0;i<bs.length;i++)for(let j=i+1;j<bs.length;j++){const A=bs[i],B=bs[j],rr=(A.S+B.S);
   if(Math.abs(A.p[0]-B.p[0])>rr||Math.abs(A.p[1]-B.p[1])>rr||Math.abs(A.p[2]-B.p[2])>rr)continue;
   for(const P of A.VW){const h=d3Inside(P,B);if(h){d3Shift(A,v3.mul(h.n,h.depth*.5));d3Shift(B,v3.mul(h.n,-h.depth*.5));d3Contact(A,B,P,h.n,.3,.4)}}
   for(const P of B.VW){const h=d3Inside(P,A);if(h){d3Shift(B,v3.mul(h.n,h.depth*.5));d3Shift(A,v3.mul(h.n,-h.depth*.5));d3Contact(B,A,P,h.n,.3,.4)}}}}
 for(const b of bs){const gr=b.VW.some(P=>P[1]>-1.5);b.v=b.v.map(x=>x*(1-.15*dt));
  if(gr){b.w=b.w.map(x=>x*(1-AD*dt));b.v[0]*=1-FR*dt;b.v[2]*=1-FR*dt}}}
function d3Launch(bs,W,D){const n=bs.length,S=bs[0].S,cols=Math.min(n,Math.max(1,Math.floor(W/(S*2.9))));
 bs.forEach((b,i)=>{const row=Math.floor(i/cols),col=i%cols,inRow=Math.min(cols,n-row*cols);
  b.p=[(col-(inRow-1)/2)*S*2.7+(Math.random()-.5)*S*.5,-S*(2+Math.random()*1.6)-row*S*2.3,-D/2+S*1.8+Math.random()*S*.6];
  const k=D/330;b.v=[(Math.random()-.5)*300,-(120+Math.random()*320),(380+Math.random()*320)*k];
  const ax=v3.norm([Math.random()-.5,Math.random()-.5,Math.random()-.5]),sp=SPIN0+Math.random()*SPIN1;b.w=v3.mul(ax,sp);b.q=qm.rnd()})}
function d3Read(b){const M=b.M=qm.mat(b.q),g=b.g;
 if(b.sp.f==4){let bi=0,my=1e9;g.V.forEach((v,i)=>{const y=M[3]*v[0]+M[4]*v[1]+M[5]*v[2];if(y<my){my=y;bi=i}});let fl=-1;g.faces.forEach(fa=>{const ny=M[3]*fa.n[0]+M[4]*fa.n[1]+M[5]*fa.n[2];if(ny>fl)fl=ny});return{val:bi+1,flat:fl>.97}}
 let best=-2,bl=1;g.faces.forEach(fa=>{const ny=-(M[3]*fa.n[0]+M[4]*fa.n[1]+M[5]*fa.n[2]);if(ny>best){best=ny;bl=fa.lab}});return{val:bl,flat:best>.97}}
const D3L={n:l=>String(l),units:l=>String(l%10),tens:l=>l==10?'00':String(l*10)};
const can3d=(n,f)=>(f==100?2*n:n)<=12,dsize=(k,f)=>(k==1?44:k==2?37:k<=4?31:k<=6?27:k<=9?23:20)*(f==4?1.15:1);
function d3SpecList(f,n){const out=[];for(let i=0;i<n;i++){if(f==100){out.push({f:10,fn:D3L.tens,kind:l=>l==10?'crit':'norm',i,part:'t'});out.push({f:10,fn:D3L.units,kind:l=>l==10?'crit':l==1?'fail':'norm',i,part:'u'})}
 else out.push({f,fn:D3L.n,kind:l=>l==f?'crit':l==1?'fail':'norm',i,part:'n'})}return out}
function d3Values(f,n,bs,rd){const r=[];for(let i=0;i<n;i++)r.push(0);
 bs.forEach((b,k)=>{const x=rd[k].val,i=b.sp.i;if(f==100){if(b.sp.part=='t')r[i]+=(x%10)*10;else r[i]+=x%10}else r[i]=x});
 if(f==100)for(let i=0;i<n;i++)if(!r[i])r[i]=100;return r}


