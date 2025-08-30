import {AIRect} from "../../entities/AIRect/AIRect.ts";
import {Vector2, Vector3} from "three";
import {simulationSceneManagerSingleton} from "../SimulationSceneManager/SimulationSceneManager.ts";
import {AIRectFromServerI} from "../../communication/communicationInterfaces.ts";

export class AICarsManager {

  private cars: AIRect[] = [];
  private inputsAmount: number = 0;
  private theBestCar: AIRect | null = null;

  public createOrUpdateCars(carsData: AIRectFromServerI[]) {
    const allAliveCars = [];
    for (let i = 0; i < carsData.length; i++) {
      const carData = carsData[i];
      const carById = this.cars.find(car => car.id === carData.id);
      let car: AIRect;
      if (carById !== undefined) {
        car = carById;
      } else {
        car = new AIRect(carData.id, this.inputsAmount);
        this.cars.push(car);
        this.attachCarsVisionToScene()
        this.attachCarsCollisionCheckerToScene()
      }
      car.setSpeed(carData.speed);
      car.setRotation(carData.rotation);
      car.updatePosition(new Vector2(carData.coords[0], carData.coords[1]));
      car.updateFitness();
      car.updateCarDead();
      car.updateCarIsWinner();
      this.findAndSetTheBestCar()
      if(!car.getIsCarDead()) {
        allAliveCars.push(car)
      }
    }

    if(simulationSceneManagerSingleton.isFollowingCameraMode() && this.theBestCar && allAliveCars.length > 0) {
      const coord = new Vector3();
      for (const allAliveCar of allAliveCars) {
        coord.add(allAliveCar.getModel().position);
      }
      const position3D = coord.clone().multiply(new Vector3(1/allAliveCars.length, 1/allAliveCars.length, 1/allAliveCars.length))
      simulationSceneManagerSingleton.updateFollowingCamera(position3D)
    }

    this.updateCarsInScene()
  }

  public getCarById(carId: number) {
    const bestCar = this.cars.find(car => car.id === carId);
    if (!bestCar) {
      throw new Error(`Car with id ${carId} not found`);
    }
    return bestCar;
  }

  public getBestCar() {
    return this.theBestCar;
  }

  public setInputsAmount(inputsAmount: number) {
    this.inputsAmount = inputsAmount;
  }

  public removeCar(carId: number) {
      this.cars = this.cars.filter(car => car.id !== carId);
      this.updateCarsInScene()
  }

  public removeMissingCars(carIDs: number[]) {
    this.cars = this.cars.filter(car => carIDs.includes(car.id));
    this.updateCarsInScene()
  }

  public visualizeCarVision(carId: number) {
    console.log(`Visualizing car vision for car with id ${carId}`);
    const car = this.cars.find(car => car.id === carId);
    if (!car) {
      console.warn(`Car with id ${carId} not found`);
      return;
    }

    simulationSceneManagerSingleton.visualizeCarVision(car);
  }

  /** Enable the car ability to use vision, needs to be done for every car */
  public attachCarsVisionToScene() {
    for (let i = 0; i < this.cars.length; i++) {
      this.cars[i].setVisionCallback(simulationSceneManagerSingleton.getVisionObstaclesCallback());
    }
  }

  public attachCarsCollisionCheckerToScene() {
    for (let i = 0; i < this.cars.length; i++) {
      this.cars[i].setCollisionCallback(simulationSceneManagerSingleton.getMazeObstaclesCallback());
      this.cars[i].setCollisionBoxesCallback(simulationSceneManagerSingleton.getMazeObstaclesBoxesCallback());
      this.cars[i].setWinBoxBoxesCallback(simulationSceneManagerSingleton.getWinBoxBox3Callback());
    }
  }

  public carsToServerInputs() {
    return this.cars.map(car => (car.toInputs()))
  }

  private findAndSetTheBestCar() {
    if (this.cars.length === 0) {
      this.theBestCar = null;
      return;
    }
    let bestCar = null;
    let maxFitness = -Infinity;
    for (let i = 0; i < this.cars.length; i++) {
      const car = this.cars[i];
      if(car.getIsCarDead()) continue;

      if(car.getFitness() > maxFitness) {
        maxFitness = car.getFitness();
        bestCar = car;
      }
    }
    if(bestCar) {
      if(this.theBestCar) {
        this.theBestCar.removeCarIsLeading()
      }
      bestCar.setCarIsLeading()
    }
    this.theBestCar = bestCar;
  }

  private updateCarsInScene() {
    simulationSceneManagerSingleton.addOrUpdateCars(this.cars);
  }
}

export const aiCarsManagerSingleton = new AICarsManager();