import {useSyncExternalStore} from 'react';
import {framesSettled, onFramesSettled} from './frames';
import {clamp, smoothstep} from './math';
import {hasSmoothScroll, onBeforeFrame, onTakeover, setScrollNow} from './scroll';
import {END, OUTRO_IN, REMAP, U_FILM_START} from './timeline';

/**
 * "Przeprowadź remont": the whole renovation as one time-lapse, no stops.
 *
 * The tour runs on its own clock, `progress` (0 → 1), which advances by
 * `dt × rate / RUN_SECONDS` each frame (`rate` is 1, or 2 while the user
 * holds the film). Progress maps to film time, film time maps back to a
 * scroll position through the inverse of `REMAP`, and the page is put there
 * on the one Lenis instance. Driving film time rather than scroll speed
 * skips the stretches where the page scrolls but the film stands still.
 *
 * Time split at 1×:
 * - HERO_S: the hero type blurs away (u 0 → U_FILM_START);
 * - FILM_S: the film runs 0 → END, linear with a short ease in and out;
 * - OUTRO_S: the outro line rises (OUTRO_IN). Then it stops for good.
 *
 * Holding the film (mouse button, a finger, or Shift) plays at 2×; a short
 * click or tap pauses and resumes. Wheel, swipe, scroll keys, a scrollbar
 * drag, or a click on any link or button ends the tour on the spot; the page
 * stays where it is.
 */

export type AutoplayStatus = 'off' | 'loading' | 'playing' | 'paused';

const HERO_S = 0.4;
const FILM_S = 8.4;
const OUTRO_S = 0.7;
const RUN_SECONDS = HERO_S + FILM_S + OUTRO_S;
/** Ease into and out of the film's steady speed. */
const EASE_IN_S = 0.3;
const EASE_OUT_S = 0.5;
/** Steady film speed (film seconds per tour second at 1×), ≈ 1.9×. */
const FILM_SPEED = END / (FILM_S - EASE_IN_S / 2 - EASE_OUT_S / 2);

const FAST = 2;
/** A press longer than this is a hold (2×); shorter is a click (pause). */
const HOLD_MS = 180;
/** Seconds for `rate` to travel 1 → 2 or back. */
const RATE_SECONDS = 0.15;
/** A finger that moves further than this is a swipe, not a hold. */
const SWIPE_PX = 10;

// ---- state --------------------------------------------------------------------

let status: AutoplayStatus = 'off';
const listeners = new Set<() => void>();
const set = (s: AutoplayStatus) => {
  status = s;
  document.documentElement.toggleAttribute('data-autoplay', s === 'playing' || s === 'paused');
  if (s !== 'playing') setFast(false);
  listeners.forEach((l) => l());
};

let progress = 0;
let rate = 1;
let fastHeld = false;
let shiftHeld = false;
let lastY = -1;
let last = 0;
let unbind: (() => void) | null = null;
let offFrame: (() => void) | null = null;
let offSettled: (() => void) | null = null;
let pulseTimer = 0;

type TourFrame = {progress: number; filmTime: number; rate: number};
const frameListeners = new Set<(f: TourFrame) => void>();

/** For the tour's own UI: progress bar, day counter. Called every frame while it runs. */
export function onTourFrame(fn: (f: TourFrame) => void): () => void {
  frameListeners.add(fn);
  return () => {
    frameListeners.delete(fn);
  };
}

/** True while the tour drives the page (playing or paused). */
export const isTouring = () => status === 'playing' || status === 'paused';

const setFast = (on: boolean) => {
  document.documentElement.toggleAttribute('data-fast', on && status === 'playing');
};
const targetRate = () => (status === 'playing' && (fastHeld || shiftHeld) ? FAST : 1);

// ---- clock → film time → scroll ----------------------------------------------

/** Film seconds after `s` seconds of the film stretch (trapezoid velocity). */
function filmTime(s: number): number {
  if (s <= 0) return 0;
  if (s >= FILM_S) return END;
  if (s < EASE_IN_S) return (FILM_SPEED * s * s) / (2 * EASE_IN_S);
  const tail = FILM_S - s;
  if (tail < EASE_OUT_S) return END - (FILM_SPEED * tail * tail) / (2 * EASE_OUT_S);
  return FILM_SPEED * (s - EASE_IN_S / 2);
}

