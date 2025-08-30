import {Box3, Mesh, MeshStandardMaterial, Vector2} from "three";
import {AIRectEye} from "../AIRectEye/AIRectEye.ts";
import {AIRectToServerI} from "../../communication/communicationInterfaces.ts";
import {
  ObstaclesBoxesCallback,
  ObstaclesCallback
} from "../../modules/SimulationSceneManager/SimulationSceneManager.ts";
import {meshesManagerSingleton} from "../../modules/MeshesManager/MeshesManager.ts";

export const MAX_VISION_DISTANCE = 500


const deadCarMaterial = new MeshStandardMaterial({ color: 0xff0000 });
const aliveCarMaterial = new MeshStandardMaterial({
  color: 0x00ff00,
  metalness: 0.5,
  roughness: 0.5,
});
const leadingCarMaterial = new MeshStandardMaterial({
  color: 0x0000ff,
  metalness: 0.5,
  roughness: 0.5,
});
const winnerCarMaterial = new MeshStandardMaterial({
  color: 0xffff00,
  metalness: 0.5,
  roughness: 0.5,
});

export enum AICarStates {
  ALIVE = 'ALIVE',
  DEAD = 'DEAD',
  LEADING = 'LEADING',
  WINNER = 'WINNER',
}


/**
 * Contains all information about car.
 */
export class AIRect {
  /** Generated on the server, each model has a unique id which correspond to the entity on server */
  public readonly id: number;

  /** Speed is in m/s */
  private currentSpeed: number;
  /** Rotation along Y axis in radians*/
  private rotation: number;
  /** Position is in 2D space. In web application it is X and Z */
  private position: Vector2;
  private fitness: number = 0;
  private model: Mesh;
  private eyes: AIRectEye[] = [];
  private isCarDead: boolean = false;
  /** Callback which returns all objects in the scene. Used to detect obstacles */
  private visionCallback?: ObstaclesCallback;
  private collisionCallback?: ObstaclesCallback;
  private collisionBoxesCallback?: ObstaclesBoxesCallback;
  private winBoxBoxesCallback?: ObstaclesBoxesCallback;
  private maxFitness: number = 0;
  private carCreatedTime: number = Date.now();
  private isWinner: boolean = false;

  constructor(id: number, amountOfEyes: number) {
    const model = meshesManagerSingleton.getCarMesh().clone()
    model.material = aliveCarMaterial;
    this.id = id;
    model.geometry.computeBoundingBox();
    this.model = model;
    this.currentSpeed = 0;
    this.rotation = 0;
    this.position = new Vector2();
    this.fitness = 0;
    model.userData.carId = id;

    for (let i = 0; i < amountOfEyes; i++) {
      const eye = new AIRectEye(this.rotation - Math.PI / 2 + (i * (Math.PI / (amountOfEyes-1))));
      this.eyes.push(eye);
    }

    this.setCarState(AICarStates.ALIVE)
  }

  public getModel() {
    return this.model;
  }

  public getPosition() {
    return this.position;
  }
  public getSpeed() {
    return this.currentSpeed;
  }
  public getRotation() {
    return this.rotation;
  }

  public getEyes() {
    return this.eyes;
  }

  public getIsCarDead() {
    return this.isCarDead;
  }

  public getFitness() {
    return this.fitness;
  }

  public getIsWinner() {
    return this.isWinner;
  }

  public setSpeed(currentSpeed: number) {
    if(this.isCarDead) return;
    this.currentSpeed = currentSpeed;
    this.updateCar()
  }

  public setRotation(rotation: number) {
    if(this.isCarDead) return;
    this.rotation = rotation;
    this.model.rotation.set(0, -this.rotation, 0)
    this.updateCar()
  }

  public updatePosition(position: Vector2) {
    if(this.isCarDead) return;
    this.position.copy(position);
    this.model.position.set(position.x, 0, position.y);
    this.updateCar()
  }

  public setVisionCallback(callback: ObstaclesCallback | undefined) {
    this.visionCallback = callback;
  }

  public setCollisionCallback(callback: ObstaclesCallback | undefined) {
    this.collisionCallback = callback;
  }

