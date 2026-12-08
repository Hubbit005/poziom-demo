import {useCallback, useEffect, useState} from 'react';
import {scrollToY, startScroll} from './lib/scroll';
import {useReducedMotion} from './hooks/useReducedMotion';
import {Nav} from './components/Nav';
import {Hero} from './components/Hero';
import {Stage} from './components/Stage';
import {Showcase} from './components/Showcase';
import {Footer} from './components/Footer';
import {QuoteDrawer} from './components/QuoteDrawer';
import {MobileBar} from './components/MobileBar';
import {Preloader} from './components/Preloader';
import {AutoplayControls} from './components/AutoplayControls';
import {FloatingQuote} from './components/QuoteCta';

export default function App() {
  const reduced = useReducedMotion();
  const [progress, setProgress] = useState(0);
  const onProgress = useCallback((p: number) => setProgress((cur) => Math.max(cur, p)), []);

  useEffect(() => startScroll(reduced), [reduced]);

  // Opened on a section link (e.g. #cennik): land there at once.
  useEffect(() => {
    const hash = window.location.hash;
    if (hash.length < 2) return;
    const raf = requestAnimationFrame(() => {
      const el = document.querySelector<HTMLElement>(hash);
      if (!el) return;
      const margin = parseFloat(getComputedStyle(el).scrollMarginTop) || 0;
      scrollToY(el.getBoundingClientRect().top + window.scrollY - margin);
    });
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <div id="top">
      <Preloader progress={progress} />
      <Nav />
      <main>
        <Hero />
        <Stage onProgress={onProgress} />
        <Showcase />
      </main>
      <Footer />
      <MobileBar />
      <FloatingQuote />
      <AutoplayControls />
      <QuoteDrawer />
      <div className="grain" aria-hidden />
    </div>
  );
}
