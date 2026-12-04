import {useEffect, useRef} from 'react';
import {FPS, FRAME_COUNT, loadFrames, type FrameSet} from '../lib/frames';
import {clamp, pinProgress, range} from '../lib/math';
import {onFrame} from '../lib/scroll';
import {isTouring} from '../lib/autoplay';
import {END, HERO_OUT, OUTRO_IN, REMAP, T1, T2, U_DONE, U_FILM_START, focalAt} from '../lib/timeline';
import {SIGN_FONT, SIGN_WEIGHT, measureSign, renderSign, type SignBitmap} from '../lib/wallSign';
import {hero} from '../content';
import {HeroCopy} from './HeroCopy';
import {Outro} from './Outro';
import {ChapterRail} from './ChapterRail';

/** Frames the preloader waits for before lifting (coarse spread across the film). */
const READY_AT = 28;

/** Frame size the wall sign is laid out in (every frame set is 16:9). */
const VW = 1920;
const VH = 1080;
/**
 * The back wall in the hero frame, 0–1 of the frame: the corner with the side
 * wall stands at x 0.82 (measured on frame 0); the ceiling line sits above
 * y 0.1, the valves below y 0.5.
 */
const WALL = {r: 0.82, t: 0.1, b: 0.47};
/** The name block, in em of the name: yellow bar, gap, name, gap, headline (at HEAD_K of the name size). */
const BAR_H = 0.12;
const BAR_GAP = 0.25;
const HEAD_GAP = 0.35;
const HEAD_K = 0.42;
/** Paint strength: graphite multiplied in, the yellow band laid on. */
const PAINT_ALPHA = 1;
const STRIPE_ALPHA = 0.92;

type Crop = {s: number; sx: number; sy: number};

/** Cover-fit crop of an iw × ih frame into rw × rh, centred on the subject where it can be. */
function cropFor(iw: number, ih: number, rw: number, rh: number, fx: number, fy: number, zoom: number): Crop {
  const s = Math.max(rw / iw, rh / ih) * zoom;
  const vw = rw / s;
  const vh = rh / s;
  return {s, sx: clamp(fx * iw - vw / 2, 0, iw - vw), sy: clamp(fy * ih - vh / 2, 0, ih - vh)};
}

type Props = {onProgress: (loaded: number) => void};

