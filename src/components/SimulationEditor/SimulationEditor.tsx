import React, {useEffect, useRef} from 'react';
import styles from "./SimulationEditor.module.css"
import {simulationSceneManagerSingleton} from "../../modules/SimulationSceneManager/SimulationSceneManager.ts";

export const SimulationEditor: React.FC = () => {
  const canvasContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!canvasContainerRef.current) return;

    const canvas = simulationSceneManagerSingleton.getCanvas()
    canvas.className = styles.canvas;

    simulationSceneManagerSingleton.startRenderingLoop();

    const resizeObserver = new ResizeObserver(() => {
      const width = canvasContainerRef.current!.clientWidth;
      const height = canvasContainerRef.current!.clientHeight;
      simulationSceneManagerSingleton.resize(width, height)
    });

    resizeObserver.observe(canvasContainerRef.current);

    canvasContainerRef.current.appendChild(canvas)

    return () => {
      simulationSceneManagerSingleton.stopRenderingLoop();
      resizeObserver.disconnect()
    };
  }, []);

  return (
    <div className={styles.container}>
      <div ref={canvasContainerRef} className={styles.canvasContainer} />
    </div>
  );
};
