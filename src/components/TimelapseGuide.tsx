import {useEffect, useRef, useState, type CSSProperties} from 'react';
import {about, guide} from '../content';
import {useReducedMotion} from '../hooks/useReducedMotion';
import {clamp} from '../lib/math';

const SPEEDS = [0.5, 1, 2];
const STAGES = guide.stages.length;

const fmt = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

/**
 * Outline of the video: top-left corner `tl` px, the other three `r` px, and a
 * bottom edge that rises toward the right like the wave above the section.
 * Written in objectBoundingBox units, so the radii are computed for a nominal
 * W × H box and scale with the real one (the frame is always 16:9).
 */
const outline = (W: number, H: number, tl: number, r: number, rise: number) => {
  const f = (n: number) => +n.toFixed(4);
  const [tx, ty, x, y] = [tl / W, tl / H, r / W, r / H];
  const yb = 1 - rise;
  return (
    `M${f(tx)} 0H${f(1 - x)}A${f(x)} ${f(y)} 0 0 1 1 ${f(y)}V${f(yb - y)}A${f(x)} ${f(y)} 0 0 1 ${f(1 - x)} ${f(yb)}` +
    `C0.7 ${f(yb)} 0.45 1 ${f(x)} 1A${f(x)} ${f(y)} 0 0 1 0 ${f(1 - y)}V${f(ty)}A${f(tx)} ${f(ty)} 0 0 1 ${f(tx)} 0Z`
  );
};
const CLIP_DESKTOP = outline(880, 495, 160, 32, 0.05);
const CLIP_PHONE = outline(350, 197, 64, 20, 0.07);

/**
 * The time-lapse as a guide through the renovation: three equal stages with a
 * price card on the video, a ladder with a filling line, and controls. Plays
 * while in view unless the visitor paused it (or prefers reduced motion).
 */
export function TimelapseGuide() {
  const reduced = useReducedMotion();
  const root = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const range = useRef<HTMLInputElement>(null);
  const clock = useRef<HTMLSpanElement>(null);
  const userPaused = useRef(false);
  const [stage, setStage] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [duration, setDuration] = useState(12);

  /** Reads the video once and writes everything that follows its time. */
  const sync = () => {
    const v = video.current;
    if (!v) return;
    const d = v.duration || duration;
    const t = clamp(v.currentTime, 0, d);
    root.current?.style.setProperty('--p', (t / d).toFixed(4));
    if (range.current) range.current.value = String(t);
    if (clock.current) clock.current.textContent = `${fmt(t)} / ${fmt(d)}`;
    setStage(clamp(Math.floor(t / (d / STAGES)), 0, STAGES - 1));
  };

  // Smooth line while playing (timeupdate alone ticks only ~4 times a second).
  useEffect(() => {
    if (!playing) return;
    let raf = requestAnimationFrame(function loop() {
      sync();
      raf = requestAnimationFrame(loop);
    });
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [playing]);

  // Plays while on screen; leaving pauses, but a pause the visitor chose sticks.
  useEffect(() => {
    const v = video.current;
    if (!v || reduced) return;
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) {
        if (!userPaused.current) void v.play().catch(() => {});
      } else v.pause();
    });
    io.observe(v);
    return () => io.disconnect();
  }, [reduced]);

  useEffect(() => {
    if (video.current) video.current.playbackRate = speed;
  }, [speed]);

  const toggle = () => {
    const v = video.current!;
    if (v.paused) {
      userPaused.current = false;
      void v.play().catch(() => {});
    } else {
      userPaused.current = true;
      v.pause();
    }
  };
  const seek = (t: number) => {
    video.current!.currentTime = t;
    sync();
  };

  return (
    <div ref={root} className="guide" style={{'--p': 0} as CSSProperties}>
      <svg width="0" height="0" aria-hidden focusable="false" style={{position: 'absolute'}}>
        <clipPath id="guide-clip-d" clipPathUnits="objectBoundingBox">
          <path d={CLIP_DESKTOP} />
        </clipPath>
        <clipPath id="guide-clip-m" clipPathUnits="objectBoundingBox">
          <path d={CLIP_PHONE} />
        </clipPath>
      </svg>

      <div className="guide-media">
        <div className="guide-frame">
          <video
            ref={video}
            src={about.video.src}
            poster={about.video.poster}
            aria-label={about.video.label}
            muted
            playsInline
            loop
            preload="metadata"
            onLoadedMetadata={(e) => {
              setDuration(e.currentTarget.duration);
              e.currentTarget.playbackRate = speed;
              sync();
            }}
            onTimeUpdate={sync}
            onSeeked={sync}
            onPlay={() => setPlaying(true)}
            onPause={() => setPlaying(false)}
          />
          <div className="guide-cards">
            {guide.stages.map((s, i) => (
              <div key={s.name} className="guide-card" data-on={i === stage || undefined} aria-hidden={i !== stage}>
                <p className="guide-card-title">
                  <span>{String(i + 1).padStart(2, '0')}</span>
                  {s.name}
                </p>
                <ul className="guide-card-items">
                  {s.items.map((it) => (
                    <li key={it.label}>
                      {it.label} <b>{it.price}</b>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="guide-controls">
        <button type="button" className="guide-play" onClick={toggle} aria-label={playing ? guide.ui.pause : guide.ui.play}>
          {playing ? (
            <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor" aria-hidden>
              <rect x="3" y="2" width="3.5" height="12" rx="1" />
              <rect x="9.5" y="2" width="3.5" height="12" rx="1" />
            </svg>
          ) : (
            <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor" aria-hidden>
              <path d="M4 2.5v11a.8.8 0 0 0 1.2.7l9-5.5a.8.8 0 0 0 0-1.4l-9-5.5A.8.8 0 0 0 4 2.5Z" />
            </svg>
          )}
        </button>
        <input
          ref={range}
          type="range"
          className="guide-range"
          min={0}
          max={duration}
          step={0.05}
          defaultValue={0}
          aria-label={guide.ui.seek}
          onInput={(e) => seek(Number(e.currentTarget.value))}
        />
        <span ref={clock} className="guide-time" aria-hidden>
          0:00 / {fmt(duration)}
        </span>
        <div className="guide-speed" role="group" aria-label={guide.ui.speed}>
          {SPEEDS.map((x) => (
            <button key={x} type="button" aria-pressed={x === speed} onClick={() => setSpeed(x)}>
              {String(x).replace('.', ',')}×
            </button>
          ))}
        </div>
      </div>

      <ol className="guide-ladder" aria-label={guide.ui.ladder}>
        <span className="guide-track" aria-hidden />
        <span className="guide-fill" aria-hidden />
        {guide.stages.map((s, i) => (
          <li key={s.name} className="contents">
            <button
              type="button"
              className="guide-step"
              data-on={i === stage || undefined}
              data-done={i < stage || undefined}
              aria-current={i === stage ? 'step' : undefined}
              onClick={() => seek((i * (video.current?.duration || duration)) / STAGES + 0.05)}
            >
              <span className="guide-dot" aria-hidden>
                {String(i + 1).padStart(2, '0')}
              </span>
              <span className="guide-step-name">{s.name}</span>
            </button>
          </li>
        ))}
      </ol>
    </div>
  );
}