  public setCollisionBoxesCallback(callback: ObstaclesBoxesCallback | undefined) {
    this.collisionBoxesCallback = callback;
  }

  public setWinBoxBoxesCallback(callback: ObstaclesBoxesCallback | undefined) {
    this.winBoxBoxesCallback = callback;
  }

  public updateFitness() {
    if(this.isCarDead) return;
    this.fitness = -1;
    if(this.fitness > this.maxFitness) {
      this.maxFitness = this.fitness;
    }

    if(this.maxFitness-this.fitness > 2 || (this.maxFitness < 2 && this.carCreatedTime + 10_000 < Date.now())) {
      this.makeCarDead()
    }
  }

  /**
   * Update if a car is a winner. If it is, the car will be made dead
   */
  public updateCarIsWinner() {
    if(this.isCarDead) return;
    if(this.winBoxBoxesCallback) {
      const winBoxes = this.winBoxBoxesCallback();
      const carBox = new Box3().setFromObject(this.model);
      for (const ob of winBoxes) {
        const intersection = carBox.intersectsBox(ob);
        if (intersection) {
          this.isWinner = true;
          this.makeCarDead(true)
          break;
        }
      }
    }
  }

  public getVision() {
    if(!this.visionCallback) throw new Error(`Vision callback is not set`);
    const obstacles = this.visionCallback()
    const intersections = this.eyes.map(eye => eye.sense(obstacles));
    const res = intersections.map((intersection) => {
      if(!intersection) {
        return MAX_VISION_DISTANCE
      }
      if(intersection.distance > MAX_VISION_DISTANCE) {
        return MAX_VISION_DISTANCE
      }

      return Math.round(intersection.distance * 100) / 100

    })

    return res;
  }

  /**
   * Check the intersection of car's model with any obstacle
   */
  public updateCarDead() {
    if(this.isCarDead) return;

    const model = this.getModel();
    let isInCollision = false;
    const carBox = new Box3().setFromObject(model);
    const obstaclesBoxes = this.collisionBoxesCallback ? this.collisionBoxesCallback() : [];
    for (const ob of obstaclesBoxes) {
      const intersection = carBox.intersectsBox(ob);
      if (intersection) {
        isInCollision = true;
        break;
      }
    }

    if(isInCollision) {
      this.makeCarDead()
    }
  }

  public makeCarDead(winner: boolean = false) {
    this.isCarDead = true;
    if(winner) {
      this.setCarState(AICarStates.WINNER)
    } else {
      this.setCarState(AICarStates.DEAD)
    }
  }

  public toInputs(): AIRectToServerI {
    const mockInputs = new Array(this.eyes.length).fill(0).map(() => 0);
    if(this.isCarDead) {
      return {
        id: this.id,
        coords: [this.position.x, this.position.y],
        is_car_dead: this.isCarDead,
        inputs: mockInputs,
        fitness: this.fitness,
      }
    }
    return {
      id: this.id,
      coords: [this.position.x, this.position.y],
      is_car_dead: this.isCarDead,
      inputs: this.getVision(),
      fitness: this.fitness,
    }
  }

  public setCarIsLeading() {
    if(!this.isCarDead) {
      this.setCarState(AICarStates.LEADING)
    }
  }

  public removeCarIsLeading() {
    if (this.isCarDead) {
      this.setCarState(AICarStates.DEAD)
    } else {
      this.setCarState(AICarStates.ALIVE)
    }
  }

  private setCarState(state: AICarStates) {
    if (state === AICarStates.DEAD) {
      this.model.material = deadCarMaterial;
    } else if (state === AICarStates.ALIVE) {
      this.model.material = aliveCarMaterial;
    } else if (state === AICarStates.LEADING) {
      this.model.material = leadingCarMaterial;
    } else if (state === AICarStates.WINNER) {
      this.model.material = winnerCarMaterial;
    } else {
      throw new Error(`Unknown car state: ${AICarStates[state]}`);
    }
  }

  private updateCar() {
    for (const eye of this.eyes) {
      eye.update(this)
    }
  }
}