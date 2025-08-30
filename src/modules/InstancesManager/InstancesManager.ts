import {RequestScheduler} from "../RequestScheduler/RequestScheduler.ts";
import {AIRectServerInputsI, AIRectServerOutputsI} from "../../communication/communicationInterfaces.ts";


/**
 * This will handle instances that need additional stuff for initialization.
 */
class InstancesManager {
  /** Instance of request scheduler for simulation */
  private simulationRequestsScheduler: RequestScheduler<AIRectServerInputsI, AIRectServerOutputsI> | null = null;

  public initializeSimulationRequestsScheduler() {
    if (this.simulationRequestsScheduler) {
      console.warn('Simulation requests scheduler already initialized');
      return;
    }
    this.simulationRequestsScheduler = new RequestScheduler<AIRectServerInputsI, AIRectServerOutputsI>(2);
  }

  public getSimulationRequestsScheduler(): RequestScheduler<AIRectServerInputsI, AIRectServerOutputsI> {
    if (!this.simulationRequestsScheduler) {
      throw new Error('Simulation requests scheduler not initialized');
    }
    return this.simulationRequestsScheduler;
  }
}

export const instancesManagerSingleton = new InstancesManager();