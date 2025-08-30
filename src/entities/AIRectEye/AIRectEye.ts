import {Mesh, Raycaster, Vector3} from "three";
import {AIRect} from "../AIRect/AIRect.ts";
import {MeshBVH} from 'three-mesh-bvh';

export class AIRectEye {
  private offsetPosition: Vector3;
  /** (in radians) */
  private offsetRotation: number;

  private raycaster: Raycaster;
  private lookingAtDirection: Vector3;
  private obstacles: Mesh[] = [];

  constructor(offsetRotation: number = 0) {
    this.offsetPosition = new Vector3(0, 0, 0);
    this.offsetRotation = offsetRotation; // no rotation
    this.raycaster = new Raycaster();
    this.lookingAtDirection = new Vector3(1, 0, 0); // initially look along +X
  }

  public update(car: AIRect) {
    // Compute world position of the eye
    this.offsetPosition = car.getModel().position.clone();

    // Compute direction
    const rotation = car.getRotation() + this.offsetRotation;
    const direction = new Vector3(Math.cos(rotation), 0, Math.sin(rotation));
    this.lookingAtDirection = direction.normalize();

    // Update raycaster
    this.raycaster.set(this.offsetPosition, this.lookingAtDirection);
  }

  public sense(objects: Mesh[]){
    if (objects.length === 0) {
      return null;
    }
    this.setObstaclesForVision(objects)
    const intersections = this.raycaster.intersectObjects(this.obstacles, true);
    if (intersections.length > 0) {
      return intersections[0];
    } else {
      return null;
    }
  }

  /**
   * Use this function with care. It is heavy because it calculates the BVH for each object to optimize casting.
   * If there is existing BVH, it will not be recalculated.
   * @param obstacles
   */
  private setObstaclesForVision(obstacles: Mesh[]) {
    this.raycaster.firstHitOnly = true;
    this.obstacles = obstacles;
    for (const object of this.obstacles) {
      if (object.geometry && !object.geometry.boundsTree) {
        object.geometry.boundsTree = new MeshBVH( object.geometry );
      }
    }
  }
}