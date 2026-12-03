import {useCallback, useEffect, useState} from 'react';
import {startScroll} from './lib/scroll';
import {useReducedMotion} from './hooks/useReducedMotion';
import {Nav} from './components/Nav';
import {Stage} from './components/Stage';
import {Showcase} from './components/Showcase';
import {Footer} from './components/Footer';
import {QuoteDrawer} from './components/QuoteDrawer';
import {MobileBar} from './components/MobileBar';
import {Preloader} from './components/Preloader';

export default function App() {
  const reduced = useReducedMotion();
  const [progress, setProgress] = useState(0);
  const onProgress = useCallback((p: number) => setProgress((cur) => Math.max(cur, p)), []);

  useEffect(() => startScroll(reduced), [reduced]);

  return (
    <div id="top">
      <Preloader progress={progress} />
      <Nav />
      <main>
        <Stage onProgress={onProgress} />
        <Showcase />
      </main>
      <Footer />
      <MobileBar />
      <QuoteDrawer />
      <div className="grain" aria-hidden />
    </div>
  );
}
