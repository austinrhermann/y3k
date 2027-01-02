// Background painter. Builds the same models from the same code, paints only the textures it was asked for and sends the pixels back
import {BAKE,TQ} from './models/kit.js';import {LIB} from './models/army.js';import {gunModel} from './models/units.js';import {jetpackModel} from './models/viewmodel.js';import * as CT from './models/city.js';
TQ.v=3;let want=[],out=[],font;
BAKE.out=(m,tex,paint)=>{if(want.includes(m.name))out.push({name:m.name,...paint()});return true};
const build=k=>k==='vm'?gunModel():k==='jetpack'?jetpackModel():(LIB[k]||CT.KIT[k]||CT[k])();
self.onmessage=async({data:d})=>{if(d.font){try{const f=new FontFace('Dot',Uint8Array.from(atob(d.font),c=>c.charCodeAt(0)));font=f.load().then(()=>self.fonts.add(f)).catch(()=>{})}catch(e){}return}
 await font;want=d.want;out=[];build(d.k);self.postMessage(out,[...new Set(out.flatMap(o=>[o.data.buffer,...o.mips.map(m=>m.data.buffer)]))])};
