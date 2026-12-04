import {createRemap, type Beat} from './timeRemap';
import {DURATION, FPS} from './frames';
import {clamp} from './math';

/**
 * The whole page is one camera move through a single bathroom renovation:
 * raw room → installations → large-format tiles → finished bathroom. The
 * film runs evenly with the scroll the whole way through; it rests only on
 * the hero (while its type fades) and at the end (finished room, outro).
 * `u` is scroll progress through the pinned stage.
 *
 * Film seconds, measured on the joined 24 fps sequence: 0–T1 raw room →
 * installations, T1–T2 installations → tiles, T2–END tiles → finished room.
 */

/** Last frame of shot 01: frame 123 of the 24 fps sequence (shot 02 starts at 124, source join 129/25 s). */
export const T1 = 123 / FPS;
/** Last frame of shot 02: frame 247 of the 24 fps sequence (shot 03 starts at 248, source join 258/25 s). */
export const T2 = 247 / FPS;
export const END = DURATION;

/** Film moves from U_FILM_START to U_DONE; EASE is the short run-up and stop at either end. */
const FILM_A = 0.06;
const FILM_B = 0.9;
const EASE = 0.04;
/** Film seconds covered by each ease: half the steady speed over EASE. */
const EASE_T = (END * EASE) / 2 / (FILM_B - FILM_A - EASE);

export const BEATS: Beat[] = [
  [0, 0],
  [FILM_A, 0], // hero holds while its type fades away
  [FILM_A + EASE, EASE_T], // run-up, then one even speed
  [FILM_B - EASE, END - EASE_T], // …through the whole renovation
  [FILM_B, END], // finished bathroom
  [1, END], // hold: the outro
];

export const REMAP = createRemap(BEATS, DURATION);

/** Scroll progress where the film starts moving (the end of the hero hold). */
export const U_FILM_START = BEATS.reduce((u, b) => (b[1] <= 0 ? b[0] : u), 0);
/** Scroll progress where the film first reaches END: the renovation is finished. */
export const U_DONE = BEATS.find((b) => b[1] >= END)![0];

/** Hero copy out, outro copy in. */
export const HERO_OUT: [number, number] = [0.006, 0.07];
export const OUTRO_IN: [number, number] = [0.92, 0.97];

/**
 * Where the subject sits in the 16:9 frame (0–1) at each film second. The
 * cover crop and the lean-in at each stage centre on it, which matters most
 * on portrait phones. Read off the frames at each shot's end:
 * - 0: the stripped back wall;
 * - T1: the new pipework between the WC frame and the shower riser, first tile row below;
 * - T2: the tiled wall with its levelling wedges;
 * - END: round LED mirror and the glass shower.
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
