// Stats and weapons. Size and bulk set armor, speed and jets; the guns on the model set the loadout
import {groups} from './models/hardpoints.js';
// How much bigger than its drawing everything is built. Mechs, giants and tanks are brought to the height in the roster (set on
// the model when it is made), soldiers are IS times life size, gunships are vehicle size
import {HEAVY,FIT,HULL,KIND,WEIGH} from './roster.js';
const MS=2.616;export const IS=1.625;export const scaleOf=(cls,p)=>cls==='I'?IS:cls==='A'?1.3:p.userData.k;
const cl=(v,a,b)=>v<a?a:v>b?b:v;
// taller is slower: full speed at soldier height, a third of it at giant height
const slow=H=>1-cl((H-7)/56,0,1)*2/3;
export const CLASS={S:{hp:840,dps:73,turn:4.2,tor:4.6,acc:30,sc:1},M:{hp:2250,dps:129,turn:3.0,tor:3.4,acc:22,sc:1},G:{hp:13000,dps:504,turn:.7,tor:1.0,acc:6,sc:3},I:{hp:38,dps:5,turn:7,tor:7,acc:24,sc:1},A:{hp:310,dps:24,turn:1.5,tor:1.5,acc:14,sc:1},T:{hp:720,dps:62,turn:1.8,tor:1.7,acc:11,sc:1}};
// Damage per second a unit can keep up with all its guns on one target, heat and reloads counted. It only depends on height, so
// every army's 27 m mech hits as hard as the next one. EDGE says how much more (or less) a weapon type is worth in a real
// battle than its number, for scouts, mechs and giants, from fights between the armies: those types get less (or more) damage to make up for it
const DPS={T:()=>96,S:H=>80*(H/12)**.9,M:H=>170*(H/20)**1.07,G:()=>900},EDGE={rail:[1.85,1.5,1.5],clu:[1.15,1.3,1.65],mis:[1.1,1.2,1.35],vls:[1.1,1.35,1.4],rkt:[.95,1.15,1.25],can:[1.03,1,.9],rif:[1.4,.8,1.2],box:[1.1,.76,1],las:[1,.85,.75],inc:[1,1,1],rot:[.88,.86,.58],mor:[.35,.3,.4],gl:[.3,.36,.15],flk:[.25,.12,.2]};
// How they share it between their guns. Rapid guns overheat after HEAT[0] seconds of fire and then need HEAT[1] seconds to vent,
// everything that hits hard takes SLOW times longer between shots or salvos
const HEAT={rot:[9,3.4],dru:[3.6,3.6],box:[4,3.8],can:[4.4,4],las:[5,3.5],arc:[2.8,3.6],inf:[3.4,2.6]},SLOW={rail:2,rif:1.9,can:1.9,flk:1.7,cry:1.8,sab:1.5,big:1.8,str:1.8};
// The same gun on a bigger machine is a bigger caliber: slower, more kick, thicker tracers and beams. By height in meters:
// what divides the rate of fire, stretches the reload, multiplies recoil and bullet size, and the width of a beam in meters
const BY=[[12,1,1,1,.9,.36],[22,1.1,1.05,1.15,1.2,.62],[28,1.2,1.12,1.35,1.5,.88],[35,1.55,1.35,2.1,2,1.3],[60,2.6,1.65,3.2,3,2.8]];
export const sized=H=>{let i=0;while(i<BY.length-2&&H>BY[i+1][0])i++;const a=BY[i],b=BY[i+1],t=cl((H-a[0])/(b[0]-a[0]),0,1),q=k=>a[k]+(b[k]-a[k])*t;return{rof:q(1),rl:q(2),rec:q(3),sz:q(4),beam:q(5)}};
// what a weapon keeps up on its own: damage that lands if every shot does, over a whole cycle of firing and cooling or reloading
export const sustain=w=>{const per=w.dmg*(w.pel?w.pel*.7:1)*(w.split?w.split*.8:1);if(w.hold)return w.dmg*w.hold/(w.hold+w.vent);if(w.sal)return per*w.sal/(w.sal*w.iv+w.rl);const f=w.hps?1/(w.hps*w.rof):1;return per*w.rof*(w.hps?f/(f+w.vent):1)};
// damage on top of that, and how far rockets and missiles reach when they go off
const HARD={rot:2,can:2},ROCKET=new Set(['rkt','mis','vls','inc','clu','dro']),BLAST=3,BLASTMAX=32;
const hot=(w,h=HEAT[w.t])=>{w.hps=1/(h[0]*w.rof);w.vent=h[1];w.heat=w.fp?0:Math.random()*.5;w.lock=0;return w};
// Rifles against armor: a scout still feels them a little, a giant does not
export const dent=u=>u.cls==='T'?.2:u.cls==='A'?.35:Math.min(.25,.25*(8/(u.N||u.H))**1.3);
const BASE={rot:1.15,can:1,dru:1.1,box:1.25,rif:1.2,las:1.05,rail:1.25,mis:.9,vls:1,rkt:1.25,mor:1,big:1.1,dro:.8,sab:2.6};
const DIRECT=new Set(['rot','can','dru','box','rif','las','rail','sab']);
const NAME={rot:'ROTARY',dru:'DRUM GUN',box:'BOX GUN',rif:'LONG RIFLE',las:'LASER',rail:'RAILGUN',mis:'MISSILES',vls:'TOP MISSILES',rkt:'ROCKETS',mor:'MORTAR',big:'WARHEAD',dro:'DRONES',sab:'BEAM SABER',gl:'GRENADES',flk:'SCATTERGUN',plm:'PLASMA MORTAR',emp:'EMP MISSILES',arc:'ARC PROJECTOR',str:'ORBITAL STRIKE',inc:'ROCKET POD',clu:'CLUSTER MISSILES',cry:'COOLANT SHELLS',ann:'ANNIHILATOR'};
// What a soldier can be. Everyone carries two weapons, the first one is what he is there for. pen: how much better than a rifle it
// gets through armor, top: what is left of a hit on a giant he stands on. vm: the model in his hands
export const ROLES=[
 {id:'rifle',name:'RIFLEMAN',text:'Good against soldiers, launcher for light machines',hp:160,sp:1},
 {id:'lance',name:'LANCER',text:'Guided missiles that hurt mechs and crawlers',hp:150,sp:.96},
 {id:'amr',name:'MARKSMAN',text:'Long rifle that goes through armor, strong zoom',hp:130,sp:1.04},
 {id:'scat',name:'SAPPER',text:'Sticks charges on big machines, repairs yours',hp:170,sp:1.02},
 {id:'mini',name:'GUNNER',text:'Carried rotary and grenades, slow and tough',hp:240,sp:.86}];
