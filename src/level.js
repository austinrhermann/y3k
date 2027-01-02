// Plans a battlefield before anything gets built: the lay of the land, downtowns and the roads between them, what stands on
// each plot, street furniture. A war is fought in a city that fills the whole map, a line battle around a few towns in the open.
// Lengths are in meters, x and z run from -HALF to HALF, team 0 forms up at the +z edge
import {n3} from './models/kit.js';import {CELL as C,S_TOWER,S_STACK,S_GLASS,S_WALL,S_BAR,S_BRICK,S_CONT} from './ruins.js';
// Half the length of a side. A battlefield is n tiles of 142 m across: 6 for a line battle, more when the two sides have bases
export let HALF=420;export const sizeMap=n=>{HALF=n*71-6};
const ss=v=>{v=v<0?0:v>1?1:v;return v*v*(3-2*v)},cl=(v,a,b)=>v<a?a:v>b?b:v,hyp=Math.hypot;
// how far a point is outside a rectangle
const off=(q,x,z)=>hyp(Math.max(q.x0-x,0,x-q.x1),Math.max(q.z0-z,0,z-q.z1));
// storeys: low 14-34 m, middle 38-65 m, upper middle 67-96 m, tall 100-135 m, then two sizes of skyscraper up to 225 m
const TIER=[[3,7],[8,13],[14,20],[21,28],[30,38],[40,47]];
// a smooth line through points, one point every 5 m or so
const curve=P=>{const O=[];for(let i=0;i<P.length-1;i++){const a=P[Math.max(0,i-1)],b=P[i],c=P[i+1],d=P[Math.min(P.length-1,i+2)],n=Math.max(1,Math.ceil(hyp(c[0]-b[0],c[1]-b[1])/5));for(let k=0;k<n;k++){const t=k/n,q=j=>.5*(2*b[j]+(c[j]-a[j])*t+(2*a[j]-5*b[j]+4*c[j]-d[j])*t*t+(3*b[j]-a[j]-3*c[j]+d[j])*t*t*t);O.push([q(0),q(1)])}}O.push(P[P.length-1]);return O};
// zones: ground the two sides form up on, kept flat and clear. open: a firing range down the middle
export function plan(R,{zones,open}){
 const i_=(a,b)=>a+(R()*(b-a+1)|0),r_=(a,b)=>a+R()*(b-a),pick=a=>a[R()*a.length|0],shuf=a=>{for(let i=a.length-1;i>0;i--){const j=R()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a},fl=t=>i_(...TIER[t]);
 const towns=[],roads=[],lots=[],shells=[],props=[],heaps=[],pits=[],rails=[],parks=[],E=HALF,big=E/420,more=n=>Math.round(n*big*big);
 const zone=(q,g)=>zones.some(p=>q.x1>p.x0-g&&q.x0<p.x1+g&&q.z1>p.z0-g&&q.z0<p.z1+g),gap=(a,b)=>hyp(Math.max(a.x0-b.x1,b.x0-a.x1,0),Math.max(a.z0-b.z1,b.z0-a.z1,0));
 // ------------------------------------------------------------------ downtowns: plots of L rooms with streets S meters wide
 const town=(cx,cz,cols,rows,L,S,core)=>{const w=cols*L*C+(cols-1)*S,d=rows*L*C+(rows-1)*S,x0=cx-w/2,z0=cz-d/2,row=(a,n)=>Array.from({length:n},(_,i)=>[a+i*(L*C+S),L]),mid=(a,n)=>Array.from({length:n+1},(_,i)=>a-S/2+i*(L*C+S));return{kind:core?'core':'down',cx,cz,cols,rows,S,core,x0,x1:x0+w,z0,z1:z0+d,px:row(x0,cols),pz:row(z0,rows),xs:mid(x0,cols),zs:mid(z0,rows)}};
 // a drained canal between the middle of the map and one of the bases, bending off on the sides. Roads cross it on embankments
 const canal=[];let depth=0;if(!open&&R()<.4){const s=R()<.5?-1:1,q=s*r_(177,184)*big,a=s*r_(-150,80)*big,b=s*r_(-150,80)*big,n=R()*6;depth=r_(8,11);for(let i=-E;i<=E;i+=8)canal.push([i,q+(i<0?a:b)*ss((Math.abs(i)-120)/250)+Math.sin(i/60+n)*4])}
 const wet=(x,z)=>{let b=1e9;for(const p of canal){const d=hyp(p[0]-x,p[1]-z);if(d<b)b=d}return b};
 const found=(make,g,n=90)=>{for(let i=0;i<n;i++){const t=make(),m=t.S+10;if(t.x0<-E+m||t.x1>E-m||t.z0<-E+m||t.z1>E-m||zone(t,t.S+6)||towns.some(q=>gap(q,t)<g)||canal.some(([x,z])=>off(t,x,z)<t.S/2+20))continue;towns.push(t);return t}return null};
 // ------------------------------------------------------------------ the city of a war: quarters side by side from edge to edge, main roads between them.
 // A quarter is a rectangle, its sides are the middle lines of the roads around it. kind: 'core' and 'down' have towers, 'mid' blocks of
 // flats, 'low' rows of houses, 'works' halls and yards, 'field' was flattened, 'green' is a hill with trees
 const main=[],war=zones.some(q=>q.things);
 const city=()=>{const f=Math.min(...zones.flatMap(q=>[Math.abs(q.z0),Math.abs(q.z1)]))-22,W=Math.max(...zones.map(q=>q.x1))+20,LOW=108,Q=[],way=(h,q,a,b,k='main')=>main.push({h,q,a,b,k}),s=R()<.5?-1:1;
  // downtown somewhere near the middle, four areas laid round it like the sails of a windmill, one in each corner beside the bases
  const[c,n]=pick(f>280?[[4,4],[5,4],[5,4],[6,3],[5,3]]:[[4,3],[5,3],[4,3]]),L=6,S=28,w=c*L*C+(c-1)*S,d=n*L*C+(n-1)*S,T=town(r_(-60,60),r_(-26,26)*(f>280?1:.6),c,n,L,S,1),K={x0:T.x0-S/2,x1:T.x1+S/2,z0:T.z0-S/2,z1:T.z1+S/2};towns.push(T);T.mx=Math.round(c/2);T.mz=Math.round(n/2);
  const X=T.xs[T.mx],Z=T.zs[T.mz],l=s>0?K.x0:K.x1,r=s>0?K.x1:K.x0,box=(a,b,z0,z1)=>({x0:Math.min(a,b),x1:Math.max(a,b),z0,z1}),A=[box(-E*s,r,-f,K.z0),box(r,E*s,-f,K.z1),box(l,E*s,K.z1,f),box(-E*s,l,K.z0,f)];
  const wy=(h,q,a,b,k)=>way(h,q,Math.min(a,b),Math.max(a,b),k);wy(1,K.z0,-E*s,r);wy(0,r,-f,K.z1);wy(1,K.z1,l,E*s);wy(0,l,K.z0,f);
  for(const e of[-1,1]){way(1,e*f,-E,E);for(const q of[-1,1]){wy(0,q*W,e*f,e*E);A.push({...box(q*W,q*E,Math.min(e*f,e*E),Math.max(e*f,e*E)),c:1})}}
  const part=(q,v,p)=>v?[{...q,x1:p},{...q,x0:p}]:[{...q,z1:p},{...q,z0:p}],fits=(q,v,p)=>v?p-q.x0>=LOW&&q.x1-p>=LOW:p-q.z0>=LOW&&q.z1-p>=LOW;let B=[...A];
  // the avenues go on through the areas next to downtown, and a railway may run along one side of the map
  const through=(v,p,k,on)=>{const O=[];for(const q of B){if(!on(q)||!fits(q,v,p)){O.push(q);continue}O.push(...part(q,v,p));if(k)way(v?0:1,p,v?q.z0:q.x0,v?q.z1:q.x1,k)}B=O};
  through(1,X,'ave',q=>!q.c&&X>q.x0&&X<q.x1);through(0,Z,'ave',q=>!q.c&&Z>q.z0&&Z<q.z1);
  if(R()<.55){const e=R()<.5?-1:1,q=e*r_(E-165,E-122),on=b=>q>b.x0&&q<b.x1;if(B.every(b=>!on(b)||fits(b,1,q))){through(1,q,null,on);rails.push({h:false,q})}}
  const split=q=>{const w=q.x1-q.x0,d=q.z1-q.z0,v=w>d*1.2||w>d*.83&&R()<.5,l=v?w:d;if(Math.max(w,d)<275||l<LOW*2){Q.push(q);return}const p=(v?q.x0:q.z0)+cl(l*r_(.38,.62),LOW,l-LOW);way(v?0:1,p,v?q.z0:q.x0,v?q.z1:q.x1);for(const o of part(q,v,p))split(o)};B.forEach(split);
  // what they are: the closer to the middle the taller, works and flattened ground scattered among the rest
  const far=q=>hyp((q.x0+q.x1)/2-T.cx,((q.z0+q.z1)/2-T.cz)*1.15);Q.sort((a,b)=>far(a)-far(b));const kinds=shuf(['works','works','low','low','low','mid','mid','mid','mid','field',...(Q.length>19?['works','low','low','mid','mid','down','field']:[])]);
  Q.forEach((q,i)=>{q.kind=i<2?'down':i<5?pick(['mid','mid','down']):kinds[i%kinds.length]});{const g=Q.slice(5).filter(q=>q.x0>-E+1&&q.x1<E-1||q.z0>-E+1&&q.z1<E-1).sort((a,b)=>(a.x1-a.x0)*(a.z1-a.z0)-(b.x1-b.x0)*(b.z1-b.z0))[0];if(g)g.kind='green'}
  const H=15,ed=14,broad=p=>Math.abs(p-X)<.1||Math.abs(p-Z)<.1?4.5:0,fit=(a,b,l,top)=>{const n=Math.max(1,Math.round((b-a+27)/(l*C+27))),k=Math.min(n*top,Math.floor((b-a-(n-1)*25.5)/C)),S=n>1?(b-a-k*C)/(n-1):27,P=[];let p=a;for(let i=0;i<n;i++){const m=Math.floor(k*(i+1)/n)-Math.floor(k*i/n);P.push([p,m]);p+=m*C+S}return{P,S}};
  for(const q of Q){const x0=q.x0<=-E?-E+ed:q.x0+H+broad(q.x0),x1=q.x1>=E?E-ed:q.x1-H-broad(q.x1),z0=q.z0<=-E?-E+ed:q.z0+H+broad(q.z0),z1=q.z1>=E?E-ed:q.z1-H-broad(q.z1);if(q.kind==='green'){greens.push({x0,x1,z0,z1});continue}
   const l=({works:[9,10,11],low:[5,6,7],mid:[6,7,9,10],field:[7,9]})[q.kind]||[6,7],k=pick(l),g=pick(l),a=fit(x0,x1,k,k+2),b=fit(z0,z1,g,g+2),mid=(P,S,u,v)=>[u,...P.slice(1).map(p=>p[0]-S/2),v];
   towns.push({kind:q.kind,cx:(x0+x1)/2,cz:(z0+z1)/2,cols:a.P.length,rows:b.P.length,S:27,sx:a.S,sz:b.S,core:0,x0,x1,z0,z1,px:a.P,pz:b.P,xs:mid(a.P,a.S,q.x0,q.x1),zs:mid(b.P,b.S,q.z0,q.z1)})}
  // from each base to the road in front of it
  for(const q of zones){const e=q.z0+q.z1>0?1:-1;way(0,0,...(e>0?[f,E-72]:[-E+72,-f]),'ave')}};
 const greens=[];
 if(war)city();
 else if(open)for(const s of[-1,1])found(()=>town(s*r_(190,235),r_(-120,120),3,i_(3,4),6,28,1),60);
 else{found(()=>{const[c,r]=pick([[4,4],[5,4],[5,4],[6,3],[5,3]]);return town(r_(-95,95),r_(-34,34),c,r,pick([6,6,7]),28,1)},60);
  const n=more(i_(3,4));for(let i=0;i<n;i++)found(()=>{const[c,r]=pick([[3,3],[3,2],[2,3],[4,2],[2,2],[3,3]]);return town(r_(80-E,E-80),r_(80-E,E-80),c,r,pick([5,6,6,7]),27,0)},46)}
 const core=towns[0];
 // ------------------------------------------------------------------ roads. hw: half the width of the asphalt, sw: sidewalk
 const road=(p,hw,sw,k)=>{const r={p,hw,sw,k};roads.push(r);return r};
 for(const m of main){const a=Math.max(-E+4,m.a),b=Math.min(E-4,m.b);road(m.h?[[a,m.q],[b,m.q]]:[[m.q,a],[m.q,b]],m.k==='ave'?11:8,m.k==='ave'?8:6.5,m.k)}
 for(const t of towns){t.mx=Math.round(t.cols/2);t.mz=Math.round(t.rows/2);
  // some stretches are built over, those at the canal end at its banks
  t.shut=[];const line=(vert,i,n)=>{const edge=i===0||i===(vert?t.cols:t.rows);if(edge&&war)return;const q=(vert?t.xs:t.zs)[i],e=vert?t.zs:t.xs,av=t.core&&i===(vert?t.mx:t.mz),hw=av?9:6.5,cut=new Set();if(!edge&&!av)for(let k=0;k<n;k++){if(war&&canal.length&&[0,.25,.5,.75,1].some(u=>{const p=e[k]+(e[k+1]-e[k])*u;return wet(vert?q:p,vert?p:q)<30})){cut.add(k);continue}if(R()<(t.core?.42:.36)&&!cut.has(k-1)){cut.add(k);t.shut.push([vert,i,k])}}let a=0;for(let k=0;k<=n;k++)if(k===n||cut.has(k)){if(k>a)road(vert?[[q,e[a]],[q,e[k]]]:[[e[a],q],[e[k],q]],hw,((vert?t.sx:t.sz)||t.S)/2-hw,av?'ave':'st');a=k+1}};t.xs.forEach((x,i)=>line(1,i,t.rows));t.zs.forEach((z,i)=>line(0,i,t.cols))}
 const near=(x,z,skip)=>{let b=null,bd=1e9;for(const r of roads){if(r===skip||skip?.includes?.(r)||r.k==='rail')continue;for(let i=0;i<r.p.length-1;i++){const[ax,az]=r.p[i],[bx,bz]=r.p[i+1],dx=bx-ax,dz=bz-az,l=dx*dx+dz*dz||1,t=cl(((x-ax)*dx+(z-az)*dz)/l,0,1),X=ax+dx*t,Z=az+dz*t,d=hyp(x-X,z-Z);if(d<bd){bd=d;b={d,x:X,z:Z,r,a:Math.atan2(dx,dz)}}}}return b||{d:1e9,r:{hw:0,sw:0}}};
 const clearOf=(p,own)=>p.every(([x,z])=>towns.every(t=>t===own||off(t,x,z)>t.S/2-4)&&Math.abs(x)<E&&Math.abs(z)<E);
 if(core&&!open&&!war){const X=core.xs[core.mx],Z=core.zs[core.mz],z1=core.zs[core.rows],z0=core.zs[0],x0=core.xs[0],x1=core.xs[core.cols];
  // the avenues: one from base to base through the middle of town, one across the map
  for(const[s,e]of[[1,z1],[-1,z0]]){const q=zones.find(q=>q.z0*s>0||q.z1*s>0),f=q?Math.min(Math.abs(q.z0),Math.abs(q.z1)):230;for(let t=0;t<8;t++){const b=(t?r_(-70,70):0),m=(Math.abs(e)+f)/2,p=curve([[b,s*(E-4)],[b,s*(f+26)],[b*.6+X*.4,s*Math.max(m,f-8)],[X,e+s*16],[X,e]]);if(t<7&&!clearOf(p,core))continue;road(p,9,4,'ave');break}}
  for(const[s,e]of[[1,x1],[-1,x0]])for(let t=0;t<14;t++){const b=r_(-150,150),p=curve([[s*(E-4),b],[s*(E-70),b],[e+s*26,Z],[e,Z]]);if(!clearOf(p,core)||p.some(([x,z])=>zone({x0:x,x1:x,z0:z,z1:z},10)))continue;road(p,9,4,'ave');break}}
 if(!war)for(const t of towns){if(t===core&&!open)continue;const own=roads.filter(r=>r.p.length===2&&r.p.every(([x,z])=>x>=t.xs[0]-1&&x<=t.xs[t.cols]+1&&z>=t.zs[0]-1&&z<=t.zs[t.rows]+1)),L=[];
  for(const[x,z,dx,dz]of[[t.xs[t.mx],t.zs[0],0,-1],[t.xs[t.mx],t.zs[t.rows],0,1],[t.xs[0],t.zs[t.mz],-1,0],[t.xs[t.cols],t.zs[t.mz],1,0]]){const q=near(x+dx*30,z+dz*30,own);if(q.d>260)continue;const p=curve([[x,z],[x+dx*18,z+dz*18],[(x+dx*40+q.x*1.4)/2.4,(z+dz*40+q.z*1.4)/2.4],[q.x,q.z]]);if(clearOf(p,t)&&!p.some(([x,z])=>zone({x0:x,x1:x,z0:z,z1:z},4)))L.push({p,d:q.d})}
  L.sort((a,b)=>a.d-b.d);for(const q of L.slice(0,2))road(q.p,6.5,3,'st');if(!L.length&&!open){const s=t.cx>0?1:-1,p=curve([[s>0?t.xs[t.cols]:t.xs[0],t.zs[t.mz]],[s*(E-4),t.zs[t.mz]+r_(-30,30)]]);if(clearOf(p,t))road(p,6.5,3,'st')}}
 if(open)road([[0,-E+4],[0,E-4]],9,4,'ave');
 // a railway line with a parked train
 for(const{h,q}of rails)roads.push({p:h?[[-E+2,q],[E-2,q]]:[[q,-E+2],[q,E-2]],hw:4.5,sw:0,k:'rail',h});
 if(!open&&!war&&R()<.6)for(let t=0;t<30;t++){const h=R()<.5,q=r_(-E+60,E-60),line=d=>h?{x0:-E,x1:E,z0:q-d,z1:q+d}:{x0:q-d,x1:q+d,z0:-E,z1:E};if(zone(line(7),4)||towns.some(t=>gap(t,line(6))<t.S-4)||canal.filter(p=>Math.abs((h?p[1]:p[0])-q)<34).length>9)continue;rails.push({h,q});roads.push({p:h?[[-E+2,q],[E-2,q]]:[[q,-E+2],[q,E-2]],hw:4.5,sw:0,k:'rail',h});break}
 // ------------------------------------------------------------------ the lay of the land
 const sd=R()*900,amp=open?0:r_(8,15),wl=r_(160,240),hills=[],ridges=[];
 if(!open){for(let i=more(i_(5,8)),t=0;i>0&&t<160;t++){const r=r_(55,120),x=r_(50-E,E-50),z=r_(80-E,E-80);if(zone({x0:x-r*.5,x1:x+r*.5,z0:z-r*.5,z1:z+r*.5},0)||hills.some(h=>hyp(h.x-x,h.z-z)<(h.r+r)*.7))continue;hills.push({x,z,r,h:r*r_(.2,.33),e:r_(.7,1.4)});i--}
  for(const q of greens){const r=Math.min(q.x1-q.x0,q.z1-q.z0)*.62;hills.push({x:(q.x0+q.x1)/2+r_(-12,12),z:(q.z0+q.z1)/2+r_(-12,12),r,h:r*r_(.22,.3),e:r_(.8,1.2)})}
  if(R()<.55){const a=r_(0,3.14),d=r_(-170,170);ridges.push({a,x:Math.cos(a)*d,z:-Math.sin(a)*d*.6,w:r_(36,54),h:r_(13,22),L:r_(130,240)})}}
 const wild=(x,z)=>{let y=(n3(x/wl+sd,z/wl+sd,5)-.5)*2.4*amp+(n3(x/wl*2.5+sd,z/wl*2.5,9)-.5)*.8*amp;for(const h of hills){const d=hyp(x-h.x,(z-h.z)*h.e)/h.r*(1+(n3(x/26,z/26,21)-.5)*.3);if(d<1)y+=h.h*(1-d*d)**1.6}
  for(const q of ridges){const u=(x-q.x)*Math.cos(q.a)-(z-q.z)*Math.sin(q.a),v=(x-q.x)*Math.sin(q.a)+(z-q.z)*Math.cos(q.a)+(n3(u/60+9,2,31)-.5)*40,k=Math.abs(v)/q.w;if(k<1&&Math.abs(u)<q.L)y+=q.h*ss(1-k)*ss((q.L-Math.abs(u))/60)*(.55+.9*n3(u/46+3,5,33))}return y};
 for(const t of towns)t.y=cl((wild(t.cx,t.cz)*2+wild(t.x0,t.z0)+wild(t.x1,t.z1)+wild(t.x0,t.z1)+wild(t.x1,t.z0))/6,-7,12)*(t.core?.8:1);
 // every town lies on a level of its own and keeps some of the slope. Between two of them the ground goes from one to the other
 const land=(x,z)=>{let y=wild(x,z),w=0,l=0;for(const t of towns){const d=off(t,x,z);if(d<77){const k=ss(1-(d-t.S)/50);w+=k;l+=k*(t.y+cl(y-t.y,-9,9)*.42)}}if(w>0)y+=(l/w-y)*Math.min(1,w);let f=ss((E-8-Math.max(Math.abs(x),Math.abs(z)))/56);for(const q of zones)f*=ss((off(q,x,z)-6)/74);if(open)f=0;return y*f};
 // ------------------------------------------------------------------ plots
 const styl=t=>t>3?pick([S_TOWER,S_TOWER,S_STACK,S_STACK,S_GLASS]):t>1?pick([S_TOWER,S_STACK,S_GLASS,1,3,0,4]):pick([0,0,1,2,2,3,4,S_BRICK,S_BRICK]);
 const lot=(x,z,nx,ny,nz,sty,ruin,mask,roof=1)=>{const b={x0:x,z0:z,x1:x+nx*C,z1:z+nz*C,nx,ny,nz,sty,ruin,mask,roof,y:land(x+nx*C/2,z+nz*C/2)};lots.push(b);return b};
 // a tower with a setback or a crown, filling its plot
 const tower=(x,z,w,d,t)=>{const s=styl(Math.max(2,t)),h=fl(t),cap=h-3,set=.45+R()*.3,q=R()*4|0;return lot(x,z,w,h,d,s,.08+R()*R()*.45,w<5||d<5?undefined:s===S_TOWER?(i,j,k)=>j<cap||i>0&&i<w-2&&k>1&&k<d-1:s===S_GLASS?(i,j,k)=>j<h*set||i>0&&i<w-1&&k>0&&k<d-1&&(j<h*.86||i>1&&i<w-2):(i,j,k)=>j<h*set||(q<2?(q?k>0:k<d-1):q>2?i>0:i<w-1),2)};
 const low=()=>.22+R()*.5,P=(k,x,z,a=R()*6.28,o)=>props.push({k,x,z,a,...o});
 // a row of houses in one piece, two or three rooms to a house and no two of the same height. v: the row runs along z
 const row=(x,z,n,v,w=3)=>{const h=[];while(h.length<n){const t=R()<.1?0:i_(2,6);for(let k=i_(2,3);k>0&&h.length<n;k--)h.push(t)}const t=Math.max(...h);if(t)lot(x,z,v?w:n,t,v?n:w,R()<.72?S_BRICK:pick([2,4]),low()*.8,(i,j,k)=>j<h[v?k:i],0)};
 // a tower that leaves some room around it when the plot is a large one
 const high=(x,z,n,m,t)=>{const a=Math.min(n,R()<.4?6:7),b=Math.min(m,R()<.4?6:7);tower(x+((n-a)>>1)*C,z+((m-b)>>1)*C,a,b,t)};
 const heap=(x,z,w,k=1)=>heaps.push({x,z,r:w*r_(.72,.9)*k,h:r_(7,13)}),pit=(x,z,w)=>pits.push({x,z,r:w*r_(.62,.76),d:r_(7,11)});
 const cars=(x,z,w,d)=>{parks.push({x0:x,x1:x+w,z0:z,z1:z+d,pave:1});for(let i=0;i<4;i++)for(let j=0;j<5;j++)if(R()<(war?.45:.62))P(pick(['car','car2','car3','car4','car','truck']),x+5+i*(w-10)/3,z+4+j*(d-8)/4,(i&1?Math.PI:0)+Math.PI/2+r_(-.12,.12));for(const s of[-1,1])P('lamp2',x+w/2,z+d/2+s*d*.3,Math.PI/2)};
 // halls, container yards and warehouses
 const works=(x,z,n,m)=>{const q=R(),v=m>n,a=v?m:n,b=v?n:m,w=n*C,d=m*C,put=(i,k,l,h,e,st,ru,f)=>v?lot(x+k*C,z+i*C,e,h,l,st,ru,f&&((i,j,k)=>f(k,j,i)),1):lot(x+i*C,z+k*C,l,h,e,st,ru,f,1);
  if(q<.07){heap(x+w/2,z+d/2,Math.min(w,d),.8);return}
  if(q<.36&&b>6){const h=i_(3,5),e=b-3;put(0,0,a,h,e,6,low(),(i,j,k)=>j<2||k<e-2);for(let i=i_(1,2),u=1;i>0;i--,u+=3.4)shells.push({k:'stack',x:v?x+(b-1)*C:x+(a-u)*C,z:v?z+(a-u)*C:z+(b-1)*C,a:0,s:r_(1.2,1.5),r:5,hp:2.2});for(let i=0;i<3;i++){const g=r_(1,a*.55)*C,e=(b-1.2)*C;P(pick(['truck','crates','dump']),v?x+e:x+g,v?z+g:z+e)}return}
  if(q<.72){for(let k=0;k+2<=b;k+=3){const h=i_(1,3),e=R()*99;put(0,k,a,h+1,2,S_CONT,.05,(i,j)=>{const u=n3((i>>1)*3.7+e,k*3.1,x*.1);return u>.24&&j<Math.ceil(u*(h+1.2))})}P('crates',x+w/2,z+d-2);return}
  if(q<.8&&Math.min(n,m)>10){shells.push({k:'plant',x:x+w*.42,z:z+d*.45,a:v?Math.PI/2:0,s:1.05,r:24,hp:2.5,size:7,cols:[[0,0],[22,-8],[25,8]]});return}
  if(q<.9){const e=Math.min(b,8);put(0,0,Math.min(a,10),i_(4,7),e,5,low());return}
  put(0,0,a,i_(2,3),b,6,low())};
 // what goes on one plot of a town, n by m rooms. f: 0 in the middle of the town, 1 at the corner
 const fill=(t,x,z,n,m,f)=>{const w=n*C,d=m*C,cx=x+w/2,cz=z+d/2,s=Math.min(w,d),k=t.kind,q=R(),T=k==='core'?(f<.45?pick([5,4,4,3,5]):f<.8?pick([2,3,3,1,4,2]):pick([1,2,2,0,1,3])):k==='mid'?pick([1,1,2,2,1,2,0,3]):k==='low'?pick([0,0,1]):f<.5?pick([3,4,2,3]):pick([1,2,0,1,2,2]);
  if(k==='works'){works(x,z,n,m);return}
  if(k==='field'){if(q<.3)heap(cx,cz,s);else if(q<.5)pit(cx,cz,s);else if(q<.86)lot(x,z,n,i_(4,8),m,styl(1),.82+R()*.12,undefined,0);else lot(x,z,Math.min(n,7),fl(1),Math.min(m,7),styl(2),.6+R()*.15);return}
  if(q<(f<.45?.02:.055)){heap(cx,cz,s);return}
  if(q<(f<.45?.04:.09)){pit(cx,cz,s);return}
  if(q<.14&&f>.3){// a square with a monument and trees
   parks.push({x0:x,x1:x+w,z0:z,z1:z+d,pave:k==='low'?0:1});shells.push({k:'obelisk',x:cx,z:cz,a:0,s:1.5,r:7,hp:1.4});for(const a of[-1,1])for(const b of[-1,0,1])P('tree',cx+a*w*.38,cz+b*d*.36);return}
  if(q<.19&&f>.3){cars(x,z,w,d);return}
  if(k==='low'&&q<.84){const v=m>n,a=v?m:n,b=v?n:m;row(x,z,a,v);if(b>5)row(v?x+(b-3)*C:x,v?z:z+(b-3)*C,a,v);if(b>6||b<6)for(let i=2;i>0;i--){const g=r_(1,a-1)*C,e=(b<6?r_(3.6,b-.3):b/2)*C;P('tree',v?x+e:x+g,v?z+g:z+e)}return}
  if(q<.3&&f>.3&&!t.crane&&k!=='low'){t.crane=1;const a=pick([0,1,2,3])*Math.PI/2;shells.push({k:'crane',x:x+w-6,z:z+d-6,a,s:1.35,r:6,hp:2.1});lot(x,z,Math.min(7,n-2),i_(5,11),Math.min(7,m-2),1,.62,undefined,0);return}
  if(T>2){const g=T>3&&R()<.25&&n<8&&m<8?1:0;if(g)tower(x+C/2,z+C/2,n-1,m-1,T);else high(x,z,n,m,T);return}
  const alt=()=>cl(T+pick([-1,0,0,1]),0,3),r=R(),v=Math.abs(n-m)<2?R()<.5:m>n,a=v?m:n,b=v?n:m,l=b>8?4:3;
  if(b>7&&R()<.45){// long slabs side by side with yards between them
   for(let u=0;u+3<=b;u+=b>8&&b<11?b-3>>1:b-3){const h=i_(0,1),e=a-h-i_(0,2);if(!v)lot(x+h*C,z+u*C,e,fl(alt()),3,styl(T),low());else lot(x+u*C,z+h*C,3,fl(alt()),e,styl(T),low())}}
  else if(r<.24&&b>5){// two rows facing each other
   if(!v){lot(x,z,a,fl(alt()),3,styl(T),low());lot(x,z+(b-l)*C,a,fl(alt()),l,styl(T),low())}else{lot(x,z,3,fl(alt()),a,styl(T),low());lot(x+(b-l)*C,z,l,fl(alt()),a,styl(T),low())}}
  else if(r<.52&&b>5){for(const[i,j]of[[0,0],[1,0],[0,1],[1,1]])if(R()<.9)lot(x+i*(n-3)*C,z+j*(m-3)*C,3,fl(alt()),3,styl(T),low())}// four small ones
  else if(r<.7&&b>5)lot(x,z,n,fl(Math.max(1,T)),m,styl(T),low(),(i,j,k)=>i<2||i>n-3||k<2||k>m-3);// around a courtyard
  else if(r<.82)lot(x,z,Math.min(n,9),i_(4,8),Math.min(m,9),5,low());// parking deck
  else high(x,z,n,m,Math.max(1,T))};
 for(const t of towns)for(let i=0;i<t.cols;i++)for(let j=0;j<t.rows;j++){const[x,n]=t.px[i],[z,m]=t.pz[j],a=t.cols>1?Math.abs(i-(t.cols-1)/2)/((t.cols-1)/2):0,b=t.rows>1?Math.abs(j-(t.rows-1)/2)/((t.rows-1)/2):0;
  // on the banks of the canal a plot is split up, and only the parts that are on firm ground get something
  if(war&&canal.length&&[[0,0],[1,0],[0,1],[1,1],[.5,.5]].some(([u,v])=>wet(x+u*n*C,z+v*m*C)<31)){const g=n>>1,e=m>>1;for(const[u,v]of[[0,0],[n-g,0],[0,m-e],[n-g,m-e]]){const X=x+u*C,Z=z+v*C;if([[0,0],[1,0],[0,1],[1,1]].every(([a,b])=>wet(X+a*g*C,Z+b*e*C)>30)&&R()<.85)lot(X,Z,Math.min(g,4),fl(R()<.7?0:1),Math.min(e,4),styl(1),low())}continue}
  fill(t,x,z,n,m,hyp(a,b)/1.414)}
 for(const t of towns)for(const[v,i,k]of t.shut){const w=5,[a,d]=(v?t.pz:t.px)[k],x=v?t.xs[i]-w*C/2:a,z=v?a:t.zs[i]-w*C/2;if(t.kind==='field')continue;if(t.kind==='low')row(v?x+C:x,v?z:z+C,d,v);else if(t.kind==='works')lot(x,z,v?w:d,i_(2,4),v?d:w,6,low());else lot(x,z,v?w:d,fl(pick(t.core?[1,2,2,3]:[0,1,1,2])),v?d:w,styl(2),low())}
 if(war)for(const[x,z]of canal)for(const s of[-1,1])if(R()<.34)P('tree',x+r_(-3,3),z+s*r_(32,38));
 // the hill with trees and what is left of a monument on top
 for(const q of greens){parks.push({...q});const w=q.x1-q.x0,d=q.z1-q.z0;for(let i=Math.round(w*d/700);i>0;i--)P('tree',q.x0+R()*w,q.z0+R()*d);shells.push({k:'obelisk',x:(q.x0+q.x1)/2,z:(q.z0+q.z1)/2,a:0,s:1.6,r:7,hp:1.4});for(const[u,v]of[[.16,.2],[.84,.8],[.2,.82],[.82,.18]])if(R()<.7)lot(q.x0+u*w-1.5*C,q.z0+v*d-1.5*C,3,i_(2,4),3,S_BRICK,.5+R()*.4,undefined,0)}
 // ------------------------------------------------------------------ everything outside the downtowns
 const taken=(q,g,rg=9)=>{if(q.x0<-E+22||q.x1>E-22||q.z0<-E+22||q.z1>E-22||zone(q,14)||open&&q.x0<44&&q.x1>-44||towns.some(t=>gap(t,q)<t.S+6)||lots.some(b=>gap(b,q)<g)||parks.some(b=>gap(b,q)<6)||shells.some(s=>off(q,s.x,s.z)<s.r+g*.7)||[...heaps,...pits].some(s=>off(q,s.x,s.z)<s.r+4))return true;
   const cx=(q.x0+q.x1)/2,cz=(q.z0+q.z1)/2;for(const r of roads)for(let i=0;i<r.p.length;i++){const[x,z]=r.p[i];if(off(q,x,z)<r.hw+r.sw*.5+rg)return true;if(r.p.length===2){const[a,b]=r.p,l=hyp(b[0]-a[0],b[1]-a[1]);for(let s=6;s<l;s+=6)if(off(q,a[0]+(b[0]-a[0])*s/l,a[1]+(b[1]-a[1])*s/l)<r.hw+r.sw*.5+rg)return true}}
   if(canal.length&&wet(cx,cz)<30+(q.x1-q.x0+q.z1-q.z0)/4)return true;const y=[land(q.x0,q.z0),land(q.x1,q.z0),land(q.x0,q.z1),land(q.x1,q.z1)];return Math.max(...y)-Math.min(...y)>7.5};
 const box=(x,z,a,b)=>({x0:x-a*C/2,x1:x+a*C/2,z0:z-b*C/2,z1:z+b*C/2});
 const SITE={
  homes:[13,9,(x,z)=>{const s=S_BRICK;for(const b of[0,1])for(let i=0,a=0;a<13;i++){const w=i_(2,3);if(a+w>13)break;if(R()<.84)lot(x+a*C,z+b*6*C,w,i_(2,5),3,R()<.7?s:2,low(),undefined,0);a+=w+(R()<.4?1:0)}}],
  works:[12,11,(x,z)=>{const h=i_(3,4);lot(x,z,9,h,7,6,low(),(i,j,k)=>j<2||k<5);shells.push({k:'stack',x:x+11*C,z:z+9*C,a:0,s:1.5,r:5,hp:2.2});if(R()<.6)shells.push({k:'stack',x:x+7.5*C,z:z+9.6*C,a:0,s:1.25,r:5,hp:2.2});for(let i=0;i<4;i++)P(pick(['truck','crates','dump']),x+r_(1,8)*C,z+r_(8,10.4)*C)}],
  deck:[9,7,(x,z)=>lot(x,z,9,i_(4,8),7,5,low())],
  court:[9,9,(x,z)=>lot(x,z,9,i_(6,15),9,styl(1),low(),(i,j,k)=>i<3||i>5||k<3||k>5)],
  pair:[10,9,(x,z)=>{lot(x,z,10,fl(pick([1,1,2])),4,styl(1),low());lot(x+i_(0,2)*C,z+6*C,i_(4,6),fl(pick([0,1,2])),3,styl(1),low())}],
  slab:[4,11,(x,z)=>lot(x,z,4,fl(pick([1,2,2])),11,styl(1),low())],
  lone:[6,6,(x,z)=>tower(x,z,6,6,pick([2,2,3,3,4]))],
  // stacks of shipping containers with lanes between them
  yard:[12,11,(x,z)=>{for(let j=0;j<4;j++){const n=i_(1,3),s=R()*99;lot(x,z+j*3*C,12,n+1,2,S_CONT,.05,(i,q,k)=>{const a=n3((i>>1)*3.7+s,k*5.1,j*9.3);return a>.2&&q<Math.ceil(a*(n+1.2))},0)}P('truck',x+13*C,z+4*C,0);P('crates',x+6*C,z+2.5*C)}],
  plant:[16,13,(x,z)=>shells.push({k:'plant',x:x+6.5*C,z:z+6.5*C,a:0,s:1.3,r:30,hp:2.5,size:7,cols:[[0,0],[22,-8],[25,8]]})],
  park:[12,12,(x,z)=>{parks.push({x0:x,x1:x+12*C,z0:z,z1:z+12*C});for(let i=0;i<17;i++)P('tree',x+r_(2,56),z+r_(2,56));if(R()<.5)shells.push({k:'obelisk',x:x+6*C,z:z+6*C,a:0,s:1.2,r:6,hp:1.4})}]};
 const deal=()=>shuf(['homes','homes','homes','works','deck','court','pair','pair','slab','lone','lone','yard','yard','park','park','plant','works','slab','court']);
 let bag=deal(),put=0;if(!war)for(let t=0;t<2600&&put<(open?10:more(25));t++){const k=bag[put%bag.length],[a,b,fn]=SITE[k];let x,z;const o=roads.filter(r=>r.p.length>2&&r.k!=='rail');if(o.length&&R()<.72){const r=pick(o),p=pick(r.p),s=R()<.5?1:-1,g=r_(24,62);x=p[0]+s*g*(R()<.5?1:.2);z=p[1]+s*g*(R()<.5?.2:1)}else{x=r_(-E+50,E-50);z=r_(-E+50,E-50)}const q=box(x,z,a,b);if(taken(q,19))continue;fn(q.x0,q.z0);put++}
 // the train: one building to each wagon
 for(const{h,q}of rails)for(let t=0;t<40;t++){const n=i_(5,8),l=4*C+2.2,a=r_(-E+40,E-40-n*l),L={x0:h?a:q-2,x1:h?a+n*l:q+2,z0:h?q-2:a,z1:h?q+2:a+n*l};if(zone(L,10)||lots.some(b=>gap(b,L)<12)||!war&&towns.some(t=>gap(t,L)<14)||roads.some(r=>r.k!=='rail'&&(!war||r.k!=='st')&&curveHits(r,L,12)))continue;for(let i=0;i<n;i++)if(R()<.88)lot(h?a+i*l:q-C/2,h?q-C/2:a+i*l,h?4:1,R()<.3?2:1,h?1:4,S_CONT,.08,undefined,0);break}
 // long city walls out in the open, broken where a road goes through
 if(!war)for(let t=0,n=0;t<200&&n<(open?2:more(5));t++){const h=R()<.6,L=i_(22,44),x=r_(-E+120,E-120),z=r_(-E+120,E-120),q=box(x,z,h?L:2,h?2:L);if(taken(q,24,7))continue;lot(q.x0,q.z0,h?L:2,i_(5,6),h?2:L,S_WALL,.16+R()*.26,undefined,0);n++}
 // blast walls in rows, hip high to a mech
 if(!war)for(let t=0,n=0;t<300&&n<more(12);t++){const h=R()<.5,L=i_(6,14),o=pick(zones.length?zones:[{x0:-90,x1:90,z0:200,z1:200}]),s=R()<.5&&!open,x=s?r_(o.x0-60,o.x1+60):r_(-E+80,E-80),z=s?(o.z0+o.z1>0?o.z0-r_(18,70):o.z1+r_(18,70)):r_(-E+90,E-90),q=box(x,z,h?L:1,h?1:L);if(taken(q,16,3))continue;lot(q.x0,q.z0,h?L:1,i_(1,2),h?1:L,S_BAR,.1+R()*.25,undefined,0);n++}
 // and barricades across half of a main road, now from the left, now from the right
 if(war)for(const m of main){let s=R()<.5?1:-1;for(let p=m.a+r_(50,90);p<m.b-40;p+=r_(85,150)){s=-s;const n=3,x=m.h?p:m.q+(s>0?1.5:-n*C-1.5),z=m.h?m.q+(s>0?1.5:-n*C-1.5):p,q=m.h?{x0:x,x1:x+C,z0:z,z1:z+n*C}:{x0:x,x1:x+n*C,z0:z,z1:z+C};if(Math.max(Math.abs(x),Math.abs(z))>E-30||zone(q,30)||canal.length&&wet(x,z)<40||roads.some(r=>r.hw&&(r.k==='rail'||Math.abs(r.p[0][0]-r.p[1][0])>1!==!!m.h)&&curveHits(r,q,r.hw+7)))continue;lot(q.x0,q.z0,m.h?1:n,i_(1,2),m.h?n:1,S_BAR,.1+R()*.25,undefined,0)}}
 // ------------------------------------------------------------------ holes and heaps left by earlier fighting
 const spot=(r,g)=>{for(let t=0;t<50;t++){const x=r_(-E+r+24,E-r-24),z=r_(-E+r+24,E-r-24),q={x0:x-r,x1:x+r,z0:z-r,z1:z+r};if(zone(q,open?30:6)||open&&Math.abs(x)<r+30||lots.some(b=>off(b,x,z)<r*.8+g)||shells.some(s=>hyp(s.x-x,s.z-z)<r+s.r+4)||[...heaps,...pits].some(s=>hyp(s.x-x,s.z-z)<(s.r+r)*1.05))continue;return[x,z]}return null};
 for(let i=open?1:i_(1,3);i>0;i--){const r=r_(30,54),p=spot(r,6);if(p)pits.push({x:p[0],z:p[1],r,d:r*r_(.2,.28)})}
 for(let i=open?2:more(i_(3,5));i>0;i--){const r=r_(22,36),p=spot(r,5);if(p)heaps.push({x:p[0],z:p[1],r,h:r*r_(.32,.42)})}
 for(let i=more(i_(9,15));i>0;i--){const r=r_(8,17),p=spot(r,2);if(p)pits.push({x:p[0],z:p[1],r,d:r*r_(.2,.3)})}
 // ------------------------------------------------------------------ along the roads
 const thin=war?.55:1,along=(r,step,fn)=>{let s=step*.5;for(let i=0;i<r.p.length-1;i++){const[ax,az]=r.p[i],[bx,bz]=r.p[i+1],l=hyp(bx-ax,bz-az)||1,ux=(bx-ax)/l,uz=(bz-az)/l;while(s<l){if(thin===1||R()<thin)fn(ax+ux*s,az+uz*s,ux,uz);s+=step*(.9+R()*.2)}s-=l}},cross=(x,z,r,g)=>roads.some(q=>q!==r&&curveHits(q,{x0:x,x1:x,z0:z,z1:z},q.hw+g));
 for(const r of roads){if(r.k==='rail')continue;let s=1;const av=r.k==='ave',intown=r.p.length===2;
  along(r,intown?31:38,(x,z,ux,uz)=>{s=-s;if(R()<.16||cross(x,z,r,5))return;const d=r.hw+1.5;P(R()<.2?'lamp':'lamp2',x-uz*s*d,z+ux*s*d,Math.atan2(uz*s,-ux*s))});
  along(r,intown?34:30,(x,z,ux,uz)=>{if(R()<.42||open&&Math.abs(x)<8)return;const sd=R()<.5?1:-1,o=sd*(R()<.5?r.hw-2.2:r.hw*.4);P(pick(['car','car','car2','car3','car4','truck','car']),x-uz*o,z+ux*o,Math.atan2(ux*sd,uz*sd)+(R()<.7?r_(-.1,.1):r_(-1.4,1.4)))});
  if(intown&&R()<.4)along(r,15,(x,z,ux,uz)=>{if(R()<.35||cross(x,z,r,7))return;const o=(R()<.5?1:-1)*(r.hw+3.4);P('tree',x-uz*o,z+ux*o)});
  if(intown)along(r,26,(x,z,ux,uz)=>{if(R()<.5||cross(x,z,r,6))return;const s=R()<.5?1:-1,o=s*(r.hw+r.sw-1.9);P(pick(['dump','vend','barrier','crates','dump']),x-uz*o,z+ux*o,Math.atan2(uz*s,-ux*s)+r_(-.2,.2))});
  if(av&&(!intown||war)){let n=0;along(r,95,(x,z,ux,uz)=>{if(n>1||cross(x,z,r,14)||zone({x0:x,x1:x,z0:z,z1:z},8))return;n++;P('gantry',x,z,Math.atan2(ux,uz))})}
  if(!intown)along(r,120,(x,z,ux,uz)=>{const s=R()<.5?1:-1,o=s*(r.hw+13);P('board',x-uz*o,z+ux*o,Math.atan2(-ux*.8+uz*s*.6,-uz*.8-ux*s*.6))})}
 for(const t of towns){t.xs.forEach((x,i)=>t.zs.forEach((z,j)=>{if(R()<(t.kind==='low'||t.kind==='field'?.7:war?.45:.25))return;const m=(i===t.mx||j===t.mz)&&t.core||war&&(i===0||j===0||i===t.cols||j===t.rows)?10.6:8;P('signal',x+m,z+m,Math.PI);if(R()<.7)P('signal',x-m,z-m,0)}));if(war){if(t.core)P('gate',t.xs[t.mx],R()<.5?t.zs[0]-22:t.zs[t.rows]+22,0)}else if(R()<.7)P('gate',t.xs[t.mx],t.zs[R()<.5?0:t.rows]+r_(-.5,.5)*9,0)}
 // groves out on the slopes
 if(!war)for(let i=0;i<(open?3:more(9));i++){const x=r_(-E+40,E-40),z=r_(-E+40,E-40);for(let j=i_(4,9);j>0;j--)P('tree',x+r_(-22,22),z+r_(-22,22))}
 // ------------------------------------------------------------------ the two bases: tents, trucks and crates behind the lines, walls of sandbags on the sides
 for(const q of zones){if(q.things){for(const[k,x,z,a]of q.things)P(k,x,z,a,{base:1});continue}const s=q.z0+q.z1>0?1:-1,zb=s>0?q.z1:q.z0,zf=s>0?q.z0:q.z1;for(const e of[-1,1]){const x=e>0?q.x1:q.x0;for(let i=0;i<4;i++)P('tent',x+e*(15+(i%2)*19),zb-s*(14+(i>>1)*22),e>0?0:Math.PI,{base:1});for(let i=0;i<4;i++)P(i%3?'truck2':'crates',x+e*12,zb-s*(62+i*13),Math.PI/2*e+r_(-.06,.06),{base:1});for(let i=0;i<5;i++)P('hesco',x+e*13,zf+s*(4+i*13.4),Math.PI/2,{base:1});P('nest',x+e*6,zf-s*5,s>0?Math.PI:0,{base:1});P('gun',x+e*20,zf+s*12,s>0?Math.PI:0,{base:1})}}
 const solid=(x,z,g)=>lots.some(b=>off(b,x,z)<g)||shells.some(s=>hyp(s.x-x,s.z-z)<s.r+g);
 const keep=props.filter(p=>Math.abs(p.x)<E-10&&Math.abs(p.z)<E-10&&!solid(p.x,p.z,p.k==='tree'||p.k==='lamp2'?1.5:2.6)&&(p.base||!zones.some(q=>off(q,p.x,p.z)<3))&&!(open&&Math.abs(p.x)<26)&&![...pits,...heaps].some(s=>hyp(s.x-p.x,s.z-p.z)<s.r*.7)&&!(canal.length&&wet(p.x,p.z)<26));
 return{towns,roads,lots,shells,props:keep,heaps,pits,parks,rails,canal,depth,wet,land,zones}}
// does a road come within g of a rectangle
function curveHits(r,q,g){for(let i=0;i<r.p.length-1;i++){const[ax,az]=r.p[i],[bx,bz]=r.p[i+1],n=Math.max(1,Math.ceil(hyp(bx-ax,bz-az)/6));for(let k=0;k<=n;k++)if(off(q,ax+(bx-ax)*k/n,az+(bz-az)*k/n)<g)return true}return false}
