// Draws every soldier in the battle in a handful of calls: one instanced mesh for every shape there is. Men with different guns
// share the same body, so they share its meshes too. Each soldier keeps his own skeleton (Rig); only the finished matrices are copied over.
import * as THREE from 'three';
const CAP=340;
export class Crowd{
 constructor(scene){this.s=scene;this.k=new Map()}
 // the mesh that draws this shape for everyone
 set(m){const key=m.geometry.uuid;let g=this.k.get(key);if(g)return g;const mat=m.material.clone();if(mat.emissive)mat.emissive.setRGB(0,0,0);const im=new THREE.InstancedMesh(m.geometry,mat,CAP),col=new THREE.InstancedBufferAttribute(new Float32Array(CAP*3).fill(1),3);col.setUsage(THREE.DynamicDrawUsage);im.instanceMatrix.setUsage(THREE.DynamicDrawUsage);im.instanceColor=col;im.frustumCulled=false;im.castShadow=m.castShadow;im.receiveShadow=m.receiveShadow;im.count=0;this.s.add(im);g={im,n:0};this.k.set(key,g);return g}
 parts(u){if(u.meshes)return u.meshes;const L=[];u.rig.root.traverse(m=>{if(m.isMesh)L.push([m,this.set(m)])});return u.meshes=L}
 update(units){for(const g of this.k.values())g.n=0;for(const u of units){if(u.cls!=='I'||u.foot||u.dead&&!u.lie)continue;const f=u.dead?.6:1;for(const[m,g]of this.parts(u)){const i=g.n;if(i>=CAP)continue;g.n++;m.matrixWorld.toArray(g.im.instanceMatrix.array,i*16);const c=g.im.instanceColor.array;c[i*3]=c[i*3+1]=c[i*3+2]=f}}
  for(const{im,n}of this.k.values()){im.visible=n>0;im.count=n;im.instanceMatrix.needsUpdate=im.instanceColor.needsUpdate=true}}
 dispose(){for(const{im}of this.k.values()){im.dispose();im.material.dispose()}this.k.clear()}
}
