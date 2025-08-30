import {MainMenu} from "./components/MainMenu/MainMenu.tsx";
import styles from './App.module.css';
import {useSelector} from "react-redux";
import {selectCurrentMenuItem} from "./components/MainMenu/MainMenuSlice.ts";
import {MenuItems} from "./components/MainMenu/menuConfig.ts";
import Stats from "./components/Stats/Stats.tsx";
import {SimulationEditor} from "./components/SimulationEditor/SimulationEditor.tsx";
import {SimulationControls} from "./components/controls/SimulationControls/SimulationControls.tsx";
import {useEffect} from "react";
import {useCommunication} from "./hooks/useCommunication.ts";

function App() {
  const currentMenuItem = useSelector(selectCurrentMenuItem);
  const { startSendingTicks, stopSendingTicks } = useCommunication()

  let currentContent;
  let currentControls;
  switch (currentMenuItem) {
    case MenuItems.SIMULATION:
      currentContent = (<SimulationEditor />)
      currentControls = (<SimulationControls />)
      break;
    case MenuItems.MAP_BUILDING:
      currentContent = (<div>Map Building</div>)
      break;
  }


  useEffect(() => {
    const listener = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() === 'q') {
        startSendingTicks();
      } else if (e.key.toLowerCase() === 'w') {
        stopSendingTicks();
      }
    }
    window.addEventListener('keydown', listener)
    return () => {
      window.removeEventListener('keydown', listener)
    }
  }, [startSendingTicks, stopSendingTicks])

  return (
    <div className={styles.appContainer}>
      <MainMenu controls={currentControls}/>
      <div className={styles.container}>
        <div className={styles.containerStats}><Stats /></div>
        <div className={styles.containerContent}>{currentContent}</div>
      </div>
    </div>
  )
}

export default App
