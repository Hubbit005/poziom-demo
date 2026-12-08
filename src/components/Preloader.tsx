import {useEffect, useState} from 'react';
import {brand} from '../content';
import {Vial} from './Level';

/**
 * Holds the page on the wordmark while the hero frame and a coarse spread of
 * the film decode, then lifts like a curtain. The progress line is a level
 * vial: the bubble drifts to the centre as frames arrive. Gives up waiting
 * after 6 s.
 */
export function Preloader({progress}: {progress: number}) {
  const [gone, setGone] = useState(false);
  const [timedOut, setTimedOut] = useState(false);
  const done = progress >= 1 || timedOut;

  useEffect(() => {
    const t = window.setTimeout(() => setTimedOut(true), 6000);
    return () => window.clearTimeout(t);
  }, []);

  useEffect(() => {
    if (!done) return;
    // The hero's entrance starts as the curtain lifts.
    document.documentElement.setAttribute('data-loaded', '');
    const t = window.setTimeout(() => setGone(true), 1600);
    return () => window.clearTimeout(t);
  }, [done]);

  if (gone) return null;

  return (
    <div
      aria-hidden
      className={`fixed inset-0 z-[70] grid place-items-center bg-ink transition-[clip-path] delay-300 duration-[1200ms] ease-drawer ${
        done ? '[clip-path:inset(0_0_100%_0)]' : '[clip-path:inset(0_0_0_0)]'
      }`}
    >
      <div className="text-center">
        <p className="display text-[clamp(44px,8vw,96px)] tracking-[0.08em] text-bone">{brand.name}</p>
        <Vial at={(done ? 1 : progress) * 0.5} className="mt-7 text-bone" />
        <p className="label mt-4 text-bone/55">{brand.collection}</p>
      </div>
    </div>
  );
}
