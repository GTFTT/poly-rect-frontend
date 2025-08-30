import {simulationSceneManagerSingleton} from "../modules/SimulationSceneManager/SimulationSceneManager.ts";

export function useSimulation() {
  function useDefaultCamera() {
    simulationSceneManagerSingleton.useDefaultCamera()
    simulationSceneManagerSingleton.restartAnimationLoop();
  }

  return {
    useDefaultCamera,
  }
}