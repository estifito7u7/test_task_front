import { AppEventMap } from "@/core/types/EventsTypes";

type EventName = keyof AppEventMap;
type EventHandler<T> = (payload: T) => void;

class EventBus {
  private events = new Map<string, Set<EventHandler<unknown>>>();

  on<K extends EventName>(event: K, handler: EventHandler<AppEventMap[K]>) {
    if (!this.events.has(event)) {
      this.events.set(event, new Set());
    }

    this.events.get(event)!.add(handler as EventHandler<unknown>);

    return () => {
      this.off(event, handler);
    };
  }

  off<K extends EventName>(event: K, handler: EventHandler<AppEventMap[K]>) {
    this.events
      .get(event)
      ?.delete(handler as unknown as EventHandler<unknown>);
  }

  emit<K extends EventName>(event: K, payload: AppEventMap[K]) {
    this.events.get(event)?.forEach((handler) => {
      (handler as EventHandler<AppEventMap[K]>)(payload);
    });
  }

  removeAllListeners() {
    this.events.clear();
  }

  removeEvent(event: EventName) {
    this.events.delete(event);
  }

  listenerCount(event: EventName) {
    return this.events.get(event)?.size || 0;
  }
}

export const eventBus = new EventBus();
