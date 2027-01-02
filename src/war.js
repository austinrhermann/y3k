// The war between two bases. Both sides start on foot behind their lines: every man picks a job, walks to a machine that stands ready,
// rides out on a transport or goes on his own two feet. Whoever falls comes back at his base for as long as there are reinforcements,
// machines come back for as long as there are any in store. It is over when a giant goes down, or when a side has nobody left
import * as THREE from 'three';import {HALF} from './level.js';import {ARMIES,KINDS,MECHS,SCOUTS,EXTRA,GUARD,wave} from './roster.js';import {ROLES,stats} from './units.js';import {KIT} from './models/city.js';import {job} from './bake.js';import {wrap} from './rig.js';import {gunOf,GUNS} from './models/viewmodel.js';
const rnd=Math.random,hyp=Math.hypot,cl=(v,a,b)=>v<a?a:v>b?b:v,pick=a=>a[rnd()*a.length|0];
// How long it goes on: reinforcements for each side, and how the store of machines is filled
export const LENGTH={short:[50,.8],normal:[90,1.35],long:[180,2.7]};
// Where things stand in a base: kind of machine, size of its pad, how many wait ready, how many there are in all, and the places of
// the pads as [to the side, in from the edge of the map]. The giant has the rear to itself, then come the tents, then the machines
const PARK=[['suit',11,3,9,[[-15,102],[15,102],[0,102],[30,102]]],['carrier',24,2,5,[[-50,108],[50,108]]],['tank',24,2,7,[[-17,137],[17,137]]],['strider',36,2,6,[[-53,145],[53,145]]],['scout',24,1,4,[[-86,152]]],['scout2',24,1,4,[[86,152]]],['mech',24,1,3,[[-31,187]]],['mech2',24,1,3,[[31,187]]],['crawler',36,1,3,[[-74,197]]],['assault',24,1,3,[[72,197]]]],
 // a phone gets by with fewer kinds
 SMALL={suit:2,carrier:1,tank:2,strider:1,mech:1,crawler:1,assault:1},POST=36,CAMP=72,DEEP=232,WIDE=106;
const NAME={suit:'POWER SUIT',carrier:'TRANSPORT',tank:'BATTLE TANK',strider:'STRIDER',scout:'SCOUT',scout2:'SCOUT',mech:'MECH',mech2:'MECH',crawler:'CRAWLER',assault:'ASSAULT MECH'};
// what one side brings along. want: the machine picked in the menu, which is always among them
export const lineup=(army,want,small,stock)=>{const W=wave(army),S=[...SCOUTS[army]],M=MECHS[army].map(q=>q.split('|')[0]),take=(L,w)=>{const i=L.includes(w)?L.indexOf(w):rnd()*L.length|0;return L.splice(i,1)[0]},K={};KINDS.forEach(([k],i)=>K[k]=W[i]);K.scout=take(S,want);K.scout2=take(S);K.mech=take(M,want);K.mech2=take(M);
 return PARK.filter(p=>!small||SMALL[p[0]]||K[p[0]]===want).map(([kind,size,n,all,at])=>({k:K[kind],kind,size,at,ready:small?SMALL[kind]||1:n,all:Math.max(1,Math.round(all*stock))}))};