const SMG=()=>hot({t:'inf',name:'SMG',slot:1,mz:[],rof:12,v:260,spr:.014,rng:90,spl:0,dmg:5,w:.05,cd:0,idx:0,rec:0,fp:1,vm:'smg'});
const LAUNCH=(n,o)=>({t:'rkt',name:n,slot:1,mz:[],sal:1,iv:.1,rl:4.2,v:120,rng:180,spl:4.2*BLAST,dmg:120,pen:3,w:.22,cd:0,idx:0,left:0,it:0,rec:0,fp:1,vm:'vm',...o});
export const FOOT=(role='rifle')=>({
 rifle:()=>[hot({t:'inf',name:'RIFLE',slot:0,mz:[],rof:9,v:300,spr:.006,rng:140,spl:0,dmg:6,w:.07,cd:0,idx:0,rec:0,fp:1,vm:'vm'}),LAUNCH('LAUNCHER')],
 lance:()=>[{t:'mis',name:'GUIDED MISSILE',slot:0,mz:[],sal:1,iv:.1,rl:5.2,v:92,home:3.1,rng:330,spl:6,dmg:640,pen:22,top:.95,w:.34,cd:0,idx:0,left:0,it:0,rec:0,fp:1,kick:1,vm:'lance'},SMG()],
 amr:()=>[{t:'rif',name:'HEAVY RIFLE',slot:0,mz:[],rof:.72,v:900,spr:.0006,rng:420,spl:0,dmg:270,pen:13,top:.95,w:.2,c:.1,cd:0,idx:0,rec:0,fp:1,kick:1,vm:'amr'},SMG()],
 scat:()=>[{t:'flk',name:'SCATTERGUN',slot:0,mz:[],rof:1.5,v:230,spr:.042,pel:9,rng:48,spl:0,dmg:11,pen:2,top:.6,w:.06,cd:0,idx:0,rec:0,fp:1,kick:1,vm:'scat'},{t:'chg',name:'CHARGE',slot:1,mz:[],sal:1,iv:.1,rl:7.5,v:21,rng:60,spl:9.5,dmg:1700,pen:30,top:.95,w:.2,cd:0,idx:0,left:0,it:0,rec:0,fp:1,vm:'scat'},{t:'fix',name:'REPAIR',slot:2,mz:[],rng:13,fix:110,cd:0,idx:0,rec:0,fp:1,vm:'torch'}],
 mini:()=>[hot({t:'rot',name:'CARRIED ROTARY',slot:0,mz:[],rof:20,v:330,spr:.013,rng:170,spl:0,dmg:6.5,pen:2.4,top:1.1,w:.08,cd:0,idx:0,sp:0,rec:0,fp:1,vm:'mini'},[5,2.6]),LAUNCH('GRENADES',{t:'gl',arc:1,flat:1,sal:2,iv:.28,rl:5,rng:120,v:60,spl:8,dmg:75,spr:.03,vm:'mini'})]}[role]||FOOT)();
