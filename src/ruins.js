// Buildings made of 4.8 m rooms. Each room can be cracked, blown out, or lose its support and fall.
import * as THREE from 'three';import {n3,h3,rng,hex,mc,mul} from './models/kit.js';import {T,WP} from './models/world.js';import {tex} from './fx.js';
export const CELL=4.8;const A=1024,TS=64,PER=A/TS;
const STY=[
 {n:'hab',pal:{wall:'#85827a',trim:'#5f5d58',int:'#77756d'},fac:[['hab',0],['hab',1],['hab',3],['rib',1]],base:'plate',pil:0,band:.3,bal:.14,hp:240},
 {n:'rib',pal:{wall:'#6f6e6b',trim:'#4d4c4a',int:'#6a6963'},fac:[['rib',0],['rib',3],['rib',1],['louv',0]],base:'plate',pil:.55,band:.22,bal:.04,hp:260},
 {n:'panel',pal:{wall:'#99948a',trim:'#757067',int:'#85907f'},fac:[['panel',1],['panel',0],['panel',4],['blank',1]],base:'blank',pil:0,band:.24,bal:.22,hp:200},
 {n:'strip',pal:{wall:'#83888a',trim:'#575d61',int:'#8d8d84'},fac:[['strip',1],['strip',0],['strip',4],['blank',0]],base:'shop',pil:.4,band:.36,bal:0,hp:190},
 {n:'stone',pal:{wall:'#8f836f',trim:'#73685a',int:'#8f8570'},fac:[['stone',1],['stone',0],['stone',4],['stone',1]],base:'blank',pil:.34,band:.42,bal:.05,hp:290},
 {n:'park',pal:{wall:'#928f85',trim:'#7f7b71',int:'#7f7b71'},fac:[['park',0],['park',1],['park',0],['park',1]],base:'park',pil:0,band:.5,bal:0,hp:260},
 {n:'fact',pal:{wall:'#796254',trim:'#716d63',int:'#80766a'},fac:[['fact',0],['brick',1],['fact',1],['brick',0]],base:'fact',pil:.42,band:.2,bal:0,hp:180},
 // skyscrapers: fine vertical ribs between heavy pale corner columns, or dark ribs with bolted-on living pods
 {n:'tower',pal:{wall:'#8d8a81',trim:'#504e4a',int:'#77756d'},fac:[['rib',0],['rib',1],['rib',0],['rib',3]],base:'plate',pil:0,band:0,bal:0,hp:210,rib:1,fin:1.5,cap:'#a29e92'},
 {n:'stack',pal:{wall:'#74736f',trim:'#454442',int:'#6a6963'},fac:[['rib',1],['louv',0],['rib',0],['rib',3]],base:'plate',pil:.3,band:.16,bal:0,hp:210,pod:1},
 {n:'glass',pal:{wall:'#7d8589',trim:'#4c5357',int:'#8d8d84'},fac:[['strip',0],['strip',1],['strip',0],['strip',4]],base:'plate',pil:.5,band:.2,bal:0,hp:170,fin:.9},
 // city wall and loose blast barriers
 {n:'wall',pal:{wall:'#85827a',trim:'#6d6b64',int:'#6a6963',a2:'#5b5a56'},fac:[['plate',0],['plate',1],['plate',0],['plate',1]],base:'plate',pil:0,band:0,bal:0,hp:160,but:1},
 {n:'tbar',pal:{wall:'#8f8b80',trim:'#7a766b',int:'#77756d'},fac:[['blank',0],['slab',0],['blank',4],['slab',0]],base:'blank',pil:0,band:0,bal:0,hp:84,low:1,but:0},
 {n:'walkup',pal:{wall:'#8a5d48',trim:'#8b8476',int:'#86998c'},fac:[['brick',0],['brick',1],['brick',4],['brick',0]],base:'shop',pil:.2,band:.32,bal:.16,hp:210},
 // shipping containers in three colors, two rooms long each. Mechs push straight through them
 ...['#7d3f2e','#4f6470','#6f7350'].map((wall,i)=>({n:'cont'+i,pal:{wall,trim:['#542b21','#37474f','#4b4e36'][i],int:'#3b3734'},fac:[['cont',0],['cont',0],['cont',1],['cont',0]],base:'cont',pil:0,band:0,bal:0,hp:90,low:1,box:1}))];
