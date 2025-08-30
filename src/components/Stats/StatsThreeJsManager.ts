export type StatsThreeJsManagerCallback = (statsDomElement: HTMLDivElement | null) => void;

class StatsThreeJsManager {
  private statsDomElement: HTMLDivElement | null = null;
  private subscribers: Array<StatsThreeJsManagerCallback> = [];

  public setStatsDomElement(statsDomElement: HTMLDivElement) {
    this.statsDomElement = statsDomElement;

    // Apply styles to the statsDomElement
    this.statsDomElement.style.position = 'static';
    this.statsDomElement.style.width = '100%';
    this.statsDomElement.style.height = '100%';
    this.statsDomElement.style.display = 'block';
    this.statsDomElement.style.display = 'flex'
    this.statsDomElement.style.justifyContent = 'center';

    this.subscribers.forEach(subscriber => {
      try {
        subscriber(this.statsDomElement)
      } catch (e) {
        console.error('Error in StatsThreeJsManager.subscribe', e)
      }
    });
  }

  public subscribe(callback: StatsThreeJsManagerCallback) {
    this.subscribers.push(callback);

    try {
      callback(this.statsDomElement)
    } catch (e) {
      console.error('Error in StatsThreeJsManager.subscribe', e);
    }

    return () => {
      this.unsubscribe(callback)
    }
  }

  public unsubscribe(callback: StatsThreeJsManagerCallback) {
    this.subscribers = this.subscribers.filter(subscriber => subscriber !== callback);
  }
}

export const statsThreeJsManagerSingleton = new StatsThreeJsManager();