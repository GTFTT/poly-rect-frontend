
export interface RequestSchedulerDataI {
  averageDataPreparingTime: number;
  averageProcessingTime: number;
  averageOutputProcessingTime: number;
  rps: number;
}

/**
 * This module is responsible for sending requests every n milliseconds(interval provided).
 * If requests take longer than expected, this module will wait until the previous request is completed.
 * It provides useful statistics: requests per second
 */
export class RequestScheduler<InputI, OutputI> {
  private interval: number;
  private intervalID: number | null = null;
  private isBusy: boolean = false;
  private fetchDataFunction: (() => Promise<InputI>) | (() => InputI) | null = null;
  private handleOutputDataFunction: ((data: OutputI) => void) | null = null;
  private processFunction: ((inputData: InputI) => OutputI) | ((inputData: InputI) => Promise<OutputI>) | null = null;
  private requestCount: number = 0; // Tracks the number of requests in the current second
  private lastRPS: number = 0; // Stores the last calculated requests per second
  private totalRequestsDataPreparingTime: number = 0;
  private totalRequestsProcessingTime: number = 0;
  private totalRequestsOutputProcessingTime: number = 0;
  private _averageDataPreparingTime: number = 0;
  private _averageProcessingTime: number = 0;
  private _averageOutputProcessingTime: number = 0;
  private rpsResetIntervalID: number | null = null; // Interval ID for resetting request count
  private tickRPSListener: ((data: RequestSchedulerDataI) => void) | null = null;
  private isRunning: boolean = false;


  constructor(
    interval: number,
  ) {
    this.interval = interval;
  }

  public get averageDataPreparingTime(): number {
    return this._averageDataPreparingTime;
  }
  public get averageProcessingTime(): number {
    return this._averageProcessingTime;
  }
  public get averageOutputProcessingTime(): number {
    return this._averageOutputProcessingTime;
  }

  public start() {
    if (this.isRunning) {
      throw new Error(`RequestScheduler is already running`);
    }
    this.intervalID = setInterval(async () => {
      try {
        await this.tick();
      } catch (e) {
        console.error(e)
        this.stopTick()
      }
    }, this.interval);

    // Start a reset interval to calculate and reset requests per second
    this.rpsResetIntervalID = setInterval(() => {
      this.updateRPS()
    }, 1000);
    this.isRunning = true;
  }

  public stop() {
    if (this.intervalID) {
      clearInterval(this.intervalID);
      this.intervalID = null;
    }
    if (this.rpsResetIntervalID) {
      this.updateRPS(true)
      clearInterval(this.rpsResetIntervalID);
      this.rpsResetIntervalID = null;
    }

    this.fetchDataFunction = null;
    this.handleOutputDataFunction = null;
    this.processFunction = null;

    this.isRunning = false;
  }

  public setInputDataFetcher(fetchDataFunction: (() => Promise<InputI>) | (()=> InputI)) {
    this.fetchDataFunction = fetchDataFunction;
  }

  public setOutputDataHandler(handleOutputDataFunction: (data: OutputI) => void) {
    this.handleOutputDataFunction = handleOutputDataFunction;
  }

  public setProcessFunction(processFunction: ((inputData: InputI) => OutputI) | ((inputData: InputI) => Promise<OutputI>)) {
    this.processFunction = processFunction;
  }

  public setTicksRPSListener(listener: (data: RequestSchedulerDataI) => void) {
    this.tickRPSListener = listener;
  }

  private async  tick() {
    if (this.isBusy) {
      return;
    }
    this.startTick()

    if(!this.processFunction) {
      this.stopTick();
      return;
    }
    let startTime = performance.now();
    const inputData = await this.fetchDataFunction?.();
    if(!inputData) {
      this.stopTick();
      return;
    }
    this.totalRequestsDataPreparingTime += performance.now() - startTime;

    startTime = performance.now();
    const outputData = await this.processFunction(inputData);
    this.totalRequestsProcessingTime += performance.now() - startTime;

    startTime = performance.now();
    if(this.handleOutputDataFunction) {
      this.handleOutputDataFunction(outputData);
    }
    this.totalRequestsOutputProcessingTime += performance.now() - startTime;

    this.requestCount++;

    this.stopTick();
  }

  private updateRPS(reset: boolean = false) {
    if(reset) {
      this.lastRPS = 0;
      this.totalRequestsDataPreparingTime = 0;
      this.totalRequestsProcessingTime = 0;
      this.totalRequestsOutputProcessingTime = 0;
    } else {
      this.lastRPS = this.requestCount;
      this._averageDataPreparingTime = Math.round(this.totalRequestsDataPreparingTime / this.requestCount);
      this._averageProcessingTime = Math.round(this.totalRequestsProcessingTime / this.requestCount);
      this._averageOutputProcessingTime = Math.round(this.totalRequestsOutputProcessingTime / this.requestCount);
    }
    if (this.tickRPSListener) {
      this.tickRPSListener({
        averageDataPreparingTime: this._averageDataPreparingTime,
        averageProcessingTime: this._averageProcessingTime,
        averageOutputProcessingTime: this._averageOutputProcessingTime,
        rps: this.lastRPS,
      });
    }
    this.requestCount = 0;
    this.totalRequestsDataPreparingTime = 0;
    this.totalRequestsProcessingTime = 0;
    this.totalRequestsOutputProcessingTime = 0;
  }

  private startTick() {
    this.isBusy = true;
  }

  private stopTick() {
    this.isBusy = false;
  }
}