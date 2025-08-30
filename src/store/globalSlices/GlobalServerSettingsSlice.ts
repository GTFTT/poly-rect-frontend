import { createSlice } from '@reduxjs/toolkit'
import {RootState} from "../store.ts";
import {BreedingSelectionAlgorithm} from "../../communication/communicationInterfaces.ts";

export const globalServerSettingsSliceName = 'globalServerSettings'

export const globalServerSettingsSlice = createSlice({
  name: globalServerSettingsSliceName,
  initialState: {
    entitiesAmount: 1000,
    inputsAmount: 9,
    elitismPercentage: 10,
    elitismToMutatePercentage: 40,
    populationToFillWithMutatedElitismPercentage: 50,
    breedingSelectionAlgorithm: BreedingSelectionAlgorithm.DEFAULT,

    isSendingTicks: false,
    bestEntityId: null,
  },
  reducers: {
    setEntitiesAmount: (state, action) => {
      state.entitiesAmount = action.payload
    },
    setInputsAmount: (state, action) => {
      state.inputsAmount = action.payload
    },
    setElitismPercentage: (state, action) => {
      state.elitismPercentage = action.payload
    },
    setElitismToMutatePercentage: (state, action) => {
      state.elitismToMutatePercentage = action.payload
    },
    setPopulationToFillWithMutatedElitismPercentage: (state, action) => {
      state.populationToFillWithMutatedElitismPercentage = action.payload
    },
    setIsSendingTicks: (state, action) => {
      state.isSendingTicks = action.payload
    },
    setBestEntityId: (state, action) => {
      state.bestEntityId = action.payload
    },
    setBreedingSelectionAlgorithm: (state, action) => {
      state.breedingSelectionAlgorithm = action.payload
    },
  },
})

export const { setEntitiesAmount, setInputsAmount, setElitismPercentage, setElitismToMutatePercentage, setPopulationToFillWithMutatedElitismPercentage, setIsSendingTicks, setBestEntityId, setBreedingSelectionAlgorithm } = globalServerSettingsSlice.actions

// Selectors
export const selectEntitiesAmount = (state: RootState) => state[globalServerSettingsSliceName].entitiesAmount
export const selectInputsAmount = (state: RootState) => state[globalServerSettingsSliceName].inputsAmount
export const selectElitismPercentage = (state: RootState) => state[globalServerSettingsSliceName].elitismPercentage
export const selectElitismToMutatePercentage = (state: RootState) => state[globalServerSettingsSliceName].elitismToMutatePercentage
export const selectPopulationToFillWithMutatedElitismPercentage = (state: RootState) => state[globalServerSettingsSliceName].populationToFillWithMutatedElitismPercentage
export const selectIsSendingTicks = (state: RootState) => state[globalServerSettingsSliceName].isSendingTicks
export const selectBestEntityId = (state: RootState) => state[globalServerSettingsSliceName].bestEntityId
export const selectBreedingSelectionAlgorithm = (state: RootState) => state[globalServerSettingsSliceName].breedingSelectionAlgorithm

export const globalServerSettingsReducer = globalServerSettingsSlice.reducer