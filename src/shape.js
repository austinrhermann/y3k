// Triangle lookups shared by weapons and by the soldier on foot
import {MeshBVH} from 'three-mesh-bvh';
export const bvh=g=>g.userData.bvh||(g.userData.bvh=new MeshBVH(g,{indirect:true}));
export const sphere=g=>g.boundingSphere||(g.computeBoundingSphere(),g.boundingSphere);
