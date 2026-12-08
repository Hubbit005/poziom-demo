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
 * The film is one continuous shot. Its three stations, in film seconds:
 * - INSTAL 5.0 s (frame 121): pipes in the walls and the WC frame, no tiles yet;
 * - TILES 7.5 s (frame 181): most walls tiled, no fittings yet;
 * - END (frame 289, the last): the finished bathroom.
 * Times set by the client brief (08.12.2026), not read off the frames.
 */

export const INSTAL = 5.0;
export const TILES = 7.5;
export const END = DURATION;
/** Every station of the tour, in film seconds. */
export const STATIONS = [INSTAL, TILES, END] as const;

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
 * on portrait phones. Carried over from the previous film's matching scenes
 * (stripped wall, pipework, tiled wall, mirror and shower); not yet checked
 * against the new frames.
 */
export const FOCAL: [t: number, x: number, y: number][] = [
  [0, 0.5, 0.48],
  [INSTAL, 0.47, 0.58],
  [TILES, 0.5, 0.52],
  [END, 0.58, 0.44],
];

/**
 * The stage cards on the rail: which stage is lit at film second `t`. Each
 * card switches at the midpoint between two stations, so it is on screen
 * for the whole run-up to its own scene and while the film rests there.
 */
export const CARDS: [from: number, stage: number][] = [
  [0, 0],
  [(INSTAL + TILES) / 2, 1],
  [(TILES + END) / 2, 2],
];

export const cardAt = (t: number) => CARDS.reduce((k, [from, stage]) => (t >= from ? stage : k), 0);

export function focalAt(t: number): [number, number] {
  let i = 0;
  while (i < FOCAL.length - 2 && t > FOCAL[i + 1][0]) i++;
  const [t0, x0, y0] = FOCAL[i];
  const [t1, x1, y1] = FOCAL[i + 1];
  const k = clamp((t - t0) / (t1 - t0));
  return [x0 + (x1 - x0) * k, y0 + (y1 - y0) * k];
}
