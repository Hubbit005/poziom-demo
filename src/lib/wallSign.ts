/**
 * The hero headline painted on the raw plaster of the hero frame: three lines
 * of Syncopate, built once per layout as two bitmaps. `paint` is dark graphite
 * on the letters' own crisp shapes, thinner in irregular patches so the wall
 * shows through. Wear only lowers the paint's opacity, never cuts into a
 * letter: baselines and edges stay geometrically straight; the Stage multiplies it onto the
 * frame and lays the frame's own relief back over it in `overlay`. `stripe` is
 * the level-yellow band of paint under the last word, drawn normally (yellow
 * would vanish in `multiply`) with the same soft edge and a lighter wear.
 */

export const SIGN_FONT = '"Syncopate", ui-sans-serif, system-ui, sans-serif';
export const SIGN_WEIGHT = 700;
/** Line height, in em. */
export const SIGN_LH = 1.2;
const PAINT: [number, number, number] = [0x26, 0x23, 0x1f];
const LEVEL: [number, number, number] = [0xf5, 0xc4, 0x00];
/** Share of the painted area worn thin (letters, stripe). */
const WEAR = 0.18;
const STRIPE_WEAR = 0.1;
/** Underline: gap under the baseline and thickness, in em. */
const UL_GAP = 0.1;
const UL_H = 0.2;

const NOISE = 256;
let noise: Float32Array | null = null;

/** Tileable value noise, 0–1, a few octaves: soft blotches with some grit. */
function noiseTile(): Float32Array {
  if (noise) return noise;
  let seed = 7;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  const out = new Float32Array(NOISE * NOISE);
  let amp = 1;
  let total = 0;
  for (const period of [64, 32, 16, 8, 4]) {
    const cells = NOISE / period;
    const lattice = Array.from({length: cells * cells}, rand);
    const at = (cx: number, cy: number) => lattice[((cy + cells) % cells) * cells + ((cx + cells) % cells)];
    for (let y = 0; y < NOISE; y++) {
      const gy = y / period;
      const y0 = Math.floor(gy);
      const fy = gy - y0;
      const sy = fy * fy * (3 - 2 * fy);
      for (let x = 0; x < NOISE; x++) {
        const gx = x / period;
        const x0 = Math.floor(gx);
        const fx = gx - x0;
        const sx = fx * fx * (3 - 2 * fx);
        const a = at(x0, y0) + (at(x0 + 1, y0) - at(x0, y0)) * sx;
        const b = at(x0, y0 + 1) + (at(x0 + 1, y0 + 1) - at(x0, y0 + 1)) * sx;
        out[y * NOISE + x] += (a + (b - a) * sy) * amp;
      }
    }
    total += amp;
    amp *= 0.55;
  }
  for (let i = 0; i < out.length; i++) out[i] /= total;
  noise = out;
  return out;
}

/** Separable box blur of an alpha plane (one pass of radius r each way). */
function boxBlur(src: Float32Array, w: number, h: number, r: number): Float32Array {
  if (r < 1) return src.slice();
  const tmp = new Float32Array(src.length);
  const out = new Float32Array(src.length);
  const n = 2 * r + 1;
  for (let y = 0; y < h; y++) {
    let acc = 0;
    const row = y * w;
    for (let x = -r; x <= r; x++) acc += src[row + Math.min(w - 1, Math.max(0, x))];
    for (let x = 0; x < w; x++) {
      tmp[row + x] = acc / n;
      acc += src[row + Math.min(w - 1, x + r + 1)] - src[row + Math.max(0, x - r)];
    }
  }
  for (let x = 0; x < w; x++) {
    let acc = 0;
    for (let y = -r; y <= r; y++) acc += tmp[Math.min(h - 1, Math.max(0, y)) * w + x];
    for (let y = 0; y < h; y++) {
      out[y * w + x] = acc / n;
      acc += tmp[Math.min(h - 1, y + r + 1) * w + x] - tmp[Math.max(0, y - r) * w + x];
    }
  }
  return out;
}

const font = (px: number) => `${SIGN_WEIGHT} ${px}px ${SIGN_FONT}`;
const upper = (lines: readonly string[]) => lines.map((l) => l.toLocaleUpperCase('pl'));