/** Scroll progress through the film section, and film time, for tour progress `p`. */
function place(p: number): {u: number; t: number} {
  const s = p * RUN_SECONDS;
  if (s < HERO_S) return {u: U_FILM_START * smoothstep(s / HERO_S), t: 0};
  if (s < HERO_S + FILM_S) {
    const t = filmTime(s - HERO_S);
    return {u: Math.max(U_FILM_START, REMAP.inverse(t)), t};
  }
  const k = clamp((s - HERO_S - FILM_S) / OUTRO_S);
  const e = 1 - Math.pow(1 - k, 3);
  return {u: OUTRO_IN[0] + (OUTRO_IN[1] - OUTRO_IN[0]) * e, t: END};
}

function filmY(u: number): number | null {
  const film = document.getElementById('film');
  if (!film) return null;
  const top = film.getBoundingClientRect().top + window.scrollY;
  const span = film.offsetHeight - window.innerHeight;
  return Math.round(top + span * u);
}

function frame(now: number) {
  const dt = Math.min(0.1, Math.max(0, (now - last) / 1000));
  last = now;
  if (status !== 'playing' && status !== 'paused') return;

  // Anything else that moved the page (a scrollbar drag) takes it over.
  if (lastY >= 0 && Math.abs(window.scrollY - lastY) > 3) return stop();

  const goal = targetRate();
  const step = dt / RATE_SECONDS;
  rate = Math.abs(goal - rate) <= step ? goal : rate + Math.sign(goal - rate) * step;

  if (status === 'playing') progress = Math.min(1, progress + (dt * rate) / RUN_SECONDS);
  const {u, t} = place(progress);
  const y = filmY(u);
  if (y === null) return stop();
  lastY = setScrollNow(y);
  frameListeners.forEach((fn) => fn({progress, filmTime: t, rate}));

  if (progress >= 1) finish();
}

/** Ends on the outro line and nudges the quote button once. */
function finish() {
  stop();
  const root = document.documentElement;
  root.removeAttribute('data-pulse');
  void root.offsetWidth; // restart the animation if it is still running
  root.setAttribute('data-pulse', '');
  window.clearTimeout(pulseTimer);
  pulseTimer = window.setTimeout(() => root.removeAttribute('data-pulse'), 1400);
}

function begin() {
  offSettled?.();
  offSettled = null;
  progress = 0;
  rate = 1;
  lastY = -1;
  last = performance.now();
  const y = filmY(0);
  if (y === null) return stop();
  lastY = setScrollNow(y);
  set('playing');
  offFrame = onBeforeFrame(frame);
}

// ---- input ----------------------------------------------------------------------

const SCROLL_KEYS = new Set(['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End', ' ', 'Spacebar', 'Escape']);
const INTERACTIVE = 'a, button, input, select, textarea, label, summary, [role="button"]';
const inUi = (t: EventTarget | null) => t instanceof Element && !!t.closest('[data-autoplay-ui]');
const isControl = (t: EventTarget | null) => t instanceof Element && !!t.closest(INTERACTIVE);
const inFilm = (t: EventTarget | null) =>
  t instanceof Element && !!t.closest('#film') && !isControl(t) && !inUi(t);
const isField = (t: EventTarget | null) =>
  t instanceof HTMLElement && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT|BUTTON|A)$/.test(t.tagName));

