// Add the raycast function. Assumes the BVH is available on the `boundsTree` variable
import * as THREE from "three";
import {acceleratedRaycast} from "three-mesh-bvh";

THREE.Mesh.prototype.raycast = acceleratedRaycast;