for(const s of STY)s.hp*=.82;
export const S_TOWER=7,S_STACK=8,S_GLASS=9,S_WALL=10,S_BAR=11,S_BRICK=12,S_CONT=13;
const TILE={};let ATLAS=null,next=0;
const CON=hex('#8d897e'),DRK=[.1,.1,.1],RUST=hex('#6a4229');
// weathering on top of the facade painters: cracks, spalled concrete with rebar showing, soot
const worn=(c,x,y,s,l)=>{const cr=Math.abs(n3(x/11,y/11,s+5)-.5);if(cr<(l?.022:.009))c=mul(c,.4);const p=n3(x/7,y/7,s+9)*.7+n3(x/3,y/3,s+2)*.3;if(p>(l?.6:.74)){c=mul(CON,.55+p*.35);if((x%9===2||y%9===4)&&p>(l?.65:.79))c=mul(RUST,.9)}const so=n3(x/18,y/26,s+21);if(so>.52)c=mc(c,DRK,Math.min(.75,(so-.52)*(l?4:2.2)));return c};
export function atlas(){if(ATLAS)return ATLAS;const cv=document.createElement('canvas');cv.width=cv.height=A;const x=cv.getContext('2d'),im=x.createImageData(A,A);
 const put=(key,k,v,pal,l,s)=>{const id=next++;TILE[key]=id;const ox=(id%PER)*TS,oy=(id/PER|0)*TS,fn=T(k,v)[0],C={};const W=WP(pal);for(const q in W)C[q]=typeof W[q]==='string'?hex(W[q]):W[q];for(let j=0;j<TS;j++)for(let i=0;i<TS;i++){const P={x:i,y:j,W:TS,H:TS,s,C,o:{},d:Math.min(i+.5,TS-i-.5,j+.5,TS-j-.5),L:null};let c=fn(P)||[.1,.1,.1];if(l>=0)c=worn(c,i,j,s,l);const q=((oy+TS-1-j)*A+ox+i)*4;im.data[q]=c[0]*255;im.data[q+1]=c[1]*255;im.data[q+2]=c[2]*255;im.data[q+3]=255}};
 STY.forEach((S,a)=>{S.fac.forEach(([k,v],i)=>{put(`${a}f${i}0`,k,v,S.pal,0,31+a*17+i*7);put(`${a}f${i}1`,k,k==='panel'||k==='strip'||k==='stone'?1:v,S.pal,1,63+a*13+i*5)});put(a+'b0',S.base,0,S.pal,0,200+a);put(a+'b1',S.base,1,S.pal,1,230+a);put(a+'w0','iwall',a%4,S.pal,0,300+a);put(a+'w1','iwall',(a+1)%4,S.pal,1,330+a);put(a+'t','blank',0,S.cap?{...S.pal,wall:S.cap}:S.pal,0,360+a);if(S.pod){put(a+'p0','hab',0,{wall:'#8b877c',trim:'#6a665d'},0,381);put(a+'p1','hab',3,{wall:'#8b877c',trim:'#6a665d'},0,383)}});
 for(const[k,v]of[['ifloor',0],['iceil',0],['roof',0],['slab',0],['edge',0],['rub',0],['bar',0],['met',0],['ash',1]])put(k,k,v,{},-1,400+v);put('rub2','rub',0,{wall:'#7c6a5c'},-1,431);
 x.putImageData(im,0,0);const t=tex(cv);t.flipY=false;const mat=new THREE.MeshLambertMaterial({map:t,vertexColors:true,flatShading:true,side:THREE.DoubleSide});// lit windows shine on their own
 mat.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>','vec3 lw=texture2D(map,vMapUv).rgb;if(lw.r>.76&&lw.r>lw.b*1.45)outgoingLight=lw*vec3(1.2,1.,.78);\n#include <opaque_fragment>')};return ATLAS={tex:t,mat}}
export class Buf{constructor(n=4096){this.p=new Float32Array(n*3);this.u=new Float32Array(n*2);this.c=new Float32Array(n*3);this.n=0}
 grow(){for(const k of['p','u','c']){const a=new Float32Array(this[k].length*2);a.set(this[k]);this[k]=a}}
 v(x,y,z,u,v,s){if((this.n+1)*3>this.p.length)this.grow();const i=this.n++*3,j=i/3*2;this.p[i]=x;this.p[i+1]=y;this.p[i+2]=z;this.u[j]=u;this.u[j+1]=v;this.c[i]=s;this.c[i+1]=s*.985;this.c[i+2]=s*.955}
 // a b c d counter-clockwise, uv corners in tile space 0..1
 q(a,b,c,d,t,s=1,u0=0,v0=0,u1=1,v1=1){this.t4(a,b,c,d,t,[u0,v0,u1,v0,u1,v1,u0,v1],s)}
 t4(a,b,c,d,t,uv,s){const id=TILE[t],ox=(id%PER)*TS+.5,oy=(id/PER|0)*TS+.5,k=TS-1,f=(p,i)=>this.v(p[0],p[1],p[2],(ox+uv[i*2]*k)/A,(oy+(1-uv[i*2+1])*k)/A,Array.isArray(s)?s[i]:s);f(a,0);f(b,1);f(c,2);f(a,0);f(c,2);f(d,3)}
 geo(){const g=new THREE.BufferGeometry(),n=this.n;g.setAttribute('position',new THREE.BufferAttribute(this.p.slice(0,n*3),3));g.setAttribute('uv',new THREE.BufferAttribute(this.u.slice(0,n*2),2));g.setAttribute('color',new THREE.BufferAttribute(this.c.slice(0,n*3),3));this.n=0;return g}}
// box helper with per-axis basis: o origin, r right, u up, n out
const DX=[1,-1,0,0],DZ=[0,0,1,-1];
export class Building{
 // y: height of the ground floor
 constructor(x,z,nx,ny,nz,style,seed,o={}){this.x0=x;this.z0=z;this.y0=o.y||0;this.nx=nx;this.ny=ny;this.nz=nz;this.sty=style;this.S=STY[style];this.seed=seed;this.x1=x+nx*CELL;this.z1=z+nz*CELL;const n=nx*ny*nz;this.st=new Uint8Array(n);this.hp=new Float32Array(n);this.soot=new Float32Array(n);this.was=new Uint8Array(n);this.solid=0;
  for(let j=0;j<ny;j++)for(let k=0;k<nz;k++)for(let i=0;i<nx;i++)if(!o.mask||o.mask(i,j,k)){const q=this.id(i,j,k);this.st[q]=2;this.was[q]=1;this.hp[q]=this.S.hp*(j<2?1.5:1);this.solid++}
  this.full=this.solid;this.secs=[];this.nsec=Math.ceil(ny/3);this.dirty=new Set(Array.from({length:this.nsec},(_,i)=>i));this.top=ny*CELL;this.lim=[];this.loDirty=true;this.det=this.near=false;this.lo=null}
 id(i,j,k){return(j*this.nz+k)*this.nx+i}
 on(i,j,k){return i>=0&&k>=0&&j>=0&&i<this.nx&&j<this.ny&&k<this.nz&&this.st[(j*this.nz+k)*this.nx+i]>0}
 had(i,j,k){return i>=0&&k>=0&&j>=0&&i<this.nx&&j<this.ny&&k<this.nz&&this.was[(j*this.nz+k)*this.nx+i]>0}
 // old war damage: ragged tops, shell bites, cracked faces
 ruin(r,R){const{nx,ny,nz}=this,s=this.seed;for(let k=0;k<nz;k++)for(let i=0;i<nx;i++){const h=ny*(1-r*(.12+1.25*Math.max(0,n3(i/3.1+s,k/2.7+s,s%77)-.28))),q=Math.max(R()<.9?1:0,Math.round(h));for(let j=q;j<ny;j++)this.kill(i,j,k)}
  const hi=ny>20,nb=((hi?4:2)+R()*(3+r*7))*(nz<3||nx<3?Math.max(1,Math.max(nx,nz)/13):1)|0;for(let b=0;b<nb;b++){const f=R()*4|0,cx=f===0?0:f===1?nx-1:R()*nx,cz=f===2?0:f===3?nz-1:R()*nz,cy=R()<.4?R()*3:R()*ny,q=1+R()*(1.2+r*1.9)+(hi?.9:0);for(let j=Math.max(0,cy-q|0);j<=Math.min(ny-1,cy+q);j++)for(let k=Math.max(0,cz-q|0);k<=Math.min(nz-1,cz+q);k++)for(let i=Math.max(0,cx-q|0);i<=Math.min(nx-1,cx+q);i++){const d=Math.hypot(i-cx,(j-cy)*.9,k-cz)+(R()-.5)*.8,c=this.id(i,j,k);if(d<q)this.kill(i,j,k);else if(d<q+1.6){this.soot[c]=Math.max(this.soot[c],1-(d-q)/1.6);if(R()<.75&&this.st[c]===2)this.crack(c)}}}
  for(let c=0;c<this.st.length;c++)if(this.st[c]===2&&R()<.16+r*.34)this.crack(c);this.unsupported().forEach(c=>{this.st[c]=0;this.solid--});this.unsupported().forEach(c=>{this.st[c]=0;this.solid--});this.limits();this.tops()}
 kill(i,j,k){const c=this.id(i,j,k);if(this.st[c]){this.st[c]=0;this.solid--}}
 crack(c){this.st[c]=1;this.hp[c]=Math.min(this.hp[c],this.S.hp*.5)}
 tops(){let t=0;for(let c=this.st.length-1;c>=0;c--)if(this.st[c]){t=(c/(this.nx*this.nz)|0)+1;break}this.top=t*CELL}
 load(){const{nx,ny,nz}=this,N=nx*nz,out=[];let above=0;const cnt=[];for(let j=0;j<ny;j++){let n=0;for(let c=j*N;c<(j+1)*N;c++)if(this.st[c])n++;cnt.push(n)}for(let j=ny-1;j>=0;j--){out[j]=cnt[j]?above/cnt[j]:0;above+=cnt[j]}return out}
 limits(){this.lim=this.S.but||this.S.low?[]:this.load().map(v=>v*1.35+3)}
 // rooms with nothing holding them up: straight below, or within 3 rooms sideways of something that is
 unsupported(){const{nx,ny,nz}=this,N=nx*nz,ok=new Uint8Array(this.st.length),out=[];for(let j=0;j<ny;j++){let fr=[];for(let c=j*N;c<(j+1)*N;c++)if(this.st[c]&&(j===0||ok[c-N])){ok[c]=1;fr.push(c)}for(let s=0;s<3&&fr.length;s++){const nw=[];for(const c of fr){const i=c%nx,k=(c-j*N)/nx|0;for(let d=0;d<4;d++){const a=i+DX[d],b=k+DZ[d];if(a<0||b<0||a>=nx||b>=nz)continue;const q=this.id(a,j,b);if(this.st[q]&&!ok[q]){ok[q]=1;nw.push(q)}}}fr=nw}}for(let c=0;c<this.st.length;c++)if(this.st[c]&&!ok[c])out.push(c);
  if(!out.length&&this.lim.length){const L=this.load();for(let j=0;j<ny;j++)if(L[j]>this.lim[j]){for(let c=j*N;c<this.st.length;c++)if(this.st[c])out.push(c);break}}return out}
 mark(c){this.loDirty=true;const j=c/(this.nx*this.nz)|0;for(const q of[j-1,j,j+1])if(q>=0&&q<this.ny)this.dirty.add(q/3|0)}
 // which color a container has
 tint(i,j,k){return h3(this.nx>=this.nz?i>>1:i,j*3+1,(this.nx>=this.nz?k:k>>1)+this.seed)*3|0}
 // ---- geometry
 cell(B,i,j,k,on,x,y,z,cheap){if(on(i+1,j,k)&&on(i-1,j,k)&&on(i,j,k+1)&&on(i,j,k-1)&&on(i,j+1,k)&&(j===0||on(i,j-1,k)))return;const c=this.id(i,j,k),s=this.st[c]||1,R=rng(this.seed*31+c*7+s),S=this.S,a=this.sty+(S.box?this.tint(i,j,k):0),so=1-this.soot[c]*.55,sh=(.86+h3(i,j,k+this.seed)*.2)*so*(j===0?.86:1),X=x+i*CELL,Y=y+j*CELL,Z=z+k*CELL;
  for(let d=0;d<4;d++){if(on(i+DX[d],j,k+DZ[d]))continue;const O=d===0?[X+CELL,Y,Z+CELL]:d===1?[X,Y,Z]:d===2?[X,Y,Z+CELL]:[X+CELL,Y,Z],rx=d===2?1:d===3?-1:0,rz=d===0?-1:d===1?1:0,nx=DX[d],nz=DZ[d];const P=(u,v,n=0)=>[O[0]+rx*u*CELL+nx*n,O[1]+v*CELL,O[2]+rz*u*CELL+nz*n];
   const bx=(u0,u1,v0,v1,n0,n1,t,q=sh)=>{const V=(u,v,n)=>P(u,v,n),us=Math.min(1,(u1-u0)),vs=Math.min(1,(v1-v0));B.q(V(u0,v0,n1),V(u1,v0,n1),V(u1,v1,n1),V(u0,v1,n1),t,q,0,0,us,vs);B.q(V(u1,v0,n1),V(u1,v0,n0),V(u1,v1,n0),V(u1,v1,n1),t,q*.85,0,0,.2,vs);B.q(V(u0,v0,n0),V(u0,v0,n1),V(u0,v1,n1),V(u0,v1,n0),t,q*.85,0,0,.2,vs);B.q(V(u0,v1,n1),V(u1,v1,n1),V(u1,v1,n0),V(u0,v1,n0),t,q*1.08,0,0,us,.2);B.q(V(u0,v0,n0),V(u1,v0,n0),V(u1,v0,n1),V(u0,v0,n1),t,q*.6,0,0,us,.2)};
   const rebar=(u,v,n,L,dr)=>{const e=P(u+(R()-.5)*.1,v-dr,n+L),b=P(u,v,n),w=.05;B.q([b[0]-rz*w,b[1],b[2]-rx*w],[e[0]-rz*w,e[1],e[2]-rx*w],[e[0]+rz*w,e[1]+w,e[2]+rx*w],[b[0]+rz*w,b[1]+w*2,b[2]+rx*w],'bar',.9,0,0,.3,1);B.q([b[0],b[1]-w,b[2]],[e[0],e[1]-w,e[2]],[e[0],e[1]+w,e[2]],[b[0],b[1]+w,b[2]],'bar',.8,0,0,.3,1)};
   if(!this.had(i+DX[d],j,k+DZ[d])){// outside wall. Foundations go a little way into the ground
    if(j===0&&this.sk)B.q(P(0,-.9,.06),P(1,-.9,.06),P(1,0,.06),P(0,0,.06),'slab',sh*.8);
    const f=(d<2?k:i),t=j===0&&S.base?a+'b'+(s===1?1:0):a+'f'+((h3(f*(S.n==='hab'?1:.51)|0,j>>1,this.seed)*3.4)|0)+(s===1?1:0);
    if(s===2)B.q(P(0,0),P(1,0),P(1,1),P(0,1),t,[sh*.92,sh*.92,sh*1.04,sh*1.04]);
    else{// blown open: thick ragged hole with the room behind it
     const o=[[0,0],[.5,0],[1,0],[1,.5],[1,1],[.5,1],[0,1],[0,.5]],m=[],cx=.5+(R()-.5)*.2,cy=.52+(R()-.5)*.16;for(let q=0;q<8;q++){const g=-Math.PI*.75+q*Math.PI/4,r=.2+R()*.27;m.push([Math.max(.04,Math.min(.96,cx+Math.cos(g)*r)),Math.max(.05,Math.min(.95,cy+Math.sin(g)*r))])}
     for(let q=0;q<8;q++){const w=(q+1)%8,A1=o[q],B1=o[w],C1=m[w],D1=m[q];B.t4(P(...A1),P(...B1),P(...C1),P(...D1),t,[...A1,...B1,...C1,...D1],[sh,sh,sh*.8,sh*.8]);B.q(P(...D1),P(...C1),P(...C1,-.5),P(...D1,-.5),'edge',.72*so,0,0,.5,.2)}
     const n=-3.1,w=a+'w'+(R()*2|0),l=.42;B.q(P(0,0,n),P(1,0,n),P(1,1,n),P(0,1,n),w,l*.8);B.q(P(0,0,0),P(1,0,0),P(1,0,n),P(0,0,n),'ifloor',[.75,.75,l,l]);B.q(P(0,1,n),P(1,1,n),P(1,1,0),P(0,1,0),'iceil',l);B.q(P(0,0,0),P(0,0,n),P(0,1,n),P(0,1,0),w,[.6,l*.7,l*.7,.6]);B.q(P(1,0,n),P(1,0,0),P(1,1,0),P(1,1,n),w,[l*.7,.6,.6,l*.7]);
     if(R()<.6)rebar(m[1][0],m[1][1],0,.3+R()*.6,.05+R()*.15);if(R()<.6)rebar(m[5][0],m[5][1],0,.2+R()*.6,.1)}
    if(S.band&&(s===2||R()<.45))bx(0,1,-.05,.055,0,S.band,a+'t');if(S.pil&&(s===2||R()<.55))bx(-.07,.07,0,1,0,S.pil,a+'t');
    if(S.fin){const e=d<2?this.nz-1:this.nx-1,lo=f===0,hi=f===e,L0=(rx+rz)>0?lo:hi,R0=(rx+rz)>0?hi:lo;if((L0||R0)&&(s===2||R()<.6)){const w=.42;if(L0)bx(-.2,w,0,1,0,S.fin,a+'t',sh*1.12);if(R0)bx(1-w,1.2,0,1,0,S.fin,a+'t',sh*1.12)}}
    if(S.rib&&s===2)for(let q=0;q<4;q++){const u=.02+q*.25,V=(uu,v,n)=>P(uu,v,n);B.q(V(u,0,.42),V(u+.09,0,.42),V(u+.09,1,.42),V(u,1,.42),a+'t',sh*1.02,0,0,.12,1);B.q(V(u+.09,0,.42),V(u+.09,0,0),V(u+.09,1,0),V(u+.09,1,.42),a+'t',sh*.62,0,0,.12,1);B.q(V(u,0,0),V(u,0,.42),V(u,1,.42),V(u,1,0),a+'t',sh*.8,0,0,.12,1)}
    if(S.pod&&j>1&&(j+f*2+d)%3===0&&h3(i*5+d,j,k*3+this.seed)>.3){const q=1.7+R()*1.3,lit=R()<.16,V=P;B.q(V(.02,.06,q),V(.98,.06,q),V(.98,.94,q),V(.02,.94,q),a+(lit?'p1':'p0'),lit?1.35:sh);B.q(V(.98,.06,q),V(.98,.06,0),V(.98,.94,0),V(.98,.94,q),a+'t',sh*.85);B.q(V(.02,.06,0),V(.02,.06,q),V(.02,.94,q),V(.02,.94,0),a+'t',sh*.85);B.q(V(.02,.94,q),V(.98,.94,q),V(.98,.94,0),V(.02,.94,0),a+'t',sh*1.08);B.q(V(.02,.06,0),V(.98,.06,0),V(.98,.06,q),V(.02,.06,q),a+'t',sh*.5)}
    if(S.but){const q0=2.7*(1-j/this.ny)+.7,q1=2.7*(1-(j+1)/this.ny)+.7,u0=.2,u1=.62,V=P;B.q(V(u0,0,q0),V(u1,0,q0),V(u1,1,q1),V(u0,1,q1),a+'t',sh*1.08);B.q(V(u1,0,q0),V(u1,0,0),V(u1,1,0),V(u1,1,q1),a+'t',sh*.8);B.q(V(u0,0,0),V(u0,0,q0),V(u0,1,q1),V(u0,1,0),a+'t',sh*.8);if(!on(i,j+1,k))B.q(V(u0,1,q1),V(u1,1,q1),V(u1,1,0),V(u0,1,0),a+'t',sh*1.1);if(j===this.ny-2)B.q(V(.68,.45,.04),V(.96,.45,.04),V(.96,.72,.04),V(.68,.72,.04),'met',.12)}
    if(S.bal&&j>0&&R()<S.bal){const q=.15+R()*.2;bx(q,q+.55,0,.05,0,1.5,a+'t');if(s===2||R()<.5)bx(q,q+.55,.05,.3,1.36,1.5,a+'t')}
    if(j>1&&h3(i*3,j,k+d+this.seed)>.9){const q=.2+R()*.4;bx(q,q+.22,.2,.4,0,.7,'met')}
   }else if(cheap){const w=.55*so;B.q(P(0,0),P(1,0),P(1,1),P(0,1),a+'w'+((i+j+k)&1),[w,w,w*.8,w*.8]);const e0=.25+R()*1.3,e1=.25+R()*1.3;B.q(P(0,.03),P(1,.03),P(1,.03,e1),P(0,.03,e0),'ifloor',.88*so,0,0,.4,.4);B.q(P(0,-.08,e0),P(1,-.08,e1),P(1,.03,e1),P(0,.03,e0),'edge',.8*so,0,0,.6,.16);if(R()<.3)rebar(.3+R()*.4,-.02,(e0+e1)/2-.1,.5+R()*1.2,R()*.28);
   }else{// torn open: neighbor room is gone
    B.q(P(0,0),P(1,0),P(1,1),P(0,1),a+'w'+(R()*2|0),[.62*so,.62*so,.5*so,.5*so]);
    let p=.3+R()*1.2;const n=3;for(let q=0;q<n;q++){const u0=q/n,u1=(q+1)/n,e=Math.max(.15,p+(R()-.5)*1.5),t0=P(u0,.03,p),t1=P(u1,.03,e),b0=P(u0,-.08,p-.12),b1=P(u1,-.08,e-.12);B.q(P(u0,.03),P(u1,.03),t1,t0,'ifloor',.88*so,0,0,.4,.4);B.q(b0,b1,t1,t0,'edge',.8*so,0,0,.6,.16);B.q(P(u0,-.08),P(u1,-.08),b1,b0,'iceil',.55);if(R()<.62)rebar(u0+.16,-.02,(p+e)/2-.1,.4+R()*1.3,R()*.28);p=e}
   }}
  // top
  if(!on(i,j+1,k)){const y1=Y+CELL,roof=!this.had(i,j+1,k);if(roof){B.q([X,y1,Z+CELL],[X+CELL,y1,Z+CELL],[X+CELL,y1,Z],[X,y1,Z],S.box?a+'f00':'roof',.95*so);for(let d=0;d<4;d++)if(!S.box&&!this.had(i+DX[d],j,k+DZ[d])&&s===2){const w=.35,h=.9,x0=d===0?X+CELL-w:X,x1=d===1?X+w:X+CELL,z0=d===2?Z+CELL-w:Z,z1=d===3?Z+w:Z+CELL;slab(B,x0,y1,z0,x1,y1+h,z1,a+'t',sh)}if(!S.low&&!S.but&&R()<.12)slab(B,X+.8,y1,Z+.8,X+2.6,y1+1.5,Z+2.9,'met',.8);if(S.but)slab(B,X-.0,y1,Z-1.0,X+CELL,y1+1.1,Z+CELL+1.0,a+'t',sh*1.05)}
   else{B.q([X,y1,Z+CELL],[X+CELL,y1,Z+CELL],[X+CELL,y1,Z],[X,y1,Z],'ifloor',.86*so);const n=cheap?0:1+R()*3|0;for(let q=0;q<n;q++)lump(B,X+.7+R()*(CELL-1.4),y1-.1,Z+.7+R()*(CELL-1.4),.5+R()*1.1,.4+R()*1.0,R,R()<.5?'rub':'slab',.8*so);
    for(const[ax,az]of[[.35,.35],[CELL-.35,.35],[.35,CELL-.35],[CELL-.35,CELL-.35]])if(R()<(cheap?.06:.2)){const h=.8+R()*2.6,w=.32;slab(B,X+ax-w,y1,Z+az-w,X+ax+w,y1+h,Z+az+w,'slab',.85*so);for(let q=0;q<3;q++){const g=[X+ax+(R()-.5)*.5,y1+h,Z+az+(R()-.5)*.5],e=[g[0]+(R()-.5)*.8,g[1]+.5+R()*1.1,g[2]+(R()-.5)*.8];B.q([g[0]-.04,g[1],g[2]],[g[0]+.04,g[1],g[2]],[e[0]+.04,e[1],e[2]],[e[0]-.04,e[1],e[2]],'bar',.9,0,0,.2,1)}}}}
  if(j>0&&!on(i,j-1,k)){B.q([X,Y,Z],[X+CELL,Y,Z],[X+CELL,Y,Z+CELL],[X,Y,Z+CELL],'iceil',.6*so)}}
 section(q,B){const on=(i,j,k)=>this.on(i,j,k);this.sk=q===0;for(let j=q*3;j<Math.min(this.ny,q*3+3);j++)for(let k=0;k<this.nz;k++)for(let i=0;i<this.nx;i++)if(this.st[this.id(i,j,k)])this.cell(B,i,j,k,on,this.x0,this.y0,this.z0);this.sk=false;return B.geo()}
 // rebuild a limited number of changed sections per frame
 refresh(scene,B,max){let n=0;for(const q of this.dirty){if(n>=max)break;this.dirty.delete(q);n++;const g=this.section(q,B);let m=this.secs[q];if(!m){m=this.secs[q]=new THREE.Mesh(g,atlas().mat);m.castShadow=m.receiveShadow=true;scene.add(m)}else{m.geometry.dispose();m.geometry=g}m.visible=this.det&&g.attributes.position.count>0}return n}
 // plain version for buildings far away: one flat face per open side
 coarse(scene,B){const{nx,ny,nz}=this,N=nx*nz,S=this.S;for(let c=0;c<this.st.length;c++){const s=this.st[c];if(!s)continue;const j=c/N|0,k=(c-j*N)/nx|0,i=c%nx,a=this.sty+(S.box?this.tint(i,j,k):0),so=1-this.soot[c]*.55,sh=(.86+h3(i,j,k+this.seed)*.2)*so,X=this.x0+i*CELL,Y=this.y0+j*CELL,Z=this.z0+k*CELL;
   for(let d=0;d<4;d++){if(this.on(i+DX[d],j,k+DZ[d]))continue;const O=d===0?[X+CELL,Z+CELL]:d===1?[X,Z]:d===2?[X,Z+CELL]:[X+CELL,Z],rx=d===2?1:d===3?-1:0,rz=d===0?-1:d===1?1:0,P=(u,v,n=0)=>[O[0]+rx*u*CELL+DX[d]*n,Y+v*CELL,O[1]+rz*u*CELL+DZ[d]*n];if(this.had(i+DX[d],j,k+DZ[d])){B.q(P(0,0),P(1,0),P(1,1),P(0,1),a+'w0',.5*so);continue}const f=d<2?k:i,t=j===0&&S.base?a+'b'+(s===1?1:0):a+'f'+((h3(f*(S.n==='hab'?1:.51)|0,j>>1,this.seed)*3.4)|0)+(s===1?1:0);B.q(P(0,0),P(1,0),P(1,1),P(0,1),t,s===1?sh*.7:sh);if(j===0)B.q(P(0,-.9),P(1,-.9),P(1,0),P(0,0),'slab',sh*.8);
    if(S.pod&&j>1&&(j+f*2+d)%3===0&&h3(i*5+d,j,k*3+this.seed)>.3){const q=2.2;B.q(P(.02,.06,q),P(.98,.06,q),P(.98,.94,q),P(.02,.94,q),a+'p0',sh);B.q(P(.98,.06,q),P(.98,.06),P(.98,.94),P(.98,.94,q),a+'t',sh*.8);B.q(P(.02,.06),P(.02,.06,q),P(.02,.94,q),P(.02,.94),a+'t',sh*.8)}
    if(S.but){const q0=2.7*(1-j/ny)+.7,q1=2.7*(1-(j+1)/ny)+.7;B.q(P(.2,0,q0),P(.62,0,q0),P(.62,1,q1),P(.2,1,q1),a+'t',sh*1.08);B.q(P(.62,0,q0),P(.62,0),P(.62,1),P(.62,1,q1),a+'t',sh*.8);B.q(P(.2,0),P(.2,0,q0),P(.2,1,q1),P(.2,1),a+'t',sh*.8)}}
   if(!this.on(i,j+1,k))B.q([X,Y+CELL,Z+CELL],[X+CELL,Y+CELL,Z+CELL],[X+CELL,Y+CELL,Z],[X,Y+CELL,Z],this.had(i,j+1,k)?'ifloor':S.box?a+'f00':'roof',.86*so)}
  const g=B.geo();if(this.lo){this.lo.geometry.dispose();this.lo.geometry=g}else{this.lo=new THREE.Mesh(g,atlas().mat);this.lo.receiveShadow=true;scene.add(this.lo)}this.loDirty=false;this.lo.visible=!this.det&&!this.gone}
 show(det){this.det=det;for(const m of this.secs)if(m)m.visible=det&&m.geometry.attributes.position.count>0;if(this.lo)this.lo.visible=!det&&!this.gone}
 // lost in the haze
 haze(on){if(this.gone!==on){this.gone=on;if(this.lo)this.lo.visible=!this.det&&!on}}
 forget(scene){for(const m of this.secs)if(m){scene.remove(m);m.geometry.dispose()}this.secs=[];for(let i=0;i<this.nsec;i++)this.dirty.add(i)}
 // loose geometry for a group of rooms, centered on its middle
 chunk(list,B,cheap){const N=this.nx*this.nz,set=new Set(list),on=(i,j,k)=>i>=0&&j>=0&&k>=0&&i<this.nx&&j<this.ny&&k<this.nz&&set.has(this.id(i,j,k));let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9,z0=1e9,z1=-1e9;for(const c of list){const j=c/N|0,k=(c-j*N)/this.nx|0,i=c%this.nx;x0=Math.min(x0,i);x1=Math.max(x1,i+1);y0=Math.min(y0,j);y1=Math.max(y1,j+1);z0=Math.min(z0,k);z1=Math.max(z1,k+1)}const cx=(x0+x1)*CELL/2,cy=(y0+y1)*CELL/2,cz=(z0+z1)*CELL/2;for(const c of list){const j=c/N|0,k=(c-j*N)/this.nx|0;this.cell(B,c%this.nx,j,k,on,-cx,-cy,-cz,cheap)}return{g:B.geo(),x:this.x0+cx,y:this.y0+cy,z:this.z0+cz,h:(y1-y0)*CELL,w:(x1-x0)*CELL,d:(z1-z0)*CELL}}
 // connected groups of rooms, each cut into brick-like lumps for the collapse
 groups(L){const{nx,ny,nz}=this,N=nx*nz,left=new Set(L),out=[];while(left.size){const s=left.values().next().value,g=[s];left.delete(s);for(let q=0;q<g.length;q++){const c=g[q],j=c/N|0,k=(c-j*N)/nx|0,i=c%nx;for(const[a,b,e]of[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]]){const I=i+a,J=j+b,K=k+e;if(I<0||J<0||K<0||I>=nx||J>=ny||K>=nz)continue;const d=this.id(I,J,K);if(left.delete(d))g.push(d)}}out.push(g)}
  return out.map(g=>{const n=g.length,sx=n>900?4:n>240?3:2,sy=n>1200?4:n>420?3:2,M=new Map(),o=this.seed%3;for(const c of g){const j=c/N|0,k=(c-j*N)/nx|0,i=c%nx,q=(j+o)/sy|0,key=q*4096+((i+(q&1)*(sx>>1))/sx|0)*64+((k+(q>>1&1)*(sx>>1))/sx|0);(M.get(key)||(M.set(key,[]),M.get(key))).push(c)}return{cells:g,lumps:[...M.values()]}})}
}
export const slab=(B,x0,y0,z0,x1,y1,z1,t,s)=>{B.q([x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1],t,s,0,0,.8,.8);B.q([x1,y0,z0],[x0,y0,z0],[x0,y1,z0],[x1,y1,z0],t,s,0,0,.8,.8);B.q([x1,y0,z1],[x1,y0,z0],[x1,y1,z0],[x1,y1,z1],t,s*.9,0,0,.8,.8);B.q([x0,y0,z0],[x0,y0,z1],[x0,y1,z1],[x0,y1,z0],t,s*.9,0,0,.8,.8);B.q([x0,y1,z1],[x1,y1,z1],[x1,y1,z0],[x0,y1,z0],t,s*1.08,0,0,.6,.6)};
// irregular broken concrete
export const lump=(B,x,y,z,r,h,R,t,s)=>{const n=5,a0=R()*6,b=[],c=[];for(let i=0;i<n;i++){const a=a0+i/n*6.283,q=r*(.7+R()*.5),w=r*(.25+R()*.45);b.push([x+Math.cos(a)*q,y,z-Math.sin(a)*q]);c.push([x+Math.cos(a+.2)*w,y+h*(.6+R()*.5),z-Math.sin(a+.2)*w])}for(let i=0;i<n;i++){const j=(i+1)%n;B.q(b[i],b[j],c[j],c[i],t,s*(.8+R()*.3),0,0,.5,.5)}const m=[x,y+h,z];for(let i=0;i<n;i++){const j=(i+1)%n;B.t4(c[i],c[j],m,m,t,[0,0,.4,0,.2,.4,.2,.4],s*1.1)}};
// loose pieces of concrete used for scattered and flying debris
export const pieces=()=>{const R=rng(77),B=new Buf(),out=[];atlas();
 const block=(w,h,d,t,j=.18)=>{const p=[];for(const y of[-h,h])for(const[x,z]of[[-w,-d],[w,-d],[w,d],[-w,d]])p.push([x*(1+(R()-.5)*j*2),y*(1+(R()-.5)*j*2),z*(1+(R()-.5)*j*2)]);const f=(a,b,c,d,t,s)=>B.q(p[a],p[b],p[c],p[d],t,s,0,0,.6,.6);f(3,2,6,7,t,1);f(1,0,4,5,t,.95);f(2,1,5,6,'edge',.9);f(0,3,7,4,'edge',.9);f(7,6,5,4,t,1.1);f(0,1,2,3,t,.7)};
 const bar=(x,y,z,dx,dy,dz)=>{B.q([x-.02,y,z],[x+.02,y,z],[x+dx+.02,y+dy,z+dz],[x+dx-.02,y+dy,z+dz],'bar',1,0,0,.2,1);B.q([x,y-.02,z],[x,y+.02,z],[x+dx,y+dy+.02,z+dz],[x+dx,y+dy-.02,z+dz],'bar',1,0,0,.2,1)};
 block(.5,.42,.46,'slab',.3);out.push(B.geo());
 block(.62,.12,.5,'slab',.16);for(let i=0;i<4;i++)bar(.55,0,-.4+i*.26,.2+R()*.3,(R()-.5)*.3,0);out.push(B.geo());
 lump(B,0,-.4,0,.6,.8,R,'rub',1);out.push(B.geo());
 block(.16,.16,.9,'slab',.2);for(let i=0;i<3;i++)bar(-.1+i*.1,0,.85,(R()-.5)*.2,(R()-.5)*.3,.3+R()*.3);out.push(B.geo());
 for(const[t,w]of[['7f00','7w0'],['0f10','0w0'],['2f00','2w1'],['8f00','8w0']]){const n=5,X=[-.5,.5],e=[];for(let i=0;i<=n;i++)e.push(.5-R()*.34);const d=.05;for(let i=0;i<n;i++){const u0=i/n,u1=(i+1)/n,a=u0-.5,b=u1-.5,h0=e[i],h1=e[i+1];B.t4([a,-.5,d],[b,-.5,d],[b,h1,d],[a,h0,d],t,[u0,0,u1,0,u1,h1+.5,u0,h0+.5],1);B.t4([b,-.5,-d],[a,-.5,-d],[a,h0,-d],[b,h1,-d],w,[u1,0,u0,0,u0,h0+.5,u1,h1+.5],.75);B.q([a,h0,d],[b,h1,d],[b,h1,-d],[a,h0,-d],'edge',.9,0,0,.4,.2)}B.q([-.5,-.5,-d],[-.5,-.5,d],[-.5,e[0],d],[-.5,e[0],-d],'edge',.8,0,0,.2,.6);B.q([.5,-.5,d],[.5,-.5,-d],[.5,e[n],-d],[.5,e[n],d],'edge',.8,0,0,.2,.6);for(let i=0;i<3;i++)bar(-.35+i*.33,e[1+i]-.03,0,(R()-.5)*.12,.1+R()*.18,(R()-.5)*.1);out.push(B.geo())}
 return out};
export {STY};
