import {combineReducers, configureStore} from "@reduxjs/toolkit";
import {mainMenuReducer, mainMenuSliceName} from "../components/MainMenu/MainMenuSlice.ts";
import {globalServerSettingsReducer, globalServerSettingsSliceName} from "./globalSlices/GlobalServerSettingsSlice.ts";
import {statsReducer, statsSliceName} from "./globalSlices/StatsSlice.ts";

const rootReducer = combineReducers({
  [mainMenuSliceName]: mainMenuReducer,
  [globalServerSettingsSliceName]: globalServerSettingsReducer,
  [statsSliceName]: statsReducer,
})

const store = configureStore({
  reducer: rootReducer,
})

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;

export default store;