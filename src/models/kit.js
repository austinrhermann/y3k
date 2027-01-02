import * as THREE from 'three';
import {MeshBVH,SAH} from 'three-mesh-bvh';
THREE.ColorManagement.enabled=false;
export const V=(x,y,z)=>new THREE.Vector3(x,y,z);
const D=Math.PI/180;
export function rng(s){s=s>>>0;return()=>{s=(s+0x6D2B79F5)|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
export function h3(x,y,z){let n=Math.imul(x,374761393)^Math.imul(y,668265263)^Math.imul(z,1274126177);n=Math.imul(n^n>>>13,1103515245);n^=n>>>16;return(n>>>0)/4294967296}
const sm=t=>t*t*(3-2*t),mix=(a,b,t)=>a+(b-a)*t;
const hm=n=>{n=Math.imul(n^n>>>13,1103515245);return((n^n>>>16)>>>0)/4294967296};
// value noise: h3 at the eight corners around a point, blended
export function n3(x,y,z){const X=Math.floor(x),Y=Math.floor(y),Z=Math.floor(z),a=sm(x-X),b=sm(y-Y),c=sm(z-Z),x0=Math.imul(X,374761393),x1=Math.imul(X+1,374761393),y0=Math.imul(Y,668265263),y1=Math.imul(Y+1,668265263),z0=Math.imul(Z,1274126177),z1=Math.imul(Z+1,1274126177);
 const p=hm(x0^y0^z0),q=hm(x1^y0^z0),r=hm(x0^y1^z0),s=hm(x1^y1^z0),P=hm(x0^y0^z1),Q=hm(x1^y0^z1),R=hm(x0^y1^z1),S=hm(x1^y1^z1),m0=p+(q-p)*a,m1=r+(s-r)*a,M0=P+(Q-P)*a,M1=R+(S-R)*a,k0=m0+(m1-m0)*b,k1=M0+(M1-M0)*b;return k0+(k1-k0)*c}
export const hex=s=>[parseInt(s.slice(1,3),16)/255,parseInt(s.slice(3,5),16)/255,parseInt(s.slice(5,7),16)/255];
export const mc=(a,b,t)=>[mix(a[0],b[0],t),mix(a[1],b[1],t),mix(a[2],b[2],t)];
export const mul=(a,k)=>[a[0]*k,a[1]*k,a[2]*k];
const strHash=s=>{let h=7;for(const c of s)h=Math.imul(h,31)+c.charCodeAt(0)|0;return h>>>0};
// ---------- palettes
export const PAL={
 yours:{a:'#8a8462',a2:'#5d6044',a3:'#a89f7c',b:'#b9b295',c:'#c8622a',f:'#3b3d38',j:'#6d6c64',g:'#43464a',e:'#ffc24a',k:'#5f8a90',rust:'#6e4128',mud:'#5b5140',cl:'#6b6a4a',u:'#6f6c4c',u2:'#5a5c43',lb:'#3a3028',wb:'#8b8058',sk:'#b98a68',mk:'#3f423c',camo:1},
 enemy:{a:'#626979',a2:'#474d5d',a3:'#757c8d',b:'#7a3b35',c:'#d8d3c4',f:'#26262b',j:'#54545c',g:'#33343a',e:'#ff3a22',k:'#8a2a22',rust:'#5a3226',mud:'#474340',cl:'#4b3c40',u:'#6b707e',u2:'#555966',lb:'#33303a',wb:'#786a58',sk:'#b98a68',mk:'#4a4b55',camo:0},
 harbor:{a:'#cf9a2e',a2:'#a9a593',a3:'#e2b650',b:'#cbc6b3',c:'#bf4327',f:'#2f4247',j:'#5d7073',g:'#39464a',e:'#fff1b0',k:'#4a7f8c',rust:'#7a4426',mud:'#5f5645',cl:'#3f6a6e',u:'#c98a2c',u2:'#3f5358',lb:'#3a332c',wb:'#b9b39c',sk:'#a87a5a',mk:'#3f4a4c',camo:0},
 north:{a:'#c9cdca',a2:'#9aa5a9',a3:'#e3e5df',b:'#87949a',c:'#2f6f95',f:'#39434a',j:'#6b757a',g:'#3b454c',e:'#86e4ff',k:'#3a5f78',rust:'#7a5a44',mud:'#6f6a5e',cl:'#cdc8b8',u:'#d5d7d0',u2:'#c2c7c4',lb:'#4c4a47',wb:'#8f8f80',sk:'#c79a7a',mk:'#5a6468',camo:1},
 furnace:{a:'#7a4030',a2:'#463c38',a3:'#935036',b:'#5a4f49',c:'#c0913c',f:'#272322',j:'#665a50',g:'#34302e',e:'#ff8c28',k:'#b56a24',rust:'#a35a2a',mud:'#4a3f36',cl:'#54402f',u:'#5c4a3c',u2:'#443a34',lb:'#33271f',wb:'#8a6a3e',sk:'#a87a5a',mk:'#54483e',camo:0},
 turbine:{a:'#85805f',a2:'#5a5d43',a3:'#9d9577',b:'#a39d83',c:'#a2532f',f:'#393b36',j:'#67665f',g:'#404347',e:'#ffbf55',k:'#4f7278',rust:'#6a4029',mud:'#574e3e',cl:'#63623f',u:'#6b684a',u2:'#565840',lb:'#383028',wb:'#7d744f',sk:'#b98a68',mk:'#3c3f39',camo:1},
 fusion:{a:'#b4b8b4',a2:'#8b9396',a3:'#cbcdc7',b:'#7b8589',c:'#47606d',f:'#363d42',j:'#656c70',g:'#3b4247',e:'#a6e2f4',k:'#3b5566',rust:'#6d5545',mud:'#66625a',cl:'#b3afa1',u:'#b9bbb4',u2:'#a3a8a5',lb:'#46443f',wb:'#7f8074',sk:'#c79a7a',mk:'#545d61',camo:1},
 coil:{a:'#5d6473',a2:'#444a59',a3:'#707786',b:'#653a37',c:'#aeaaa0',f:'#26272c',j:'#53545c',g:'#34353c',e:'#ff4c34',k:'#6d2a24',rust:'#553428',mud:'#464340',cl:'#4a4247',u:'#626775',u2:'#4e525e',lb:'#302e36',wb:'#6d6256',sk:'#b98a68',mk:'#44454e',camo:0},
 downlink:{a:'#454746',a2:'#323435',a3:'#555653',b:'#5e5a4e',c:'#84693c',f:'#1f2022',j:'#4d4d4a',g:'#2c2e31',e:'#ffe2b4',k:'#3e4c4c',rust:'#4c392c',mud:'#403c36',cl:'#3f3d38',u:'#4a4b48',u2:'#3a3b3a',lb:'#26252a',wb:'#5f5846',sk:'#b98a68',mk:'#303235',camo:0},
 isotope:{a:'#968566',a2:'#756850',a3:'#a89877',b:'#6c6352',c:'#5b4233',f:'#353129',j:'#625b4d',g:'#3e3c39',e:'#bfe39a',k:'#57706a',rust:'#6f452b',mud:'#5c513f',cl:'#7d7052',u:'#8b7c5e',u2:'#6f634c',lb:'#3d3328',wb:'#5e5440',sk:'#b98a68',mk:'#4a463c',camo:1},
 lamp:{a:'#574c94',a2:'#3d3768',a3:'#766bb2',b:'#d2d0dc',c:'#e3cf78',f:'#282534',j:'#62607a',g:'#363644',e:'#d9ff84',k:'#6fa67a',rust:'#5a4658',mud:'#4d4852',cl:'#6b5fa6',u:'#4d4580',u2:'#393460',lb:'#2b2836',wb:'#c9c6d6',sk:'#b98a68',mk:'#3a3748',camo:0},
};
// ---------- text mask
const tc=typeof document==='undefined'?new OffscreenCanvas(4,4):document.createElement('canvas'),tx=tc.getContext('2d',{willReadFrequently:true});
function textMask(t,W,H,dc){tc.width=W;tc.height=H;tx.clearRect(0,0,W,H);let s=Math.max(5,Math.round((dc.h||.6)*H));if(s>=13&&s<23)s=16;else if(s>=23&&s<41)s=32;tx.font=`${s}px Dot,DotJ`;tx.textAlign='left';tx.textBaseline='alphabetic';tx.fillStyle='#fff';
 const w=Math.min(W,tx.measureText(t).width);if(dc.r){tx.save();tx.translate((dc.x??.5)*W,(1-(dc.y??.5))*H);tx.rotate(dc.r*D);tx.fillText(t,-w/2,s*.38,W);tx.restore()}else tx.fillText(t,Math.round((dc.x??.5)*W-w/2),Math.round((1-(dc.y??.5))*H+s*.38),W);return tx.getImageData(0,0,W,H).data}
// ---------- panel layout
function layout(W,H,R,min,busy){const out=[];(function sp(x,y,w,h,k){const v=w>h*1.15||(w>h*.85&&R()<.5),L=v?w:h;
  if(L>=min*2&&k<5&&(k<1||R()<.75)){const s=Math.round(L*(.3+R()*.4));if(v){sp(x,y,s,h,k+1);sp(x+s,y,w-s,h,k+1)}else{sp(x,y,w,s,k+1);sp(x,y+s,w,h-s,k+1)}}
  else{const q=R(),m=Math.min(w,h);out.push({x,y,w,h,t:(R()-.5)*.16,k:m<7?0:q<.13*busy?1:q<.38*busy?2:q<.46*busy?3:0})}})(0,0,W,H,0);
 const id=new Int16Array(W*H);out.forEach((r,i)=>{for(let y=r.y;y<r.y+r.h;y++)for(let x=r.x;x<r.x+r.w;x++)id[y*W+x]=i});return{out,id}}
// ---------- painters: P={x,y,W,H,d,p(world),n,R,L,pal,o,top}
const ST={
 armor(P,base,o){const{x,y,W,H,d,p,pal}=P;const r=P.L.out[P.L.id[y*W+x]];let c=base;
  if(pal.camo>1&&o.camo!==0){const s=P.cs,w=n3(p.x*s*1.6+7,p.y*s*1.6,p.z*s*1.6);if(pal.camo===2){const v=(p.x*.55+p.y*1.0+p.z*.7)*s*.62+w*.75;if(((Math.floor(v*2)%2)+2)%2)c=P.C.a2}else{const u=Math.floor((p.x*.8+p.y*.7+p.z*.5)*s*.75),v=Math.floor((p.y*.9-p.z*.8-p.x*.4)*s*.85),q=(((u*2+v)%5)+5)%5;if(q===1)c=P.C.a2;else if(q===3)c=P.C.a3}}else if(pal.camo&&o.camo!==0){const s=P.cs;const q=n3(p.x*s+9,p.y*s*1.2,p.z*s),q2=n3(p.x*s*1.3-30,p.y*s+50,p.z*s*1.3);if(q>.56)c=P.C.a2;else if(q2>.62)c=P.C.a3}
  let k=1+r.t*.9+(h3(x,y,P.s)-.5)*.09+(n3(x/7,y/7,P.s)-.5)*.2;
  const lx=x-r.x,ly=y-r.y,rx=r.x+r.w-1-x,ty=r.y+r.h-1-y,e=Math.min(lx,ly,rx,ty);
  if(P.big){ if((lx===0&&r.x>0)||(ty===0&&y<H-1))k*=.5;else if((lx===1&&r.x>0)||(ty===1&&y<H-2))k*=1.16;
   if(r.k===1&&e>=2)k*=(ly%3===0?.42:ly%3===1?.75:1.02);
   if(r.k===2&&e>=2)k*=ty===2||lx===2?.5:ly===2||rx===2?1.25:.86;
   if(r.k===3&&e===2)k*=.6;
   if(r.w>7&&r.h>7&&r.k!==1&&((lx===2||rx===2)&&(ly===2||ty===2))&&r.k!==2)k*=.5;}
  const st=n3(x*.9,.5,P.s+3);if(st>.6)k*=1-.3*Math.min(1,(st-.6)*3)*(.3+.7*y/H);
  const w=n3(x/2.3,y/2.3,P.s+9);
  if(d<1){if(w>.7)c=[.62,.6,.55];k*=w>.35?1.32:1.1}else if(d<2)k*=.86;
  if(w>.82&&d>2&&h3(x>>1,y>>1,P.s)>.6)c=mc(c,P.C.rust,.75);
  const gy=1-Math.min(1,P.hy(p.y)*3.2);if(gy>0)c=mc(c,P.C.mud,gy*(.25+.6*n3(x/4,y/4,P.s+5)));
  return mul(c,k)},
 a:(P)=>ST.armor(P,P.C.a,P.o), b:(P)=>ST.armor(P,P.C.b,{camo:0}), c:(P)=>ST.armor(P,P.C.c,{camo:0}),a2:(P)=>ST.armor(P,P.C.a2,{camo:0}),a3:(P)=>ST.armor(P,P.C.a3,{camo:0}),
 sl(P){const{x,y,W,H}=P,u=(x+.5)/W,v=(y+.5)/H;let c=ST.armor(P,P.C.a,P.o);if(u>.18&&u<.82&&v>.22&&v<.72){const q=((x+y*.7)%6+6)%6;if(q<1.8)c=mul(P.C.f,.7);else if(q<2.8)c=mul(c,1.2)}return c},
 f(P){const{x,y,d}=P;const r=P.L.out[P.L.id[y*P.W+x]];const lx=x-r.x,ly=y-r.y;let k=.85+r.t*3+(h3(x,y,P.s)-.5)*.2;if(lx===0||ly===0)k*=.45;else if(lx===1||ly===1)k*=1.45;
  if(r.k===1&&ly%2)k*=.55;if(r.k===2&&((lx+ly)%4===0))k*=1.6;let c=P.C.f;if(h3(r.x,r.y,P.s)>.9&&lx>1&&ly>1&&lx<4&&ly<3)c=P.C.c;if(d<1)k*=1.35;return mul(c,k)},
 j(P){const f=P.y/P.H;let k=.8+(h3(P.x,P.y,P.s)-.5)*.16;const q=Math.round(f*6);if((P.y%4)===0&&P.H>7)k*=.6;if(P.y===0||P.y===P.H-1)k*=1.35;if(n3(P.x/2,P.y/2,P.s)>.72)return mul(P.C.rust,k);return mul(P.C.j,k)},
 g(P){const{x,y,d,W,H}=P;let k=.95+(h3(x,y,P.s)-.5)*.14+(n3(x/5,y/5,P.s)-.5)*.3;const r=P.L.out[P.L.id[y*W+x]];if(P.big&&(x===r.x||y===r.y))k*=.55;if(d<1)k*=1.55;else if(d<2)k*=.85;return mul(P.C.g,k)},
 r(P){const{x,y,H}=P;let k=.95+(h3(x,y,P.s)-.5)*.14;if(y<2||y>H-3)k*=1.45;if(H>24&&y%11===0)k*=.55;const s=y/H;return mul(P.C.g,k*(s>.86?.6:1))},
 x(P){let k=.55+n3(P.x/3,P.y/3,P.s)*.6;if(P.d<1.3)k*=1.7;return mul(mc([.2,.185,.18],P.C.rust,n3(P.x/4,P.y/2,P.s+2)*.42),k)},
 v(P){const{x,y,d}=P;if(d<1.6)return mul(P.C.a,1.05);const q=y%3;return mul(P.C.f,q===0?.45:q===1?1.6:1)},
 m(P){const{W,H,x,y,d,o}=P;const nx=o.nx||3,ny=o.ny||3;if(d<1)return mul(P.C.a,1.2);const cw=W/nx,ch=H/ny,ux=((x+.5)%cw)/cw-.5,uy=((y+.5)%ch)/ch-.5,q=Math.hypot(ux*Math.max(1,cw/ch),uy*Math.max(1,ch/cw));if(q<.16)return mul(P.C.c,.95);if(q<.33)return[.07,.07,.07];if(q<.42)return mul(P.C.a,uy>0?.6:1.3);return mul(P.C.a,.8)},
 k(P){const{x,y,W,H,d}=P;if(d<1)return mul(P.C.f,.9);const s=(x+y*1.2)/(W+H);let k=.45+.5*(y/H)+(s>.45&&s<.55?.45:0)+(s>.6&&s<.63?.3:0);return mul(P.C.k,k)},
 e(P){const{x,y,W,H,d}=P;const q=Math.hypot((x+.5)/W-.5,(y+.5)/H-.5);return mc(mul(P.C.e,1.0),[1,.95,.8],Math.max(0,1-q*3.4))},
 h(P){const s=((P.x+P.y)>>2)%2;let k=.9+(n3(P.x/3,P.y/3,P.s)-.5)*.5;return mul(s?[.80,.60,.16]:[.13,.13,.12],P.d<1?k*1.2:k)},
 t(P){const q=(P.o.ax?P.x:P.y)%4,w=P.o.ax?P.y/P.H:P.x/P.W;let k=q===0?.4:q===1?1.5:1;if(w>.42&&w<.58)k*=.7;return mul(mc([.2,.19,.18],P.C.mud,n3(P.x/3,P.y/3,P.s)*.6),k)},
 cl(P){const{x,y,W,H}=P;const f=n3(x/3.2,y/14,P.s);let k=.55+f*.85+(h3(x,y,P.s)-.5)*.12;if(P.o.rag&&y<H*.35*n3(x/2.1,.3,P.s+4))return null;return mul(P.o.col||P.C.cl,k)},
 u(P){return ST._cl(P,P.C.u,P.pal.camo)},u2(P){return ST._cl(P,P.C.u2,0)},
 _cl(P,c,cam){const{x,y,W,H,s,p}=P;if(P.o.rag&&y<H*.4*n3(x/2.1,.3,s+4))return null;if(cam){const k=P.cs,q=n3(p.x*k+9,p.y*k,p.z*k);if(q>.56)c=P.C.u2;else if(q<.33)c=P.C.wb}const f=n3(x/3+y/9,y/5,s);let k=.72+f*.5+(h3(x,y,s)-.5)*.1;if(P.d<1)k*=.82;const gy=1-Math.min(1,P.hy(p.y)*3);if(gy>0)c=mc(c,P.C.mud,gy*.6);return mul(c,k)},
 ct(P){const{x,y,W,H,d}=P;let c=P.o.col?hex(P.o.col):P.C.c;let k=(x%4===0?.6:x%4===2?1.2:1)*(.86+n3(x/8,y/8,P.s)*.3)*(.95+(h3(x,y,P.s)-.5)*.1);if(d<1.5)k=.62;if(y<2||y>H-3)k=.8;if(n3(x/3,y/4,P.s+4)>.76)c=mc(c,P.C.rust,.75);return mul(c,k)},
 lt(P){const{x,y,W}=P;const w=Math.max(4,W);if(x<1||x>W-2||(y+x)%w<1.3||((y-x)%w+w)%w<1.3)return mul(P.o.col?hex(P.o.col):P.C.c,.8+h3(x,y,P.s)*.35);return null},
 ir(P){const{x,y,W,H,p}=P;let c=P.o.col?hex(P.o.col):P.C.a;let k=.9+(n3(x/6,y/6,P.s)-.5)*.35+(h3(x,y,P.s)-.5)*.09;const r=Math.min(y,H-1-y);if(H>9){if(r===0)k*=1.28;if(r===2&&x%4===1)k*=.45;if(r===2&&x%4===2)k*=1.4;if(r===4)k*=.62}const st=n3(x*.9,.5,P.s+3);if(st>.56)c=mc(c,P.C.rust,Math.min(.8,(st-.56)*3)*(1-y/H*.6));if(n3(x/2.4,y/2.4,P.s+9)>.8)c=mc(c,P.C.rust,.7);const gy=1-Math.min(1,P.hy(p.y)*3.2);if(gy>0)c=mc(c,P.C.mud,gy*.5);return mul(c,k)},
 gr(P){const{x,y,W,H}=P;if(P.d<1.2||y%4<2)return[.09,.07,.06];return mc(P.C.e,[1,.92,.6],n3(x/3,y/3,P.s)*.7+(1-y/H)*.2)},
 mw(P){const{x,y,W,H,d}=P,u=(x+.5)/W-(P.o.ex??.5),v=(y+.5)/H-(P.o.ey??.6),q=Math.hypot(u*W,v*H)/Math.min(W,H);let c=P.C.a;if(q<.07)c=[.06,.06,.08];else if(q<.14)c=P.C.e;else if(q<.19)c=P.C.a2;else if(q<.25)c=P.C.c;else if(q<.29)c=P.C.a2;else{const z=n3(x/9,y/9,P.s)*5+v*9;c=(Math.floor(z)%3===0)?P.C.a2:P.C.a;if((y+.5)/H<.13+.05*Math.sin(x*.8))c=P.C.b}let k=.9+(h3(x,y,P.s)-.5)*.12;if(d<1)k*=1.35;return mul(c,k)},
 fn(P){const q=P.y%4;let k=(q===0?.38:q===1?1.35:.95)*(.9+(n3(P.x/4,P.y/4,P.s)-.5)*.3);return mul(P.o.col?hex(P.o.col):P.C.b,k)},
 ar(P){const{x,y,d}=P;if(d<1.4)return mul(P.C.a3,1.05);const gx=x%5,gy=y%5;let c=mul(P.C.a2,.5+.22*h3(x/5|0,y/5|0,P.s));if(gx===0||gy===0)c=mul(P.C.a2,1.05);else if(gx===2&&gy===2)c=mul(P.C.c,.75);return mul(c,.92+(h3(x,y,P.s)-.5)*.14)},
 nt(P){const{x,y,W,H,s}=P;const f=n3(x/2.1,y/1.9,s),g=n3(x/6,y/6,s+6);if(f<.34||(P.o.rag&&y<H*.55*n3(x/1.8,.3,s+4)))return null;let c=g>.55?P.C.cl:g<.36?P.C.a2:mc(P.C.cl,P.C.mud,.6);return mul(c,.45+f*.95)},
 sb(P){return mc([1,1,1],P.C.e,.18+.5*Math.abs((P.x+.5)/P.W-.5))},
 lb(P){let k=.85+(n3(P.x/3,P.y/3,P.s)-.5)*.5;if(P.d<1)k*=1.35;return mul(mc(P.C.lb,P.C.mud,(1-Math.min(1,P.hy(P.p.y)*14))*.7),k)},
 wb(P){const{x,y,W,H,d}=P;let k=.9+(h3(x,y,P.s)-.5)*.16;if(d<1)k*=.62;else if(d<2)k*=1.12;if(H>6&&y===Math.round(H*.66))k*=.55;if(H>6&&x===(W>>1)&&y===Math.round(H*.66)-1)return[.62,.55,.35];return mul(P.C.wb,k)},
 mk(P){let k=.9+(h3(P.x,P.y,P.s)-.5)*.16;if(P.d<1)k*=1.5;return mul(P.C.mk,k)},
 sk(P){return mul(P.C.sk,.9+(h3(P.x,P.y,P.s)-.5)*.1)},
 face(P){const{x,y,W,H}=P,u=Math.abs((x+.5)/W-.5),v=(y+.5)/H;let c=P.C.sk,k=.95+(h3(x,y,P.s)-.5)*.07;if(v>.56&&v<.68&&u>.1&&u<.32){return u>.17&&u<.25?[.1,.09,.08]:[.75,.72,.68]}if(v>=.68&&v<.75&&u>.08&&u<.34)return[.2,.13,.09];if(u<.07&&v>.38&&v<.58)k*=1.12;if(u<.1&&v>.33&&v<=.38)k*=.7;if(v>.2&&v<.26&&u<.16)return mul([.55,.3,.25],k);if(v<.3||u>.4)k*=.8;return mul(c,k)},
 w(P){const q=Math.hypot((P.x+.5)/P.W-.5,(P.y+.5)/P.H-.5)*2;if(q>.86)return mul([.16,.15,.14],1);if(q>.7)return mul(P.C.a,.6);if(q<.2)return mul(P.C.j,1.2);return mul(P.C.a,.75+(n3(P.x/3,P.y/3,P.s)-.5)*.4)},
};
// ---------- finer painters, used when TQ.v is above 1. Same panels, paint and wear as above, drawn with TQ.v times the pixels
// each way. fx, fy count in base pixels, so everything keeps its size and only gets sharper and more detailed
export const TQ={v:1};
// BAKE.out(model, texture, paint), when set, can take the painting off build()'s hands and do it elsewhere. See bake.js
export const BAKE={out:null};
const gn=(P,a)=>1+(h3(P.X,P.Y,P.s+41)-.5)*a,BARE=[.62,.6,.55];
const HI={
 armor(P,base,o){const{fx,fy,H,d,p,pal,s}=P,r=P.L.out[P.L.id[P.y*P.W+P.x]];let c=base;
  if(pal.camo>1&&o.camo!==0){const q=P.cs,w=n3(p.x*q*1.6+7,p.y*q*1.6,p.z*q*1.6)+(n3(p.x*q*7,p.y*q*7,p.z*q*7)-.5)*.08;if(pal.camo===2){const v=(p.x*.55+p.y+p.z*.7)*q*.62+w*.75;if(((Math.floor(v*2)%2)+2)%2)c=P.C.a2}}
  else if(pal.camo&&o.camo!==0){const q=P.cs,j=(n3(p.x*q*8,p.y*q*8,p.z*q*8)-.5)*.05,a=n3(p.x*q+9,p.y*q*1.2,p.z*q)+j,b=n3(p.x*q*1.3-30,p.y*q+50,p.z*q*1.3)+j;if(a>.56)c=P.C.a2;else if(b>.62)c=P.C.a3}
  let k=(1+r.t*.9+(n3(fx/7,fy/7,s)-.5)*.2+(n3(fx*.8,fy*.8,s+23)-.5)*.09)*gn(P,.06);
  const lx=fx-r.x,ly=fy-r.y,rx=r.x+r.w-fx,ty=r.y+r.h-fy,e=Math.min(lx,ly,rx,ty);
  if(P.big){const g=(t,on)=>{if(!on)return;if(t<.42)k*=.36;else if(t<.72)k*=1.28;else if(t<1.7)k*=1+.1*(1.7-t)};g(lx,r.x>0);g(ty,r.y+r.h<H);if(rx<.3&&r.x+r.w<P.W||ly<.3&&r.y>0)k*=.8;
   if(r.k===1&&e>=1.9){const q=(ly%3)/3;k*=q<.34?.3+q*.25:q<.48?1.34:1.02-.3*(q-.48)}
   if(r.k===2&&e>=2){k*=e<2.4?(ty<2.4||lx<2.4?.45:1.32):e<2.75?(ty<2.75||lx<2.75?1.18:.84):.9}
   if(r.k===3){if(e>=2&&e<2.35)k*=.5;else if(e>=2.35&&e<2.65)k*=1.16}
   if(r.w>7&&r.h>7&&r.k!==1&&r.k!==2){const x=Math.min(lx,rx)-2.4,y=Math.min(ly,ty)-2.4,q=Math.hypot(x,y);if(q<.62)k*=q<.36?1.3:.5}
   if(r.k===0&&r.w>11&&r.h>9&&h3(r.x,r.y,s+3)>.45){const x=((lx-2.4)%3.2+3.2)%3.2-1.6,y=Math.min(ly,ty)-1.5,q=Math.hypot(Math.abs(x)-1.6,y);if(q<.4&&lx>4&&rx>4)k*=q<.22?1.22:.62}}
  // scratches
  {const a=Math.floor(fx/13),b=Math.floor(fy/13),h=h3(a,b,s+61);if(h>.62){const t=h3(a,b,s+62)*3.14,x=fx-(a+.3+.4*h3(a,b,s+63))*13,y=fy-(b+.3+.4*h3(a,b,s+64))*13,u=x*Math.cos(t)+y*Math.sin(t),v=Math.abs(y*Math.cos(t)-x*Math.sin(t)+u*u*.02);if(v<.17&&Math.abs(u)<2+h*3)k*=1.3}}
  const st=n3(fx*.9,.5,s+3);if(st>.6)k*=1-.3*Math.min(1,(st-.6)*3)*(.3+.7*fy/H);const s2=n3(fx*2.6,fy*.12,s+13);if(s2>.66)k*=1-.45*(s2-.66);
  const w=n3(fx/2.3,fy/2.3,s+9),f=n3(fx*1.25,fy*1.25,s+19),z=.12+Math.max(0,w-.36)*1.25+(f-.45)*.7;
  if(d<z){c=w+f*.4>.72?BARE:mc(c,BARE,.35);k*=1.2+f*.25}else if(d<z+.32)k*=.72;else if(d<1.9)k*=.9;
  if(w>.8&&d>2&&f>.5)c=mc(c,P.C.rust,.8);else if(w>.74&&f>.72)c=mc(c,P.C.rust,.5);
  const gy=1-Math.min(1,P.hy(p.y)*3.2);if(gy>0)c=mc(c,P.C.mud,gy*(.2+.4*n3(fx/4,fy/4,s+5)+.3*n3(fx*.9,fy*.9,s+6)));return mul(c,k)},
 a:P=>HI.armor(P,P.C.a,P.o),b:P=>HI.armor(P,P.C.b,{camo:0}),c:P=>HI.armor(P,P.C.c,{camo:0}),a2:P=>HI.armor(P,P.C.a2,{camo:0}),a3:P=>HI.armor(P,P.C.a3,{camo:0}),
 f(P){const{fx,fy,s,d}=P,r=P.L.out[P.L.id[P.y*P.W+P.x]],lx=fx-r.x,ly=fy-r.y;let k=(.85+r.t*3+(n3(fx,fy,s)-.5)*.2)*gn(P,.14);if(lx<.4||ly<.4)k*=.4;else if(lx<.8||ly<.8)k*=1.5;if(r.k===1)k*=ly%2<.9?.45:ly%2<1.2?1.35:1;if(r.k===2&&(fx+fy)%4<.7)k*=1.5;let c=P.C.f;if(h3(r.x,r.y,s)>.9&&lx>1&&ly>1&&lx<4&&ly<3)c=P.C.c;if(d<.6)k*=1.5;return mul(c,k)},
 j(P){const{fx,fy,s,H}=P;let k=(.8+(n3(fx*2,fy*.6,s)-.5)*.2)*gn(P,.1);if(H>7){const q=fy%4;k*=q<.45?.42:q<.85?1.35:1}if(fy<.6||fy>H-.6)k*=1.4;return mul(n3(fx/2,fy/2,s)+(n3(fx*2,fy*2,s)-.5)*.2>.72?P.C.rust:P.C.j,k)},
 g(P){const{fx,fy,s,d}=P,r=P.L.out[P.L.id[P.y*P.W+P.x]];let k=(.95+(n3(fx/5,fy/5,s)-.5)*.3+(n3(fx*1.6,fy*1.6,s+4)-.5)*.14)*gn(P,.08);if(P.big){const t=Math.min(fx-r.x,fy-r.y);k*=t<.4?.45:t<.75?1.25:1}const w=n3(fx*1.1,fy*1.1,s+9);if(d<.35+w*.7)k*=1.7;else if(d<1.7)k*=.85;return mul(P.C.g,k)},
 r(P){const{fx,fy,H,s}=P;let k=(.95+(n3(fx*2.2,fy*.3,s)-.5)*.2)*gn(P,.08);if(fy<1.6||fy>H-1.6)k*=1.45;else if(fy<2||fy>H-2)k*=.5;if(H>24){const q=fy%11;k*=q<.45?.4:q<.9?1.3:1}return mul(P.C.g,k*(fy/H>.86?.6:1))},
 x(P){let k=(.55+n3(P.fx/3,P.fy/3,P.s)*.6+(n3(P.fx*1.8,P.fy*1.8,P.s)-.5)*.25)*gn(P,.12);if(P.d<.8)k*=1.8;return mul(mc([.2,.185,.18],P.C.rust,n3(P.fx/4,P.fy/2,P.s+2)*.42),k)},
 v(P){const{fx,fy,d}=P;if(d<1.6)return mul(P.C.a,(d<.4?1.4:d>1.25?.55:1.02)*gn(P,.08));const q=(fy%3)/3;return mul(P.C.f,(q<.32?.35:q<.46?2.1:1.5-q)*gn(P,.1))},
 fn(P){const q=(P.fy%4)/4;return mul(P.o.col?hex(P.o.col):P.C.b,(q<.26?.3+q:q<.4?1.45:1.12-.35*(q-.4))*(.9+(n3(P.fx/4,P.fy/4,P.s)-.5)*.3)*gn(P,.08))},
 t(P){const u=P.o.ax?P.fx:P.fy,q=(u%4)/4,w=P.o.ax?P.fy/P.H:P.fx/P.W;let k=q<.26?.34:q<.4?1.7:1.08;if(w>.42&&w<.58)k*=.65;return mul(mc([.2,.19,.18],P.C.mud,n3(P.fx/3,P.fy/3,P.s)*.4+n3(P.fx*1.4,P.fy*1.4,P.s)*.25),k*gn(P,.1))}};
for(const k of['m','k','e','w'])HI[k]=P=>{const x=P.x,y=P.y;P.x=P.fx-.5;P.y=P.fy-.5;const c=ST[k](P);P.x=x;P.y=y;return c&&mul(c,k==='e'?1:gn(P,.05))};
const I=()=>new THREE.Matrix4();
// smaller copies of a texture for things far away. Averages painted texels only, so nothing bleeds in from the gaps between faces
const mips=(px,S,on)=>{const out=[{data:px,width:S,height:S}];let a=px,o=on,n=S;while(n>1){const m=n>>1,b=new Uint8Array(m*m*4),q=new Uint8Array(m*m);for(let y=0;y<m;y++)for(let x=0;x<m;x++){let r=0,g=0,l=0,t=0,c=0;for(let k=0;k<4;k++){const i=(y*2+(k>>1))*n+x*2+(k&1);if(!o[i])continue;const j=i*4,v=a[j+3];c++;t+=v;r+=a[j]*v;g+=a[j+1]*v;l+=a[j+2]*v}if(!c)continue;const i=y*m+x,j=i*4;q[i]=1;if(t){b[j]=r/t;b[j+1]=g/t;b[j+2]=l/t}b[j+3]=t/c}out.push({data:b,width:m,height:m});a=b;o=q;n=m}return out};
// can this face have holes in it
const holes=f=>typeof f.st==='function'||f.st==='lt'||f.st==='nt'||f.o.rag&&/^(cl|u|u2)$/.test(f.st);
// textures sharper than the screen can show use those smaller copies. The bias keeps them crisp a little longer
THREE.ShaderChunk.map_fragment=THREE.ShaderChunk.map_fragment.replace('texture2D( map, vMapUv )','texture2D( map, vMapUv, -.6 )');
// puts a finished picture on a texture. The pixels are let go once the graphics card has them
export const putPaint=(tex,o)=>{tex.dispose();tex.image={data:o.data,width:o.size,height:o.size};tex.mipmaps=o.mips;tex.onUpdate=()=>{tex.onUpdate=null;tex.image.data=null;tex.mipmaps=[]};tex.needsUpdate=true};
export const SC={v:null};export const OV={v:null};export const as=(fn,name,pal,opt={})=>()=>{const p=OV.v;OV.v=p||{name,pal,opt};const g=fn();OV.v=p;return g};
export class Model{
 constructor(name,pal,o={}){const ov=OV.v;this.opt=ov?ov.opt:{};if(ov){name=ov.name;pal=ov.pal}if(SC.v)name=SC.v;this.name=name;this.pal=typeof pal==='string'?PAL[pal]:pal;this.o=o;this.A=this.opt.mini?512:o.atlas||256;this.F=[];this.M=I();this.cur='body';this.piv={body:V(0,0,0)};this.seed=strHash(this.opt.seed||name)%9999;this.W=[]}
 // weapon mark: type, muzzle z, caliber. Read by the sandbox to arm the mech
 mark(t,z,c,o={}){const e=this.M.elements,s=Math.hypot(e[8],e[9],e[10]),p=V(o.x||0,o.y||0,z).applyMatrix4(this.M),d=o.up?V(0,1,0):V(e[8],e[9],e[10]).normalize();this.W.push({t,part:this.cur,p:[p.x,p.y,p.z],d:[d.x,d.y,d.z],c:c*s,n:o.n||1})}
 tf(m,fn){const s=this.M;this.M=s.clone().multiply(m);fn();this.M=s;return this}
 at(p,r,fn,s=1){if(typeof r==='function'){s=fn??1;fn=r;r=[0,0,0]}const q=new THREE.Quaternion().setFromEuler(new THREE.Euler(r[0]*D,r[1]*D,r[2]*D,'YXZ'));return this.tf(I().compose(V(...p),q,Array.isArray(s)?V(...s):V(s,s,s)),fn)}
 mir(fn){fn(1,'_L');this.tf(I().makeScale(-1,1,1),()=>fn(-1,'_R'));return this}
 part(n,p,fn){if(this.opt.drop?.includes(n))return this;const c=this.cur;this.cur=n;this.piv[n]=V(...p).applyMatrix4(this.M);fn();this.cur=c;return this}
 bone(a,b,fwd,fn){const A=V(...a),B=V(...b),y=A.clone().sub(B),len=y.length();y.normalize();const f=V(...(fwd||[0,0,1])),x=y.clone().cross(f).normalize(),z=x.clone().cross(y);return this.tf(I().makeBasis(x,y,z).setPosition(A),()=>fn(len))}
 poly(pts,st,o={}){let q=pts.map(p=>(p.isVector3?p.clone():V(...p)).applyMatrix4(this.M));if(this.M.determinant()<0)q.reverse();
  const n=V(0,0,0);for(let i=0;i<q.length;i++){const a=q[i],b=q[(i+1)%q.length];n.x+=(a.y-b.y)*(a.z+b.z);n.y+=(a.z-b.z)*(a.x+b.x);n.z+=(a.x-b.x)*(a.y+b.y)}
  if(n.length()<1e-7)return;this.F.push({q,n:n.normalize(),st,o,part:this.cur});if(o.two)this.F.push({q:[...q].reverse(),n:n.clone().negate(),st,o,part:this.cur})}
 loft(rs,st,o={}){const n=rs[0].length;const S=i=>o.sides&&o.sides[i]!==undefined?o.sides[i]:st;
  for(let k=0;k<rs.length-1;k++)for(let i=0;i<n;i++){const j=(i+1)%n,s=S(i);if(!s)continue;const a=rs[k][i],b=rs[k][j],c=rs[k+1][j],d=rs[k+1][i];const oo={...o,...(o.so&&o.so[i]||{})};
   const e=(p,q)=>Math.hypot(p[0]-q[0],p[1]-q[1],p[2]-q[2])<1e-5;const pts=[a,b,c,d].filter((p,z,arr)=>!e(p,arr[(z+1)%4]));if(pts.length>2)this.poly(pts,s,oo)}
  const ce=o.capB===undefined?st:o.capB,cs=o.capA===undefined?st:o.capA;if(ce)this.poly(rs[rs.length-1],ce,{...o,...(o.bo||{})});if(cs)this.poly([...rs[0]].reverse(),cs,{...o,...(o.ao||{})})}
 // box: sides order +x,-z... w/ chamfer c on vertical edges. o:{tw,td,bw,bd,ox,oz,c,y0, front,back,top,bot,side}
 box(w,h,d,st,o={}){if(o.front==='m'&&!o.nomark)this.mark('mis',d/2,Math.min(w,h)*.2,{n:(o.fo?.nx||3)*(o.fo?.ny||3),y:o.y0===undefined?0:h/2+o.y0});if(o.top==='m'&&!o.nomark)this.mark('vls',0,Math.min(w,d)*.2,{n:(o.bo?.nx||3)*(o.bo?.ny||3),y:h+(o.y0??-h/2),up:1});const y0=o.y0??-h/2,rg=(y,W,Dp,ox,oz)=>{const c=Math.min(o.c||0,W/2*.98,Dp/2*.98),x=W/2,z=Dp/2;const P=c?[[x,-z+c],[x-c,-z],[-x+c,-z],[-x,-z+c],[-x,z-c],[-x+c,z],[x-c,z],[x,z-c]]:[[x,-z],[-x,-z],[-x,z],[x,z]];return P.map(q=>[q[0]+ox,y,q[1]+oz])};
  const sides=o.c?{1:o.back,3:o.side,5:o.front,7:o.side}:{0:o.back,1:o.side,2:o.front,3:o.side};for(const k in sides)if(sides[k]===undefined)delete sides[k];
  const fi=o.c?5:2,bi=o.c?1:0,so={};if(o.fo)so[fi]=o.fo;if(o.bko)so[bi]=o.bko;if(o.sdo){so[o.c?3:1]=o.sdo;so[o.c?7:3]=o.sdo}
  const rs=[rg(y0,w*(o.bw??1),d*(o.bd??1),o.bx||0,o.bz||0)];if(o.mid)for(const m of o.mid)rs.push(rg(y0+h*m[0],w*m[1],d*m[2],m[3]||0,m[4]||0));rs.push(rg(y0+h,w*(o.tw??1),d*(o.td??1),o.ox||0,o.oz||0));
  const{front,back,side,top,bot,fo,bko,sdo,...r}=o;this.loft(rs,st,{...r,sides,so,capB:top===undefined?st:top,capA:bot===undefined?st:bot})}
 // side-profile extrude, pts [z,y], width along x, bev = chamfer
 ext(p,w,st,o={}){let P=p.map(q=>[...q]);let A=0,cz=0,cy=0;P.forEach((a,i)=>{const b=P[(i+1)%P.length];A+=a[1]*b[0]-b[1]*a[0];cz+=a[0]/P.length;cy+=a[1]/P.length});if(A<0)P.reverse();
  const b=o.bev||0,X=w/2;const ring=(x,ins,sc=1)=>P.map(q=>{const dz=q[0]-cz,dy=q[1]-cy,l=Math.hypot(dz,dy)||1,k=Math.max(.2,1-ins/l)*sc;return[x,cy+dy*k,cz+dz*k]});
  const t=o.taper||1; // taper on outer(+x) side
  const rs=b?[ring(-X,o.in??b),ring(-X+b,0),ring(X-b,0,t),ring(X,b,t)]:[ring(-X,0),ring(X,0,t)];
  this.loft(rs,st,{...o,capA:o.capA??o.cap,capB:o.capB??o.cap})}
 cyl(rs,n,st,o={}){const m=I();if(o.axis==='z')m.makeRotationX(Math.PI/2);else if(o.axis==='x')m.makeRotationZ(-Math.PI/2);const ph=(o.ph??.5)*Math.PI*2/n;
  this.tf(m,()=>this.loft(rs.map(([y,r])=>Array.from({length:n},(_,i)=>{const t=ph+i/n*Math.PI*2;return[Math.cos(t)*r*(o.sx||1),y,-Math.sin(t)*r*(o.sz||1)]})),st,{soft:1,...o,capA:o.capA??o.cap??st,capB:o.capB??o.cap??st}))}
 // tube between two points
 seg(a,b,r,n,st,o={}){this.bone(a,b,o.fwd||[0,.02,1],l=>this.cyl([[-l,o.r2??r],[0,r]],n,st,o))}
 // ---- build
 build(){if(Model.addon)Model.addon(this);const F=this.F,min=V(1e9,1e9,1e9),max=V(-1e9,-1e9,-1e9);
  const tri=[];for(const f of F){const n=f.n;let v=V(0,1,0);if(Math.abs(n.y)>.86)v=V(0,0,n.y>0?-1:1);v.addScaledVector(n,-v.dot(n)).normalize();const u=v.clone().cross(n);f.u=u;f.v=v;
   f.p=f.q.map(p=>[p.dot(u),p.dot(v)]);f.x0=Math.min(...f.p.map(a=>a[0]));f.y0=Math.min(...f.p.map(a=>a[1]));f.w=Math.max(...f.p.map(a=>a[0]))-f.x0;f.h=Math.max(...f.p.map(a=>a[1]))-f.y0;f.k0=n.dot(f.q[0]);
   f.t=f.q.length===3?[[0,1,2]]:f.q.length===4?[[0,1,2],[0,2,3]]:THREE.ShapeUtils.triangulateShape(f.p.map(a=>new THREE.Vector2(...a)),[]);for(const p of f.q){min.min(p);max.max(p)}
   for(const t of f.t)for(const i of t)tri.push(f.q[i].x,f.q[i].y,f.q[i].z)}
  this.min=min;this.max=max;this.tris=tri.length/9;const H=max.y-min.y;
  // pack
  const A=this.A;let den=this.opt.mini?124/H:(this.o.den||200/H)*(SC.v?.62:1),list;for(let it=0;it<60;it++){const keys={};list=[];for(const f of F){const t=f.o.tile;const W=t?t[1]:Math.max(2,Math.min(A/2|0,Math.round(f.w*den*(f.o.dk||1)))),Hh=t?t[2]:Math.max(2,Math.min(A/2|0,Math.round(f.h*den*(f.o.dk||1))));
     if(t){if(keys[t[0]]){f.pt=keys[t[0]];continue}}const pt={W,H:Hh,f};if(t)keys[t[0]]=pt;f.pt=pt;list.push(pt)}
    list.sort((a,b)=>b.H-a.H||b.W-a.W);let x=0,y=0,rh=0,ok=true;for(const p of list){if(x+p.W+2>A){x=0;y+=rh;rh=0}if(y+p.H+2>A){ok=false;break}p.x=x+1;p.y=y+1;x+=p.W+2;rh=Math.max(rh,p.H+2)}if(ok)break;den*=.95}
  this.den=den;const Q=TQ.v;if(Q>1)for(const p of list){p.W*=Q;p.H*=Q;p.x*=Q;p.y*=Q}
  // everything below only makes the picture
  const paint=()=>{const bg=new THREE.BufferGeometry();bg.setAttribute('position',new THREE.BufferAttribute(new Float32Array(tri),3));const bvh=new MeshBVH(bg,{strategy:SAH,maxLeafTris:3}),S=A*Q,px=new Uint8ClampedArray(S*S*4),on=Q>1?new Uint8Array(S*S):null;
  const C={};for(const k in this.pal)C[k]=typeof this.pal[k]==='string'?hex(this.pal[k]):this.pal[k];
  const ray=new THREE.Ray(),aoD=this.o.ao||H*.16;const dirs=Array.from({length:14},(_,i)=>{const t=i*2.39996,r=Math.sqrt((i+.5)/14)*.96;return[Math.cos(t)*r,Math.sin(t)*r,Math.sqrt(1-r*r)]});
  const hy=y=>(y-min.y)/H;let alpha=false,fi=0;
  for(const p of list){const f=p.f,{W,H:Hh}=p,s=(this.seed+fi++*17)%99991;const R=rng(s*7+1),W0=W/Q,H0=Hh/Q;const L=layout(W0,H0,R,f.o.pmin||this.o.pmin||8,f.o.busy??this.o.busy??1);
   const gx=f.o.tile?1:Math.min(7,1+Math.ceil(W0/7)),gy=f.o.tile?1:Math.min(7,1+Math.ceil(H0/7));let ao=null;
   if(!f.o.tile&&!f.o.noao){ao=[];for(let j=0;j<=gy;j++)for(let i=0;i<=gx;i++){const a=f.x0+f.w*(.04+.92*i/gx),b=f.y0+f.h*(.04+.92*j/gy);const o=V(0,0,0).addScaledVector(f.u,a).addScaledVector(f.v,b).addScaledVector(f.n,f.k0+H*.0015);let hit=0;
     for(const d of dirs){ray.origin.copy(o);ray.direction.set(0,0,0).addScaledVector(f.u,d[0]).addScaledVector(f.v,d[1]).addScaledVector(f.n,d[2]);const h=bvh.raycastFirst(ray,THREE.DoubleSide,0,aoD);if(h)hit+=1-.6*h.distance/aoD;else if(this.o.ground!==0&&ray.direction.y<0&&o.y/-ray.direction.y<aoD*2)hit+=.45}
     ao.push(1-Math.min(1,hit/dirs.length*1.15)*.78)}}
   const Pp={W:W0,H:H0,s,L,pal:this.pal,C,o:f.o,n:f.n,R,hy,big:W0>=10&&H0>=10,cs:!this.opt.mini&&this.o.cs||9/H,p:V(0,0,0)};
   const fn=typeof f.st==='function'?f.st:Q>1&&HI[f.st]||ST[f.st],fine=Q>1&&!HI[f.st];if(!fn)throw new Error('style '+f.st);
   const dc=(f.o.dec||[]).map(q=>({...q,m:textMask(q.t,W,Hh,q)}));
   const E=f.p.map((a,i)=>{const b=f.p[(i+1)%f.p.length];const x=(a[0]-f.x0)/f.w*W0,y=(a[1]-f.y0)/f.h*H0,ex=(b[0]-f.x0)/f.w*W0-x,ey=(b[1]-f.y0)/f.h*H0-y;return[x,y,ex,ey,1/(ex*ex+ey*ey||1)]});
   for(let y=-1;y<=Hh;y++)for(let x=-1;x<=W;x++){const X=Math.max(0,Math.min(W-1,x)),Y=Math.max(0,Math.min(Hh-1,y)),fx=(X+.5)/Q,fy=(Y+.5)/Q,X0=X/Q|0,Y0=Y/Q|0;let d=99;
    if(f.o.tile||f.o.soft)d=f.o.soft?Math.min(fy,H0-fy)+(H0<8?2:0):Math.min(fx,W0-fx,fy,H0-fy);else{let m=9801;for(let i=0;i<E.length;i++){const e=E[i],qx=fx-e[0],qy=fy-e[1];let t=(qx*e[2]+qy*e[3])*e[4];t=t<0?0:t>1?1:t;const ux=qx-e[2]*t,uy=qy-e[3]*t,h=ux*ux+uy*uy;if(h<m)m=h}d=Math.sqrt(m)}
    if(W0<5||H0<5)d+=.6;
    Pp.x=X0;Pp.y=Y0;Pp.d=d;if(Q>1){Pp.fx=fx;Pp.fy=fy;Pp.X=X;Pp.Y=Y}const a=f.x0+(X+.5)/W*f.w,b=f.y0+(Y+.5)/Hh*f.h;{const u=f.u,v=f.v,n=f.n,k=f.k0;Pp.p.x=u.x*a+v.x*b+n.x*k;Pp.p.y=u.y*a+v.y*b+n.y*k;Pp.p.z=u.z*a+v.z*b+n.z*k}
    let c=fn(Pp),al=255;if(fine&&c)c=mul(c,gn(Pp,.08));if(!c){c=[0,0,0];al=0;alpha=true}
    if(al){for(const bd of f.o.band||[]){const q=bd[0]==='x'?(X+.5)/W:(Y+.5)/Hh;if(q>=bd[1]&&q<bd[2]&&n3((fx-.5)/2,(fy-.5)/2,s+31)<.78)c=mc(mul(typeof bd[3]==='string'?(C[bd[3]]||hex(bd[3])):bd[3],.9+(h3(X0,Y0,s)-.5)*.2),c,.12)}
     for(const q of dc){if(q.m[((Hh-1-Y)*W+X)*4+3]>110&&n3((fx-.5)/1.7,(fy-.5)/1.7,s+77)<(q.w??.8))c=mc(typeof q.c==='string'?(C[q.c]||hex(q.c)):(q.c||[.85,.83,.76]),c,.1)}
     if(ao&&f.st!=='e'){const u=(X+.5)/W*gx,v=(Y+.5)/Hh*gy,i=Math.min(gx-1,u|0),j=Math.min(gy-1,v|0),fu=u-i,fv=v-j,g=gx+1;const k=mix(mix(ao[j*g+i],ao[j*g+i+1],fu),mix(ao[(j+1)*g+i],ao[(j+1)*g+i+1],fu),fv);c=[c[0]*k,c[1]*Math.min(1,k*1.01),c[2]*Math.min(1,k*1.03)]}}
    const id=((p.y+Hh-1-y)*A*Q+p.x+x)*4;px[id]=Math.max(0,Math.min(255,c[0]*255));px[id+1]=Math.max(0,Math.min(255,c[1]*255));px[id+2]=Math.max(0,Math.min(255,c[2]*255));px[id+3]=al;if(on)on[id>>2]=1}}
  for(let i=3;i<px.length;i+=4)if(!px[i]&&!alpha)px[i]=255;
  return{size:S,data:px,mips:on?mips(px,S,on):[]}};
  const wc=hex(this.pal.a||'#808080').map(v=>v*150),tex=new THREE.DataTexture(new Uint8Array([...wc,255]),1,1);tex.magFilter=THREE.NearestFilter;tex.minFilter=Q>1?THREE.NearestMipmapNearestFilter:THREE.NearestFilter;tex.generateMipmaps=false;tex.colorSpace=THREE.NoColorSpace;tex.needsUpdate=true;this.tex=tex;if(!BAKE.out?.(this,tex,paint))putPaint(tex,paint());
  const lit=new THREE.MeshLambertMaterial({map:tex,alphaTest:F.some(holes)?.5:0}),glow=new THREE.MeshBasicMaterial({map:tex});
  const g=new THREE.Group();g.name=this.name;const by={};for(const f of F){const k=f.part+(f.st==='e'||f.o.glow?'|g':'');(by[k]=by[k]||[]).push(f)}
  for(const k in by){const[pn,gl]=k.split('|'),pv=this.piv[pn]||V(0,0,0),P=[],N=[],U=[];for(const f of by[k])for(const t of f.t)for(const i of t){const q=f.q[i],p=f.pt;P.push(q.x-pv.x,q.y-pv.y,q.z-pv.z);N.push(f.n.x,f.n.y,f.n.z);const tu=f.o.uv?f.o.uv[i][0]:(f.p[i][0]-f.x0)/f.w,tv=f.o.uv?f.o.uv[i][1]:(f.p[i][1]-f.y0)/f.h;U.push((p.x+tu*p.W)/(A*Q),(p.y+p.H-tv*p.H)/(A*Q))}
   const b=new THREE.BufferGeometry();b.setAttribute('position',new THREE.Float32BufferAttribute(P,3));b.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));b.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));
   const m=new THREE.Mesh(b,gl?glow:lit);m.name=pn+(gl?'_glow':'');m.position.copy(pv);m.castShadow=!gl;m.receiveShadow=!gl;g.add(m)}
  g.userData={weapons:this.W,thr:this.T||[],glow:(this.pal.e||'#ffc060').slice(1),piv:this.piv,tris:this.tris,H,atlas:A,min,max,name:this.name,...this.X};this.group=g;return g}
}