// Everything about a base that has to be known before the ground is made. t: whose
export const ground=(t,L)=>{const s=t?-1:1,E=HALF,at=(x,d)=>[x*s,s*(E-d)],yaw=t?0:Math.PI,T=[];const put=(k,x,d,a=0)=>{const[X,Z]=at(x,d);T.push([k,X,Z,yaw+a])};
 for(const e of[-1,1]){put('arms',e*25,CAMP-3);for(let i=0;i<3;i++)put('tent',e*(44+i*19),CAMP+4+(i&1)*4,Math.PI/2);put('tent',e*90,16,Math.PI/2);put('truck2',e*62,24,e*.3);put('truck2',e*76,34,-e*.2);put('truck',e*101,84,Math.PI*.5);put('crates',e*60,46,.4);put('crates',e*88,50,1.2);put('crates',e*102,124,.2);
  put('serv',e*50,190);put('serv',e*37,POST+4,e>0?-1.2:1.2);put('serv',e*98,200,e>0?-.5:.5);for(let i=0;i<5;i++)put('hesco',e*(42+i*13.6),DEEP-3);for(let i=0;i<4;i++)put('hesco',e*(WIDE+2),DEEP-14-i*13.5,Math.PI/2);put('nest',e*33,DEEP);put('gun',e*62,DEEP-13);put('gun',e*88,DEEP-13);put('barrier',e*20,DEEP+6);put('lamp2',e*32,CAMP-5);put('lamp2',e*104,166)}
 return{things:T,x0:-WIDE,x1:WIDE,z0:t?-E+4:E-DEEP,z1:t?-E+DEEP:E-4,post:at(0,POST),spawn:at(0,CAMP),gate:at(0,DEEP),yaw}};