export type SignMetrics = {
  /** Widest line per pixel of font size. */
  width: number;
  /** Height of all the line boxes per pixel of font size. */
  height: number;
  /** Cap height per pixel of font size. */
  cap: number;
};

export function measureSign(lines: readonly string[]): SignMetrics {
  const ctx = document.createElement('canvas').getContext('2d')!;
  ctx.font = font(100);
  const width = Math.max(...upper(lines).map((l) => ctx.measureText(l).width));
  const cap = ctx.measureText('H').actualBoundingBoxAscent || 72;
  return {width: width / 100, height: lines.length * SIGN_LH, cap: cap / 100};
}

export type SignBitmap = {
  paint: HTMLCanvasElement;
  stripe: HTMLCanvasElement;
  /** Bitmap origin is `pad` CSS px up and left of the text box's top-left corner. */
  pad: number;
};

/**
 * Pixels of the small separate marks (accents, the ogonek, comma, full stop),
 * found as connected shapes under `maxArea` px. They keep their paint: wear on
 * a mark that size erases it, and a Polish word without its accent is a typo.
 */
function smallMarks(a0: Float32Array, cw: number, ch: number, maxArea: number): Float32Array {
  const label = new Int32Array(cw * ch);
  const keep = new Float32Array(cw * ch);
  const stack = new Int32Array(cw * ch);
  const members: number[] = [];
  let next = 0;
  for (let s = 0; s < a0.length; s++) {
    if (a0[s] <= 0.5 || label[s]) continue;
    next++;
    members.length = 0;
    let top = 0;
    stack[top++] = s;
    label[s] = next;
    while (top) {
      const i = stack[--top];
      members.push(i);
      const x = i % cw;
      const nb = [x > 0 ? i - 1 : -1, x < cw - 1 ? i + 1 : -1, i - cw, i + cw];
      for (const j of nb) {
        if (j < 0 || j >= a0.length || label[j] || a0[j] <= 0.5) continue;
        label[j] = next;
        stack[top++] = j;
      }
    }
    if (members.length < maxArea) for (const i of members) keep[i] = 1;
  }
  return keep;
}

/**
 * Worn paint from a crisp alpha plane: the shape is the canvas's own
 * anti-aliased text, untouched; blotchy wear and uneven density only scale
 * its opacity (to no less than 1 − WORN_MAX).
 */
const WORN_MAX = 0.55;
function wear(a0: Float32Array, cw: number, ch: number, fontPx: number, dpr: number, share: number, seed: number): Float32Array {
  const soft = a0;
  // Small marks keep their paint, anti-aliased rim included.
  const size = fontPx * dpr;
  const marks = boxBlur(smallMarks(a0, cw, ch, 0.05 * size * size), cw, ch, Math.max(1, Math.round(1.5 * dpr)));

  // Blotchy noise plus grit, the same across the stroke (no edge term: wear
  // on the edges made them ragged). The noise is
  // scaled to the type, blotches under an em, so the wear looks the same at
  // any size and never takes a whole letter.
  // The cut-off is the (1 − share) quantile over the painted pixels, so the
  // worn share stays the same whatever the size.
  const tile = noiseTile();
  const scale = 64 / size; // noise pixel per bitmap pixel
  const score = new Float32Array(cw * ch);
  const density = new Float32Array(cw * ch);
  const inked: number[] = [];
  for (let y = 0; y < ch; y++) {
    const ny = Math.floor(y * scale) % NOISE;
    const gy = Math.floor(y * scale * 3.1 + 101) % NOISE;
    for (let x = 0; x < cw; x++) {
      const i = y * cw + x;
      if (soft[i] <= 0.01) continue;
      const nx = Math.floor(x * scale) % NOISE;
      const gx = Math.floor(x * scale * 3.1 + 37) % NOISE;
      seed = (seed * 1103515245 + 12345) >>> 0;
      const grit = tile[gy * NOISE + gx] * 0.7 + (seed / 4294967296) * 0.3;
      score[i] = marks[i] > 0.001 ? 0 : tile[ny * NOISE + nx] * 0.65 + grit * 0.35;
      // Paint lies a little uneven even where it holds.
      density[i] = 0.9 + 0.1 * (1 - tile[((ny + 128) % NOISE) * NOISE + ((nx + 64) % NOISE)]);
      if (a0[i] > 0.5) inked.push(score[i]);
    }
  }
  inked.sort((p, q) => p - q);
  const cut = inked.length ? inked[Math.floor(inked.length * (1 - share))] : 1;

  const out = new Float32Array(cw * ch);
  for (let i = 0; i < out.length; i++) {
    const a = soft[i];
    if (a <= 0.01) continue;
    const t = Math.min(1, Math.max(0, (score[i] - (cut - 0.035)) / 0.07));
    out[i] = a * (1 - WORN_MAX * t * t * (3 - 2 * t)) * density[i];
  }
  return out;
}

