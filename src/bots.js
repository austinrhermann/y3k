// The minds of the two sides. Each side splits its mechs into lances that march, attack and fall back together. Inside a lance every
// unit picks its own ground: it keeps moving sideways, takes roofs and hilltops, ducks behind buildings when its shield is down,
// and shoots through a wall when it knows who is behind it. Guns are fired one after the other, never all at once
import {HALF} from './level.js';import {wrap} from './rig.js';import {sustain} from './units.js';import {inBase} from './war.js';import {Vector3} from 'three';
const rnd=Math.random,cl=(v,a,b)=>v<a?a:v>b?b:v,hyp=Math.hypot,pick=a=>a[rnd()*a.length|0];
// How much further away a target counts for each kind of unit. Its own size and up comes first, giants go for giants
const PRIO={G:{G:-300,M:0,S:50,T:80,A:70,I:200},M:{G:0,M:0,S:70,T:75,A:75,I:150},S:{G:10,M:0,S:0,T:25,A:50,I:100},T:{G:10,M:0,S:0,T:-10,A:200,I:60},I:{G:25,M:20,S:14,T:0,A:10,I:0}};
// places in a lance, sideways and ahead of its middle: the heavy ones in the center, scouts out on the wings
const POST=[[0,.35],[-1,-.5],[1,-.5],[-2,-1.3],[2,-1.3],[0,-1.6],[-3,-2],[3,-2]],WING=[[-1.9,1.1],[1.9,1.1],[-2.8,.2],[2.8,.2],[0,2]];
// how far a unit can lift itself, how many rooms it will shoot through
const LIFT={SCOUT:80,STRIDER:70,'POWER SUIT':64,LIGHT:64,MEDIUM:40,'':38},THRU={SCOUT:2,STRIDER:2,LIGHT:3,MEDIUM:4,HEAVY:5,TANK:4,HOVERCRAFT:3,GIANT:7};
// soldiers who came for the armor look for it first
PRIO.lance=PRIO.amr={G:20,M:-25,S:-20,T:-30,A:0,I:45};
const veh=u=>u.cls==='M'||u.cls==='S',armed=u=>u.cls!=='I'&&u.cls!=='A',pow=u=>Math.sqrt((u.dps||1)*(u.hp+(u.sh||0)));
// how many lances so many mechs and scouts make
export const lances=n=>n<5?1:n<8?2:Math.max(2,Math.round(n/3.7));
export class Bots{
 constructor(G){this.G=G;this.sides=[0,1].map(t=>({t,groups:[],squads:[],w:.1+t*.4,quiet:0,start:0}));this.budget=0}
 get T(){return this.G.time}
 // ------------------------------------------------------------------ once per frame: orders every .8 s, lances on the march
 frame(dt){this.budget=3;if(this.G.mode!=='battle')return;for(const S of this.sides){S.start+=dt;if((S.w-=dt)<0){S.w=.8;this.command(S)}for(const g of S.groups)this.march(g,S,dt)}}
 command(S){const G=this.G,T=this.T,mine=[],foes=[],pilot=G.view==='pilot'&&!G.me.dead?G.me:null;for(const u of G.units){if(u.dead||u.empty||u.passive)continue;if(u.cls!=='I'&&!(u.pw>T)){u.pw=T+2;u.dps=0;for(const g of u.guns)if(!g.out)u.dps+=sustain(g);if(u.cls==='T')u.dps*=.6}(u.team===S.t?mine:foes).push(u)}
  this.muster(S,mine,pilot);
  // how each of them is outnumbered: strength of the enemies close by against the friends close by
  for(const u of mine){if(!armed(u))continue;let e=0,f=0;for(const q of foes)if(armed(q)){const d=hyp(q.x-u.x,q.z-u.z);if(d<230)e+=pow(q)*(d<170?1:.4)}for(const q of mine)if(armed(q)&&hyp(q.x-u.x,q.z-u.z)<135)f+=pow(q);u.press=e/Math.max(1,f)}
  const sum=L=>L.reduce((a,u)=>a+(armed(u)?pow(u):4),0);S.last=sum(mine)<sum(foes)*.4;S.quiet=mine.some(u=>u.los&&armed(u))?0:S.quiet+.8;
  // the enemy as we see him: his groups, or whoever is left
  const E=this.sides[1-S.t].groups.filter(g=>g.m.length).map(g=>({x:g.x,z:g.z,p:g.p,g}));if(!E.length){for(const u of foes)if(!E.some(q=>hyp(q.x-u.x,q.z-u.z)<70))E.push({x:u.x,z:u.z,p:armed(u)?pow(u):20})}S.E=E;if(!E.length)return;
  // their lines are thin: everyone goes for the giant
  const Q=G.war?.S,push=Q&&(Q[1-S.t].res<=Q[1-S.t].full*.2&&Q[S.t].res>=Q[1-S.t].res||sum(foes.filter(u=>u.cls!=='G'))<sum(mine.filter(u=>u.cls!=='G'))*.55);
  const W=G.war,base=[0,(S.t?-1:1)*(HALF-(W?140:120))];
  // one lance at a time has orders to break through to the giant
  let raid=null;if(W){const ok=g=>g.kind==='lance'&&g.m.length>1&&!g.boss&&g.mode!=='back'&&!(g.wait>T);raid=S.groups.includes(S.raid)&&ok(S.raid)?S.raid:null;if(!raid&&S.raid){S.raid=null;S.rw=T+35}if(!raid&&T>(S.rw??(S.rw=T+40)))raid=S.groups.filter(g=>ok(g)&&g.m.length>2).sort((a,b)=>b.p-a.p)[0]||null;if(raid!==S.raid)for(const g of S.groups)g.via=null;S.raid=raid}
  const own=W?.S[S.t].giant,help=own&&T-(own.ht??-99)<5;
  for(const g of S.groups){if(!g.m.length)continue;const me=g.m.includes(pilot)?pilot:null;let e=0,f=0,sh=0,hp=0,spd=99;for(const u of g.m){e=Math.max(e,u.press||0);sh+=u.smax?u.sh/u.smax:1;hp+=u.hp/u.max;if(u!==pilot)spd=Math.min(spd,u.speed)}sh/=g.m.length;hp/=g.m.length;g.spd=spd>50?12:spd;
   // who to go for: near, already fought by friends, and not too strong for us
   let b=null,bs=1e9;for(const q of E){const s=hyp(q.x-g.x,q.z-g.z)+(q.g?.kind==='giant'&&(push||raid===g)?push?-420:-900:q.p>g.p*1.7?70:0)-(S.groups.some(o=>o!==g&&o.hot>T-3&&o.foe&&hyp(o.foe.x-q.x,o.foe.z-q.z)<80)?75:0)-(g.foe&&hyp(g.foe.x-q.x,g.foe.z-q.z)<60?45:0)-(help&&g!==raid&&hyp(q.x-own.x,q.z-own.z)<290&&hyp(g.x-own.x,g.z-own.z)<540?170:0);if(s<bs){bs=s;b=q}}g.foe=b;g.raid=raid===g&&b.g?.kind==='giant';
   if(g.raid&&!me&&g.mode!=='back'){const s=S.t?-1:1;if(!g.via){let n=0;for(const q of foes)if(q.cls!=='G'&&q.cls!=='A')n+=(q.x>0?1:-1)*(armed(q)?3:1);const x=(n>0?-1:1)*(HALF-190);g.via=[[x,s*60],[x,-s*(HALF-300)],[Math.sign(x)*(HALF-250),-s*(HALF-75)]]}while(g.via.length&&(hyp(g.ax-g.via[0][0],g.az-g.via[0][1])<60||g.az*s<g.via[0][1]*s-40&&g.via.length>1))g.via.shift();if(g.via.length){this.head(g,g.via[0][0],g.via[0][1]);if(g.m.some(u=>u.los&&u.tgt&&hyp(u.tgt.x-u.x,u.tgt.z-u.z)<190))g.hot=T;let c=null,cs=250;for(const q of foes){if(!armed(q))continue;const d=hyp(q.x-g.x,q.z-g.z);if(d<cs){cs=d;c=q}}g.focus=c;continue}}
   // one enemy for all of them to shoot at
   let c=null,cs=1e9;for(const q of foes){if(!armed(q))continue;const d=hyp(q.x-g.x,q.z-g.z);if(d>240)continue;const s=d*.5+(q.hp+(q.sh||0))/(q.max+(q.smax||0))*60+PRIO.M[q.cls]*.4-(q===g.focus?25:0)-(T-(q.kn?.[S.t]??-99)<2.5?50:0);if(s<cs){cs=s;c=q}}g.focus=c;if(me&&G.lock)g.focus=G.lock;
   if(g.m.some(u=>u.los&&u!==pilot&&u.tgt&&hyp(u.tgt.x-u.x,u.tgt.z-u.z)<190))g.hot=T;
   if(g.kind==='giant'){g.gx=b.x;g.gz=b.z;continue}
   // overwhelmed: fall back on the strongest friends, get the shields up again, then come back
   if(!me&&g.mode!=='back'&&!S.last&&T>(g.calm||0)&&g.hot>T-2&&(e>2.3&&sh<.75||hp<.45&&sh<.3&&e>.9)){g.mode='back';g.until=T+11;let r=null,rs=0;for(const o of S.groups){if(o===g||!o.m.length||o.mode==='back')continue;const s=o.p/(1+hyp(o.x-g.x,o.z-g.z)/130);if(s>rs){rs=s;r=o}}g.rally=r}
   if(g.mode==='back'){const r=g.rally?.m.length?[g.rally.x,g.rally.z]:base,dx=r[0]-b.x,dz=r[1]-b.z,l=hyp(dx,dz)||1;this.head(g,r[0]+dx/l*28,r[1]+dz/l*28);if(T>g.until||hyp(g.x-r[0],g.z-r[1])<45&&sh>.7){g.mode='go';g.calm=T+24}continue}
   if(me)continue;
   // otherwise: take up a line in front of him, the second lance from the side
   const dx=g.x-b.x,dz=g.z-b.z,l=hyp(dx,dz)||1,n=S.groups.filter(o=>o.kind==='lance').indexOf(g),far=S.quiet>14||S.last?45:g.kind==='armor'?110:74,w=g.kind==='lance'&&n%3?(n%3===1?1:-1)*(l>210?.95:.6):0,a=Math.atan2(dx,dz)+w*cl((l-70)/120,0,1),q=l>210&&w?l*.62:far;
   // at the start nobody runs ahead of the soldiers and the tanks
   if(W&&g.wait>T&&g.m.length<3){this.head(g,(S.groups.indexOf(g)%3-1)*60,(S.t?-1:1)*(HALF-262));continue}
   if(!W&&S.start<22&&g.kind==='lance'){const z=(S.t?-1:1)*Math.max(30,Math.min(Math.abs(g.z),160-S.start*6));this.head(g,cl(g.x*(1+Math.abs(w)*.35)+w*90,-HALF+70,HALF-70),z);continue}
   this.head(g,cl(b.x+Math.sin(a)*q,-HALF+40,HALF-40),cl(b.z+Math.cos(a)*q,-HALF+40,HALF-40))}}
 // sorts everyone into lances of three to five with every weight in them. Tanks stay together, a giant is a group of its own
 muster(S,mine,pilot){const G=this.G,W=G.war,L=mine.filter(u=>veh(u)&&!(W&&u.kind==='carrier')),free=L.filter(u=>!u.grp||u.grp.side!==S);for(const g of S.groups)g.m=g.m.filter(u=>!u.dead&&!u.empty&&u.grp===g);const add=(g,u)=>{g.m.push(u);u.grp=g},make=(kind,u)=>{const g={side:S,kind,m:[],x:u.x,z:u.z,ax:u.x,az:u.z,mode:'go',h:S.t?0:Math.PI};S.groups.push(g);return g};
  // in a war they come out of the base one by one: whoever is ready waits at the gate until there are three of them
  if(W)for(const u of free){const c=S.groups.filter(g=>g.kind==='lance'&&g.m.length&&g.m.length<5&&hyp(g.x-u.x,g.z-u.z)<(g.wait>this.T?400:170)).sort((a,b)=>(b.wait>this.T?1:0)-(a.wait>this.T?1:0)||a.m.length-b.m.length)[0];if(c)add(c,u);else{const g=make('lance',u);g.wait=this.T+(inBase(W.S[S.t],u.x,u.z)?20:0);add(g,u)}}
  else if(free.length&&!S.groups.some(g=>g.kind==='lance')){free.sort((a,b)=>a.x-b.x);const n=free.length,k=lances(n),Q=Array.from({length:k},()=>make('lance',free[0]));free.forEach((u,i)=>add(Q[Math.min(k-1,i*k/n|0)],u));for(const g of Q){g.ax=g.m.reduce((a,u)=>a+u.x,0)/g.m.length;g.az=g.m.reduce((a,u)=>a+u.z,0)/g.m.length}}
  else for(const u of free){const c=S.groups.filter(g=>g.kind==='lance'&&g.m.length&&g.m.length<5).sort((a,b)=>a.m.length-b.m.length||hyp(a.x-u.x,a.z-u.z)-hyp(b.x-u.x,b.z-u.z))[0];add(c||make('lance',u),u)}
  for(const u of mine)if(u.cls==='G'&&u.grp?.side!==S)add(make('giant',u),u);else if(u.cls==='T'&&u.grp?.side!==S){const c=S.groups.find(g=>g.kind==='armor'&&g.m.length&&g.m.length<5);add(c||make('armor',u),u)}
  // what is left of a lance joins the nearest one
  for(const g of S.groups)if(g.kind==='lance'&&g.m.length===1&&g.m[0]!==pilot&&!(g.wait>this.T)){const c=S.groups.filter(o=>o!==g&&o.kind==='lance'&&o.m.length&&o.m.length<5).sort((a,b)=>hyp(a.x-g.x,a.z-g.z)-hyp(b.x-g.x,b.z-g.z))[0];if(c){add(c,g.m[0]);g.m=[]}}
  S.groups=S.groups.filter(g=>g.m.length);for(const g of S.groups){let x=0,z=0,n=0;g.p=0;for(const u of g.m){g.p+=pow(u);if(g.m.length>1&&g.ax!==undefined&&hyp(u.x-g.ax,u.z-g.az)>150)continue;x+=u.x;z+=u.z;n++}if(!n){n=1;x=g.m[0].x;z=g.m[0].z;if(g.mode!=='back'&&g.kind!=='giant'){g.ax=x;g.az=z;g.path=null}}g.x=x/n;g.z=z/n;if(!g.m.includes(g.top))g.top=g.m.find(u=>u===pilot)||g.m[0];const R=Math.max(...g.m.map(u=>u.r)),key=g.m.map(u=>u.k+(u.x0??(u.x0=rnd()))).join();g.gap=R*2+11;g.R=R;
   // places are given out from left to right, so nobody has to cross over
   if(key!==g.key){g.key=key;const c=Math.cos(g.h),s=Math.sin(g.h),side=u=>u.x*c-u.z*s,deal=(L,P,o)=>{P=P.slice(o,o+L.length).sort((a,b)=>a[0]-b[0]);L.sort((a,b)=>side(a)-side(b)).forEach((u,i)=>u.post=P[i]||[0,-2.4])},S=g.m.filter(u=>u!==pilot&&u.cls==='S'&&g.kind==='lance');deal(g.m.filter(u=>u!==pilot&&!S.includes(u)),POST,g.m.includes(pilot)?1:0);deal(S,WING,0)}
   g.boss=g.m.includes(pilot)?pilot:null}
  // squads on foot go with the tanks and the lances
  const H=[...S.groups.filter(g=>g.kind==='armor'),...(W?[]:S.groups.filter(g=>g.kind==='giant')),...S.groups.filter(g=>g.kind==='lance'&&!(g.wait>this.T))];let i=0;for(const u of mine)if(u.sq&&u.sq.find(q=>!q.dead)===u){if(!u.hg||!S.groups.includes(u.hg))u.hg=H.length?H[i%H.length]:null;i++}}
 // gives a lance somewhere to go
 head(g,x,z){if(g.gx!==undefined&&hyp(g.gx-x,g.gz-z)<16&&g.path&&this.T<g.pt)return;g.gx=x;g.gz=z;g.path=null}
 // the middle of a lance walks its route at the pace of its slowest, and waits for anyone who falls behind
 march(g,S,dt){if(!g.m.length||g.kind==='giant')return;const A=this.G.arena,T=this.T;if(g.boss){const u=g.boss,h=Math.hypot(u.vx,u.vz)>3?Math.atan2(u.vx,u.vz):u.yaw;g.h+=wrap(h-g.h)*Math.min(1,dt*1.2);g.ax=u.x-Math.sin(g.h)*10;g.az=u.z-Math.cos(g.h)*10;return}if(g.gx===undefined)return;
  if(!g.path&&this.budget>0){this.budget--;const k=g.kind==='armor'?'i':'m';g.path=A.path(g.ax,g.az,g.gx,g.gz,g.R,k)||A.path(g.ax,g.az,g.gx,g.gz,g.R*.6,k)||[[g.gx,g.gz]];g.pi=1;g.pt=T+7}if(!g.path)return;
  let lag=0,n=0;for(const u of g.m){const d=u.px===undefined?0:hyp(u.x-u.px,u.z-u.pz2);if(d>130)continue;if(d>34)n++;lag=Math.max(lag,d)}const back=g.mode==='back',close=g.hot>T-3&&g.foe&&hyp(g.foe.x-g.ax,g.foe.z-g.az)<130,v=(back?g.spd*1.15:g.raid?g.spd*1.45:close?g.spd*.35:S.start<22&&!this.G.war?Math.min(g.spd*.85,11.5):g.spd*.85)*(back?1:n>g.m.length/2||lag>75?.12:lag>42?.55:1);let s=v*dt;while(s>0){const p=g.path[Math.min(g.pi,g.path.length-1)],dx=p[0]-g.ax,dz=p[1]-g.az,l=hyp(dx,dz);if(l>.5){const h=Math.atan2(dx,dz);g.h=wrap(g.h+wrap(h-g.h)*Math.min(1,dt*1.5))}if(l<=s){g.ax=p[0];g.az=p[1];if(g.pi>=g.path.length-1)break;g.pi++;s-=l}else{g.ax+=dx/l*s;g.az+=dz/l*s;break}}}
 // ------------------------------------------------------------------ one unit
 run(u,dt){if(u.cls==='A')return;const G=this.G,A=G.arena,T=this.T,I=u.cls==='I';u.mx=u.mz=0;u.boostOn=u.up=u.jump=false;u.aim=u.aim||new Vector3(u.x,u.y+5,u.z);if(u.empty){u.kneel=true;u.fireOK=false;u.tgt=null;return}u.kneel=false;if(u.wait>0)u.wait-=dt;
  u.think-=dt;if(u.think<=0){u.think=I?.6+rnd()*.5:.32+rnd()*.28;this.look(u)}
  const t=u.tgt;if(u.passive){const m=G.me;if(m&&!(m.foot&&hyp(m.x-u.x,m.z-u.z)<u.rig.reach+8))u.wy=Math.atan2(m.x-u.x,m.z-u.z);else if(m)u.wy=u.yaw;u.fireOK=false;return}if(!t){u.fireOK=false;return}
  const dx=t.x-u.x,dz=t.z-u.z,d=hyp(dx,dz)||1;this.sight(u,t,d);
  const nk=u.way,W=G.war;u.high=u.y-A.h(u.x,u.z)>4&&!u.air;
  if(u.seat){u.high=false;W.rider(u,t,d,dt)}else if(I&&u.job&&W.job(u,dt)){if(u.gone||u.seat)return;u.los=false}else if(I)this.soldier(u,t,d,dt);else if(u.cls==='G')this.giant(u,t,d,dt);else if(W&&u.kind==='carrier')W.car(u,t,d,dt);else this.driver(u,t,d,dt);
  // off a roof it is stuck on
  if(u.high&&!u.perch&&u.cls!=='G'&&u.stuck>.8){u.stuck=0;u.side*=-1;if(u.jets)u.jump=true}
  if(!u.seat)this.weave(u,t,nk);
  if(u.sq&&!u.air&&u.sq.find(q=>!q.dead)===u){const L=u.tr||(u.tr=[]),e=L[L.length-1];if(!e||hyp(e[0]-u.x,e[1]-u.z)>1.8){L.push([u.x,u.z]);if(L.length>14)L.shift()}}
  const g=u.gun,reach=u.cls==='G'?330:I?90:260,near=d<Math.min(g.rng,reach)+t.r,b=u.md==='breach',ay=Math.atan2(u.aim.x-u.x,u.aim.z-u.z),on=u.los&&near||b;if(I&&u.air&&u.vy<-13)u.up=true;
  u.wy=on||u.md==='back'&&d<190||u.cls==='G'&&!(u.mx||u.mz)?ay:Math.atan2(u.mx||dx,u.mz||dz);u.wp=Math.atan2(u.aim.y-u.y-u.H*.7,hyp(u.aim.x-u.x,u.aim.z-u.z)||1);u.fireOK=on&&Math.abs(wrap(ay-u.yaw))<.18;if(on)u.combat=2}
 // picks a target. Whatever one of them sees, the whole side knows
 look(u){const G=this.G,A=G.arena,T=this.T,I=u.cls==='I',N=I?4:8,g=u.grp,top=this.top||(this.top=[]);top.length=0;
  const pr=PRIO[u.role]||PRIO[u.cls],score=(e,d)=>d+pr[e.cls]+(e.empty?90:0)-(e===u.tgt?14:0)-(e===u.hitBy&&e.cls!=='I'?18:0)-(g&&e===g.focus?34:0)-(g?.raid&&e.cls==='G'&&d<330?120:0)-(e.ride?.e.cls==='G'&&e.ride.e.team===u.team?170:0)-(e.tgt&&e.tgt.md==='back'&&e.tgt.team===u.team?16:0);
  for(const e of G.units){if(e.dead||e.team===u.team||e.ride?.e===u)continue;const d=hyp(e.x-u.x,e.z-u.z);if(e.cls==='I'&&!I&&d>150||I&&d>130&&top.length>=N)continue;if(e.foot&&!I&&u.cls!=='T'&&d<u.rig.reach+3&&e.y>u.y+u.H*.35)continue;const s=score(e,d);let i=top.length;if(i>=N&&top[i-1].s<=s)continue;if(i<N)top.push({});else i--;const q=top[top.length-1];while(i>0&&top[i-1].s>s){top[i]=top[i-1];i--}top[i]=q;q.s=s;q.d=d;q.e=e}
  if(!top.length){let q=null,b=1e9;for(const e of G.units){if(e.dead||e.team===u.team||e.ride?.e===u)continue;const d=hyp(e.x-u.x,e.z-u.z);if(d<b){b=d;q=e}}if(q)top.push({s:b,d:b,e:q})}
  let best=null,bs=1e9;for(const q of top){if(q.s-45>bs)break;const e=q.e,see=q.d<(I?115:360)&&A.clear(u.x,u.y+u.H*.75,u.z,e.x,e.y+e.H*.65,e.z),v=q.s-(see?45:u.cls==='G'&&e.cls==='G'?-300:0);if(see)(e.kn||(e.kn=[-99,-99]))[u.team]=T;if(v<bs){bs=v;best=e;u.los=see}}u.tgt=best;if(u.los)u.ls=T;
  if(u.cls==='G'){let f=null,b=1e9;for(const e of G.units)if(!e.dead&&e.cls==='G'&&e.team!==u.team){const d=hyp(e.x-u.x,e.z-u.z);if(d<b){b=d;f=e}}u.foe=f}
  // a missile on the way in: get moving
  if(u.jets||veh(u))for(const s of G.shots)if(s.tgt===u&&s.home&&hyp(s.x-u.x,s.z-u.z)<95){if(u.fuel>30&&!(u.bst>0)){u.bst=.75+rnd()*.4;if(rnd()<.5)u.side*=-1;if(u.jets&&!I&&rnd()<.35)u.hop=.5}break}}
 // where to hold the guns: ahead of a moving target, or at the wall it is behind
 sight(u,t,d){const T=this.T,g=u.gun=u.fp?.g||u.guns.find(g=>!g.out)||u.guns[0],skill=[.055,.028,.012][this.G.cfg.skill],lead=g.hs||g.hold||g.mel?0:Math.min(1.2,d/(g.v||90)),e=skill*(u.cls==='I'?1.5:1)*d;
  if(u.md==='breach'&&u.br){const b=u.br;u.aim.set(b.x+Math.sin(T*2.1+u.err[0]*7)*2.6,b.y+Math.sin(T*2.7+u.err[1]*5)*2.4,b.z+Math.cos(T*2.3+u.err[1]*7)*2.6);return}
  u.aim.set(t.x+t.vx*lead*.9+Math.sin(T*1.7+u.err[0]*7)*e,t.y+t.H*(t.cls==='G'?.5:.62)+Math.sin(T*2.3+u.err[1]*5)*e*.5,t.z+t.vz*lead*.9+Math.cos(T*1.9+u.err[1]*7)*e)}
 // is there room for it all along a straight line
 open(u,nk,x,z,k=.85){const A=this.G.arena,dx=x-u.x,dz=z-u.z,l=hyp(dx,dz),n=Math.ceil(l/4.5),r=u.r*k;for(let i=1;i<=n;i++)if(A.room(nk,u.x+dx*i/n,u.z+dz*i/n)<r)return false;return true}
 // walks to a spot, straight if it can, otherwise along a path. Returns how far it still is
 goTo(u,nk,x,z,dt,k=1){const A=this.G.arena,T=this.T,D=hyp(x-u.x,z-u.z);if(D<1.2)return D;let r=u.rt;if(!r||hyp(r.x-x,r.z-z)>(r.P?13:4)||T>r.T){if(u.high||this.open(u,nk,x,z))r=u.rt={x,z,P:null,T:T+.8,g:1e9,w:0};else if(this.budget>0){this.budget--;if(u.av&&u.av[2]<T)u.av=null;const P=A.path(u.x,u.z,x,z,u.r,nk,u.av)||A.path(u.x,u.z,x,z,u.r*.6,nk,u.av);r=u.rt={x,z,P:P||[[x,z]],i:1,T:T+2.6+rnd()*1.6,g:1e9,w:0}}else if(!r)r={x,z,P:null,T:0,g:1e9,w:0}}
  let qx=x,qz=z;if(r.P){const P=r.P,near=u.cls==='I'?2.5:u.cls==='T'?5:u.r+2;while(r.i<P.length-1&&hyp(P[r.i][0]-u.x,P[r.i][1]-u.z)<near){r.i++;r.g=1e9}const q=P[Math.min(r.i,P.length-1)];qx=q[0];qz=q[1]}const ax=qx-u.x,az=qz-u.z,l=hyp(ax,az)||1;u.mx=ax/l*k;u.mz=az/l*k;
  // no closer after a while: another way round
  if(l<r.g-1){r.g=l;r.w=0}else r.w+=dt;if(r.w>1.5||u.stuck>.9){u.stuck=0;u.av=[u.x+u.mx*(u.r+3),u.z+u.mz*(u.r+3),T+8];u.rt=null;u.dodge=.7;u.side*=-1;u.spot=null;if(u.jets&&u.cls!=='I'&&rnd()<.6)u.hop=.6}
  if(u.dodge>0){u.dodge-=dt;const x=u.mx;u.mx=x*.3-u.mz*u.side;u.mz=u.mz*.3+x*u.side}return D}
 // ------------------------------------------------------------------ mechs, scouts and tanks
 driver(u,t,d,dt){const A=this.G.arena,T=this.T,g=u.grp,nk=u.way,sh=u.smax?u.sh/u.smax:1,hp=u.hp/u.max,hit=T-(u.ht??-9)<2.2,S=g?.side,last=S?.last;u.md=u.md||'go';
  if(u.hop>0){u.hop-=dt;if(!u.air)u.jump=true;else u.up=true}
  if(u.perch){this.roost(u,t,d,dt);return}
  // falling back: own shield and hull nearly gone, or too many of them
  if(u.md!=='back'&&!last&&T>(u.nb||0)&&hit&&(hp<.34&&sh<.25&&(u.press||0)>.6||(u.press||0)>2.6&&sh<.3)){u.md='back';u.un=T+6+rnd()*3;u.spot=null;u.br=null}
  if(u.md==='back'||g?.mode==='back'&&u.md!=='breach'){if(u.md==='back'&&(T>u.un||sh>.8)){u.md='go';u.nb=T+20;u.spot=null}else{const R=this.refuge(u,t);const l=this.goTo(u,nk,R[0],R[1],dt);if(l<9&&!hit)u.mx=u.mz=0;u.boostOn=l>16&&u.fuel>18&&(hit||l>45);if(l<9&&u.md==='back'&&sh>.55)u.un=0;return}}
  // shield down: behind the next building until it is back
  if(u.md!=='hide'&&veh(u)&&!last&&sh<.2&&hit&&T>(u.nh||0)&&!u.high){const s=this.spot(u,t,d,1);if(s){u.md='hide';u.spot=s;u.un=T+7.5;u.nh=T+15}else u.nh=T+3}
  if(u.md==='hide'){const s=u.spot,l=s?this.goTo(u,nk,s[0],s[1],dt):0;u.boostOn=l>12&&u.fuel>25;if(!s||T>u.un||sh>.65||l<6&&u.los&&T-(u.ls??0)<.1&&hit){u.md='go';u.spot=null}if(l<4)u.mx=u.mz=0;return}
  // on a raid nobody stops for anyone on the way: shoot and keep going until the giant is in range
  if(g?.raid&&t.cls!=='G'&&g.foe&&hyp(g.foe.x-u.x,g.foe.z-u.z)>u.pref*1.3+30){u.br=null;this.along(u,g,nk,dt,1);return}
  // somebody is behind that wall, and it is thin enough
  const seen=T-(t.kn?.[u.team]??-99);if(u.md==='breach'){const b=u.br;b.w-=dt;if(b.w<0){b.w=.4;if(u.los||T>b.T||t!==b.t){u.md='go';u.nx=T+(u.los?0:7)}else if(!this.wall(u,t,d)&&T-b.t0>2.4){u.md='go';u.nx=T+4}}if(u.md==='breach'){const a=Math.atan2(u.x-t.x,u.z-t.z)+u.side*.5;u.mx=Math.sin(a+1.57*u.side)*.35;u.mz=Math.cos(a+1.57*u.side)*.35;if((u.bt=(u.bt||0)-dt)<0){u.bt=1.4+rnd();u.side*=-1}return}}
  else if(!u.los&&!u.air&&(seen<12||d<110)&&d<165&&T>(u.nx||0)){u.nx=T+1.1;if(this.wall(u,t,d)){u.md='breach';u.br.T=T+(u.cls==='S'?3.5:6);u.br.t=t;u.br.t0=T;u.br.w=.4;u.spot=null;return}}
  // up on a roof, for the view or to get a clear shot at all
  if(u.jets&&!u.air&&!u.high&&u.fuel>66&&d<u.pref*1.7&&T>(u.np||0)){u.np=T+1.2+rnd()*1.6;if(rnd()<(u.cls==='S'?.6:.85)){const p=this.vantage(u,t);if(p){u.perch=p;u.np=T+10+rnd()*8;u.spot=null;return}}}
  // in the fight: one good position after another
  const reach=u.pref*1.45+t.r;if(u.los&&d<reach||d<u.pref&&seen<5){u.md='fight';
   // a tank stops to shoot and moves while it loads
   if(u.cls==='T'&&u.los&&u.guns[0].cd<1.1&&d<u.pref*1.25){u.spot=null;return}
   if(!u.spot||T>u.st||u.sp<3.5){if(u.sp<3.5&&u.spot&&u.cls!=='S'&&!(u.pz>0)&&!hit)u.pz=(u.wt==='HEAVY'?.9:.35)*rnd();if(u.pz>0&&(u.pz-=dt)>0)return;const s=this.spot(u,t,d,0);u.st=T+(u.cls==='S'?1.6:2.3)+rnd()*1.6;u.spot=s||[u.x+(rnd()-.5)*30,u.z+(rnd()-.5)*30];u.sp=99;if(rnd()<.35)u.side*=-1;
    if(s&&u.fuel>50&&rnd()<(u.cls==='S'?.75:u.wt==='LIGHT'?.5:u.wt==='MEDIUM'?.34:.22))u.bst=.5+rnd()*.5;if(s&&u.jets&&rnd()<(u.cls==='S'?.26:.2)&&u.fuel>45)u.hop=.35+rnd()*.5}
   u.sp=this.goTo(u,nk,u.spot[0],u.spot[1],dt,u.cls==='T'?.8:1);if(u.bst>0)u.bst-=dt;u.boostOn=u.bst>0&&u.cls!=='T'&&u.sp>7;return}
  // on the way with the others
  if(!g){u.md='go';u.spot=null;this.goTo(u,nk,t.x,t.z,dt);return}this.along(u,g,nk,dt)}
 along(u,g,nk,dt,fast){const A=this.G.arena,T=this.T;u.md='go';u.spot=null;const p=u.post||[0,0],s=Math.sin(g.h),c=Math.cos(g.h),ox=p[0]*g.gap,oz=p[1]*g.gap*.8;let x=g.ax+c*ox+s*oz,z=g.az-s*ox+c*oz;if(u.pk>T){x=u.px;z=u.pz2}else{const r=A.room(nk,x,z);if(r<u.r){const q=A.free(cl(x,-HALF+12,HALF-12),cl(z,-HALF+12,HALF-12),u.r,nk);x=q[0];z=q[1]}u.px=x;u.pz2=z;u.pk=T+.35}
  const l=hyp(x-u.x,z-u.z);if(l<3.5)return;this.goTo(u,nk,x,z,dt,cl(l/14,.3,1));u.boostOn=u.cls!=='T'&&(l>38||fast&&l>12)&&u.fuel>40&&!u.run0;u.run0=u.fuel<22?1:u.fuel>70?0:u.run0}
 // how thick is whatever stands between it and the target. Keeps the near side of it as the point to shoot at
 wall(u,t,d){const o=this.G.arena.thick(u.x,u.y+u.H*.6,u.z,t.x,t.y+t.H*.5,t.z,9);if(!o||!o.n||o.n>(THRU[u.wt]||2)||hyp(o.x-u.x,o.z-u.z)<u.r+7)return false;u.br={...u.br,x:o.x,y:o.y,z:o.z};return true}
 // Looks around for better ground. hide 0: somewhere off to the side with a clear shot, at the right range, up a slope if there is one
 // and close to the others. hide 1: the nearest place the target cannot see
 spot(u,t,d,hide){const A=this.G.arena,g=u.grp,nk=u.way,S=u.cls==='S',P=u.pref*(S?.82:1),a0=Math.atan2(u.x-t.x,u.z-t.z),hy=A.h(t.x,t.z),sw=S?1.3:u.wt==='HEAVY'||u.cls==='T'?.65:1,max=S?74:u.cls==='T'?40:56;let b=null,bs=-1e9;for(let i=0;i<(hide?14:10);i++){let x,z;if(hide){const a=rnd()*6.28,q=12+rnd()*44;x=u.x+Math.sin(a)*q;z=u.z+Math.cos(a)*q}else{const a=a0+u.side*(i%4===3?-1:1)*(.16+rnd()*.62)*sw,r=cl(d+(P-d)*(.3+rnd()*.6),P*.5,P*1.25)+(rnd()-.5)*20;x=t.x+Math.sin(a)*r;z=t.z+Math.cos(a)*r}
    let q=hyp(x-u.x,z-u.z);if(q>max){x=u.x+(x-u.x)*max/q;z=u.z+(z-u.z)*max/q;q=max}if(Math.abs(x)>HALF-14||Math.abs(z)>HALF-14||A.room(nk,x,z)<u.r)continue;const y=A.h(x,z),see=A.clear(x,y+u.H*.75,z,t.x,t.y+t.H*.6,t.z);let s;
    if(hide){if(see)continue;s=-q-(hyp(x-t.x,z-t.z)<d-14?16:0)}else{s=(see?42:0)+cl((y-hy)*1.3,-12,22)-Math.abs(hyp(x-t.x,z-t.z)-P)*.22+Math.min(q,30)*.35;if(g){const l=hyp(x-g.ax,z-g.az);if(l>85)s-=(l-85)*.5;for(const e of g.m)if(e!==u&&hyp(e.x-x,e.z-z)<e.r+u.r+9)s-=16}}if(s>bs){bs=s;b=[x,z]}}return b}
 // a roof it can reach with a view of the target and enough floor to stand on
 vantage(u,t){const A=this.G.arena,I=u.cls==='I',y0=A.h(u.x,u.z),max=LIFT[u.wt]||40,rng=Math.min(u.guns[0].rng,u.pref*1.5),c=Math.max(1.2,u.r*.55),R=I?30:105,L=A.around(u.x-R,u.x+R,u.z-R,u.z+R).filter(b=>b.solid&&!b.S.low&&!b.S.but&&b.top>8&&b.x0<u.x+R&&b.x1>u.x-R&&b.z0<u.z+R&&b.z1>u.z-R);if(!L.length)return null;let b=null,bs=5;for(let i=0;i<(I?12:40);i++){const q=pick(L),x=q.x0+(.3+rnd()*(q.nx-.6))*4.8,z=q.z0+(.3+rnd()*(q.nz-.6))*4.8,h=A.roof(x,z);if(h<y0+(I?4:9)||h>y0+max)continue;const l=hyp(x-u.x,z-u.z);if(l>R||l<u.r+5)continue;let n=0,bad=0;for(const[a,e]of[[c,0],[-c,0],[0,c],[0,-c]]){const k=A.roof(x+a,z+e);if(k>h+.5)bad=1;else if(k===h)n++}if(bad||n<3)continue;const D=hyp(x-t.x,z-t.z);if(D>rng||D<(I?10:26))continue;const s=(A.clear(x,h+u.H*.75,z,t.x,t.y+t.H*.6,t.z)?44:-30)+Math.min(h-y0,40)*.45-Math.abs(D-u.pref*.9)*.12-l*.16;if(s>bs){bs=s;b={x,z,y:h,T:9}}}return b}
 // up onto it, and down again when there is nothing left to see or the shield has gone
 roost(u,t,d,dt){const A=this.G.arena,p=u.perch,ax=p.x-u.x,az=p.z-u.z,l=hyp(ax,az)||1,sh=u.smax?u.sh/u.smax:1;p.T-=dt;u.md='perch';
  if(!p.on){// climb first, then across, slowing down in time to come down on the spot
   u.jump=!u.air&&u.fuel>24;u.up=u.y<p.y+(l>14?5:l>6?2.5:-.6);if(u.air&&(u.y>p.y-1||l>30)){const w=Math.min(30,l*1.3),x=ax/l*w-u.vx,z=az/l*w-u.vz,e=hyp(x,z);if(e>2){u.mx=x/e;u.mz=z/e;u.boostOn=e>6&&u.fuel>4&&(u.y<p.y+9||l>26)}}
   if(!u.air&&u.y>p.y-5&&u.y-A.h(u.x,u.z)>5){p.on=1;p.x=u.x;p.z=u.z;p.y=u.y;p.T=8+rnd()*9;u.jump=false}}
  else{if(!u.los)p.T-=dt*2.5;if(sh<.15&&!u.grp?.side.last)p.T-=dt*4;if(u.air||u.y<p.y-3)p.T=0;else if(l>2.5){u.mx=ax/l*.3;u.mz=az/l*.3}}
  if(p.T<=0){u.perch=null;u.md='go';u.spot=null}}
 // where to fall back to: the lance's rally point, or the best company around, and out of sight of the target
 refuge(u,t){const T=this.T,A=this.G.arena;if(u.rf&&T<u.rf[2])return u.rf;let b=null,bs=-1e9;const g=u.grp;if(g?.mode==='back'&&g.ax!==undefined&&u.md!=='back'){const p=u.post||[0,0];b=[g.ax+p[0]*g.gap*.8,g.az+p[1]*g.gap*.6]}else for(const e of this.G.units){if(e.dead||e===u||e.team!==u.team||!armed(e)||e.md==='back')continue;const d=hyp(e.x-u.x,e.z-u.z);if(d>330)continue;const s=pow(e)*.05-d*.35;if(s>bs){bs=s;const x=e.x-t.x,z=e.z-t.z,l=hyp(x,z)||1;b=[e.x+x/l*(e.r+u.r+14),e.z+z/l*(e.r+u.r+14)]}}
  if(!b){const x=u.x-t.x,z=u.z-t.z,l=hyp(x,z)||1;b=[u.x+x/l*80,u.z+z/l*80]}const q=A.free(cl(b[0],-HALF+16,HALF-16),cl(b[1],-HALF+16,HALF-16),u.r,u.way);return u.rf=[q[0],q[1],T+1.6]}
 // ------------------------------------------------------------------ giants: straight at the other giant, whatever they shoot on the way
 giant(u,t,d,dt){if(u.guard){const x=u.guard[0]-u.x,z=u.guard[1]-u.z,l=hyp(x,z),T=this.T;if(l>9){u.mx=x/l*.6;u.mz=z/l*.6}if(u.md==='breach'){u.br.w-=dt;if(u.br.w<0){u.br.w=.5;if(u.los||T>u.br.T||t!==u.br.t||!this.wall(u,t,d)){u.md='go';u.nx=T+5}}}else if(!u.los&&d<220&&T>(u.nx||0)){u.nx=T+1.5;if(this.wall(u,t,d)){u.md='breach';Object.assign(u.br,{T:T+8,t,w:.5})}}return}const f=u.foe&&!u.foe.dead?u.foe:t,x=f.x-u.x,z=f.z-u.z,l=hyp(x,z)||1,T=this.T;u.md=u.md==='breach'?u.md:'go';
  if(u.md==='breach'){u.br.w-=dt;if(u.br.w<0){u.br.w=.5;if(u.los||T>u.br.T||t!==u.br.t||!this.wall(u,t,d)){u.md='go';u.nx=T+5}}}else if(!u.los&&d<220&&T>(u.nx||0)){u.nx=T+1.5;if(this.wall(u,t,d)){u.md='breach';Object.assign(u.br,{T:T+8,t,w:.5})}}
  if(l>u.pref*.72||!u.los){u.mx=x/l;u.mz=z/l}else{u.sideT-=dt;if(u.sideT<=0){u.side*=-1;u.sideT=5+rnd()*5}const r=cl((l-u.pref*.55)/30,-.6,.6);u.mx=-z/l*u.side*.8+x/l*r;u.mz=x/l*u.side*.8+z/l*r}}
 // ------------------------------------------------------------------ soldiers: squads of five behind a leader
 soldier(u,t,d,dt){const A=this.G.arena,T=this.T,nk='i';if(u.role==='scat'&&this.fix(u,d,dt))return;const inR=d<u.pref*1.15+t.r;u.solo=(u.solo||0)-dt;let ld=null;if(u.sq&&u.solo<=0){ld=u.sq.find(q=>!q.dead);if(ld===u||ld&&hyp(ld.x-u.x,ld.z-u.z)>70)ld=null}
  if(u.jets&&!u.perch&&!u.air&&!u.high&&u.fuel>90&&d<120&&rnd()<dt*.16){const p=this.vantage(u,t);if(p)u.perch=p}
  if(u.perch){this.roost(u,t,d,dt);return}
  if(u.los&&inR){// dashes from side to side, and now and then over an obstacle
   u.sideT-=dt;if(u.sideT<=0||!u.spot){u.side*=-1;u.sideT=1.3+rnd()*2.2;const a=Math.atan2(u.x-t.x,u.z-t.z)+u.side*(.12+rnd()*.3),r=cl(d,u.pref*.45,u.pref);u.spot=[t.x+Math.sin(a)*r+(rnd()-.5)*5,t.z+Math.cos(a)*r+(rnd()-.5)*5];if(u.fuel>70&&rnd()<.16)u.hop=.4}if(u.hop>0){u.hop-=dt;if(!u.air)u.jump=true;else u.up=true}const x=u.spot[0]-u.x,z=u.spot[1]-u.z,l=hyp(x,z)||1;if(l>1.5&&u.sideT>.45){u.mx=x/l*.85;u.mz=z/l*.85}else if(l<=1.5)u.sideT=Math.min(u.sideT,.5);if(A.room(nk,u.x+u.mx*3,u.z+u.mz*3)<u.r*.9)u.sideT=0;return}
  u.spot=null;if(u.high){u.mx=(t.x-u.x)/d;u.mz=(t.z-u.z)/d;return}
  if(ld){const tr=ld.tr||[],p=tr[tr.length-u.si*2]||null,wide=A.room(nk,ld.x,ld.z)>7,s=Math.sin(ld.hdg),c=Math.cos(ld.hdg),far=hyp(ld.x-u.x,ld.z-u.z);let gx,gz;if(p&&(!wide||far>16)){gx=p[0];gz=p[1]}else{const o=[[0,0],[-4,-3],[4,-3],[-7.5,-7],[7.5,-7]][u.si]||[0,-5];gx=ld.x+s*o[1]+c*o[0];gz=ld.z+c*o[1]-s*o[0]}const ax=gx-u.x,az=gz-u.z,l=hyp(ax,az)||1,k=Math.min(1,l/3);if(l>1.2){u.mx=ax/l*k;u.mz=az/l*k}u.boostOn=l>9&&u.fuel>25;if(u.stuck>.9){u.stuck=0;u.solo=3+rnd()*3}return}
  // the leader keeps his squad around the armor they belong to, and goes for the enemy when he is close
  const g=u.hg,G=g&&g.m.length?g:null;if(G&&d>95){if(!(u.po&&u.po[2]>T)){const a=(u.pa??(u.pa=rnd()*6.28)),x=G.ax??G.x,z=G.az??G.z,R=G.kind==='giant'?34:26,s=Math.sin(G.h||0),c=Math.cos(G.h||0),q=A.free(cl((G.kind==='giant'?G.x:x)+Math.sin(a)*R+s*12,-HALF+8,HALF-8),cl((G.kind==='giant'?G.z:z)+Math.cos(a)*R+c*12,-HALF+8,HALF-8),1.2,nk);u.po=[q[0],q[1],T+1.5]}const l=hyp(u.po[0]-u.x,u.po[1]-u.z);if(l>6)this.goTo(u,nk,u.po[0],u.po[1],dt);return}
  this.goTo(u,nk,t.x,t.z,dt)}
 // sappers look after damaged machines nearby
 fix(u,d,dt){const T=this.T,G=this.G;if(T>(u.ft1||0)){u.ft1=T+1.2+rnd();let b=null,bs=1e9;for(const e of G.units){if(e.dead||e.team!==u.team||e.cls==='I'||e.cls==='A'||e.hp>e.max*.86)continue;const q=hyp(e.x-u.x,e.z-u.z)-e.r;if(q<(e.cls==='G'?130:55)&&q<bs){bs=q;b=e}}u.pat=b}const e=u.pat;if(!e||e.dead||e.hp>=e.max*.98||d<26&&u.los)return false;const q=hyp(e.x-u.x,e.z-u.z)||1,g=q-e.r;if(g>5){this.goTo(u,'i',e.x+(u.x-e.x)/q*(e.r+3),e.z+(u.z-e.z)/q*(e.r+3),dt);u.boostOn=g>25&&u.fuel>40;return true}
  e.hp=Math.min(e.max,e.hp+(e.cls==='G'?45:38)*dt);u.combat=1;if(rnd()<dt*9){const c=G.cam.position;if(hyp(c.x-u.x,c.z-u.z)<160)G.fx.sparks(u.x+(e.x-u.x)/q*(g+.5),u.y+2.2,u.z+(e.z-u.z)/q*(g+.5),4,6,[.7,.9,1])}return true}
 // ------------------------------------------------------------------ everyone on the ground keeps clear of each other and of the walls ahead
 weave(u,t,nk){if(u.cls==='G'||u.air||u.high||u.perch)return;const A=this.G.arena,I=u.cls==='I',l=hyp(u.mx,u.mz);if(l<.05)return;let x=u.mx/l,z=u.mz/l,px=0,pz=0;for(const e of this.G.bigs){if(e===u||e.dead)continue;const ex=e.x-u.x,ez=e.z-u.z,m=u.r+e.r,R=m+(I?2.5:8);if(ex>R||ex<-R||ez>R||ez<-R)continue;const f=ex*x+ez*z,q=ex*z-ez*x;if(f<0||f>R||Math.abs(q)>m+1||Math.abs(e.y-u.y)>e.H)continue;const w=(1-f/R)*(1-Math.abs(q)/(m+1.5))*1.6,sd=Math.abs(q)<.3?u.side:Math.sign(q);px-=z*sd*w;pz+=x*sd*w}if(px||pz){x+=px;z+=pz;const n=hyp(x,z)||1;x/=n;z/=n}const b=A.steer(u,nk,x,z,u.r+2+Math.min(12,hyp(u.vx,u.vz)*.4));if(b){x=b[0];z=b[1];if(!I)u.boostOn=u.boostOn&&u.air}u.mx=x*l;u.mz=z*l}
 // ------------------------------------------------------------------ guns
 // One weapon at a time: a burst or a salvo, a breath, then the next one that is ready
 guns(u,dt){const G=this.G,t=u.tgt,W=u.sel?u.guns.filter(g=>g!==u.sel):u.guns,b=u.md==='breach',d=t?hyp(t.x-u.x,t.z-u.z)-t.r:1e9,can=g=>{if(g.out||g.lock>0||!t||u.passive||!(d<g.rng))return false;if(!(g.mel?d<u.r+11:u.fireOK||(g.up||g.arc&&!g.flat||g.strike)&&d>25&&d<(u.cls==='G'?300:210)&&Math.abs(wrap(Math.atan2(t.x-u.x,t.z-u.z)-u.yaw))<.6))return false;return b||!(g.spl>4&&d<Math.min(g.spl,11)+4)};
  if(W.length<2){for(const g of W)G.trigger(u,g,can(g),dt);return}
  const P=u.fp||(u.fp={g:null,w:rnd()*.9,t:0,n:0,o:0,s:0,last:null});
  if(P.g){const g=P.g,auto=g.hps||g.hold;P.t+=dt;P.o=can(g)||g.left?0:P.o+dt;if(g.left)P.s=1;if(g.idx!==P.i){P.i=g.idx;P.n--}if(g.out||g.lock>0||P.o>.4||(g.sal?P.s&&!g.left:auto?P.t>P.len:P.n<=0)){P.last=g;P.g=null;P.w=(.42+rnd()*.6)*[1.5,1,.65][G.cfg.skill]*(u.cls==='G'?.8:1)}}
  else if((P.w-=dt)<=0){let q=null,s=-1;for(const g of W){if(!can(g)||!(g.sal?g.cd<=.05&&!g.left:g.hps?g.heat<.5:g.cd<=.1))continue;const v=rnd()+(g===P.last?0:.9)+(t.cls==='I'?g.spl>6?-.6:.3:g.spl>6?.25:0)+(b&&(g.spl>2||g.hold||g.t==='can')?.7:0);if(v>s){s=v;q=g}}if(q){P.g=q;P.t=P.o=P.s=0;P.i=q.idx;P.n=q.t==='flk'||q.t==='can'?2:1;P.len=((q.t==='rot'?2.5:q.hold?2.3:1.9)+rnd()*2)*(u.cls==='G'?1.4:1)}else P.w=.12}
  for(const g of W)G.trigger(u,g,g===P.g&&can(g),dt)}
}
