import {ArrowBarRight} from "react-bootstrap-icons";
import styles from './Stats.module.css';
import {useState} from "react";
import {SidePanel} from "./SidePanel/SidePanel.tsx";


function Stats() {
  const [sidePanelVisible, setSidePanelVisible] = useState(false);

  return (
    <div className={styles.container}>
      {(sidePanelVisible? (
        <SidePanel
          onClose={() => {
            setSidePanelVisible(false)
          }}
        />
      ): (
        <div className={styles.containerArrow}>
          <ArrowBarRight
            onClick={() => {
              setSidePanelVisible(true)
            }}
          />
        </div>
      ))}
    </div>
  );
}

export default Stats;