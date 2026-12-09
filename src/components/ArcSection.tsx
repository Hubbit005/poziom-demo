import {useEffect, type CSSProperties, type ReactNode} from 'react';
import {useReveals} from '../hooks/useReveals';

type Props = {
  id?: string;
  labelledBy?: string;
  /** Light (text on #F4F1EC) or dark (#F4F1EC text on #141414). Alternate them down the page. */
  tone: 'light' | 'dark';
  /** Overrides the card colour (e.g. pure white for the first light card). */
  bg?: string;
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
 * so the card before shows through). Every card is pinned (`position: sticky`)
 * and the next one slides over it: a short card by its top, a tall one by its
 * bottom, so it can always be read in full first. Under reduced motion the CSS
 * drops the pinning.
 */
export function ArcSection({id, labelledBy, tone, bg, flip, first, last, children}: Props) {
  const ref = useReveals<HTMLElement>();

  // Pin top: 0 for a card shorter than the screen, `100svh - height` (negative)
  // for a taller one, so its bottom edge is the one that sticks. Set from the
  // card's own height; no scroll listener.
  useEffect(() => {
    const el = ref.current;
    if (!el || last) return;
    const apply = () => el.style.setProperty('--stick-top', `min(0px, calc(100svh - ${el.offsetHeight}px))`);
    apply();
    const ro = new ResizeObserver(apply);
    ro.observe(el);
    return () => ro.disconnect();
  }, [ref, last]);

  return (
    <>
      {/* Scroll target in normal flow: a pinned card's own top is not where it sits in the page. */}
      {id && <span id={id} className="arc-anchor" aria-hidden />}
      <span className="arc-dim" data-first={first || undefined} aria-hidden />
      <section
        ref={ref}
        aria-labelledby={labelledBy}
        className="arc on-light"
        data-tone={tone}
        data-flip={flip || undefined}
        data-first={first || undefined}
        data-last={last || undefined}
        style={bg ? ({'--card-bg': bg} as CSSProperties) : undefined}
      >
        <svg className="arc-wave" viewBox="0 0 1440 120" preserveAspectRatio="none" aria-hidden focusable="false">
          <path d="M0 120C420 118 760 102 1000 62C1180 32 1320 8 1440 0V122H0Z" />
        </svg>
        <div className="arc-body">{children}</div>
      </section>
    </>
  );
}