// the same jobs for everyone who is not you: aim and rate of fire are a good deal worse
export const kit=(role,marks)=>{const mz=marks.filter(w=>w.part==='weapon').map(w=>({part:w.part,p:w.p,d:w.d,n:1})),b={mz,cd:Math.random()*2,idx:0,rec:0,slot:0,spl:0},r=Math.random;return({
 lance:()=>[{...b,t:'mis',name:'GUIDED MISSILE',sal:1,iv:.1,rl:8.5,v:80,home:1.9,rng:175,spl:5,dmg:300,pen:22,w:.3,left:0,it:0,cd:r()*6}],
 amr:()=>[{...b,t:'rif',name:'HEAVY RIFLE',rof:.34,v:800,spr:.006,rng:210,dmg:95,pen:13,w:.16,c:.1}],
 scat:()=>[{...b,t:'flk',name:'SCATTERGUN',rof:.9,v:210,spr:.06,pel:6,rng:38,dmg:5,w:.05}],
 mini:()=>[hot({...b,t:'rot',name:'CARRIED ROTARY',rof:9,v:300,spr:.03,rng:95,dmg:2.1,pen:2.4,w:.07,sp:0},[3.5,3])]}[role]||(()=>null))()};
// fit: scale of the gun barrels against the full size drawing, H and k: height and scale of the finished machine
export function loadout(marks,cls,fit=1,H=27,k=MS,id=''){H=WEIGH[id]||H;const kind=KIND[id],C=CLASS[cls],Z=sized(H);if(cls==='A')return[hot({t:'rot',name:'ROTARY',slot:0,mz:[],rof:11,v:420,spr:.016,rng:170,spl:0,dmg:C.dps/11*HARD.rot,w:.16,c:.12,cd:0,idx:0,sp:0,rec:0}),{t:'rkt',name:'ROCKETS',slot:1,mz:[],sal:4,iv:.18,rl:9.5,v:165,spr:.02,rng:170,spl:4.5*BLAST,dmg:C.dps*1.4,w:.22,c:.12,cd:3,idx:0,left:0,it:0,sp:0,rec:0}];if(cls==='T'&&!kind){const mz=marks.filter(w=>w.t==='can').map(w=>({part:w.part,p:w.p,d:w.d,n:1}));return[{t:'can',name:'TANK GUN',slot:0,mz,rof:.15,v:105,arc:1,el:.12,spr:.006,rng:260,spl:6.5,dmg:290*HARD.can,w:.8,sz:1.6,c:.34,cd:2+Math.random()*4,idx:0,sp:0,rec:1}]}if(cls==='I'){const R=id.split('+')[1],q=R&&kit(R,marks);if(q)return q}if(cls==='I')return[hot({t:'inf',name:'RIFLE',slot:0,mz:marks.filter(w=>w.part==='weapon').map(w=>({part:w.part,p:w.p,d:w.d,n:1})),rof:3,v:260,spr:.02,rng:75,spl:0,dmg:C.dps/3,w:.05,cd:Math.random(),idx:0,rec:0})];
 let G=groups(marks),sum=0;for(const g of G){g.n=g.mz.reduce((a,m)=>a+m.n,0);g.cn=g.c*fit/C.sc;g.w=(BASE[g.t]||1)*(g.t==='can'||g.t==='las'?cl(g.cn/.2,.55,2.2):1)*Math.sqrt(g.mz.length);if(!g.ex)sum+=g.w}
 // scouts carry two weapons and no more
 if(cls==='S'&&G.length>2&&!kind){G=G.sort((a,b)=>!!a.ex-!!b.ex||b.w-a.w).slice(0,2);sum=G.reduce((a,g)=>a+(g.ex?0:g.w),0)}
 const base=G.filter(g=>!g.ex),ex=G.filter(g=>g.ex),dir=base.filter(g=>DIRECT.has(g.t)).sort((a,b)=>b.w-a.w),ind=base.filter(g=>!DIRECT.has(g.t)).sort((a,b)=>b.w-a.w),order=[];if(dir[0])order.push(dir.shift());else if(ind[0])order.push(ind.shift());if(ind[0])order.push(ind.shift());else if(dir[0])order.push(dir.shift());order.push(...ex.splice(0,Math.max(0,3-order.length)),...dir,...ind,...ex);
 const B=cls==='G'?1.8:1,far=cls==='G'?1.7:1.4,wide=cls==='G'?1.45:1.3,sz=k;
 const L=order.map((g,i)=>{const w={t:g.t,slot:Math.min(i,2),mz:[...g.mz],c:g.cn,cd:Math.random()*.6,idx:0,left:0,it:0,sp:0,w:cl(g.c*.8*sz,.2,3.2),spl:0,spr:.004,rec:.15,ex:g.ex},n=g.n,k=g.mz.length;w.k0=k;w.name=(k>1&&!['mis','vls','dro'].includes(g.t)?(k===2?'TWIN ':k+'x '):'')+(g.t==='can'?(g.cn<.165?'AUTOCANNON':g.cn<.31?'CANNON':'SIEGE GUN'):NAME[g.t]);
  switch(g.t){case'rot':Object.assign(w,{rof:15,v:430,spr:.012,rng:180,rec:.07});break;case'can':Object.assign(w,{rof:cl(.42/g.cn,.6,3.8)*(k>1?1.3:1),v:340,rng:210,spl:g.cn>.3?5.6*B:g.cn>.2?3*B:0,rec:cl((g.cn-.08)*3.4,.15,1.15)});break;case'dru':Object.assign(w,{rof:5.5,v:380,spr:.01,rng:180,rec:.2});break;case'box':Object.assign(w,{rof:2.6,v:350,rng:190,spl:2.8*B,rec:.45});break;case'rif':Object.assign(w,{rof:.8,v:760,spr:.001,rng:320,rec:.7});break;
   case'las':Object.assign(w,{rof:1,hold:HEAT.las[0],rng:240,rec:.08});break;case'rail':Object.assign(w,{rof:.75,hs:1,rng:300,spr:.001,rec:.75,pierce:3});break;
   case'mis':case'vls':Object.assign(w,{sal:Math.min(n,12),iv:.075,rl:3.2+Math.min(n,12)*.13,v:125,home:2.3,spl:3.6*B,rng:230,up:g.t==='vls',rec:.12});break;case'rkt':Object.assign(w,{sal:Math.min(n,8),iv:.17,rl:3.4+Math.min(n,8)*.18,v:175,spl:6*B,rng:190,spr:.012,rec:.3});break;
   case'mor':Object.assign(w,{sal:Math.min(n,8),iv:.24,rl:4.4,arc:1,spl:8,rng:190,spr:.03,rec:.7});break;case'big':Object.assign(w,{sal:1,iv:.1,rl:10,v:80,home:1.2,spl:15,rng:280,rec:1});break;case'dro':Object.assign(w,{sal:Math.min(n,4),iv:.3,rl:7,v:52,home:3.4,spl:4.4,rng:220,up:1});break;case'sab':Object.assign(w,{rof:1.05,mel:1,rng:11});break;
   case'gl':Object.assign(w,{sal:4,iv:.16,rl:3.2,arc:1,flat:1,spl:5,rng:130,spr:.05,rec:.25});break;case'flk':Object.assign(w,{rof:1.1,v:320,rng:75,spr:.055,pel:11,rec:.7,knock:7});break;case'plm':Object.assign(w,{sal:1,iv:.1,rl:3.8,arc:1,flat:1,spl:6.5,rng:170,rec:.5});break;case'emp':Object.assign(w,{sal:2,iv:.2,rl:6,v:120,home:2.4,spl:7,rng:220});break;
   case'arc':Object.assign(w,{rof:2.2,rng:62,rec:.05});break;case'str':Object.assign(w,{sal:1,iv:.1,rl:9,spl:10,rng:280,strike:1.15});break;case'inc':Object.assign(w,{sal:6,iv:.13,rl:5,v:165,spl:4,rng:180,spr:.03});break;case'clu':Object.assign(w,{sal:Math.min(n,3),iv:.22,rl:5.6,v:115,home:2,spl:3.8,rng:230,split:7});break;case'cry':Object.assign(w,{rof:1.2,v:260,rng:170,spl:4.5,rec:.35});break;case'ann':Object.assign(w,{sal:1,iv:.1,rl:7.5,v:70,spl:9,rng:230,rec:.8});break}
  if(g.t==='dro'||g.t==='emp'||g.t==='clu')w.home=w.home||2;w.rng*=far;if(w.v)w.v*=1.15;if(w.spl)w.spl*=wide;w.rof&&(w.rof/=Z.rof);w.rl&&(w.rl*=Z.rl);w.rec*=Z.rec;w.w=cl(w.w*Z.sz,.2,5);w.beam=Z.beam;w.sz=Z.sz;if(ROCKET.has(w.t))w.spl=Math.min(w.spl*BLAST,Math.max(w.spl,BLASTMAX));if(w.mel)w.rng*=1.4;const nx=G.filter(q=>q.ex).length,xs=Math.min(.18,.36/(nx||1)),share=(g.ex?xs:(1-xs*nx)*g.w/sum)*(HARD[w.t]||1);w.beam=Z.beam*(k>2?.72:1);if(w.sal)w.rl*=SLOW[w.t]||1.7;else if(w.hold){w.hps=1/w.hold;w.vent=HEAT.las[1];w.heat=Math.random()*.4;w.lock=0}else if(HEAT[w.t]&&!(w.t==='can'&&g.cn>=.31))hot(w);else w.rof/=SLOW[w.t]||1.7;
  // as much damage a shot as it takes to put out its share
  w.dmg=1;w.dmg=share/sustain(w);return w}),D=DPS[cls](H)*(kind==='carrier'?.55:1)*(FIT[id]||1);let t=0;for(const w of L)t+=sustain(w)*(EDGE[w.t]?.['SMG'.indexOf(cls)]??1);for(const w of L)w.dmg*=D/t;return L}
