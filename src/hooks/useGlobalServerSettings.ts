import {useDispatch, useSelector} from "react-redux";
import {
  selectEntitiesAmount,
  selectInputsAmount,
  selectElitismPercentage,
  selectElitismToMutatePercentage,
  selectPopulationToFillWithMutatedElitismPercentage,
  selectIsSendingTicks,
  selectBestEntityId,
  selectBreedingSelectionAlgorithm,
  setEntitiesAmount as setEntitiesAmountAction,
  setInputsAmount as setInputsAmountAction,
  setElitismPercentage as setElitismPercentageAction,
  setElitismToMutatePercentage as setElitismToMutatePercentageAction,
  setPopulationToFillWithMutatedElitismPercentage as setPopulationToFillWithMutatedElitismPercentageAction,
  setIsSendingTicks as setIsSendingTicksAction,
  setBestEntityId as setBestCarIdAction,
  setBreedingSelectionAlgorithm as setBreedingSelectionAlgorithmAction,
} from "../store/globalSlices/GlobalServerSettingsSlice.ts";
import {aiCarsManagerSingleton} from "../modules/AICarsManager/AICarsManager.ts";
import {useEffect} from "react";

export function useGlobalServerSettings() {
  const entitiesAmount = useSelector(selectEntitiesAmount);
  const inputsAmount = useSelector(selectInputsAmount);
  const elitismPercentage = useSelector(selectElitismPercentage);
  const elitismToMutatePercentage = useSelector(selectElitismToMutatePercentage);
  const populationToFillWithMutatedElitismPercentage = useSelector(selectPopulationToFillWithMutatedElitismPercentage);
  const isSendingTicks = useSelector(selectIsSendingTicks);
  const bestCarId = useSelector(selectBestEntityId);
  const breedingSelectionAlgorithm = useSelector(selectBreedingSelectionAlgorithm);

  const dispatch = useDispatch();

  useEffect(() => {
    aiCarsManagerSingleton.setInputsAmount(inputsAmount)
  }, [inputsAmount])

  function setEntitiesAmount(amount: number) {
    dispatch(setEntitiesAmountAction(amount))
  }
  function setInputsAmount(amount: number) {
    dispatch(setInputsAmountAction(amount))
  }
  function setElitismPercentage(amount: number) {
    dispatch(setElitismPercentageAction(amount))
  }
  function setElitismToMutatePercentage(amount: number) {
    dispatch(setElitismToMutatePercentageAction(amount))
  }
  function setPopulationToFillWithMutatedElitismPercentage(amount: number) {
    dispatch(setPopulationToFillWithMutatedElitismPercentageAction(amount))
  }
  function setIsSendingTicks(value: boolean) {
    dispatch(setIsSendingTicksAction(value))
  }
  function setBestCarId(id: number) {
    dispatch(setBestCarIdAction(id))
  }
  function setBreedingSelectionAlgorithm(algorithm: string) {
    dispatch(setBreedingSelectionAlgorithmAction(algorithm))
  }

  return {
    entitiesAmount,
    inputsAmount,
    elitismPercentage,
    elitismToMutatePercentage,
    populationToFillWithMutatedElitismPercentage,
    isSendingTicks,
    bestCarId,
    breedingSelectionAlgorithm,
    setEntitiesAmount,
    setInputsAmount,
    setElitismPercentage,
    setElitismToMutatePercentage,
    setPopulationToFillWithMutatedElitismPercentage,
    setIsSendingTicks,
    setBestCarId,
    setBreedingSelectionAlgorithm,
  }
}