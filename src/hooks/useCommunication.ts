import {wsCommunicationHandler} from "../communication/wsCommunicationHandler.ts";
import {useGlobalServerSettings} from "./useGlobalServerSettings.ts";
import {useEffect} from "react";
import {instancesManagerSingleton} from "../modules/InstancesManager/InstancesManager.ts";
import {useDispatch} from "react-redux";
import {
  setAverageDataPreparingTime, setAverageOutputProcessingTime,
  setAverageProcessingTime,
  setGeneration,
  setTicksRPS
} from "../store/globalSlices/StatsSlice.ts";
import {aiCarsManagerSingleton} from "../modules/AICarsManager/AICarsManager.ts";
import {MAX_VISION_DISTANCE} from "../entities/AIRect/AIRect.ts";

let packageIDsCounter = 0;
function getNextPackageId() {
  return packageIDsCounter++;
}

/**
 * This hook is responsible for managing the communication with the server.
 */
export function useCommunication() {
  const { entitiesAmount, inputsAmount, isSendingTicks, elitismPercentage, elitismToMutatePercentage, populationToFillWithMutatedElitismPercentage, breedingSelectionAlgorithm, setIsSendingTicks, setBestCarId } = useGlobalServerSettings();
  const dispatch = useDispatch()

  useEffect(() => {
    const scheduler = instancesManagerSingleton.getSimulationRequestsScheduler()
    if(isSendingTicks) {
      scheduler.stop(); // Stop the scheduler in case it was running before
      scheduler.setInputDataFetcher(() => {
        const cars = aiCarsManagerSingleton.carsToServerInputs()
        const inputs = {
          package_id: getNextPackageId(),
          cars: cars,
        }
        // console.log('Tick request: ', inputs);

        return  inputs
      })
      scheduler.setOutputDataHandler((data) => {
        // console.log('Tick response data: ', data)
        aiCarsManagerSingleton.removeMissingCars(data.entities.map(car => car.id))
        aiCarsManagerSingleton.createOrUpdateCars(data.entities);
        const bestCarAfterUpdate = aiCarsManagerSingleton.getBestCar();
        if(bestCarAfterUpdate) {
          setBestCarId(bestCarAfterUpdate.id)
        }
        dispatch(setGeneration(data.generation))
        if (data.all_cars_settled) {
          stopSendingTicks()
          startNewEpoch()
          startSendingTicks()
        }
      } )
      scheduler.setProcessFunction((inputData) => wsCommunicationHandler.makeTick(inputData))
      scheduler.setTicksRPSListener((data) => {
        dispatch(setTicksRPS(data.rps));
        dispatch(setAverageProcessingTime(data.averageProcessingTime))
        dispatch(setAverageOutputProcessingTime(data.averageOutputProcessingTime))
        dispatch(setAverageDataPreparingTime(data.averageDataPreparingTime))
      })
      scheduler.start()
    } else {
      scheduler.stop()
    }
  }, [isSendingTicks, dispatch]);

  function startSendingTicks() {
    setIsSendingTicks(true);
  }

  function stopSendingTicks() {
    setIsSendingTicks(false);
  }

  function startNewEpoch() {
    console.log('Starting new epoch...');
    wsCommunicationHandler.sendStartNewEpoch();
  }

  function sendDebugRequest() {
    console.log('Sending debug request...');
    wsCommunicationHandler.sendDebugRequest();
  }

  function sendGlobalServerSettings() {
    console.log('Collecting and sending settings...');
    wsCommunicationHandler.sendSettings({
      entities_amount: entitiesAmount,
      inputs_amount: inputsAmount,
      elitism_percentage: elitismPercentage,
      elitism_to_mutate_percentage: elitismToMutatePercentage,
      population_to_fill_with_mutated_elitism_percentage: populationToFillWithMutatedElitismPercentage,
      breeding_selection_algorithm: breedingSelectionAlgorithm,
      max_input_value: MAX_VISION_DISTANCE,
    });
  }

  function reconnectToTheServer() {
    console.log('Reconnecting to the server...');
    wsCommunicationHandler.establishConnection();
  }

  return {
    startSendingTicks,
    stopSendingTicks,
    startNewEpoch,
    sendDebugRequest,
    sendGlobalServerSettings,
    reconnectToTheServer,
  }
}