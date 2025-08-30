export enum BreedingSelectionAlgorithm {
  DEFAULT='default',
}

/**
 * Sent from or to the server
 */
export interface GlobalServerSettingsI {
  entities_amount: number;
  inputs_amount: number;
  elitism_percentage: number;
  elitism_to_mutate_percentage: number;
  population_to_fill_with_mutated_elitism_percentage: number;
  breeding_selection_algorithm: BreedingSelectionAlgorithm;
  max_input_value: number;
}

/**
 * Sent to the server
 */
export interface AIRectToServerI {
  id: number,
  coords: number[],
  is_car_dead: boolean,
  inputs: number[],
  fitness: number,
}

/**
 * Sent to the server
 */
export interface AIRectServerInputsI {
  entities: AIRectToServerI[],
  package_id: number;
}

/**
 * Sent from the server
 */
export interface AIRectFromServerI {
  id: number,
  coords: number[],
  speed: number,
  rotation: number,
  is_settled: boolean,
}

/**
 * Sent from the server
 */
export interface AIRectServerOutputsI {
  package_id: number,
  entities: AIRectFromServerI[],
  all_cars_settled: boolean,
  generation: number,
}