export function Stage({onProgress}: Props) {
  const root = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const heroRef = useRef<HTMLDivElement>(null);
  const outroRef = useRef<HTMLDivElement>(null);
  const railRef = useRef<HTMLDivElement>(null);
  const vignetteRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const section = root.current!;
    const canvas = canvasRef.current!;
    const ctx = canvas.getContext('2d', {alpha: false})!;
    const frames: (HTMLImageElement | undefined)[] = new Array(FRAME_COUNT);
    let loaded = 0;

    const mobile = () => window.innerWidth < 768;
    const set: FrameSet = mobile() ? 'm' : 'd';
    // The hero frame, then every hold frame, so each landing is sharp first.
    const holds = [0, T1, T2, END].map((s) => Math.round(s * FPS));
    const cancel = loadFrames(set, holds, (i, img) => {
      frames[i] = img;
      loaded++;
      if (loaded <= READY_AT + 1) onProgress(Math.min(1, loaded / READY_AT));
      dirty = true;
    });

    // ---- canvas sizing -------------------------------------------------
    let W = 0;
    let H = 0;
    let dpr = 1;
    const resize = () => {
      dpr = Math.min(2, window.devicePixelRatio || 1);
      W = canvas.clientWidth;
      H = canvas.clientHeight;
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.imageSmoothingQuality = 'high';
      dirty = true;
      layoutSign();
    };
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    const nearest = (i: number) => {
      for (let d = 0; d < FRAME_COUNT; d++) {
        if (frames[i - d]) return frames[i - d]!;
        if (frames[i + d]) return frames[i + d]!;
      }
      return undefined;
    };

    /** Cover-fit a frame into a rect, cropping around the subject rather than the centre. */
    const draw = (img: HTMLImageElement, rx: number, ry: number, rw: number, rh: number, fx: number, fy: number, zoom: number) => {
      const c = cropFor(img.naturalWidth, img.naturalHeight, rw, rh, fx, fy, zoom);
      ctx.drawImage(img, c.sx, c.sy, rw / c.s, rh / c.s, rx, ry, rw, rh);
      return c;
    };

    // ---- the name block and the wall sign --------------------------------
    // The block (yellow bar, name, painted headline) sits on the back wall in
    // the top right quarter of the screen. It is laid out once per size in
    // frame coordinates (0–1): the headline is painted on the plaster and
    // moves with the crop; the name (HTML) is placed from the same layout.
    let sign: {bmp: SignBitmap; x0: number; y0: number; x1: number; w: number; dpr: number} | null = null;
    let signFonts = false;
    const relief = document.createElement('canvas');
    const rctx = relief.getContext('2d')!;

    const layoutSign = () => {
      sign = null;
      const block = heroRef.current?.querySelector<HTMLElement>('[data-name]');
      const name = block?.querySelector<HTMLElement>('.hero-name');
      if (!W || !H || !signFonts || !block || !name) return;
      const [fx, fy] = focalAt(0);
      const c = cropFor(VW, VH, W, H, fx, fy, 1);
      const toX = (nx: number) => (nx * VW - c.sx) * c.s;
      const toY = (ny: number) => (ny * VH - c.sy) * c.s;

      // Sizes per pixel of the name's font size.
      block.style.fontSize = '100px';
      const nr = name.getBoundingClientRect();
      const nameW = nr.width / 100;
      const nameH = nr.height / 100;
      const m = measureSign(hero.sign);
      const headTop = BAR_H + BAR_GAP + nameH + HEAD_GAP;
      const blockW = Math.max(nameW, m.width * HEAD_K);
      // The underline reaches a little below the last line box.
      const blockH = headTop + (m.height + 0.06) * HEAD_K;

      let l: number, r: number, t: number, b: number, start: number;
      const phone = mobile();
      if (!phone) {
        // Top right quarter: 3vw off the centre line, 8vh off the top, done by
        // 48vh, and clear of the corner with the side wall and of the valves.
        l = W / 2 + 0.03 * W;
        r = Math.min(toX(WALL.r) - 12, W - 0.03 * W);
        t = Math.max(0.08 * H, toY(WALL.t));
        b = Math.min(0.48 * H, toY(WALL.b));
        start = 0.046 * W;
      } else {
        // Phones: the back wall above the buttons, full width less 20 px.
        l = 20;
        r = W - 20;
        t = Math.max(0.08 * H, toY(WALL.t));
        b = 0.5 * H;
        start = 72;
      }
      // Too big for the space: the whole block scales down together.
      // Whole pixels everywhere (half pixels for the size): type on a
      // fractional offset or in a transformed layer renders soft and uneven.
      const font = Math.floor(Math.min(start, (r - l) / blockW, (b - t) / blockH) * 2) / 2;
      if (font < 8) return;
      const x = Math.round(l);
      const y = Math.round(t);
      block.style.fontSize = `${font}px`;
      block.style.left = `${x}px`;
      block.style.top = `${y}px`;
      block.style.visibility = 'visible';

      const head = font * HEAD_K;
      const hy = Math.round(y + headTop * font);
      const d = Math.min(2, window.devicePixelRatio || 1);
      sign = {
        bmp: renderSign(hero.sign, head, d),
        x0: (x / c.s + c.sx) / VW,
        y0: (hy / c.s + c.sy) / VH,
        x1: ((x + m.width * head) / c.s + c.sx) / VW,
        w: m.width * head,
        dpr: d,
      };
      relief.width = sign.bmp.paint.width;
      relief.height = sign.bmp.paint.height;
      dirty = true;
    };

    /** Paints the headline over the frame just drawn with crop `c`, faded by `alpha`. */
    const paintSign = (img: HTMLImageElement, c: Crop, alpha: number) => {
      if (!sign || alpha <= 0.002) return;
      const iw = img.naturalWidth;
      const ih = img.naturalHeight;
      const x0 = (sign.x0 * iw - c.sx) * c.s;
      const y0 = (sign.y0 * ih - c.sy) * c.s;
      const x1 = (sign.x1 * iw - c.sx) * c.s;
      const k = (x1 - x0) / sign.w;
      const pad = sign.bmp.pad * k;
      const dw = (sign.bmp.paint.width / sign.dpr) * k;
      const dh = (sign.bmp.paint.height / sign.dpr) * k;
      const dx = x0 - pad;
      const dy = y0 - pad;

      // Relief: the same patch of wall, only inside `mask`, laid back over the
      // paint so the bumps of the plaster read through it.
      const reliefOver = (mask: HTMLCanvasElement, a: number) => {
        rctx.globalCompositeOperation = 'copy';
        rctx.drawImage(img, dx / c.s + c.sx, dy / c.s + c.sy, dw / c.s, dh / c.s, 0, 0, relief.width, relief.height);
        rctx.globalCompositeOperation = 'destination-in';
        rctx.drawImage(mask, 0, 0);
        ctx.globalCompositeOperation = 'overlay';
        ctx.globalAlpha = a * alpha;
        ctx.drawImage(relief, dx, dy, dw, dh);
      };

      ctx.save();
      // Graphite: multiplied into the plaster so its grain shows through.
      ctx.globalCompositeOperation = 'multiply';
      ctx.globalAlpha = PAINT_ALPHA * alpha;
      ctx.drawImage(sign.bmp.paint, dx, dy, dw, dh);
      reliefOver(sign.bmp.paint, 0.18);
      // Yellow band under the last word: laid on (yellow vanishes in multiply).
      ctx.globalCompositeOperation = 'source-over';
      ctx.globalAlpha = STRIPE_ALPHA * alpha;
      ctx.drawImage(sign.bmp.stripe, dx, dy, dw, dh);
      reliefOver(sign.bmp.stripe, 0.25);
      ctx.restore();
    };

    // The block waits for Syncopate, so it never flashes or measures in a
    // fallback face. The Google Fonts sheet loads async: until its rules are
    // in, `fonts.load` finds no face, so it is asked again on every font load.
    // A late arrival after the 3 s fallback lays the block out again.
    const spec = `${SIGN_WEIGHT} 100px ${SIGN_FONT}`;
    const sample = 'WOJCIECH RANIŚ WYKOŃCZENIA KTÓRE TRZYMAJĄ POZIOM';
    let live = true;
    let syncopate = false;
    const fontsIn = () => {
      if (!live || syncopate) return;
      void document.fonts.load(spec, sample).then((faces) => {
        if (!live || syncopate || !faces.length) return;
        syncopate = true;
        signFonts = true;
        layoutSign();
      });
    };
    const fontTimer = window.setTimeout(() => {
      if (signFonts) return;
      signFonts = true;
      layoutSign();
    }, 3000);
    fontsIn();
    document.fonts.addEventListener('loadingdone', fontsIn);

    // ---- per-frame state ------------------------------------------------
    let playhead = 0;
    let last = performance.now();
    let dirty = true;
    let lastKey = '';
    const heroEls = () => Array.from(heroRef.current?.querySelectorAll<HTMLElement>('[data-out]') ?? []);
    let heroNodes = heroEls();
    let heroK = -1;
    let outroK = -1;
    let railState = '';
    const html = document.documentElement;
    let navOn: boolean | null = null;
    let ctaOn: boolean | null = null;

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const {p: u, rect} = pinProgress(section);
      const onScreen = rect.bottom > 0 && rect.top < window.innerHeight;

      const touring = isTouring();

      // Playhead chases the remapped target but never slower than real time.
      // The tour already moves film time smoothly: there it follows exactly.
      const target = REMAP.at(u);
      const diff = target - playhead;
      const step = Math.max(1.25, Math.abs(diff) * 3.2) * dt;
      playhead = touring || Math.abs(diff) <= step ? target : playhead + Math.sign(diff) * step;

      // The nav bar only comes in once the bathroom is finished (and stays
      // below the film); the floating quote button once the hero's own is gone.
      const hk = range(u, HERO_OUT[0], HERO_OUT[1]);
      const nav = u >= U_DONE - 0.002;
      const cta = hk >= 0.75;
      if (nav !== navOn || cta !== ctaOn) {
        const first = navOn === null;
        navOn = nav;
        ctaOn = cta;
        html.toggleAttribute('data-nav', nav);
        html.toggleAttribute('data-cta', cta);
        // The first state (a page opened on #cennik) shows at once, no fade.
        if (first) requestAnimationFrame(() => requestAnimationFrame(() => html.setAttribute('data-chrome-ready', '')));
      }

      // Hero copy blurs away in a stagger; the lens falloff comes in as it goes.
      if (hk !== heroK) {
        heroK = hk;
        if (!heroNodes.length) heroNodes = heroEls();
        const stagger = 0.4 / Math.max(1, heroNodes.length - 1);
        heroNodes.forEach((n, i) => {
          const k = clamp((hk - i * stagger) / 0.6);
          // At rest no transform, filter or opacity at all: the type stays in
          // the page's own layer, on whole pixels, sharp.
          if (k <= 0.001) {
            n.style.opacity = '';
            n.style.filter = '';
            n.style.transform = '';
            return;
          }
          n.style.opacity = String(1 - k);
          n.style.filter = `blur(${(k * 14).toFixed(2)}px)`;
          n.style.transform = `translateY(${Math.round(-k * 26)}px)`;
        });
        if (heroRef.current) heroRef.current.style.visibility = hk >= 1 ? 'hidden' : 'visible';
        if (vignetteRef.current) vignetteRef.current.style.opacity = hk.toFixed(3);
        dirty = true;
      }

      // Outro lines rise out of their masks.
      const ok = range(u, OUTRO_IN[0], OUTRO_IN[1]);
      if (ok !== outroK && outroRef.current) {
        outroK = ok;
        outroRef.current.style.visibility = ok <= 0 ? 'hidden' : 'visible';
        outroRef.current.querySelectorAll<HTMLElement>('[data-line]').forEach((n, i) => {
          const t = clamp((ok - i * 0.18) / 0.7);
          const e = 1 - Math.pow(1 - t, 3);
          n.style.transform = e >= 1 ? 'none' : `translate3d(0, ${(1 - e) * 110}%, 0)`;
        });
        dirty = true;
      }

      // Stage rail: the chapter follows the film's own shots.
      const ft = REMAP.at(u);
      const chapter = u < U_FILM_START + 0.02 || u > U_DONE ? -1 : ft < T1 ? 0 : ft < T2 ? 1 : 2;
      const fill = range(u, U_FILM_START, U_DONE);
      const rs = `${chapter}|${fill.toFixed(3)}`;
      if (rs !== railState && railRef.current) {
        railState = rs;
        const rail = railRef.current;
        rail.style.opacity = chapter < 0 ? '0' : '1';
        rail.style.setProperty('--fill', fill.toFixed(4));
        rail.querySelectorAll<HTMLElement>('[data-ch]').forEach((n, i) => n.toggleAttribute('data-on', i === chapter));
      }

      if (!onScreen || !W) return;

      const frameIndex = clamp(Math.round(playhead * FPS), 0, FRAME_COUNT - 1);
      const key = `${frameIndex}|${ok.toFixed(3)}|${u.toFixed(4)}`;
      if (!dirty && key === lastKey) return;
      lastKey = key;
      dirty = false;
      const img = nearest(frameIndex);
      if (!img) return;

      const [fx, fy] = focalAt(playhead);

      // Every frame paints opaque over the last: no motion-blur trail.
      ctx.globalAlpha = 1;
      const c = draw(img, 0, 0, W, H, fx, fy, 1);

      // The sign goes a beat after the hero type, and never comes back once
      // the wall is being stripped.
      if (hk < 1) paintSign(img, c, 1 - clamp((hk - 0.2) / 0.8));

      // Dim under the outro type.
      if (ok > 0) {
        ctx.fillStyle = `rgba(14,14,14,${(ok * 0.5).toFixed(3)})`;
        ctx.fillRect(0, 0, W, H);
      }
    };

    const off = onFrame(tick);
    const onResize = () => {
      dirty = true;
    };
    window.addEventListener('resize', onResize);
    return () => {
      off();
      cancel();
      ro.disconnect();
      window.clearTimeout(fontTimer);
      live = false;
      document.fonts.removeEventListener('loadingdone', fontsIn);
      window.removeEventListener('resize', onResize);
    };
  }, [onProgress]);

  return (
    <section ref={root} id="film" aria-label="Remont łazienki od A do Z — film" className="relative h-[650svh] max-md:h-[600svh]">
      <div className="sticky top-0 h-svh overflow-hidden bg-ink">
        <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" aria-hidden />
        {/* Lens falloff: off on the hero (the wall stays clean), in as the hero goes */}
        <div
          ref={vignetteRef}
          aria-hidden
          style={{opacity: 0}}
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(120%_90%_at_50%_45%,transparent_55%,rgb(14_14_14/0.55))]"
        />
        <HeroCopy ref={heroRef} />
        <Outro ref={outroRef} />
        <ChapterRail ref={railRef} />
      </div>
    </section>
  );
}