// weight decides everything about movement: scouts and light mechs fly, heavies stay on the ground
// Top speed while boosting, in m/s: 185 km/h for the smallest scout, 150 km/h for the fastest mech and less with size
export const TOP={S:185/3.6,M:150/3.6};
// The shield soaks up everything until it is gone. It comes back WAIT seconds after the last hit, or BROKE seconds after it broke,
// and is full again FILL seconds later. Bigger machines carry a bigger one for their size: 14% of the hull at 12 m, 22% at 60 m
export const SHIELD={wait:4,broke:6,fill:6};const shield=(hp,H)=>Math.round(hp*(.14+.08*cl((H-12)/48,0,1))/5)*5;
export function stats(rig,cls,k){const s=base(rig,cls,k);if(HULL[k])s.hp=Math.round(s.hp*HULL[k]/10)*10;return s}
function base(rig,cls,k){const H=WEIGH[k]||rig.H,q=slow(H),kind=KIND[k];if(kind==='tank'||kind==='carrier'||kind==='suit'){const hp={tank:1450,carrier:1750,suit:620}[kind],hov=rig.hov;return{hp,smax:shield(hp,12),N:H,wt:{tank:hov?'HOVERCRAFT':'TANK',carrier:'TRANSPORT',suit:'POWER SUIT'}[kind],bulk:kind==='suit'?0:.3,speed:kind==='tank'?hov?17:14.5:kind==='carrier'?rig.tank?15:16.5:17,...(kind==='suit'?{boost:2.5,drain:21,jets:{imp:21,climb:26,hov:5}}:kind==='carrier'?{boost:1.6,drain:30,jets:null}:{boost:hov?1.7:1.35,drain:34,jets:null})}}if(cls==='G')return{hp:CLASS.G.hp,smax:shield(CLASS.G.hp,H),speed:2.54,wt:'GIANT',bulk:1,boost:1,drain:999,jets:null};if(cls==='I')return{hp:CLASS.I.hp,speed:7.5,wt:'',bulk:0,boost:1.5,drain:22,jets:{imp:8,climb:12,hov:3}};if(cls==='A')return{hp:CLASS.A.hp,speed:24,wt:'GUNSHIP',bulk:.4,boost:1,drain:0,jets:null};if(cls==='T')return{hp:CLASS.T.hp,speed:13,wt:'TANK',bulk:.3,boost:1,drain:999,jets:null};
 if(cls==='S'){const hp=Math.round(910*H/12/10)*10;return{hp,smax:shield(hp,H),N:H,speed:25*q,wt:kind?'STRIDER':'SCOUT',bulk:0,boost:TOP.S*(1-(H-12)*.014)/(25*q),drain:19,jets:{imp:23,climb:30,hov:6}}}
 const wt=H>HEAVY?'HEAVY':H>25.5?'MEDIUM':'LIGHT',b=cl((H-20)/15,0,1),hp=Math.round(2145*(H/20)**1.2/10)*10,sp=(22-b*6.5)*q,bs=(wt==='LIGHT'?2.35:wt==='MEDIUM'?2.2:2.05)*1.087;return{hp,smax:shield(hp,H),N:H,speed:sp,wt,bulk:b,boost:Math.min(bs,TOP.M/sp),drain:wt==='LIGHT'?24:wt==='MEDIUM'?34:58,jets:wt==='LIGHT'?{imp:23,climb:27,hov:5}:wt==='MEDIUM'?{imp:21,climb:21,hov:2.5}:null}}
export const radius=(rig,cls,k)=>KIND[k]?KIND[k]==='suit'?1.9:rig.many?cl(rig.W*.27,3.4,8):rig.tank?cl(rig.W*.56,2.6,5):cl(rig.W*.3,3,7):cls==='I'?.45*IS:cls==='A'?4.2:cls==='T'?2.2:(cls==='S'?cl(rig.W/rig.k*.36,3/rig.k,rig.H*.3/rig.k):cls==='G'?cl(rig.W/rig.k*.3,5,7.5):cl(rig.W/rig.k*.34,1.9,2.9))*rig.k;
