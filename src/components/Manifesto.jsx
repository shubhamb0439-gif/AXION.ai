import { useEffect, useRef } from 'react';
import { manifesto, stack } from '../content.js';

// Words light up one by one as the paragraph scrolls through the viewport.
export default function Manifesto() {
  const ref = useRef(null);
  const words = manifesto.split(' ');

  useEffect(() => {
    const el = ref.current;
    const spans = el.querySelectorAll('.mf__word');
    let raf;
    const update = () => {
      raf = null;
      const r = el.getBoundingClientRect();
      const vh = window.innerHeight;
      const p = Math.min(1, Math.max(0, (vh * 0.85 - r.top) / (r.height + vh * 0.35)));
      const lit = Math.floor(p * spans.length * 1.05);
      spans.forEach((s, i) => s.classList.toggle('lit', i < lit));
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <section className="section mf" id="manifesto">
      <div className="wrap">
        <span className="eyebrow" data-reveal>
          <img src="/logo-mark.png" alt="" className="eyebrow__mark" /> The singularity of what we do
        </span>
        <p className="mf__text" ref={ref}>
          {words.map((w, i) => (
            <span key={i} className="mf__word">
              {w}{' '}
            </span>
          ))}
        </p>
      </div>

      <div className="marquee" aria-label="Technologies we work with">
        <div className="marquee__track">
          {[...stack, ...stack].map((s, i) => (
            <span key={i}>
              {s}
              <i aria-hidden="true">✦</i>
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
