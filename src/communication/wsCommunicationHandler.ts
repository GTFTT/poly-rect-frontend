import {io, Socket} from "socket.io-client";
import {AIRectServerInputsI, AIRectServerOutputsI, GlobalServerSettingsI} from "./communicationInterfaces.ts";

class WsCommunicationHandler {
  private socket: Socket | null = null;
  private pendingTicks: Map<number, (value: (AIRectServerOutputsI | PromiseLike<AIRectServerOutputsI>)) => void> = new Map();
  private isConnected: boolean = false;

  /**
   * Waits until the WebSocket connection is established. The reason why I implemented it this way is that
   * connection cannot be established when I wrap it around promise.
   */
  public async waitUntilConnectionEstablished(): Promise<void> {
    return new Promise((resolve, reject) => {
      if (this.isConnected && this.socket) {
        resolve();
        return;
      }
      const interval = setInterval(() => {
        if (this.isConnected && this.socket) {
          clearInterval(interval);
          resolve();
        }
      }, 50);
      setTimeout(() => {
        clearInterval(interval);
        reject(new Error('Connection timeout'));
      }, 5000);
    });
  }

  public establishConnection() {
    if (this.socket) {
      console.warn('WebSocket connection already established');
      return;
    }
    this.socket = io("http://localhost:5000");
    this.socket.on('connect', () => {
      console.log('WebSocket connection established');
      this.isConnected = true;
    });
    this.socket.on('disconnect', () => {
      console.log('WebSocket connection closed');
      this.socket = null;
      this.isConnected = false;
    });
    this.socket.on('error', (error) => {
      console.error('WebSocket error:', error);
    });
    this.attachDefaultListeners()
  }

  public attachDefaultListeners() {
    if (!this.socket) {
      console.error('WebSocket connection not established');
      return;
    }
    this.socket.on('tick_response', (data: AIRectServerOutputsI) => {
      const resolve = this.pendingTicks.get(data.package_id);
      if (!resolve) {
        console.error(`No pending tick found for package_id: ${data.package_id}`);
        return;
      }
      this.pendingTicks.delete(data.package_id);
      resolve(data);
    })
  }

  public sendSettings(settings: Partial<GlobalServerSettingsI>) {
    if (!this.socket) {
      console.error('WebSocket connection not established');
      return;
    }
    this.socket.emit('global_server_settings', settings);
  }

  public sendStartNewEpoch() {
    if (!this.socket) {
      console.error('WebSocket connection not established');
      return;
    }
    this.socket.emit('start_new_epoch');
  }

  public sendDebugRequest() {
    if (!this.socket) {
      console.error('WebSocket connection not established');
      return;
    }
    this.socket.emit('debug');
  }

  public sendTickRequest(inputs: AIRectServerInputsI) {
    if (!this.socket) {
      console.error('WebSocket connection not established');
      return;
    }
    this.socket.emit('tick', inputs);
  }

  public makeTick(inputs: AIRectServerInputsI): Promise<AIRectServerOutputsI> {
    return new Promise((resolve, reject) => {
      if (!this.socket) {
        reject(new Error('WebSocket connection not established'));
        return;
      }
      this.socket.emit('tick', inputs);
      this.pendingTicks.set(inputs.package_id, resolve);

      setTimeout(() => {
        if (this.pendingTicks.has(inputs.package_id)) {
          this.pendingTicks.delete(inputs.package_id);
          reject(new Error(`Tick request timed out for package_id: ${inputs.package_id}`));
        }
      }, 1000)
    })
  }

  public closeConnection() {
    if (!this.socket) {
      console.warn('WebSocket connection not established');
      return;
    }
    this.socket.removeAllListeners()
    this.socket.disconnect();
    this.socket = null;
  }
}

export const wsCommunicationHandler = new WsCommunicationHandler();