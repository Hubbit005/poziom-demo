import {useEffect, useRef} from 'react';
import {about} from '../content';
import {useReducedMotion} from '../hooks/useReducedMotion';

/**
 * "O firmie": a white section that slides up over the pinned hero. Its top
 * edge is a wave that rises from left to right. The time-lapse plays only
 * while the section is on screen (never under reduced motion).
 */
export function About() {
  const reduced = useReducedMotion();
  const video = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const v = video.current;
    if (!v || reduced) return;
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) void v.play().catch(() => {});
      else v.pause();
    });
    io.observe(v);
    return () => io.disconnect();
  }, [reduced]);

  return (
    <section id="o-firmie" aria-labelledby="o-firmie-title" className="about">
      <svg className="about-wave" viewBox="0 0 1440 120" preserveAspectRatio="none" aria-hidden focusable="false">
        <path d="M0 120C420 118 760 102 1000 62C1180 32 1320 8 1440 0V121H0Z" fill="#fff" />
      </svg>
      <div className="about-body">
        <div className="about-inner">
          <div className="about-cols">
            <div>
              <p className="about-label">{about.label}</p>
              <h2 id="o-firmie-title" className="about-title">
                {about.title.map((line) => (
                  <span key={line} className="block">
                    {line}
                  </span>
                ))}
              </h2>
            </div>
            <div>
              <p className="about-text">{about.text}</p>
            </div>
          </div>
          <ul className="about-perks">
            {about.perks.map((p) => (
              <li key={p}>{p}</li>
            ))}
          </ul>
          <video
            ref={video}
            className="about-video"
            src={about.video.src}
            poster={about.video.poster}
            aria-label={about.video.label}
            muted
            playsInline
            loop
            preload="metadata"
            controls={reduced}
          />
        </div>
      </div>
    </section>
  );
}
