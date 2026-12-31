// First-person rifle. The hands on it are the soldier's own, see Rig.hold
import * as THREE from 'three';import {Model,PAL} from './kit.js';import {fpgun} from './units.js';import {bvh} from '../shape.js';import {job} from '../bake.js';
export function viewmodel(cam,scene){const g=fpgun().clone();g.traverse(q=>{q.castShadow=true;q.receiveShadow=false});g.position.set(.17,-.2,-.42);g.rotation.set(.05,Math.PI+.07,0);cam.add(g);scene.add(cam)}
// Soldier's jetpack: two bottles, two nozzles, seated against whatever he has on his back. rig.jet is where the flames come out
const JK=.7,RAY=new THREE.Ray();export const jetpackModel=()=>{const m=new Model('JETPACK',{...PAL.turbine,camo:0},{atlas:128,den:200,ground:0,ao:.08,pmin:5});m.box(.34,.4,.12,'a2',{c:.03});for(const x of[-.12,.12])m.at([x,0,-.1],()=>{m.cyl([[-.26,.05],[-.2,.1],[.2,.1],[.29,.04]],8,'a');m.cyl([[-.38,.1],[-.24,.055]],8,'g',{capA:'e'})});m.box(.42,.06,.1,'g');return m.build()};
let JP;export const jetpack=rig=>{JP=JP||job('jetpack',jetpackModel);
 const g=JP.clone(),n=rig.node.torso,p=n?rig.u.piv.torso:{y:rig.wy,z:0},U=rig.u;if(U.jz===undefined){let d=1e9;if(n)for(const m of n.children)if(m.isMesh)for(const x of[-.1,0,.1])for(const y of[1.18,1.3,1.4]){RAY.origin.set(x,y-p.y,-3);RAY.direction.set(0,0,1);const h=bvh(m.geometry).raycastFirst(RAY,THREE.DoubleSide);if(h)d=Math.min(d,h.distance)}U.jz=d>5?-.2:-3+d+p.z}
 const z=U.jz+.01;g.scale.setScalar(JK);g.position.set(0,1.3-p.y,z-p.z);rig.jet={x:.12*JK,y:1.3-.36*JK,z:z-.1*JK};return g};
