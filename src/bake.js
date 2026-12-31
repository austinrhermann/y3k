// Textures are painted by background workers, so building a mech never freezes the page. A model's shape is there at once,
// in one flat color, and its paint goes on when a worker hands it back
import {BAKE,TQ,putPaint} from './models/kit.js';
TQ.v=3;// 3 times the texels each way
const jobs={},wait=[];let pool=null,cur=null,front=new Set();
BAKE.out=(m,tex,paint)=>{if(!cur)return false;cur.push({name:m.name,tex,paint});return true};
const finish=j=>{for(const q of j.L)q.paint=null;j.ok=true;j.go()};
const next=()=>{let i=wait.findIndex(j=>front.has(j.k));return wait.splice(i<0?0:i,1)[0]};
const crew=()=>{if(pool)return pool;pool=[];try{const url=URL.createObjectURL(new Blob([SCRIPT],{type:'text/javascript'})),font=document.querySelector('style').textContent.match(/base64,([^)]+)\)/)[1],n=Math.max(1,Math.min(matchMedia('(pointer:coarse)').matches?3:6,(navigator.hardwareConcurrency||4)-1));
 for(let i=0;i<n;i++){const w=new Worker(url);w.onmessage=e=>{const j=w.job;w.job=null;const got=new Map(e.data.map(o=>[o.name,o]));for(const q of j.L)putPaint(q.tex,got.get(q.name)||q.paint());finish(j);pump()};
  // a worker that fails hands its job to the others, or to the page itself if none are left
  w.onerror=e=>{e.preventDefault?.();console.warn('painter stopped:',e.message);pool.splice(pool.indexOf(w),1);w.terminate();if(w.job)wait.unshift(w.job);pump()};w.postMessage({font});pool.push(w)}}catch(e){console.warn('painting on the page:',e.message);pool=[]}return pool};
let slow=0;const pump=()=>{const P=crew();if(!P.length){if(!slow&&wait.length)slow=setTimeout(()=>{slow=0;const j=next();for(const q of j.L)putPaint(q.tex,q.paint());finish(j);pump()},0);return}for(const w of P)if(!w.job&&wait.length){const j=w.job=next();w.postMessage({k:j.k,want:j.L.map(q=>q.name)})}};
// runs a builder and sends whatever it wants painted to the workers, under a key they know how to build themselves
export const job=(k,fn)=>{const up=cur,L=cur=[];let r;try{r=fn()}finally{cur=up}if(L.length){const j=jobs[k]={k,L,ok:false};j.done=new Promise(g=>j.go=g);wait.push(j);pump()}return r};
export const painted=k=>!jobs[k]||jobs[k].ok;
// resolves when these, or everything still open, are painted. They go to the front of the line
export const ready=(ks=Object.keys(jobs))=>{front=new Set(ks);return Promise.all(ks.map(k=>jobs[k]?.done))};
export const first=k=>{front=new Set([k])};
// lets the painters go when there is nothing left to paint, which frees a lot of memory on a phone
export const rest=()=>{if(pool?.length&&!wait.length&&pool.every(w=>!w.job)){for(const w of pool)w.terminate();pool=null}};
export const open=()=>Object.values(jobs).filter(j=>!j.ok).length;
