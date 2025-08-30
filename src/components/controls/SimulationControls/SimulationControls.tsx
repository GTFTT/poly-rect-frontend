import {Button} from "react-bootstrap";
import {InputWrapper} from "../../InputWrapper/InputWrapper.tsx";
import {NumberInput} from "../../NumberInput/NumberInput.tsx";
import styles from './SimulationControls.module.css';
import {useCommunication} from "../../../hooks/useCommunication.ts";
import {useGlobalServerSettings} from "../../../hooks/useGlobalServerSettings.ts";
import {BreedingSelectionAlgorithm} from "../../../communication/communicationInterfaces.ts";
import {useEffect} from "react";

export function SimulationControls() {
  const { startSendingTicks, stopSendingTicks, startNewEpoch, sendDebugRequest, sendGlobalServerSettings, reconnectToTheServer } = useCommunication()
  const { entitiesAmount, inputsAmount, elitismPercentage, breedingSelectionAlgorithm, elitismToMutatePercentage, populationToFillWithMutatedElitismPercentage, setEntitiesAmount, setInputsAmount, setElitismPercentage, setBreedingSelectionAlgorithm, setElitismToMutatePercentage, setPopulationToFillWithMutatedElitismPercentage } = useGlobalServerSettings()

  useEffect(() => {
    if(populationToFillWithMutatedElitismPercentage + elitismPercentage > 100) {
      setPopulationToFillWithMutatedElitismPercentage(100 - elitismPercentage)
    }
  }, [elitismPercentage]);

  return (
    <div className={styles.container}>
      <div className={styles.buttonsContainer}>
        <Button variant="dark" onClick={() => startSendingTicks()}>Start sending ticks</Button>
        <Button variant="dark" onClick={() => stopSendingTicks()}>Stop sending ticks</Button>
        <Button variant="dark" onClick={() => startNewEpoch()}>Start new epoch</Button>
        <Button variant="dark" onClick={() => sendDebugRequest()}>DEBUG SERVER</Button>
        <Button variant="dark" onClick={() => sendGlobalServerSettings()}>Send settings</Button>
        <Button variant="dark" onClick={() => reconnectToTheServer()}>MANUAL RECONNECTION</Button>
      </div>
      <div className={styles.inputsContainer}>
        <InputWrapper label={"Elitism percentage"}>
          <input
            type={'range'}
            min={0}
            max={100}
            step={1}
            value={elitismPercentage}
            onChange={(e) => {
              setElitismPercentage(parseInt(e.target.value))
            }}
          />
          <div>{elitismPercentage}%</div>
        </InputWrapper>
        <InputWrapper label={"Elitism to mutate percentage"}>
          <input
            type={'range'}
            min={0}
            max={100}
            step={1}
            value={elitismToMutatePercentage}
            onChange={(e) => {
              setElitismToMutatePercentage(parseInt(e.target.value))
            }}
          />
          <div>{elitismToMutatePercentage}%</div>
        </InputWrapper>
        <InputWrapper label={"Population to fill with mutated elitism percentage"}>
          <input
            type={'range'}
            min={0}
            max={100-elitismPercentage}
            step={1}
            value={populationToFillWithMutatedElitismPercentage}
            onChange={(e) => {
              setPopulationToFillWithMutatedElitismPercentage(parseInt(e.target.value))
            }}
          />
          <div>{populationToFillWithMutatedElitismPercentage}%</div>
        </InputWrapper>
      </div>
      <div className={styles.inputsContainer}>
        <InputWrapper label={"Entities amount"}>
          <NumberInput
            onChange={(number) => {
              setEntitiesAmount(number)
            }}
            value={entitiesAmount}
          />
        </InputWrapper>
        <InputWrapper label={"Inputs amount"}>
          <NumberInput
            onChange={(number) => {
              setInputsAmount(number)
            }}
            value={inputsAmount}
          />
        </InputWrapper>
        <InputWrapper label={"Breeding algorithm"}>
          <select
            value={breedingSelectionAlgorithm}
            onChange={(e) => {
              setBreedingSelectionAlgorithm(e.target.value)
            }}
          >
            <option value={BreedingSelectionAlgorithm.DEFAULT}>DEFAULT</option>
          </select>
        </InputWrapper>
      </div>

    </div>
  );
}