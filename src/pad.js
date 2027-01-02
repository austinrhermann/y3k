// Touch controls. The left side is a floating stick, the rest of the screen turns the view, and every button on the
// right can also be dragged, so one thumb can fire and aim at the same time
export const PHONE=matchMedia('(hover:none) and (pointer:coarse)').matches||location.hash==='#touch';
export const SPEED={slow:1.7,normal:2.7,fast:4};
const el=(id,h='')=>{const b=document.createElement('div');b.id=id;b.className='pb';b.innerHTML=h;return b};
export class Pad{
 // act: what the buttons outside the fight do - pause, again, setup
 constructor(G,act){this.G=G;this.act=act;this.sens=SPEED.normal;this.last={};const box=this.box=document.querySelector('#pad'),B=this.B={};
  const look=document.createElement('div'),zone=document.createElement('div');look.id='lookz';zone.id='stickz';zone.innerHTML='<div id="ring"><i></i></div>';box.append(look,zone);this.ring=zone.firstChild;this.knob=this.ring.firstChild;
  for(const[k,h]of[['f0','<b></b>'],['f1','<b></b>'],['f2','<b></b>'],['jump','<b>JUMP</b>'],['boost','<b>BOOST</b>'],['zoom','<b>ZOOM</b>'],['exit','<b>EXIT</b>'],['prev','<b>PREV</b>'],['next','<b>NEXT</b>'],['stop','<b>II</b>'],['use','<b></b>'],['use2','<b></b>']]){B[k]=el('p-'+k,h);box.append(B[k])}
  this.drag(look);
  for(const i of[0,1,2])this.drag(B['f'+i],()=>G.fire[i]=true,()=>G.fire[i]=false);
  this.drag(B.jump,()=>G.keys.Space=true,()=>G.keys.Space=false);this.drag(B.boost,()=>{this.bb=1;this.boost()},()=>{this.bb=0;this.boost()});
  const tap=(b,f)=>this.drag(b,f,null,true);
  tap(B.zoom,()=>{G.zoom=!G.zoom});tap(B.exit,()=>{const m=G.me;if(G.view!=='pilot'||m.dead)return;if(m.foot)m.crouch=!m.crouch;else if(!m.air&&!m.crit)m.kneel=!m.kneel});tap(B.prev,()=>G.swap(-1));tap(B.next,()=>G.swap(1));tap(B.stop,()=>act.pause());tap(B.use,()=>this.doUse?.());tap(B.use2,()=>this.doUse2?.());
  this.stick(zone);this.fit();addEventListener('resize',()=>this.fit())}
 boost(){this.G.keys.ShiftLeft=!!(this.bb||this.sb)}
 // one finger on one element: where it goes turns the view
 drag(e,down,up,still){let id=null,x=0,y=0;e.addEventListener('pointerdown',q=>{q.preventDefault();if(id!==null)return;id=q.pointerId;x=q.clientX;y=q.clientY;try{e.setPointerCapture(id)}catch(_){}e.classList.add('on');this.G.snd.start();down?.()});
  e.addEventListener('pointermove',q=>{if(q.pointerId!==id||still)return;const dx=q.clientX-x,dy=q.clientY-y;x=q.clientX;y=q.clientY;if(this.G.state!=='play')return;const k=this.sens*(1+Math.min(.9,Math.hypot(dx,dy)/26));this.G.look(dx*k,dy*k*.85);if(Math.abs(dx)+Math.abs(dy)>.6)this.G.lookT=.12});
  const end=q=>{if(q&&q.pointerId!==id)return;id=null;e.classList.remove('on');up?.()};e.addEventListener('pointerup',end);e.addEventListener('pointercancel',end);(this.ends||(this.ends=[])).push(()=>{if(id!==null)end()})}
 // the stick starts wherever the thumb lands. Pushed well past its ring it also boosts
 stick(z){let id=null,cx=0,cy=0;const{ring,knob,G}=this,set=(x,y)=>{knob.style.transform=`translate(${x}px,${y}px)`};
  const move=q=>{const R=this.R,dx=q.clientX-cx,dy=q.clientY-cy,d=Math.hypot(dx,dy)||1,m=Math.min(1,d/R),k=m<.16?0:Math.min(1,(m-.16)/.7);G.stick=[dx/d*k,-dy/d*k];set(dx/d*Math.min(d,R*1.25),dy/d*Math.min(d,R*1.25));const s=d>R*1.5?1:d<R*1.3?0:this.sb||0;if(s!==this.sb){this.sb=s;this.boost();ring.classList.toggle('bst',!!s)}};
  z.addEventListener('pointerdown',q=>{q.preventDefault();if(id!==null)return;id=q.pointerId;try{z.setPointerCapture(id)}catch(_){}G.snd.start();const b=z.getBoundingClientRect(),R=this.R=ring.offsetWidth/2;cx=Math.max(b.left+R*.7,q.clientX);cy=Math.min(b.bottom-R*.7,q.clientY);ring.style.left=cx-b.left+'px';ring.style.top=cy-b.top+'px';ring.classList.add('on');move(q)});
  z.addEventListener('pointermove',q=>{if(q.pointerId===id)move(q)});const end=q=>{if(q&&q.pointerId!==id)return;id=null;G.stick=null;this.sb=0;this.boost();set(0,0);ring.classList.remove('on','bst');ring.style.left=ring.style.top=''};z.addEventListener('pointerup',end);z.addEventListener('pointercancel',end);(this.ends||(this.ends=[])).push(()=>{if(id!==null)end()})}
 // buttons grow and shrink with the height of the screen
 fit(){this.box.style.setProperty('--s',Math.max(.78,Math.min(1.4,innerHeight/390)).toFixed(3))}
 release(){for(const f of this.ends)f();this.G.zoom=false}
 // only touches the page when something changed
 put(k,on,t,v,c=''){const q=on?`${t}|${v===undefined?'':Math.round(v*40)}|${c}`:'';if(this.last[k]===q)return;this.last[k]=q;const b=this.B[k];b.style.display=on?'':'none';if(!on)return;if(t!==undefined)b.firstChild.textContent=t;if(v!==undefined)b.style.setProperty('--v',Math.round(v*40)/40);b.classList.toggle('hot',c==='hot');b.classList.toggle('lost',c==='lost')}
 update(){const{G}=this,u=G.view==='pilot'&&!G.me.dead?G.me:null,free=G.view==='free';
  const cab=u?.cab;for(let i=0;i<3;i++){const g=u&&!u.crit&&(cab?i?null:cab.sel:u.guns.find(g=>g.slot===i));if(!g){this.put('f'+i,false);continue}const v=g.hps?1-g.heat:g.sal?g.left?1:1-Math.max(0,g.cd)/g.rl:1-Math.max(0,Math.min(1,g.cd*g.rof));this.put('f'+i,true,g.name,g.out?0:Math.max(0,Math.min(1,v)),g.out?'lost':g.lock>0?'hot':'')}
  const sit=cab||u?.seat;this.put('jump',!!(free||u&&!u.crit&&!sit&&(u.foot||u.jets)),free?'UP':u?.foot?'JET':'JUMP');this.put('boost',!!(free||u&&!u.crit&&!sit),free?'FASTER':'BOOST',free||!u?1:u.fuel/100,u?.dry?'hot':'');this.put('zoom',!!u,'ZOOM');this.put('exit',!!(u&&!u.crit&&!sit&&!(u.kneel&&u.rig.kn>.8)),u?.foot?(u.crouch?'STAND':'CROUCH'):u?.kneel?'STAND':'EXIT');
  const r=G.mode==='range'&&u&&!u.foot;this.put('prev',!!r,'PREV');this.put('next',!!r,'NEXT');this.put('stop',true,'II');
  // the button in the middle is whatever makes sense right now
  let a='',f=null,b='',f2=null;if(G.over){a='RUN IT AGAIN';f=this.act.again;b='SETUP';f2=this.act.setup}
  else if(u){if(u.crit){a='EJECT  '+u.crit.toFixed(1);f=()=>G.useKey()}else if(u.cab){a='LEAVE THE GUN';f=()=>G.useKey()}else if(u.foot&&G.near){a=G.near.label;f=()=>G.useKey()}else if(u.kneel&&u.rig.kn>.8){a='CLIMB OUT';f=()=>G.useKey();b='STAND UP';f2=()=>u.kneel=false}}
  else if(G.view==='pilot'){a=G.mode==='range'?'GET BACK IN':G.left||'';f=()=>G.hop()}
  else{a=free?'':'NEXT UNIT';f=()=>G.hop();b=free?'BACK TO UNITS':'FREE CAMERA';f2=()=>{G.view=free?(G.cfg.pilot||G.mode==='range'?'pilot':'follow'):'free';G.camP=null}}
  this.doUse=f;this.doUse2=f2;this.put('use',!!a,a);this.put('use2',!!b,b)}
}
