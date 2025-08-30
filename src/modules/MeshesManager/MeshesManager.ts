import { Mesh, MeshStandardMaterial } from "three";
import {GLTFLoader} from "three/examples/jsm/loaders/GLTFLoader.js";

//@ts-expect-error Loading glb file
import entityModel from '../../3dModels/entity/entity.glb';
//@ts-expect-error Loading glb file
import defaultPolygonModel from '../../3dModels/defaultPolygon/defaultPolygon.glb';

/**
 * Its purpose is to load meshes from GLTF files. The application will wait until all files are loaded.
 */
class MeshesManager {
  private entityMesh: Mesh | null = null;
  private defaultPolygon: Mesh | null = null;

  public async loadAllData(): Promise<void> {
    console.log('Loading all data in MeshesManager');
    try {
      const carMesh = await this.loadObjectFromGLTF(entityModel, 'Entity_2_1');
      const mazeMesh = await this.loadObjectFromGLTF(defaultPolygonModel, 'polygon_001');

      this.entityMesh = new Mesh(carMesh.geometry, new MeshStandardMaterial({
        color: 0x00ff00,
        metalness: 0.5,
        roughness: 0.5,
      }));
      this.defaultPolygon = new Mesh(mazeMesh.geometry, new MeshStandardMaterial({
        color: 0x111111,
        metalness: 0.5,
        roughness: 0.5,
      }));
    } catch (error) {
      console.error('Error loading models', error);
    }
  }

  public getCarMesh() {
    if (!this.entityMesh) {
      throw new Error('Car mesh not loaded yet!');
    }
    return this.entityMesh;
  }

  public getDefaultMaze() {
    if (!this.defaultPolygon) {
      throw new Error('Default maze not loaded yet!');
    }
    return this.defaultPolygon;
  }

  private loadObjectFromGLTF(modelPath: string, objectName: string): Promise<Mesh> {
    return new Promise((resolve, reject) => {
      const loader = new GLTFLoader();

      loader.load(modelPath, (gltf) => {
        const scene = gltf.scene;

        // Assuming the object mesh is directly inside the scene
        const object = scene.getObjectByName(objectName) as Mesh;

        if (object && object.isMesh) {
          resolve(object);
        } else {
          reject(new Error(`${objectName} not found or is not a Mesh`));
        }
      }, undefined, (error) => {
        reject(error);
      });
    });
  }
}

export const meshesManagerSingleton = new MeshesManager();