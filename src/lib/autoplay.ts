import {useSyncExternalStore} from 'react';
import {autoScrollTo, onTakeover, stopAutoScroll} from './scroll';
import {CARDS, OUTRO_IN} from './timeline';

/**
 * "Zobacz remont": the page scrolls itself through the film, station by
 * station. It drives the same Lenis instance as the user, so the film plays
 * exactly as it does under the wheel.
 *
 * - Between stations the scroll runs at one steady speed (the whole run,
 *   holds excluded, takes about RUN_SECONDS from the top of the film).
 * - At each station (the middle of a card's hold window) it waits.
 * - It ends on the outro line and goes no further.
 * - Any wheel, touch, scroll key, scrollbar drag or click elsewhere ends it
 *   on the spot; the page stays where it is.
 */

export type AutoplayStatus = 'off' | 'playing' | 'paused';

const RUN_SECONDS = 19;
const HOLD_MS = {desktop: 3500, phone: 4000};
/** Share of each run spent easing in and out of a station (the rest is constant speed). */
const RAMP_SECONDS = 0.7;

type Stop = {y: number; hold: number};

let status: AutoplayStatus = 'off';
const listeners = new Set<() => void>();
const set = (s: AutoplayStatus) => {
  status = s;
  document.documentElement.toggleAttribute('data-autoplay', s !== 'off');
  listeners.forEach((l) => l());
};

let plan: Stop[] = [];
let at = 0;
let phase: 'run' | 'hold' = 'run';
let speed = 1; // px per second
let holdLeft = 0;
let holdStarted = 0;
let holdTimer = 0;
let runId = 0;
let unbind: (() => void) | null = null;

/** Constant speed with short quadratic ramps at both ends (a trapezoid velocity profile). */
const trapezoid = (duration: number) => {
  const a = Math.min(0.45, RAMP_SECONDS / Math.max(duration, 1e-3));
  const k = 1 / (2 * a * (1 - a));
  return (t: number) => {
    if (t <= 0) return 0;
    if (t >= 1) return 1;
    if (t < a) return t * t * k;
    if (t > 1 - a) return 1 - (1 - t) * (1 - t) * k;
    return (t - a / 2) / (1 - a);
  };
};

function filmGeometry() {
  const film = document.getElementById('film');
  if (!film) return null;
  const top = film.getBoundingClientRect().top + window.scrollY;
  const span = film.offsetHeight - window.innerHeight;
  return (u: number) => Math.round(top + span * u);
}

function run() {
  if (at >= plan.length) return finish();
  phase = 'run';
  const id = ++runId;
  const target = plan[at].y;
  const duration = Math.max(0.8, Math.abs(target - window.scrollY) / speed);
  void autoScrollTo(target, {duration, easing: trapezoid(duration)}).then((arrived) => {
    if (id !== runId || !arrived || status !== 'playing') return;
    if (plan[at].hold <= 0) return finish();
    phase = 'hold';
    holdLeft = plan[at].hold;
    hold();
  });
}

function hold() {
  holdStarted = performance.now();
  window.clearTimeout(holdTimer);
  holdTimer = window.setTimeout(() => {
    at++;
    run();
  }, holdLeft);
}

function finish() {
  stop();
}

// ---- user takeover ---------------------------------------------------------

const SCROLL_KEYS = new Set(['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End', ' ', 'Spacebar', 'Escape']);
const inUi = (t: EventTarget | null) => t instanceof Element && !!t.closest('[data-autoplay-ui]');
/**
 * A stage window's link stops the tour itself. Stopping it on touchstart
 * would drop the phone window back to the call bar (the tour's controls go)
 * before the tap lands, and the tap would miss.
 */
const onStageLink = (t: EventTarget | null) => t instanceof Element && !!t.closest('.stage-window a');
const isField = (t: EventTarget | null) =>
  t instanceof HTMLElement && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT|BUTTON|A)$/.test(t.tagName));

function bind() {
  const interrupt = () => stop();
  const onPointer = (e: Event) => {
    if (!inUi(e.target) && !onStageLink(e.target)) interrupt();
  };
  let touchX = 0;
  let touchY = 0;
  const onTouchStart = (e: TouchEvent) => {
    touchX = e.touches[0]?.clientX ?? 0;
    touchY = e.touches[0]?.clientY ?? 0;
    onPointer(e);
  };
  // A swipe always takes over, wherever it started.
  const onTouchMove = (e: TouchEvent) => {
    const t = e.touches[0];
    if (t && Math.hypot(t.clientX - touchX, t.clientY - touchY) > 10 && !inUi(e.target)) interrupt();
  };
  const onKey = (e: KeyboardEvent) => {
    if (!SCROLL_KEYS.has(e.key) || e.metaKey || e.ctrlKey || e.altKey) return;
    // Space on a focused button presses it (pause/resume), it does not scroll.
    if ((e.key === ' ' || e.key === 'Spacebar') && isField(e.target)) return;
    interrupt();
  };
  // Capture phase: this runs before Lenis reads the same wheel, so Lenis
  // picks the gesture up from the current position.
  const opts = {capture: true, passive: true} as const;
  window.addEventListener('wheel', interrupt, opts);
  window.addEventListener('touchstart', onTouchStart, opts);
  window.addEventListener('touchmove', onTouchMove, opts);
  window.addEventListener('pointerdown', onPointer, opts);
  window.addEventListener('keydown', onKey, {capture: true});
  const offTakeover = onTakeover(interrupt);
  return () => {
    window.removeEventListener('wheel', interrupt, opts);
    window.removeEventListener('touchstart', onTouchStart, opts);
    window.removeEventListener('touchmove', onTouchMove, opts);
    window.removeEventListener('pointerdown', onPointer, opts);
    window.removeEventListener('keydown', onKey, {capture: true});
    offTakeover();
  };
}

// ---- public API ---------------------------------------------------------------

export function start() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    stop();
    document.getElementById('realizacja')?.scrollIntoView({behavior: 'instant', block: 'start'});
    return;
  }
  const y = filmGeometry();
  if (!y) return;
  stop();

  const phone = window.innerWidth < 768;
  const holdMs = phone ? HOLD_MS.phone : HOLD_MS.desktop;
  const now = window.scrollY;
  const stations: Stop[] = CARDS.map((w) => ({y: y((w.inB + w.outA) / 2), hold: holdMs}));
  const end: Stop = {y: y(OUTRO_IN[1]), hold: 0};
  plan = [...stations, end].filter((s) => s.y > now + 4);
  if (!plan.length) return;

  speed = Math.max(1, (end.y - y(0)) / RUN_SECONDS);
  at = 0;
  unbind = bind();
  set('playing');
  run();
}

export function pause() {
  if (status !== 'playing') return;
  set('paused');
  if (phase === 'run') {
    runId++;
    stopAutoScroll();
  } else {
    window.clearTimeout(holdTimer);
    holdLeft = Math.max(0, holdLeft - (performance.now() - holdStarted));
  }
}

export function resume() {
  if (status !== 'paused') return;
  set('playing');
  if (phase === 'run') run();
  else hold();
}

export function stop() {
  if (status === 'off' && !unbind) return;
  runId++;
  window.clearTimeout(holdTimer);
  stopAutoScroll();
  unbind?.();
  unbind = null;
  plan = [];
  set('off');
}

const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => {
    listeners.delete(l);
  };
};

export const useAutoplay = () => useSyncExternalStore(subscribe, () => status);
