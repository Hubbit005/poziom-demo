/**
 * "POZIOM" stencilled on the raw plaster of the hero frame. Built once per
 * layout as a bitmap: dark graphite paint, soft edges, worn through in
 * irregular patches (harder near the letter edges) so the wall shows through.
 * The Stage multiplies it onto the frame and then lays the frame's own relief
 * back over the letters in `overlay`.
 */

export const SIGN_TEXT = 'POZIOM';
export const SIGN_FONT = '"Archivo", ui-sans-serif, system-ui, sans-serif';
export const SIGN_WEIGHT = 900;
const PAINT: [number, number, number] = [0x26, 0x23, 0x1f];
const TRACKING = -0.02; // em
/** Share of the painted area worn away. */
const WEAR = 0.15;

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

export type SignMetrics = {
  /** Text width per pixel of font size. */
  width: number;
  /** Cap height per pixel of font size. */
  cap: number;
};

/** Advance of each letter at 100 px, with the tracking applied. */
function advances(ctx: CanvasRenderingContext2D, size: number): number[] {
  ctx.font = `${SIGN_WEIGHT} ${size}px ${SIGN_FONT}`;
  return Array.from(SIGN_TEXT, (ch) => ctx.measureText(ch).width + TRACKING * size);
}

export function measureSign(): SignMetrics {
  const ctx = document.createElement('canvas').getContext('2d')!;
  const adv = advances(ctx, 100);
  const width = adv.reduce((a, b) => a + b, 0) - TRACKING * 100;
  const cap = ctx.measureText('O').actualBoundingBoxAscent || 72;
  return {width: width / 100, cap: cap / 100};
}

export type SignBitmap = {
  canvas: HTMLCanvasElement;
  /** Padding around the letters, in CSS px, on every side. */
  pad: number;
};

/**
 * Renders the worn paint for a font size in CSS px at device ratio `dpr`.
 * The bitmap covers the letters' cap box plus `pad` on every side.
 */
export function renderSign(fontPx: number, dpr: number): SignBitmap {
  const m = measureSign();
  const pad = Math.ceil(fontPx * 0.04) + 3;
  const cw = Math.ceil((m.width * fontPx + pad * 2) * dpr);
  const ch = Math.ceil((m.cap * fontPx + pad * 2) * dpr);
  const canvas = document.createElement('canvas');
  canvas.width = cw;
  canvas.height = ch;
  const ctx = canvas.getContext('2d', {willReadFrequently: true})!;

  // 1. Crisp letters, white on transparent: only the alpha is used.
  const size = fontPx * dpr;
  const adv = advances(ctx, size);
  ctx.fillStyle = '#fff';
  ctx.textBaseline = 'alphabetic';
  let x = pad * dpr;
  const base = (pad + m.cap * fontPx) * dpr;
  Array.from(SIGN_TEXT).forEach((c, i) => {
    ctx.fillText(c, x, base);
    x += adv[i];
  });
  const img = ctx.getImageData(0, 0, cw, ch);
  const px = img.data;
  const a0 = new Float32Array(cw * ch);
  for (let i = 0; i < a0.length; i++) a0[i] = px[i * 4 + 3] / 255;

  // 2. Soft edge (≈ 0.8 px) and a wide blur to tell edge from stroke centre.
  const soft = boxBlur(a0, cw, ch, Math.max(1, Math.round(0.8 * dpr)));
  const wideR = Math.max(2, Math.round(fontPx * 0.035 * dpr));
  const wide = boxBlur(boxBlur(a0, cw, ch, wideR), cw, ch, wideR);

  // 3. Wear: blotchy noise plus grit, pushed up near the edges. The cut-off
  // is the (1 − WEAR) quantile over the painted pixels, so the worn share
  // stays the same whatever the size.
  const tile = noiseTile();
  const scale = 1 / dpr; // noise pixel per CSS pixel
  const score = new Float32Array(cw * ch);
  const density = new Float32Array(cw * ch);
  const inked: number[] = [];
  let seed = 99;
  for (let y = 0; y < ch; y++) {
    const ny = Math.floor(y * scale) % NOISE;
    const gy = Math.floor(y * scale * 3.1 + 101) % NOISE;
    for (let x2 = 0; x2 < cw; x2++) {
      const i = y * cw + x2;
      if (soft[i] <= 0.01) continue;
      const nx = Math.floor(x2 * scale) % NOISE;
      const gx = Math.floor(x2 * scale * 3.1 + 37) % NOISE;
      seed = (seed * 1103515245 + 12345) >>> 0;
      const grit = tile[gy * NOISE + gx] * 0.7 + (seed / 4294967296) * 0.3;
      const edge = Math.min(1, Math.max(0, 1 - wide[i]));
      score[i] = tile[ny * NOISE + nx] * 0.8 + grit * 0.25 + edge * 0.4;
      // Paint lies a little uneven even where it holds.
      density[i] = 0.82 + 0.18 * (1 - tile[((ny + 128) % NOISE) * NOISE + ((nx + 64) % NOISE)]);
      if (a0[i] > 0.5) inked.push(score[i]);
    }
  }
  inked.sort((p, q) => p - q);
  const cut = inked.length ? inked[Math.floor(inked.length * (1 - WEAR))] : 1;

  for (let i = 0; i < a0.length; i++) {
    const a = soft[i];
    let out = 0;
    if (a > 0.01) {
      const t = Math.min(1, Math.max(0, (score[i] - (cut - 0.035)) / 0.07));
      const worn = t * t * (3 - 2 * t);
      out = a * (1 - worn) * density[i];
    }
    const o = i * 4;
    px[o] = PAINT[0];
    px[o + 1] = PAINT[1];
    px[o + 2] = PAINT[2];
    px[o + 3] = Math.round(out * 255);
  }
  ctx.putImageData(img, 0, 0);
  return {canvas, pad};
}
