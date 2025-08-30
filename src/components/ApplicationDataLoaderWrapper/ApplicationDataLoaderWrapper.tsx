import React, {useEffect, useState} from 'react';
import {LoadingScreen} from "../LoadingScreen/LoadingScreen.tsx";
import {meshesManagerSingleton} from "../../modules/MeshesManager/MeshesManager.ts";
import {wsCommunicationHandler} from "../../communication/wsCommunicationHandler.ts";
import {instancesManagerSingleton} from "../../modules/InstancesManager/InstancesManager.ts";
import {simulationSceneManagerSingleton} from "../../modules/SimulationSceneManager/SimulationSceneManager.ts";

export function ApplicationDataLoaderWrapper(props: React.PropsWithChildren) {
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    wsCommunicationHandler.establishConnection();
    instancesManagerSingleton.initializeSimulationRequestsScheduler()

    const loadScenesAndMeshes = async () => {
      await meshesManagerSingleton.loadAllData();
      simulationSceneManagerSingleton.addOrUpdateMaze(meshesManagerSingleton.getDefaultMaze());
    }

    const promises = [
      wsCommunicationHandler.waitUntilConnectionEstablished(),
      loadScenesAndMeshes(),
    ];

    Promise.all(promises)
      .then(() => {
        setIsLoading(false);
      })
      .catch((error) => {
        console.error('Error loading data:', error);
        setIsLoading(true);
      });

    return () => {
      wsCommunicationHandler.closeConnection();
      simulationSceneManagerSingleton.removeMaze();
    };
  }, []);

  if (isLoading) {
    return (
      <LoadingScreen />
    );
  } else {
    return props.children
  }
}
