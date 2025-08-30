import * as THREE from 'three';
import {Box3, BoxGeometry, Mesh, MeshBasicMaterial, Vector3} from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import Stats from 'three/examples/jsm/libs/stats.module.js'
import {statsThreeJsManagerSingleton} from "../../components/Stats/StatsThreeJsManager.ts";
import {AIRect} from "../../entities/AIRect/AIRect.ts";
import {MeshSurfaceSampler} from "three/examples/jsm/math/MeshSurfaceSampler.js";

export type ObstaclesCallback = () => Mesh[];
export type ObstaclesBoxesCallback = () => Box3[];

/**
 * This is responsible for handing visualization of the simulation scene.
 */
class SimulationSceneManager {
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private cameraMode: 'default' | 'following' | 'decoration_1' = "default";
  private renderer: THREE.WebGLRenderer;
  private animationId: number | null = null;
  private canvas: HTMLCanvasElement;
  private controls!: OrbitControls;
  private stats: Stats;
  private carMeshes: Mesh[] = [];
  private mazeMesh: Mesh | null = null;
  private mazeVoxels: Mesh[] = [];
  private mazeVoxelsBoxes: Box3[] = [];
  private visionMeshes: Mesh[] = [];

  constructor() {
    const canvas = document.createElement('canvas');
    this.canvas = canvas;

    // Create renderer
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
    this.renderer.setSize(canvas.clientWidth, canvas.clientHeight);
    this.renderer.setPixelRatio(window.devicePixelRatio);

    // Create scene and camera
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0xfffcad);
    // this.scene.background = new THREE.Color(0xffffff);

    this.camera = this.useDefaultCamera();
    this.cameraMode = 'default'

    // Add a light
    const light = new THREE.DirectionalLight(0xffffff, 1);
    light.position.set(0, 10, 10);
    this.scene.add(light);

    // Add AxesHelper
    const axesHelper = new THREE.AxesHelper(5);
    this.scene.add(axesHelper);

    // Stats
    this.stats = new Stats()
    statsThreeJsManagerSingleton.setStatsDomElement(this.stats.dom)