// is something inside a base, or within g meters of it
export const inBase=(S,x,z,g=0)=>x>S.x0-g&&x<S.x1+g&&z>S.z0-g&&z<S.z1+g;
export class War{
 // parts every war needs, and their names in the paint shop
 static load(){return[...Object.keys(GUNS).map(k=>['ARMORY',()=>gunOf(k)]),...['pad11','pad24','pad36','pad54','cabin','charge'].map(k=>['BASE',()=>War.pad(k)])]}
 static get needs(){return['pad11','pad24','pad36','pad54','cabin','charge',...Object.keys(GUNS).filter(k=>k!=='vm').map(k=>'g_'+k)]}
 static pad(n){const P=War.pads||(War.pads={});return P[n]||(P[n]=job(n,KIT[n]))}
 constructor(G,cfg,plan){this.G=G;this.len=LENGTH[cfg.length]||LENGTH.normal;this.t=0;this.hold=true;this.think=0;this.men=cfg.men;
  this.warn=0;this.S=plan.map((P,t)=>({t,...P,told:this.len[0],res:this.len[0],full:this.len[0],due:[],pads:[],types:{},giant:null}));
  const{scene}=G;for(const S of this.S){for(const q of S.L)S.types[q.k]={...q,left:q.all};
   for(const q of S.L)for(let i=0;i<Math.min(q.ready,q.at.length);i++){const[x,d]=q.at[i],s=S.t?-1:1;S.pads.push({k:q.k,x:x*s,z:s*(HALF-d),size:q.size,u:null,w:0,S})}
   for(const p of[...S.pads,{x:S.post[0],z:S.post[1],size:54}]){const g=War.pad('pad'+p.size).clone();g.traverse(q=>{q.castShadow=false;q.receiveShadow=true});g.position.set(p.x,G.arena.h(p.x,p.z)+.06,p.z);g.rotation.y=S.yaw;scene.add(g)}}}
 // ------------------------------------------------------------------ opening: the giant at the back, machines on their pads, everyone else in front of the tents
 open(men){const G=this.G;for(const S of this.S){const g=S.giant=G.spawn(EXTRA[S.army][0],S.t,...S.post,{exact:1,yaw:S.yaw,hp:this.len[0]>120?38000:this.len[0]<70?19000:26000});g.guard=S.post;for(const w of g.guns)w.dmg*=.5*(GUARD[g.k]||1);for(const p of S.pads)this.fill(p,false);for(let i=0;i<men-(S.t===G.myTeam?1:0);i++)this.enter(S,i);if(S.air)for(let i=0;i<S.air;i++)G.spawn(S.t?'vesper':'heron',S.t,S.post[0]+(i?60:-60),S.post[1],{exact:1,yaw:S.yaw})}}
 // a machine from the store on a pad. Later ones come up out of the ground
 fill(p,rise=true){const T=p.S.types[p.k];if(T.left<=0)return;T.left--;const u=this.G.spawn(p.k,p.S.t,p.x,p.z,{exact:1,yaw:p.S.yaw});u.empty=u.kneel=true;u.rig.kn=1;u.pad=p;u.crew=null;if(rise){u.rise=1;this.G.snd.play('land',p.x,u.y,p.z,.7)}p.u=u;p.w=0}
 place(S,i){const s=S.t?-1:1,n=i??rnd()*40|0;return[S.spawn[0]+s*((n%10)-4.5)*4.4+(rnd()-.5)*1.6,S.spawn[1]-s*((n/10|0)%4)*3.4+(rnd()-.5)*1.2]}
 // one more man
 enter(S,i){const G=this.G,r=rnd(),role=r<.36?'rifle':r<.62?'lance':r<.74?'amr':r<.86?'scat':'mini',k='inf_'+S.army+(role==='rifle'?'':'+'+role),u=G.spawn(k,S.t,...this.place(S,i),{exact:1,yaw:S.yaw,role});u.wait=i===undefined?1:rnd()*3;const q=G.units.find(e=>!e.dead&&e!==u&&e.team===S.t&&e.cls==='I'&&!e.foot&&e.sq&&e.sq.filter(m=>!m.dead&&!m.gone).length<5&&hyp(e.x-u.x,e.z-u.z)<70);u.sq=q?q.sq:[];u.si=u.sq.length;u.sq.push(u);return u}
 // ------------------------------------------------------------------ the player
 roleKey(role){const a=this.S[this.G.myTeam].army;return'inf_'+a+(role==='rifle'?'':'+'+role)}
 // out of the tents with what he picked. k: the machine he wants, which is kept for him
 deploy(role,k){const G=this.G,S=this.S[G.myTeam],first=this.hold;if(!first&&!this.swap){if(S.res<=0)return false;S.res--}G.role=role;G.footK=this.roleKey(role);const o=this.swap&&G.me&&!G.me.dead?G.me:null,[x,z]=o?[o.x,o.z]:[S.spawn[0]+(S.t?-1:1)*3,S.spawn[1]-(S.t?-1:1)*17];if(G.me&&(G.me.foot||G.me.dead)&&G.units.includes(G.me))G.remove(G.me);const f=G.footman(x,G.arena.h(x,z),z,o?o.yaw:S.yaw);if(o)f.hp=Math.max(40,f.max*o.hp/o.max);G.units.splice(G.units.indexOf(f),1);G.units.unshift(f);G.me=f;if(!o){G.yaw=S.yaw;G.pitch=-.02}G.camP=null;G.view='pilot';this.hold=this.swap=false;this.want=k||null;this.mark=null;this.aim(f);if(first){this.t=0;G.hud.say('DESTROY THEIR GIANT, GUARD YOURS',6)}return true}
 // keeps the nearest machine of the kind he wants for him, and remembers where its pad is
 aim(f){const S=this.S[f.team];if(!this.want||f.seat){this.mark=null;return}let b=null,bd=1e9;for(const u of this.G.units)if(u.k===this.want&&u.team===f.team&&u.empty&&!u.dead&&!(u.rise>0)){const d=hyp(u.x-f.x,u.z-f.z);if(d<bd){bd=d;b=u}}if(b){for(const u of this.G.units)if(u.keep)u.keep=false;b.keep=true;this.mark=b}else{const p=S.pads.find(p=>p.k===this.want);this.mark=p?{x:p.x,z:p.z,y:this.G.arena.h(p.x,p.z),H:4,pad:p}:null}}
 // what the picking screen needs to know
 state(){const S=this.S[this.G.myTeam];return{res:S.res,army:S.army,list:S.L.map(q=>({k:q.k,kind:q.kind,name:q.k.toUpperCase(),what:NAME[q.kind],ready:this.G.units.filter(u=>u.k===q.k&&u.team===S.t&&u.empty&&!u.dead&&u.pad?.u===u).length,left:S.types[q.k].left}))}}
 get home(){const m=this.G.me,S=this.S[this.G.myTeam];return m&&!m.dead&&m.foot&&hyp(m.x-S.spawn[0],m.z-S.spawn[1])<34}
 // ------------------------------------------------------------------ once a frame
 frame(dt){const G=this.G;if(this.hold||G.over)return;this.t+=dt;if((this.think-=dt)<0){this.think=.5;for(let i=G.units.length-1;i>=0;i--){const u=G.units[i];if(u.dead&&!u.lie&&u!==G.me&&u.cls!=='G'&&G.time-u.deadAt>5)G.remove(u)}for(const S of this.S)this.command(S);this.news();const m=G.me;if(m?.foot&&!m.dead)this.aim(m);else this.mark=null}
  for(const S of this.S){let w=0;for(const q of S.due){q.t-=dt;if(q.t>0||!q.air&&S.res<=0)S.due[w++]=q;else if(q.air)G.spawn(S.t?'vesper':'heron',S.t,S.post[0],S.post[1],{exact:1,yaw:S.yaw});else{S.res--;this.enter(S)}}S.due.length=w;
   for(const p of S.pads){const u=p.u;if(u&&(u.dead||!u.empty||hyp(u.x-p.x,u.z-p.z)>p.size*.6)){p.u=null;p.w=p.size>30?30:p.size<20?14:20}if(!p.u&&(p.w-=dt)<=0&&S.types[p.k].left>0&&!G.units.some(e=>!e.dead&&hyp(e.x-p.x,e.z-p.z)<p.size*.42+(e.cls==='I'?0:e.r)))this.fill(p)}}
  for(const u of G.units){if(u.rise>0){u.rise-=dt/3.2;if(u.rise<=0){u.rise=0;u.rig.land(.3)}}
   // left standing somewhere and nobody wants it: back into the store
   if(u.empty&&!u.dead&&u.pad&&u.pad.u!==u&&u!==this.mark){u.idle=(u.idle||0)+dt;if(u.idle>75&&hyp(u.x-G.cam.position.x,u.z-G.cam.position.z)>140){this.S[u.team].types[u.k].left++;G.remove(u)}}else u.idle=0}
  // the crews at the base patch up whatever comes back
  if((this.fixT=(this.fixT||0)-dt)<0){this.fixT=.5;for(const u of G.units)if(!u.dead&&u.hp<u.max&&u.cls!=='I'&&u.cls!=='G'&&u.cls!=='A'&&G.time-(u.ht??-99)>5&&hyp(u.x-this.S[u.team].spawn[0],u.z-this.S[u.team].spawn[1])<150)u.hp=Math.min(u.max,u.hp+u.max*.03)}
  const n=this.S.map(S=>S.giant.dead?0:S.res+this.alive(S.t)),L=this.S.findIndex((S,i)=>S.giant.dead||n[i]<=0);if(L>=0){const W=this.S[1-L],same=this.S[0].army===this.S[1].army;G.over=(same?W.t===G.myTeam?'YOUR SIDE':'OTHER SIDE':ARMIES[W.army][1])+' WINS';G.won=W.t===G.myTeam;this.why=this.S[L].giant.dead?'GIANT DESTROYED':'NO REINFORCEMENTS LEFT'}}
 // what the player has to know about his side
 news(){const G=this.G,S=this.S[G.myTeam],g=S.giant,T=G.time;if(!g.dead&&g.hp<(this.gh??g.max)-g.max*.01&&T>this.warn){this.warn=T+30;this.gh=g.hp;G.hud.say('YOUR GIANT IS UNDER ATTACK',3)}for(const n of[25,10,0])if(S.res<=n&&S.told>n){S.told=n;G.hud.say(n?n+' REINFORCEMENTS LEFT':'NO REINFORCEMENTS LEFT',3);break}}
 alive(t){let n=0;for(const u of this.G.units)if(!u.dead&&u.team===t&&u.cls!=='A'&&u.cls!=='G'&&!u.empty)n++;const m=this.G.me;if(m?.cab&&!m.dead&&m.team===t)n++;return n}
 // somebody or something is gone
 died(u){const G=this.G,S=this.S[u.team];if(u.riders)for(const r of u.riders)if(r)this.off(r,1);if(u.seat)this.off(u);if(u===G.me||u.foot)return;if(u.cls==='A'){if((S.airs=(S.airs||0)+1)<4)S.due.push({t:50,air:1});return}if(u.cls==='I')S.due.push({t:5+rnd()*4});
  // the crew goes down with it, or jumps in time
  else if(u.crew){if(rnd()<.45){const c=u.crew,f=G.spawn(c.k,u.team,u.x+(rnd()-.5)*u.r*2,u.z+(rnd()-.5)*u.r*2,{exact:1,yaw:u.yaw,role:c.role});f.y=u.y+u.H*.8;f.air=true;f.vy=9+rnd()*8;f.fuel=100;f.vx=(rnd()-.5)*16;f.vz=(rnd()-.5)*16;f.sq=[f];f.si=0;f.wait=6}else S.due.push({t:6+rnd()*4});u.crew=null}}
 // ------------------------------------------------------------------ who goes where
 command(S){const G=this.G,foot=[],free=[];let crewed=0,men=0;for(const u of G.units){if(u.dead||u.team!==S.t)continue;if(u.cls==='I'){men++;if(!u.foot&&!u.seat&&!u.job&&!(u.wait>0))foot.push(u)}else if(u.cls!=='G'&&u.cls!=='A'){if(u.empty){if(!u.keep&&!(u.mine>G.time)&&!(u.rise>0)&&!(u.claim&&!u.claim.dead&&u.claim.job?.m===u))free.push(u)}else{crewed++;men++}}}
  // about six in ten fight from a machine. Transports are manned first, riflemen and sappers make the best drivers
  const want=Math.round(men*.6)-crewed-G.units.filter(u=>u.team===S.t&&!u.dead&&u.job?.m).length,ord={carrier:0,assault:1,crawler:1,strider:1.4,tank:1.5,suit:1.8};free.sort((a,b)=>(ord[a.kind]??1.6)-(ord[b.kind]??1.6)+(rnd()-.5)*.8);let n=Math.min(want,3);
  for(const m of free){if(n<=0)break;let b=null,bd=m.pad?.u===m?190:60;for(const u of foot){const d=hyp(u.x-m.x,u.z-m.z)+(u.role==='lance'||u.role==='amr'?55:0);if(d<bd){bd=d;b=u}}if(!b)continue;foot.splice(foot.indexOf(b),1);b.job={m,t:0};m.claim=b;n--}
  // whoever is left near a waiting transport gets on
  for(const m of G.units){if(m.dead||m.team!==S.t||m.kind!=='carrier'||m.empty)continue;const mine=m===G.me,R=m.riders||(m.riders=m.rig.u.seats.map(()=>null));if(mine?hyp(m.vx,m.vz)>3:m.cs!=='load')continue;let room=R.filter(r=>!r).length-G.units.filter(u=>!u.dead&&u.job?.ride===m).length;foot.sort((a,b)=>hyp(a.x-m.x,a.z-m.z)-hyp(b.x-m.x,b.z-m.z));while(room>0&&foot.length&&hyp(foot[0].x-m.x,foot[0].z-m.z)<(mine?60:130)){const u=foot.shift();u.job={ride:m,t:0};room--}}}
 // on the way to a machine. Returns false when there is nothing to go to any more
 job(u,dt){const j=u.job,G=this.G,m=j.m||j.ride;j.t+=dt;if(m.dead||j.t>40||(j.m?!m.empty||m.keep:m.empty||m!==G.me&&m.cs!=='load')){u.job=null;if(m.claim===u)m.claim=null;return false}
  const d=hyp(m.x-u.x,m.z-u.z);if(d<m.r+3.4||j.w&&d<m.r+7&&u.stuck>.5){if(j.m)this.man(m,u);else this.seat(u,m);return true}j.w=1;const e=m.r+1.5;G.bots.goTo(u,'i',m.x+(u.x-m.x)/d*e,m.z+(u.z-m.z)/d*e,dt);u.boostOn=d>30&&u.fuel>40;return true}
 // a soldier climbs in and the machine is his
 man(m,u){const G=this.G;m.empty=m.kneel=false;m.claim=null;m.crew={k:u.k,role:u.role};m.cs=m.kind==='carrier'?'load':null;m.ct=0;m.home0=[m.x,m.z];if(m.pad?.u===m){m.pad.u=null;m.pad.w=m.pad.size>30?30:20}u.gone=true;const i=u.sq?.indexOf(u);if(i>=0)u.sq.splice(i,1);G.remove(u);G.snd.play('step',m.x,m.y,m.z,.7)}
 // ------------------------------------------------------------------ riding along
 seat(u,m){const R=m.riders||(m.riders=m.rig.u.seats.map(()=>null)),i=R.findIndex(r=>!r||r.dead);if(i<0){u.job=null;return false}R[i]=u;u.seat={m,i};u.job=null;u.air=false;u.ride=null;u.perch=null;u.vx=u.vy=u.vz=0;this.G.snd.play('step',m.x,m.y,m.z,.5);return true}
 off(u,hard){const s=u.seat;if(!s)return;const m=s.m;if(m.riders?.[s.i]===u)m.riders[s.i]=null;u.seat=null;const a=m.hdg+(m.rig.u.seats[s.i][0]>0?1.3:-1.3)+(rnd()-.5)*.6;u.air=true;u.vy=hard?11:5;const v=(hard?9:6)+m.r*.5;u.vx=m.vx*.5+Math.sin(a)*v;u.vz=m.vz*.5+Math.cos(a)*v;u.fuel=Math.max(u.fuel,60);u.wait=hard?0:.5}
 // sits where the seat is, whatever the machine under it does
 seated(u,dt){const{m,i}=u.seat,r=m.rig;if(m.dead){this.off(u,1);return}const p=r.u.seats[i],n=r.node.hips&&!r.biped?'hips':r.node.torso?'torso':r.node.hull?'hull':'hips',v=r.u.piv[n],q=this.V||(this.V=new THREE.Vector3());q.set(p[0]-v.x,p[1]-v.y,p[2]-v.z);r.node[n].localToWorld(q);u.x=q.x;u.y=q.y;u.z=q.z;u.vx=m.vx;u.vz=m.vz;u.vy=0;u.air=false;u.fuel=Math.min(100,u.fuel+30*dt);const w=u===this.G.me?u.wy:u.fireOK||u.combat>0?u.wy:m.hdg+(p[0]>0?.9:-.9);u.yaw+=cl(wrap(w-u.yaw),-7*dt,7*dt);u.hdg=u.yaw;u.pitch+=(cl(u.wp||0,-.75,.85)-u.pitch)*Math.min(1,dt*7);u.combat-=dt;u.rig.update(dt,{vf:0,vs:0,af:0,as:0,turn:0,yaw:0,pitch:u.pitch,boost:false,air:false,kneel:false,top:u.speed,combat:u.combat>0,crouch:false,hdg:u.hdg,gnd:null});if(u.rig.tick){u.rig.tick=false;u.rig.root.rotation.y=u.hdg}u.rig.root.position.set(u.x,u.y,u.z);u.rig.root.updateMatrixWorld(true)}
 // when a bot gets off
 rider(u,t,d,dt){const m=u.seat.m,s=u.seat;if(m.empty){if((s.w=(s.w??1.5+s.i*.3)-dt)<0)this.off(u);return}if(m!==this.G.me){if(m.cs==='drop'&&(s.w=(s.w??s.i*.28)-dt)<0)this.off(u);return}const far=!inBase(this.S[u.team],m.x,m.z,20);s.w=hyp(m.vx,m.vz)<2.5&&far?(s.w||0)+dt:0;if(s.w>1.2+s.i*.25)this.off(u)}
 // drives a transport: waits until it is full, carries them up to the fighting, helps out for a while and goes back for more
 car(u,t,d,dt){const G=this.G,B=G.bots,T=G.time,S=this.S[u.team],n=u.riders?u.riders.filter(r=>r&&!r.dead).length:0,all=u.rig.u.seats.length,home=hyp(u.x-S.spawn[0],u.z-S.spawn[1]);u.ct=(u.ct||0)+dt;u.md='go';
  // nobody left to carry: it fights to the end
  if(S.res<=0&&!n&&!G.units.some(e=>!e.dead&&e.cls==='I'&&e.team===u.team&&!e.foot)){u.cs='help';u.ct=0;B.driver(u,t,d,dt);return}
  if(u.cs==='load'){if(u.ct>12&&!n&&!G.units.some(e=>!e.dead&&e.cls==='I'&&e.team===u.team&&!e.foot)){u.cs='help';u.ct=-60;return}if(n>=all||n>=all*.6&&u.ct>9||n&&u.ct>18||u.ct>32){u.cs='go';u.ct=0;u.to=null}return}
  if(u.cs==='go'){if(!u.to||u.ct>(u.tn||0)){u.tn=u.ct+4;// where the nearest enemies are that are not alone at their base, and stop well short of them
    const f=this.front(S,u);u.to=f}const l=B.goTo(u,u.way,u.to[0],u.to[1],dt);u.boostOn=l>50&&u.fuel>35;if(l<14||u.los&&d<115&&t.cls!=='A'||u.hp<u.max*.3&&n&&home>260||u.ct>150){u.cs='drop';u.ct=0}return}
  if(u.cs==='drop'){if(u.ct>all*.28+.8){u.cs='help';u.ct=0}return}
  if(u.cs==='help'){if(u.ct>26||u.hp<u.max*.5){u.cs='back';u.ct=0;u.spot=null;return}B.driver(u,t,d,dt);return}
  const p=u.home0||S.spawn,l=B.goTo(u,u.way,p[0],p[1]-(S.t?-1:1)*6,dt);u.boostOn=l>60&&u.fuel>35;if(l<16||home<60&&u.stuck>.6){u.cs='load';u.ct=0}}
 // a spot behind the front line
 front(S,u){const s=S.t?-1:1,E=this.S[1-S.t];let b=null,bs=1e9;for(const g of this.G.bots.sides[S.t].groups)if(g.hot>this.G.time-6&&g.m.length){const q=hyp(g.x-u.x,g.z-u.z);if(q<bs){bs=q;b=[g.x,g.z+s*18]}}if(!b)for(const e of this.G.units){if(e.dead||e.empty||e.team===S.t||e.cls==='A'||e===E.giant||inBase(E,e.x,e.z,50))continue;const q=hyp(e.x-u.x,e.z-u.z);if(q<bs){bs=q;const x=u.x-e.x,z=u.z-e.z,l=hyp(x,z)||1;b=[e.x+x/l*110,e.z+z/l*110]}}
  if(!b)b=[E.gate[0]+(rnd()-.5)*160,E.gate[1]+s*176];const q=this.G.arena.free(cl(b[0],-HALF+40,HALF-40),cl(b[1],-HALF+40,HALF-40),u.r+1,u.way);return q}
}
