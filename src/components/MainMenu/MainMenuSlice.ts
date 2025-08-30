import { createSlice } from '@reduxjs/toolkit'
import {MenuItems} from "./menuConfig.ts";
import {RootState} from "../../store/store.ts";

export const mainMenuSliceName = 'mainMenu'

export const mainMenuSlice = createSlice({
  name: mainMenuSliceName,
  initialState: {
    currentMenuItem: MenuItems.SIMULATION,
  },
  reducers: {
    setMenuItem: (state, action) => {
      state.currentMenuItem = action.payload
    },
  },
})

export const { setMenuItem } = mainMenuSlice.actions

// Selectors
export const selectCurrentMenuItem = (state: RootState) => state[mainMenuSliceName].currentMenuItem

export const mainMenuReducer = mainMenuSlice.reducer