function toCanvas(alpha: Float32Array, cw: number, ch: number, rgb: [number, number, number]): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = cw;
  canvas.height = ch;
  const ctx = canvas.getContext('2d')!;
  const img = ctx.createImageData(cw, ch);
  const px = img.data;
  for (let i = 0; i < alpha.length; i++) {
    const o = i * 4;
    px[o] = rgb[0];
    px[o + 1] = rgb[1];
    px[o + 2] = rgb[2];
    px[o + 3] = Math.round(alpha[i] * 255);
  }
  ctx.putImageData(img, 0, 0);
  return canvas;
}

/**
 * Renders the worn paint for `lines` at a font size in CSS px, device ratio
 * `dpr`. The text box is the lines' boxes (SIGN_LH each), caps centred in
 * each; the bitmaps cover it plus `pad` on every side and the underline.
 */
export function renderSign(lines: readonly string[], fontPx: number, dpr: number): SignBitmap {
  const m = measureSign(lines);
  const text = upper(lines);
  const pad = Math.ceil(fontPx * 0.06) + 3;
  const lastBase = (lines.length - 1) * SIGN_LH + (SIGN_LH + m.cap) / 2;
  const bottom = Math.max(m.height, lastBase + UL_GAP + UL_H);
  const cw = Math.ceil((m.width * fontPx + pad * 2) * dpr);
  const ch = Math.ceil((bottom * fontPx + pad * 2) * dpr);

  // Crisp shapes, white on transparent: only the alpha is used.
  const scratch = document.createElement('canvas');
  scratch.width = cw;
  scratch.height = ch;
  const ctx = scratch.getContext('2d', {willReadFrequently: true})!;
  const size = fontPx * dpr;
  const x0 = pad * dpr;
  // Baselines on whole device pixels: straight, crisp rows of type.
  const baseAt = (i: number) => Math.round((pad + (i * SIGN_LH + (SIGN_LH + m.cap) / 2) * fontPx) * dpr);
  const alpha = () => {
    const px = ctx.getImageData(0, 0, cw, ch).data;
    const a = new Float32Array(cw * ch);
    for (let i = 0; i < a.length; i++) a[i] = px[i * 4 + 3] / 255;
    ctx.clearRect(0, 0, cw, ch);
    return a;
  };

  ctx.font = font(size);
  ctx.fillStyle = '#fff';
  ctx.textBaseline = 'alphabetic';
  text.forEach((line, i) => ctx.fillText(line, x0, baseAt(i)));
  const letters = alpha();

  // The underline spans the last line's word, without its full stop.
  const word = text[text.length - 1].replace(/[.,;:!?]+$/, '');
  const ulW = ctx.measureText(word).width;
  const ulY = baseAt(text.length - 1) + Math.round(UL_GAP * size);
  ctx.beginPath();
  ctx.roundRect(x0, ulY, Math.round(ulW), Math.round(UL_H * size), 0.04 * size);
  ctx.fill();
  const band = alpha();

  return {
    paint: toCanvas(wear(letters, cw, ch, fontPx, dpr, WEAR, 99), cw, ch, PAINT),
    stripe: toCanvas(wear(band, cw, ch, fontPx, dpr, STRIPE_WEAR, 41), cw, ch, LEVEL),
    pad,
  };
}
