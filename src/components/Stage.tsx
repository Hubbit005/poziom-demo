import {useEffect, useRef} from 'react';
import {filmIntro} from '../content';
import {scrollToHash} from '../lib/scroll';
import {FPS, FRAME_COUNT, loadFrames, type FrameSet} from '../lib/frames';
import {clamp, pinProgress, range} from '../lib/math';
import {onFrame} from '../lib/scroll';
import {isTouring} from '../lib/autoplay';
import {OUTRO_IN, REMAP, STATIONS, U_DONE, U_FILM_START, cardAt, focalAt} from '../lib/timeline';
import {Outro} from './Outro';
import {ChapterRail} from './ChapterRail';

type Crop = {s: number; sx: number; sy: number};

/** Cover-fit crop of an iw × ih frame into rw × rh, centred on the subject where it can be. */
function cropFor(iw: number, ih: number, rw: number, rh: number, fx: number, fy: number, zoom: number): Crop {
  const s = Math.max(rw / iw, rh / ih) * zoom;
  const vw = rw / s;
  const vh = rh / s;
  return {s, sx: clamp(fx * iw - vw / 2, 0, iw - vw), sy: clamp(fy * ih - vh / 2, 0, ih - vh)};
}

export function Stage() {
  const root = useRef<HTMLElement>(null);
  const introRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const outroRef = useRef<HTMLDivElement>(null);
  const railRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const section = root.current!;
    const canvas = canvasRef.current!;
    const ctx = canvas.getContext('2d', {alpha: false})!;
    const frames: (HTMLImageElement | undefined)[] = new Array(FRAME_COUNT);
    // Frames load only once the intro band nears the screen, not at start.
    // The first frame, then every hold frame, so each landing is sharp first.
    let cancel = () => {};
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        const set: FrameSet = window.innerWidth < 768 ? 'm' : 'd';
        const holds = [0, ...STATIONS].map((s) => Math.round(s * FPS));
        cancel = loadFrames(set, holds, (i, img) => {
          frames[i] = img;
          dirty = true;
        });
      },
      {rootMargin: '50%'},
    );
    io.observe(introRef.current!);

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
    };

    // ---- per-frame state ------------------------------------------------
    let playhead = 0;
    let last = performance.now();
    let dirty = true;
    let lastKey = '';
    let outroK = -1;
    let railState = '';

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

      // Stage rail: the card follows the film's stations.
      const ft = REMAP.at(u);
      const chapter = u < U_FILM_START + 0.02 || u > U_DONE ? -1 : cardAt(ft);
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
      draw(img, 0, 0, W, H, fx, fy, 1);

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
      io.disconnect();
      cancel();
      ro.disconnect();
      window.removeEventListener('resize', onResize);
    };
  }, []);

  return (
    <>
    <section ref={introRef} aria-label={filmIntro.title} className="film-intro">
      <h2 className="film-intro-title">{filmIntro.title}</h2>
      <button type="button" aria-label={filmIntro.down} onClick={() => scrollToHash('#film')} className="film-intro-down">
        <svg width="12" height="28" viewBox="0 0 12 28" fill="none" aria-hidden>
          <path d="M6 1v25M1.5 21.5 6 26l4.5-4.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>
    </section>
    <section ref={root} id="film" aria-label="Remont łazienki od A do Z — film" className="relative h-[650svh] max-md:h-[600svh]">
      <div className="sticky top-16 h-[calc(100svh-64px)] overflow-hidden bg-ink">
        <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" aria-hidden />
        <Outro ref={outroRef} />
        <ChapterRail ref={railRef} />
      </div>
    </section>
    </>
  );
}