function bind() {
  const interrupt = () => stop();

  // One press on the film at a time: a hold plays at 2×, a click pauses.
  let press: {id: number; x: number; y: number; timer: number; held: boolean} | null = null;
  const release = () => {
    if (!press) return;
    window.clearTimeout(press.timer);
    press = null;
    fastHeld = false;
    setFast(shiftHeld);
  };

  const onPointerDown = (e: PointerEvent) => {
    if (inUi(e.target)) return;
    // A link or button does its job; the tour stands down first.
    if (isControl(e.target)) return interrupt();
    if (!inFilm(e.target) || !isTouring()) return;
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    release();
    const p = {id: e.pointerId, x: e.clientX, y: e.clientY, timer: 0, held: false};
    p.timer = window.setTimeout(() => {
      p.held = true;
      if (status !== 'playing') return;
      fastHeld = true;
      setFast(true);
    }, HOLD_MS);
    press = p;
  };
  const onPointerUp = (e: PointerEvent) => {
    if (!press || e.pointerId !== press.id) return;
    const click = !press.held;
    release();
    if (click) toggle();
  };
  const onPointerMove = (e: PointerEvent) => {
    if (!press || e.pointerId !== press.id || e.pointerType === 'mouse') return;
    if (Math.hypot(e.clientX - press.x, e.clientY - press.y) > SWIPE_PX) release();
  };
  const onBlur = () => {
    release();
    shiftHeld = false;
    setFast(false);
  };

  // A swipe always takes over, wherever it started.
  let touchX = 0;
  let touchY = 0;
  const onTouchStart = (e: TouchEvent) => {
    touchX = e.touches[0]?.clientX ?? 0;
    touchY = e.touches[0]?.clientY ?? 0;
  };
  const onTouchMove = (e: TouchEvent) => {
    const t = e.touches[0];
    if (t && Math.hypot(t.clientX - touchX, t.clientY - touchY) > SWIPE_PX && !inUi(e.target)) interrupt();
  };

  // Holding the film must not select text, drag the frame or open a menu.
  const onMouseDown = (e: MouseEvent) => {
    if (isTouring() && inFilm(e.target)) e.preventDefault();
  };
  const onContextMenu = (e: MouseEvent) => {
    if (isTouring() && inFilm(e.target)) e.preventDefault();
  };

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === 'Shift') {
      if (!e.repeat && status === 'playing') {
        shiftHeld = true;
        setFast(true);
      }
      return;
    }
    if (!SCROLL_KEYS.has(e.key) || e.metaKey || e.ctrlKey || e.altKey) return;
    // Space on a focused button presses it (pause/resume), it does not scroll.
    if ((e.key === ' ' || e.key === 'Spacebar') && isField(e.target)) return;
    interrupt();
  };
  const onKeyUp = (e: KeyboardEvent) => {
    if (e.key !== 'Shift') return;
    shiftHeld = false;
    setFast(fastHeld);
  };

  // Capture phase: this runs before Lenis reads the same wheel, so Lenis
  // picks the gesture up from the current position.
  const passive = {capture: true, passive: true} as const;
  const active = {capture: true, passive: false} as const;
  const root = document.documentElement;
  window.addEventListener('wheel', interrupt, passive);
  window.addEventListener('touchstart', onTouchStart, passive);
  window.addEventListener('touchmove', onTouchMove, passive);
  window.addEventListener('pointerdown', onPointerDown, passive);
  window.addEventListener('pointerup', onPointerUp, passive);
  window.addEventListener('pointercancel', release, passive);
  window.addEventListener('pointermove', onPointerMove, passive);
  window.addEventListener('mousedown', onMouseDown, active);
  window.addEventListener('contextmenu', onContextMenu, active);
  window.addEventListener('keydown', onKeyDown, {capture: true});
  window.addEventListener('keyup', onKeyUp, {capture: true});
  window.addEventListener('blur', onBlur);
  root.addEventListener('mouseleave', release);
  const offTakeover = onTakeover(interrupt);
  return () => {
    release();
    shiftHeld = false;
    window.removeEventListener('wheel', interrupt, passive);
    window.removeEventListener('touchstart', onTouchStart, passive);
    window.removeEventListener('touchmove', onTouchMove, passive);
    window.removeEventListener('pointerdown', onPointerDown, passive);
    window.removeEventListener('pointerup', onPointerUp, passive);
    window.removeEventListener('pointercancel', release, passive);
    window.removeEventListener('pointermove', onPointerMove, passive);
    window.removeEventListener('mousedown', onMouseDown, active);
    window.removeEventListener('contextmenu', onContextMenu, active);
    window.removeEventListener('keydown', onKeyDown, {capture: true});
    window.removeEventListener('keyup', onKeyUp, {capture: true});
    window.removeEventListener('blur', onBlur);
    root.removeEventListener('mouseleave', release);
    offTakeover();
  };
}

// ---- public API ---------------------------------------------------------------

/**
 * Starts the tour from the top of the film, wherever the page is. Until every
 * frame is in memory it waits in `loading` and starts on its own.
 */
export function start() {
  if (status === 'loading') return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !hasSmoothScroll()) {
    stop();
    document.getElementById('realizacja')?.scrollIntoView({behavior: 'instant', block: 'start'});
    return;
  }
  if (!document.getElementById('film')) return;
  stop();
  unbind = bind();
  if (framesSettled()) return begin();
  set('loading');
  offSettled = onFramesSettled(begin);
}

export function pause() {
  if (status !== 'playing') return;
  fastHeld = false;
  shiftHeld = false;
  rate = 1;
  set('paused');
}

export function resume() {
  if (status !== 'paused') return;
  last = performance.now();
  set('playing');
}

function toggle() {
  if (status === 'playing') pause();
  else resume();
}

export function stop() {
  if (status === 'off' && !unbind) return;
  offFrame?.();
  offFrame = null;
  offSettled?.();
  offSettled = null;
  unbind?.();
  unbind = null;
  fastHeld = false;
  shiftHeld = false;
  lastY = -1;
  set('off');
}

const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => {
    listeners.delete(l);
  };
};

export const useAutoplay = () => useSyncExternalStore(subscribe, () => status);
