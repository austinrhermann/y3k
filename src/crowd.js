// Draws every soldier in the battle in a handful of calls: one instanced mesh per body part and uniform.
// Each soldier keeps his own skeleton (Rig); only the finished matrices are copied over.
import * as THREE from 'three';
const CAP=340,C=new THREE.Color();
export class Crowd{
 constructor(scene){this.s=scene;this.k=new Map()}
 kind(u){let g=this.k.get(u.k);if(g)return g;const col=new THREE.InstancedBufferAttribute(new Float32Array(CAP*3).fill(1),3);col.setUsage(THREE.DynamicDrawUsage);g={n:0,col,im:[]};const mat=new Map();
  for(const m of this.parts(u)){if(!mat.has(m.material)){const c=m.material.clone();if(c.emissive)c.emissive.setRGB(0,0,0);mat.set(m.material,c)}const im=new THREE.InstancedMesh(m.geometry,mat.get(m.material),CAP);im.instanceMatrix.setUsage(THREE.DynamicDrawUsage);im.instanceColor=col;im.frustumCulled=false;im.castShadow=m.castShadow;im.receiveShadow=m.receiveShadow;im.count=0;this.s.add(im);g.im.push(im)}this.k.set(u.k,g);return g}
 parts(u){if(u.meshes)return u.meshes;const L=[];u.rig.root.traverse(m=>{if(m.isMesh)L.push(m)});return u.meshes=L}
 update(units){for(const g of this.k.values())g.n=0;for(const u of units){if(u.cls!=='I'||u.foot||u.dead&&!u.lie)continue;const g=this.kind(u),i=g.n;if(i>=CAP)continue;g.n++;const P=this.parts(u);for(let j=0;j<P.length;j++)P[j].matrixWorld.toArray(g.im[j].instanceMatrix.array,i*16);const f=u.dead?.6:1;g.col.setXYZ(i,f,f,f)}
  for(const g of this.k.values()){g.col.needsUpdate=true;for(const im of g.im){im.count=g.n;im.instanceMatrix.needsUpdate=true}}}
 dispose(){for(const g of this.k.values())for(const im of g.im){im.dispose();im.material.dispose()}this.k.clear()}
}
