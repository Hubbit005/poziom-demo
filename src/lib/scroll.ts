import Lenis from 'lenis';

/**
 * One rAF loop for the whole page. Lenis advances first, then every
 * scroll-driven component reads its own rect and writes styles directly —
 * nothing here goes through React state, so scrolling never re-renders.
 */

type Tick = (time: number) => void;

const subscribers = new Set<Tick>();
const drivers = new Set<Tick>();
let lenis: Lenis | null = null;

export function startScroll(reducedMotion: boolean): () => void {
  if (!reducedMotion) {
    lenis = new Lenis({lerp: 0.09, smoothWheel: true, wheelMultiplier: 0.9});
  }

  let raf = 0;
  const loop = (time: number) => {
    lenis?.raf(time);
    // Drivers (the tour) set the scroll position before anything reads it.
    drivers.forEach((fn) => fn(time));
    subscribers.forEach((fn) => fn(time));
    raf = requestAnimationFrame(loop);
  };
  raf = requestAnimationFrame(loop);

  return () => {
    cancelAnimationFrame(raf);
    lenis?.destroy();
    lenis = null;
  };
}

export function onFrame(fn: Tick): () => void {
  subscribers.add(fn);
  return () => {
    subscribers.delete(fn);
  };
}

/** Like `onFrame`, but runs before every `onFrame` subscriber in the same frame. */
export function onBeforeFrame(fn: Tick): () => void {
  drivers.add(fn);
  return () => {
    drivers.delete(fn);
  };
}

/**
 * Anything that wants to know when the user takes the page over (a nav link,
 * a stage link) — the autoplay tour listens here so it can stand down.
 */
const takeoverListeners = new Set<() => void>();

export function onTakeover(fn: () => void): () => void {
  takeoverListeners.add(fn);
  return () => {
    takeoverListeners.delete(fn);
  };
}

/** Smooth-scrolls to an in-page hash like `#services`, or to the top for `#top`. */
export function scrollToHash(hash: string, {onComplete}: {onComplete?: () => void} = {}) {
  const target = hash === '#top' ? 0 : document.querySelector<HTMLElement>(hash);
  if (target === null) return;
  takeoverListeners.forEach((fn) => fn());
  if (lenis) {
    lenis.scrollTo(target, {duration: 1.6, onComplete: () => onComplete?.()});
  } else {
    if (typeof target === 'number') window.scrollTo({top: target});
    else target.scrollIntoView();
    onComplete?.();
  }
  history.replaceState(null, '', hash === '#top' ? ' ' : hash);
}

/** Jumps (or glides) to an absolute scroll position — used by drag controls. */
export function scrollToY(y: number, immediate = true) {
  if (lenis) lenis.scrollTo(y, {immediate, duration: immediate ? 0 : 1.6});
  else window.scrollTo({top: y, behavior: immediate ? 'instant' : 'smooth'});
}

/**
 * Puts the page at `y` on the spot, through Lenis so its own position stays
 * in step (a wheel that follows carries on from here). Returns the position
 * the page actually ended up at.
 */
export function setScrollNow(y: number): number {
  if (lenis) lenis.scrollTo(y, {immediate: true, force: true});
  else window.scrollTo({top: y, behavior: 'instant'});
  return window.scrollY;
}

/** True when the page scrolls through Lenis (off under reduced motion). */
export const hasSmoothScroll = () => !!lenis;
