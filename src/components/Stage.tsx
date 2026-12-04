import {useEffect, useRef} from 'react';
import {FPS, FRAME_COUNT, loadFrames, type FrameSet} from '../lib/frames';
import {clamp, pinProgress, range} from '../lib/math';
import {onFrame} from '../lib/scroll';
import {isTouring} from '../lib/autoplay';
import {CARDS, END, HERO_OUT, OUTRO_IN, REMAP, T1, T2, U_DONE, cardAmount, focalAt, holdAmount} from '../lib/timeline';
import {SIGN_FONT, SIGN_WEIGHT, measureSign, renderSign, type SignBitmap} from '../lib/wallSign';
import {stages} from '../content';
import {HeroCopy} from './HeroCopy';
import {StageCard} from './StageCard';
import {Outro} from './Outro';
import {ChapterRail} from './ChapterRail';

/** Frames the preloader waits for before lifting (coarse spread across the film). */
const READY_AT = 28;

/** Frame size the wall sign is laid out in (every frame set is 16:9). */
const VW = 1920;
const VH = 1080;
/**
 * The back wall's clear plaster in the hero frame, 0–1 of the frame: right of
 * the window (ends at x 0.335), above the valves (y 0.5), left of the corner
 * with the side wall (x 0.83).
 */
const SIGN_AREA = {l: 0.48, r: 0.82, t: 0.12, b: 0.36};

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
  const cardRefs = useRef<(HTMLElement | null)[]>([]);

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

    // ---- the wall sign ----------------------------------------------------
    // Laid out once per size in frame coordinates (0–1), so it stays on the
    // plaster and moves with the crop. The bitmap is built once per layout.
    let sign: {bmp: SignBitmap; x0: number; y0: number; x1: number; w: number; dpr: number} | null = null;
    let signFonts = false;
    const relief = document.createElement('canvas');
    const rctx = relief.getContext('2d')!;

    /** Right edge of the headline's longest line, in viewport px. */
    const headlineRight = () => {
      let r = 0;
      heroRef.current?.querySelectorAll('h1 > span').forEach((line) => {
        const text = document.createRange();
        text.selectNodeContents(line);
        r = Math.max(r, text.getBoundingClientRect().right);
      });
      return r;
    };

    const layoutSign = () => {
      sign = null;
      if (!W || !H || !signFonts) return;
      const [fx, fy] = focalAt(0);
      const c = cropFor(VW, VH, W, H, fx, fy, 1);
      const toX = (nx: number) => (nx * VW - c.sx) * c.s;
      const toY = (ny: number) => (ny * VH - c.sy) * c.s;
      const m = measureSign();
      let l: number, r: number, t: number, b: number;
      const phone = mobile();
      if (!phone) {
        // Desktop: the back wall, right of the headline with 4vw to spare.
        l = Math.max(toX(SIGN_AREA.l), headlineRight() + 0.04 * W);
        r = Math.min(toX(SIGN_AREA.r), W - 40);
        t = toY(SIGN_AREA.t);
        b = toY(SIGN_AREA.b);
      } else {
        // Phones: the strip of wall over the headline, full width less 20 px.
        const h1 = heroRef.current?.querySelector('h1')?.getBoundingClientRect();
        l = 20;
        r = W - 20;
        t = 20;
        b = (h1 ? h1.top : H * 0.2) - 18;
      }
      const bw = r - l;
      const bh = b - t;
      if (bw < 80 || bh < 30) return;
      // Too big for the space: smaller type, the headline never moves.
      const font = Math.min(bw / m.width, bh / m.cap, phone ? 160 : 220);
      const tw = m.width * font;
      const th = m.cap * font;
      const x = l + (bw - tw) / 2;
      const y = phone ? b - th : t + (bh - th) / 2;
      const d = Math.min(2, window.devicePixelRatio || 1);
      sign = {
        bmp: renderSign(font, d),
        x0: (x / c.s + c.sx) / VW,
        y0: (y / c.s + c.sy) / VH,
        x1: ((x + tw) / c.s + c.sx) / VW,
        w: tw,
        dpr: d,
      };
      relief.width = sign.bmp.canvas.width;
      relief.height = sign.bmp.canvas.height;
      dirty = true;
    };

    /** Paints the sign over the frame just drawn with crop `c`, faded by `alpha`. */
    const paintSign = (img: HTMLImageElement, c: Crop, alpha: number) => {
      if (!sign || alpha <= 0.002) return;
      const iw = img.naturalWidth;
      const ih = img.naturalHeight;
      const x0 = (sign.x0 * iw - c.sx) * c.s;
      const y0 = (sign.y0 * ih - c.sy) * c.s;
      const x1 = (sign.x1 * iw - c.sx) * c.s;
      const k = (x1 - x0) / sign.w;
      const pad = sign.bmp.pad * k;
      const dw = (sign.bmp.canvas.width / sign.dpr) * k;
      const dh = (sign.bmp.canvas.height / sign.dpr) * k;
      const dx = x0 - pad;
      const dy = y0 - pad;

      ctx.save();
      // Paint: multiplied into the plaster so its grain shows through.
      ctx.globalCompositeOperation = 'multiply';
      ctx.globalAlpha = 0.8 * alpha;
      ctx.drawImage(sign.bmp.canvas, dx, dy, dw, dh);
      // Relief: the same patch of wall, only inside the letters, laid back
      // over the paint so the bumps of the plaster read through it.
      rctx.globalCompositeOperation = 'copy';
      rctx.drawImage(img, dx / c.s + c.sx, dy / c.s + c.sy, dw / c.s, dh / c.s, 0, 0, relief.width, relief.height);
      rctx.globalCompositeOperation = 'destination-in';
      rctx.drawImage(sign.bmp.canvas, 0, 0);
      ctx.globalCompositeOperation = 'overlay';
      ctx.globalAlpha = 0.35 * alpha;
      ctx.drawImage(relief, dx, dy, dw, dh);
      ctx.restore();
    };

    // The sign waits for Archivo, so it never flashes in a fallback face.
    let fontWait = true;
    const fontsIn = () => {
      if (!fontWait) return;
      fontWait = false;
      signFonts = true;
      layoutSign();
    };
    const fontTimer = window.setTimeout(fontsIn, 3000);
    void Promise.all([
      document.fonts.load(`${SIGN_WEIGHT} 100px ${SIGN_FONT}`, 'POZIOM'),
      document.fonts.load(`700 100px ${SIGN_FONT}`, 'WYKOŃCZENIA'),
    ])
      .then(() => document.fonts.ready)
      .then(fontsIn, fontsIn);

    // ---- per-frame state ------------------------------------------------
    let playhead = 0;
    let last = performance.now();
    let dirty = true;
    let lastKey = '';
    const cardE = [0, 0, 0];
    const heroEls = () => Array.from(heroRef.current?.querySelectorAll<HTMLElement>('[data-out]') ?? []);
    let heroNodes = heroEls();
    let heroK = -1;
    let outroK = -1;
    let railState = '';
    const html = document.documentElement;
    let navOn: boolean | null = null;
    let ctaOn: boolean | null = null;

    /** Glass window in: fade, a 24 px slide from its side (up from below on phones) and an unblur. */
    const styleCard = (el: HTMLElement, e: number, side: 'left' | 'right', isMobile: boolean) => {
      const off = (1 - e) * 24;
      el.style.opacity = e.toFixed(3);
      el.style.transform = isMobile
        ? `translate3d(0, ${off.toFixed(1)}px, 0)`
        : `translate3d(${(side === 'left' ? -off : off).toFixed(1)}px, 0, 0)`;
      el.style.visibility = e < 0.002 ? 'hidden' : 'visible';
      el.style.pointerEvents = e > 0.6 ? 'auto' : 'none';
      const body = el.querySelector<HTMLElement>('[data-body]');
      if (body) body.style.filter = e > 0.995 ? 'none' : `blur(${((1 - e) * 8).toFixed(2)}px)`;
    };

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const {p: u, rect} = pinProgress(section);
      const onScreen = rect.bottom > 0 && rect.top < window.innerHeight;
      const isMobile = mobile();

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

      // Cards
      let active = -1;
      let activeE = 0;
      CARDS.forEach((w, i) => {
        const e = cardAmount(u, w);
        if (e !== cardE[i]) {
          cardE[i] = e;
          const el = cardRefs.current[i];
          if (el) styleCard(el, e, w.side, isMobile);
          dirty = true;
        }
        if (e > activeE) {
          activeE = e;
          active = i;
        }
      });

      // Hero copy blurs away in a stagger; the lens falloff comes in as it goes.
      if (hk !== heroK) {
        heroK = hk;
        if (!heroNodes.length) heroNodes = heroEls();
        const stagger = 0.4 / Math.max(1, heroNodes.length - 1);
        heroNodes.forEach((n, i) => {
          const k = clamp((hk - i * stagger) / 0.6);
          n.style.opacity = String(1 - k);
          n.style.filter = k > 0.001 ? `blur(${(k * 14).toFixed(2)}px)` : 'none';
          n.style.transform = `translate3d(0, ${(-k * 26).toFixed(1)}px, 0)`;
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
          n.style.transform = `translate3d(0, ${(1 - e) * 110}%, 0)`;
        });
        dirty = true;
      }

      // Stage rail
      const chapter = u < 0.12 || u > 0.9 ? -1 : u < 0.45 ? 0 : u < 0.72 ? 1 : 2;
      const fill = range(u, 0.12, 0.9);
      const quiet = active >= 0 && CARDS[active].side === 'right' && activeE > 0.02;
      const rs = `${chapter}|${fill.toFixed(3)}|${quiet}`;
      if (rs !== railState && railRef.current) {
        railState = rs;
        const rail = railRef.current;
        rail.style.opacity = chapter < 0 ? '0' : '1';
        rail.style.setProperty('--fill', fill.toFixed(4));
        rail.toggleAttribute('data-quiet', quiet);
        rail.querySelectorAll<HTMLElement>('[data-ch]').forEach((n, i) => n.toggleAttribute('data-on', i === chapter));
      }

      if (!onScreen || !W) return;

      const frameIndex = clamp(Math.round(playhead * FPS), 0, FRAME_COUNT - 1);
      const key = `${frameIndex}|${active}|${activeE.toFixed(4)}|${ok.toFixed(3)}|${u.toFixed(4)}`;
      if (!dirty && key === lastKey) return;
      lastKey = key;
      dirty = false;
      const img = nearest(frameIndex);
      if (!img) return;

      const [fx, fy] = focalAt(playhead);
      // Lean in while a card is open, plus a slow drift through each hold.
      // Kept small: from 1920 px wide the cover fit is already 1:1, so any
      // zoom there upsamples the frame.
      // On the tour the film runs even: no lean-in at the stations.
      const hold = active >= 0 ? holdAmount(u, CARDS[active]) : 0;
      const zoom = touring ? 1 : 1 + 0.015 * activeE + 0.015 * hold * activeE;

      // Every frame paints opaque over the last: no motion-blur trail.
      ctx.globalAlpha = 1;
      const c = draw(img, 0, 0, W, H, fx, fy, zoom);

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
      cardE.fill(-1);
      dirty = true;
    };
    window.addEventListener('resize', onResize);
    return () => {
      off();
      cancel();
      ro.disconnect();
      window.clearTimeout(fontTimer);
      fontWait = false;
      window.removeEventListener('resize', onResize);
    };
  }, [onProgress]);

  return (
    <section ref={root} id="film" aria-label="Remont łazienki od A do Z — film" className="relative h-[1100svh] max-md:h-[1000svh]">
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
        {stages.map((s, i) => (
          <StageCard
            key={s.id}
            ref={(el) => {
              cardRefs.current[i] = el;
            }}
            stage={s}
            side={CARDS[i].side}
          />
        ))}
        <ChapterRail ref={railRef} />
      </div>
    </section>
  );
}
