import {useEffect, useRef, useState, type ReactNode} from 'react';
import {useReveals} from '../hooks/useReveals';

type Props = {
  id?: string;
  labelledBy?: string;
  /** Card colour: white or warm grey (#F4F1EC). Alternate them down the page. */
  tone: 'white' | 'warm';
  /** Mirror the wave left-to-right. */
  flip?: boolean;
  /** The first card sits right after the hero: its wave does not overlap anything. */
  first?: boolean;
  /** The last card of the stack: no room kept for a following wave. */
  last?: boolean;
  children: ReactNode;
};

/**
 * One card of the stack. Its top edge is a wave (transparent above the curve,
 * so the card before shows through). When the whole card fits the screen it is
 * pinned (`position: sticky`, full-screen floor) and the next card slides over
 * it; a taller card scrolls normally, so nothing is ever clipped. Under
 * reduced motion the CSS drops the pinning.
 */
export function ArcSection({id, labelledBy, tone, flip, first, last, children}: Props) {
  const ref = useReveals<HTMLElement>();
  const wave = useRef<SVGSVGElement>(null);
  const body = useRef<HTMLDivElement>(null);
  const inner = useRef<HTMLDivElement>(null);
  const [sticky, setSticky] = useState(false);

  useEffect(() => {
    const measure = () => {
      const w = wave.current;
      const b = body.current;
      const i = inner.current;
      if (!w || !b || !i) return;
      const cs = getComputedStyle(b);
      const need = w.getBoundingClientRect().height + parseFloat(cs.paddingTop) + parseFloat(cs.paddingBottom) + i.offsetHeight;
      setSticky(need <= window.innerHeight);
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(inner.current!);
    window.addEventListener('resize', measure);
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', measure);
    };
  }, []);

  return (
    <section
      ref={ref}
      id={id}
      aria-labelledby={labelledBy}
      className="arc on-light"
      data-tone={tone}
      data-flip={flip || undefined}
      data-first={first || undefined}
      data-last={last || undefined}
      data-sticky={sticky || undefined}
    >
      <svg ref={wave} className="arc-wave" viewBox="0 0 1440 120" preserveAspectRatio="none" aria-hidden focusable="false">
        <path d="M0 120C420 118 760 102 1000 62C1180 32 1320 8 1440 0V121H0Z" fill="currentColor" />
      </svg>
      <div ref={body} className="arc-body">
        <div ref={inner}>{children}</div>
      </div>
    </section>
  );
}
