import styles from './SidePanel.module.css';
import {ArrowBarLeft} from "react-bootstrap-icons";
import {useEffect, useRef} from "react";
import {statsThreeJsManagerSingleton} from "../StatsThreeJsManager.ts";
import {useSelector} from "react-redux";
import {
  selectAverageDataPreparingTime, selectAverageOutputProcessingTime, selectAverageProcessingTime,
  selectGeneration,
  selectTicksRPS
} from "../../../store/globalSlices/StatsSlice.ts";
import {VibeGauge} from "../../VibeGauge/VibeGauge.tsx";
import {FieldComponent} from "../../FieldComponent/FieldComponent.tsx";

export interface SidePanelPropsI {
  onClose: () => void;
}

export function SidePanel(props: SidePanelPropsI) {
  const {onClose} = props;
  const threeStatsContainerRef = useRef<HTMLDivElement>(null)
  const ticksRPS = useSelector(selectTicksRPS)
  const generation = useSelector(selectGeneration);
  const averageDataPreparingTime = useSelector(selectAverageDataPreparingTime)
  const averageProcessingTime = useSelector(selectAverageProcessingTime)
  const averageOutputProcessingTime = useSelector(selectAverageOutputProcessingTime)

  useEffect(() => {
    const unsubscribeCB = statsThreeJsManagerSingleton.subscribe((statsDomElement) => {
      const container = threeStatsContainerRef.current;
      if (container && !container.contains(statsDomElement)) {
        if(statsDomElement) {
          container.appendChild(statsDomElement);
        } else {
          container.innerHTML = '';
        }
      }
    });

    return () => {
      unsubscribeCB()
    }
  }, []);

  return (
    <div className={styles.container}>
      <div className={styles.containerCloseButton}>
        <ArrowBarLeft
          className={styles.closeButton}
          onClick={() => {
            onClose()
          }}
        />
      </div>
      <div ref={threeStatsContainerRef} className={styles.containerThreeStats} />
      <div>
        <div className={styles.containerCentered}>
          <VibeGauge label={'Socket RPS'} value={ticksRPS} min={0} max={30}/>
        </div>
        <div className={styles.containerCentered}>
          <FieldComponent label={'Generation: '} value={generation} />
          <FieldComponent label={'Preparing input time: '} value={`${averageDataPreparingTime} ms`} />
          <FieldComponent label={'Processing time: '} value={`${averageProcessingTime} ms`} />
          <FieldComponent label={'Output processing time: '} value={`${averageOutputProcessingTime} ms`} />
        </div>
        <div className={styles.containerCentered}>
          Nothing
        </div>
      </div>
    </div>
  );
}
