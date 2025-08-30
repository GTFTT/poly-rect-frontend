import {createSlice} from '@reduxjs/toolkit'
import {RootState} from "../store.ts";

export const statsSliceName = 'stats'

export const statsSlice = createSlice({
  name: statsSliceName,
  initialState: {
    ticksRPS: 0,
    generation: undefined,
    averageDataPreparingTime: 0,
    averageProcessingTime: 0,
    averageOutputProcessingTime: 0,
  },
  reducers: {
    setTicksRPS: (state, action) => {
      state.ticksRPS = action.payload
    },
    setGeneration: (state, action) => {
      state.generation = action.payload
    },
    setAverageDataPreparingTime: (state, action) => {
      state.averageDataPreparingTime = action.payload
    },
    setAverageProcessingTime: (state, action) => {
      state.averageProcessingTime = action.payload
    },
    setAverageOutputProcessingTime: (state, action) => {
      state.averageOutputProcessingTime = action.payload
    },
  },
})

export const { setTicksRPS, setGeneration, setAverageProcessingTime, setAverageOutputProcessingTime, setAverageDataPreparingTime } = statsSlice.actions

// Selectors
export const selectTicksRPS = (state: RootState) => state[statsSliceName].ticksRPS
export const selectGeneration = (state: RootState) => state[statsSliceName].generation
export const selectAverageDataPreparingTime = (state: RootState) => state[statsSliceName].averageDataPreparingTime
export const selectAverageProcessingTime = (state: RootState) => state[statsSliceName].averageProcessingTime
export const selectAverageOutputProcessingTime = (state: RootState) => state[statsSliceName].averageOutputProcessingTime

export const statsReducer = statsSlice.reducer