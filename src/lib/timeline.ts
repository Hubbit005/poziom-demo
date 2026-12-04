import {createRemap, type Beat} from './timeRemap';
import {DURATION, FPS} from './frames';
import {clamp, easeOutCubic, range} from './math';

/**
 * The whole page is one camera move through a single bathroom renovation:
 * raw room → installations (card 01) → large-format tiles (card 02) →
 * finished bathroom (card 03). No rewind at the end: the film stops on the
 * finished room and the light section rises over it. `u` is scroll progress
 * through the pinned stage.
 *
 * Film seconds, measured on the joined 24 fps sequence: 0–T1 raw room →
 * installations, T1–T2 installations → tiles, T2–END tiles → finished room.
 */

/** Last frame of shot 01: frame 123 of the 24 fps sequence (shot 02 starts at 124, source join 129/25 s). */
export const T1 = 123 / FPS;
/** Last frame of shot 02: frame 247 of the 24 fps sequence (shot 03 starts at 248, source join 258/25 s). */
export const T2 = 247 / FPS;
export const END = DURATION;

export const BEATS: Beat[] = [
  [0, 0],
  [0.06, 0], // hero holds while its type blurs away
  [0.24, T1], // raw room → installations
  [0.38, T1], // hold — card 01
  [0.52, T2], // installations → tiles
  [0.66, T2], // hold — card 02
  [0.8, END], // tiles → finished bathroom
  [0.93, END], // hold — card 03, then the outro
  [1, END],
];

export const REMAP = createRemap(BEATS, DURATION);

/** Scroll progress where the film starts moving (the end of the hero hold). */
export const U_FILM_START = BEATS.reduce((u, b) => (b[1] <= 0 ? b[0] : u), 0);
/** Scroll progress where the film first reaches END: the renovation is finished. */
export const U_DONE = BEATS.find((b) => b[1] >= END)![0];

export type CardWindow = {inA: number; inB: number; outA: number; outB: number; side: 'left' | 'right'};

export const CARDS: CardWindow[] = [
  {inA: 0.25, inB: 0.285, outA: 0.35, outB: 0.378, side: 'left'},
  {inA: 0.53, inB: 0.565, outA: 0.63, outB: 0.658, side: 'right'},
  {inA: 0.81, inB: 0.845, outA: 0.88, outB: 0.905, side: 'left'},
];

/** 0 → 1 as the card slides in (eased out), 1 → 0 as it leaves (eased in). */
export function cardAmount(u: number, w: CardWindow): number {
  if (u <= w.inA || u >= w.outB) return 0;
  if (u < w.inB) return easeOutCubic(range(u, w.inA, w.inB));
  if (u <= w.outA) return 1;
  const t = range(u, w.outA, w.outB);
  return 1 - t * t * t;
}

/** How far through a card's hold we are (for the slow drift-in while it's open). */
export const holdAmount = (u: number, w: CardWindow) => clamp((u - w.inA) / (w.outB - w.inA));

/** Hero copy out, outro copy in. */
export const HERO_OUT: [number, number] = [0.006, 0.07];
export const OUTRO_IN: [number, number] = [0.92, 0.97];

/**
 * Where the subject sits in the 16:9 frame (0–1) at each film second. The
 * cover crop and the lean-in at each stage centre on it, which matters most
 * on portrait phones. The stage windows stay clear of it. Read off the hold frames:
 * - 0: the stripped back wall;
 * - T1: the new pipework between the WC frame and the shower riser, first tile row below;
 * - T2: the tiled wall with its levelling wedges, card on the right;
 * - END: round LED mirror and the glass shower, card on the left.
 */
export const FOCAL: [t: number, x: number, y: number][] = [
  [0, 0.5, 0.48],
  [T1, 0.47, 0.58],
  [T2, 0.5, 0.52],
  [END, 0.58, 0.44],
];

export function focalAt(t: number): [number, number] {
  let i = 0;
  while (i < FOCAL.length - 2 && t > FOCAL[i + 1][0]) i++;
  const [t0, x0, y0] = FOCAL[i];
  const [t1, x1, y1] = FOCAL[i + 1];
  const k = clamp((t - t0) / (t1 - t0));
  return [x0 + (x1 - x0) * k, y0 + (y1 - y0) * k];
}
