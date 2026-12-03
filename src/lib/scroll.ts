import Lenis from 'lenis';

/**
 * One rAF loop for the whole page. Lenis advances first, then every
 * scroll-driven component reads its own rect and writes styles directly —
 * nothing here goes through React state, so scrolling never re-renders.
 */

type Tick = (time: number) => void;

const subscribers = new Set<Tick>();
let lenis: Lenis | null = null;

export function startScroll(reducedMotion: boolean): () => void {
  if (!reducedMotion) {
    lenis = new Lenis({lerp: 0.09, smoothWheel: true, wheelMultiplier: 0.9});
  }

  let raf = 0;
  const loop = (time: number) => {
    lenis?.raf(time);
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
  stopAutoScroll();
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

// ---- auto scroll ----------------------------------------------------------

let settleAuto: ((completed: boolean) => void) | null = null;

const settle = (completed: boolean) => {
  const fn = settleAuto;
  settleAuto = null;
  fn?.(completed);
};

/**
 * Glides to `y` on the page's one Lenis instance over `duration` seconds.
 * Resolves `true` when it arrives, `false` if it was stopped on the way
 * (`stopAutoScroll`, or another auto scroll taking over). Without Lenis
 * (reduced motion) it jumps and resolves at once.
 */
export function autoScrollTo(
  y: number,
  {duration, easing}: {duration: number; easing?: (t: number) => number},
): Promise<boolean> {
  settle(false);
  return new Promise((resolve) => {
    settleAuto = resolve;
    if (!lenis) {
      window.scrollTo({top: y, behavior: 'instant'});
      settle(true);
      return;
    }
    lenis.scrollTo(y, {duration, easing, force: true, onComplete: () => settle(true)});
  });
}

/**
 * Stops a running auto scroll where it is. Lenis is synced to the current
 * position, so a wheel or key that follows carries on from here — no jump.
 */
export function stopAutoScroll() {
  if (!settleAuto) return;
  lenis?.reset();
  settle(false);
}