    // Lights
    this.setupLights();
  }

  public useDefaultCamera() {
    this.cameraMode = 'default';
    const canvas = this.canvas;
    this.camera = new THREE.PerspectiveCamera(75, canvas.clientWidth / canvas.clientHeight, 0.1, 1000);
    this.camera.position.z = 50;
    this.camera.position.y = 50;

    this.setupControls();

    return this.camera;
  }

  public updateFollowingCamera(coords: Vector3) {
    if(this.cameraMode !== 'following') {
      throw new Error(`Wrong camera mode enabled`);
    }

    this.camera.position.set(coords.x, coords.y+50, coords.z)
    this.camera.lookAt(coords)
  }

  public isFollowingCameraMode() {
    return this.cameraMode === 'following';
  }

  /**
   * Attach canvas for later use
   */
  public getCanvas() {
    return this.canvas;
  }

  public startRenderingLoop() {
    const render = () => {
      this.controls.update();
      this.stats.update()
      this.renderer.render(this.scene, this.camera);
      this.animationId = requestAnimationFrame(render);
    };
    render();
  }

  public stopRenderingLoop() {
    if (this.animationId) {
      cancelAnimationFrame(this.animationId);
      this.animationId = null;
    }
  }

  public restartAnimationLoop() {
    this.stopRenderingLoop();
    this.startRenderingLoop();
  }

  /**
   * Call this when canvas size changes
   */
  public resize(width: number, height: number) {
    this.renderer.setSize(width, height);
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
  }

  public addOrUpdateCars(cars: AIRect[]) {
    // Remove cars that are not in the list
    for (const carMesh of this.carMeshes) {
      const carId = carMesh.userData.carId;
      const car = cars.find(car => car.id === carId);
      if (!car) {
        this.scene.remove(carMesh);
        this.carMeshes = this.carMeshes.filter(mesh => mesh !== carMesh);
      }
    }

    for (const car of cars) {
      const meshByCarId = this.getCarMeshByCarId(car.id)
      if (meshByCarId !== undefined) {
        this.scene.remove(meshByCarId)
        this.carMeshes = this.carMeshes.filter(mesh => mesh !== meshByCarId)
      }

      this.scene.add(car.getModel())
      this.carMeshes.push(car.getModel())
    }
  }

  public addOrUpdateMaze(maze: Mesh) {
    if (this.mazeMesh) {
      this.scene.remove(this.mazeMesh);
    }
    this.scene.add(maze);
    this.mazeMesh = maze;
    this.voxelizeMaze(maze)
  }

  public removeMaze() {
    if (this.mazeMesh) {
      this.scene.remove(this.mazeMesh);
      this.mazeMesh = null;
    }
    this.removeMazeVoxels()
  }

  /** This is used to provide meshes used for vision in AICars */
  public getVisionObstaclesCallback(): ObstaclesCallback {
    return () => {
      if (!this.mazeMesh) {
        throw new Error(`Maze mesh is not set`);
      }
      return [this.mazeMesh];
    }
  }

  /** This is used to provide meshes used for vision in AICars */
  public getMazeObstaclesCallback(): ObstaclesCallback {
    return () => {
      return this.mazeVoxels;
    }
  }

  public getMazeObstaclesBoxesCallback(): ObstaclesBoxesCallback {
    return () => {
      return this.mazeVoxelsBoxes;
    }
  }

  /**
   * Visualize the car vision as dots on obstacles
   */
  public visualizeCarVision(car: AIRect) {
    if (this.visionMeshes.length > 0) {
      for (const mesh of this.visionMeshes) {
        this.scene.remove(mesh);
      }
      this.visionMeshes = [];
    }
    if(!this.mazeMesh) throw new Error(`Maze mesh is not set`);
    const carMesh = this.getCarMeshByCarId(car.id);
    if (!carMesh) {
      console.warn(`Car with id ${car.id} not found`);
      return;
    }

    for (const eye of car.getEyes()) {
      const intersection = eye.sense([this.mazeMesh]);
      if(intersection) this.visualizeIntersection(intersection);
    }
  }

  public visualizeIntersection(intersection: THREE.Intersection) {
    const point = intersection.point; // The intersection point in world coordinates

    // Create a small sphere to represent the intersection point
    const sphereGeometry = new THREE.SphereGeometry(0.1, 16, 16); // Radius 0.1
    const sphereMaterial = new THREE.MeshBasicMaterial({ color: 0xff0000 }); // Red color
    const sphere = new THREE.Mesh(sphereGeometry, sphereMaterial);

    // Set the sphere's position to the intersection point
    sphere.position.copy(point);

    // Add the sphere to the scene
    this.visionMeshes.push(sphere)
    this.scene.add(sphere);
  }

  private voxelizeMaze(mazeMesh: Mesh) {
    const sampler = new MeshSurfaceSampler(mazeMesh).build();

    const voxelSize = 0.3; // size of each small cube
    const numSamples = 4_000; // number of voxels
    const position = new Vector3();
    const voxelGeometry = new BoxGeometry(voxelSize, voxelSize, voxelSize);
    const voxelMaterial = new MeshBasicMaterial({ color: 0x111111, wireframe: true });

    for (let i = 0; i < numSamples; i++) {
      sampler.sample(position);
      position.setY(0) // Make bored only where it is necessary. Reduced performance problems and increased precision of collision
      const voxel = new Mesh(voxelGeometry, voxelMaterial);
      voxel.position.copy(position);
      voxel.geometry.computeBoundingBox();
      this.mazeVoxels.push(voxel);
      if(voxel.geometry.boundingBox){
        this.mazeVoxelsBoxes.push(new Box3().setFromObject(voxel));
      } else {
        throw new Error(`Bounding box is not set for voxel`);
      }
      // this.scene.add(voxel)
    }
  }

  private removeMazeVoxels() {
    for (const voxel of this.mazeVoxels) {
      this.scene.remove(voxel);
    }
    this.mazeVoxels = [];
    this.mazeVoxelsBoxes = [];
  }

  private getCarMeshByCarId(carId: number): Mesh | undefined {
    const carMesh = this.carMeshes.find(mesh => mesh.userData.carId === carId);
    if (!carMesh) {
      return undefined;
    }
    return carMesh;
  }

  private setupControls() {
    this.controls = new OrbitControls( this.camera, this.canvas );
    this.controls.update();
  }

  private setupLights() {
    const ambientLight = new THREE.AmbientLight(0xffffff, 2); // soft white light
    this.scene.add(ambientLight);

    const directionalLight = new THREE.DirectionalLight(0xffffff, 3);
    directionalLight.position.set(5, 10, 7.5);
    this.scene.add(directionalLight);
  }
}

export const simulationSceneManagerSingleton = new SimulationSceneManager();