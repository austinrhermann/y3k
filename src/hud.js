// Low-res heads-up display drawn on its own canvas
const A='#c4d2bd',D='#5d6b58',M='#93a38b',RD='#ff6a4a',GR='#93c79b',OFF='#2a3028',BG='rgba(14,17,13,.62)',SB='#8fd0f2';
import {HALF} from './level.js';
// how far away enemies are still marked, in meters
const NEAR=150;
export class HUD{constructor(c){this.c=c;this.x=c.getContext('2d');this.feed=[];this.msg='';this.msgT=0;this.hurt=0;this.inset=[0,0]}
 t(s,X,Y,c=A,al='left'){const x=this.x;x.textAlign=al;x.fillStyle='#0c0f0b';x.fillText(s,X+1,Y+1);x.fillStyle=c;x.fillText(s,X,Y)}
 r(X,Y,W,H,c){this.x.fillStyle=c;this.x.fillRect(X|0,Y|0,Math.ceil(W),Math.ceil(H))}
 fr(X,Y,W,H,c){this.r(X,Y,W,1,c);this.r(X,Y+H-1,W,1,c);this.r(X,Y,1,H,c);this.r(X+W-1,Y,1,H,c)}
 br(X,Y,W,H,l,c){X|=0;Y|=0;W|=0;H|=0;for(const[a,b,p,q]of[[X,Y,1,1],[X+W,Y,-1,1],[X,Y+H,1,-1],[X+W,Y+H,-1,-1]]){this.r(p>0?a:a-l+1,b,l,1,c);this.r(a,q>0?b:b-l+1,1,l,c)}}
 bar(X,Y,n,f,c){for(let i=0;i<n;i++)this.r(X+i*5,Y,4,7,i/n<f?c:OFF)}
 say(s,t=2.5){this.msg=s;this.msgT=t} kill(a,b,c){this.feed.unshift({a,b,c,t:5});this.feed.length=Math.min(6,this.feed.length)}
 draw(G,dt){const x=this.x,w=this.c.width,h=this.c.height,cx=w>>1,cy=h>>1;x.clearRect(0,0,w,h);if(G.hideHud)return;const pad=G.phone,[IL,IR]=this.inset;x.font='16px Dot,DotJ,monospace';x.textBaseline='alphabetic';const u=G.view==='pilot'?G.me:null,V=G.V,cam=G.cam,up=u?u.y-G.arena.h(u.x,u.z):0;
  const scr=(px,py,pz)=>{V.set(px,py,pz).project(cam);return V.z<1&&V.z>-1?[(V.x+1)/2*w,(1-V.y)/2*h]:null};
  // unit markers. Enemies only show up close, as plain marks without any writing
  for(const e of G.units){if(e.dead||e===u)continue;const p=scr(e.x,e.y+e.H*1.06+.6,e.z);if(!p||p[0]<0||p[0]>w||p[1]<0||p[1]>h)continue;const foe=e.team!==G.myTeam,o=u||cam.position,dist=Math.hypot(e.x-o.x,e.z-o.z);if(foe&&(u&&!e.seen||dist>NEAR))continue;if(e.cls==='I'&&dist>70)continue;const c=foe?RD:GR,X=p[0]|0,Y=p[1]|0;if(e===G.lock)continue;this.r(X-2,Y-4,5,1,c);this.r(X-1,Y-3,3,1,c);this.r(X,Y-2,1,1,c);if(e.cls!=='I'&&dist<120){this.r(X-10,Y-9,21,3,OFF);this.r(X-10,Y-9,21*e.hp/e.max,3,c);if(e.sh>0)this.r(X-10,Y-12,21*e.sh/e.smax,2,SB)}}
  const L=G.lock;if(L&&!L.dead&&Math.hypot(L.x-(u||cam.position).x,L.z-(u||cam.position).z)<=NEAR){const a=scr(L.x,L.y+L.H,L.z),ax=a&&[...a],b=scr(L.x,L.y,L.z);if(ax&&b){const H=Math.max(14,b[1]-ax[1]),W=H*.62;this.br(ax[0]-W/2,ax[1],W,H,7,RD);const X=ax[0]-W/2,Y=ax[1]-9;this.r(X,Y,W,3,OFF);this.r(X,Y,W*L.hp/L.max,3,RD);if(L.smax){this.r(X,Y-4,W,2,OFF);this.r(X,Y-4,W*L.sh/L.smax,2,SB)}}}
  // score
  const n=[0,0];let mk=0,men=0;for(const e of G.units)if(!e.dead&&!e.empty){n[e.team]++;if(e.team===G.myTeam){if(e.cls==='M'||e.cls==='S')mk++;else if(e.cls==='I')men++}}if(G.mode==='battle'){const l=`${G.teamName[0]}  ${n[0]}`,r=`${n[1]}  ${G.teamName[1]}`;this.t(l,cx-12,24,G.myTeam===0?GR:RD,'right');this.t(r,cx+12,24,G.myTeam===0?RD:GR);this.r(cx-1,12,2,14,D)}else this.t('TEST RANGE',cx,24,A,'center');
  if(G.ts!==1)this.t(G.ts+'×',cx,42,A,'center');
  const ms=pad?84:102,fx=w-12-IR,fy=ms+(pad?26:30);this.map(G,w-ms-10-IR,10,ms);this.feed=this.feed.filter(f=>(f.t-=dt)>0);this.feed.forEach((f,i)=>{if(pad&&i>1)return;this.t(f.b,fx,fy+i*17,f.c?RD:GR,'right');const q=x.measureText(f.b).width;this.t(f.a+' › ',fx-q,fy+i*17,f.c?GR:RD,'right')});
  if(u&&!u.dead){// reticle: brackets where you look, small cross where the guns are really pointing
   this.br(cx-13,cy-13,26,26,6,G.lock?RD:A);this.r(cx,cy,1,1,A);const f=G.gunPoint,p=f&&scr(f.x,f.y,f.z);if(p){this.r(p[0]-5,p[1],4,1,A);this.r(p[0]+2,p[1],4,1,A);this.r(p[0],p[1]+2,1,4,A)}
   const H=u.foot?70:104,X0=10+IL;let Y0=pad?10:h-H;this.r(X0,Y0,138,H-10,BG);this.fr(X0,Y0,138,H-10,D);const Yt=Y0;if(!u.foot){const s=u.smax?u.sh/u.smax:0,lo=u.sh<=0;this.t('SHIELD',X0+6,Y0+18,lo&&(G.time*3|0)%2?RD:SB);this.bar(X0+52,Y0+8,16,s,SB);Y0+=17}const f1=u.hp/u.max;this.t(u.foot?'HEALTH':'HULL',X0+6,Y0+18);this.bar(X0+52,Y0+8,16,f1,f1<.3?RD:A);
   if(u.foot){this.t('JET',X0+6,Y0+35,A);this.bar(X0+52,Y0+25,16,u.fuel/100,u.fuel<20||u.dry?RD:A);this.t('ON FOOT',X0+6,Y0+52,M);if(up>4)this.t(`${Math.round(up)} M UP`,X0+130,Y0+52,A,'right')}else{this.t('BOOST',X0+6,Y0+35,A);this.bar(X0+52,Y0+25,16,u.fuel/100,u.fuel<20||u.dry?RD:A);this.t(`${Math.ceil(u.hp)}`,X0+6,Y0+52,M);this.t(`${Math.round(Math.min(Math.hypot(u.vx,u.vz),u.speed*u.boost)*3.6)} KM/H`,X0+130,Y0+52,M,'right');this.t(u.jets?'JETS':u.wt,X0+6,Y0+69,M);if(u.air||up>4)this.t(`${Math.round(up)} M UP`,X0+130,Y0+69,A,'right');}
   this.t(u.foot?'':u.full,X0,pad?Yt+H+6:h-H-6,A);
   if(!pad){const W=u.guns,ww=206,wh=W.length*18+8;this.r(w-ww-10,h-wh-10,ww,wh,BG);this.fr(w-ww-10,h-wh-10,ww,wh,D);W.forEach((g,i)=>{const Y=h-wh-10+18+i*18,X=w-ww-10,hot=g.lock>0,rd=g.hps?1-g.heat:g.sal?g.left?1:1-Math.max(0,g.cd)/g.rl:1-Math.max(0,Math.min(1,g.cd*g.rof));this.t(['L','R','E'][g.slot],X+6,Y,M);if(g.out){this.t(g.name,X+20,Y,'#5a4038');this.t('LOST',X+ww-8,Y,RD,'right');return}this.t(g.name,X+20,Y,hot?(G.time*6|0)%2?RD:'#8a3f30':rd<1&&g.sal?M:A);this.r(X+158,Y-8,40,5,OFF);this.r(X+158,Y-8,40*rd,5,g.left||hot?RD:g.hps&&rd<.35?'#e0a050':A);if(g.sal>1)this.t('×'+(g.left||g.sal),X+155,Y,M,'right')});
   if(u.crit)this.box(cx,cy+40,'E EJECT',u.crit.toFixed(1));else if(u.foot&&G.near)this.box(cx,cy+40,'E CLIMB IN  '+G.near.name);else if(u.kneel&&u.rig.kn>.8)this.box(cx,cy+40,'E CLIMB OUT','MOVE TO STAND UP')}}
  else if(G.view!=='pilot'){const f=G.view==='follow'&&G.me;if(pad){this.t(f?`${f.full}  ${Math.max(0,Math.ceil(f.hp))}`:'FREE CAMERA',10+IL,26,A)}else{this.r(8,h-48,352,42,BG);this.t(f?`${f.full}  ${Math.max(0,Math.ceil(f.hp))}`:'FREE CAMERA',12,h-30,A);this.t(G.view==='follow'?'TAB NEXT UNIT   V FREE CAMERA   T SPEED':'WASD FLY   V BACK TO UNITS   T SPEED',12,h-12,M)}}
  if(this.shd>0){this.shd-=dt*2.5;x.fillStyle=`rgba(120,200,240,${Math.max(0,this.shd)*.4})`;const e=7;x.fillRect(0,0,w,e);x.fillRect(0,h-e,w,e);x.fillRect(0,0,e,h);x.fillRect(w-e,0,e,h)}
  if(this.hurt>0){this.hurt-=dt*2;x.fillStyle=`rgba(190,50,30,${Math.max(0,this.hurt)*.5})`;const e=10;x.fillRect(0,0,w,e);x.fillRect(0,h-e,w,e);x.fillRect(0,0,e,h);x.fillRect(w-e,0,e,h)}
  if(u?.dead)this.box(cx,cy-20,u.foot?'YOU WERE KILLED':`${u.name} LOST`,pad?'':G.mode==='range'?'TAB GET BACK IN':mk?'TAB TAKE ANOTHER MECH':men?'TAB TAKE OVER A SOLDIER':'');G.left=mk?'TAKE ANOTHER MECH':men?'TAKE OVER A SOLDIER':'';
  if(G.over)this.box(cx,cy-90,G.over,pad?'':'R RUN IT AGAIN    ESC SETUP');else if(this.msgT>0){this.msgT-=dt;this.box(cx,64,this.msg)}}
 box(cx,y,a,b){const x=this.x,W=Math.max(x.measureText(a).width,b?x.measureText(b).width:0)+28,H=b?44:24;this.r(cx-W/2,y,W,H,BG);this.fr(cx-W/2,y,W,H,D);this.t(a,cx,y+17,A,'center');if(b)this.t(b,cx,y+36,M,'center')}
 map(G,X,Y,S){const k=S/(2*HALF),f=v=>(v+HALF)*k;this.r(X,Y,S,S,BG);this.x.drawImage(G.arena.radar(S),X,Y);for(const u of G.units){if(u.dead)continue;const s=u.cls==='G'?5:u.cls==='I'?1:3;this.r(X+f(u.x)-s/2,Y+f(u.z)-s/2,s,s,u===G.me?'#ffffff':u.team===G.myTeam?GR:RD)}const c=G.cam.position,a=G.yaw;for(let i=3;i<9;i++)this.r(X+f(G.me&&G.view!=='free'?G.me.x:c.x)+Math.sin(a)*i,Y+f(G.me&&G.view!=='free'?G.me.z:c.z)+Math.cos(a)*i,1,1,'#ffffff');this.fr(X,Y,S,S,D)}
}
