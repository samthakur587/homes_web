type Listener = (velocity: number) => void;

const listeners = new Set<Listener>();

export function onVelocity(listener: Listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function emitVelocity(velocity: number) {
  listeners.forEach((listener) => listener(velocity));
}

type ScrollLock = {
  stop: () => void;
  start: () => void;
};

let scroller: ScrollLock | null = null;

export function setScroller(next: ScrollLock | null) {
  scroller = next;
}

export function stopScroll() {
  scroller?.stop();
}

export function startScroll() {
  scroller?.start();
}
