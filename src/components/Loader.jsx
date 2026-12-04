import { useEffect, useRef, useState } from 'react';
import './loader.css';

/*
 * Intro: a ring of light closes around the logo mark while assets load,
 * the horizon line stretches out, then the screen opens through the ring
 * — you "cross the horizon" into the site.
 */
const MIN_MS = 2600;
const CIRC = 2 * Math.PI * 80;

export default function Loader() {
  const [gone, setGone] = useState(false);
  const root = useRef(null);
  const num = useRef(null);
  const arc = useRef(null);
  const head = useRef(null);
  const line = useRef(null);

  useEffect(() => {
    const html = document.documentElement;
    html.classList.add('is-loading');
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
    window.scrollTo(0, 0);

    let ready = false;
    const loaded = new Promise((r) =>
      document.readyState === 'complete' ? r() : window.addEventListener('load', r, { once: true })
    );
    Promise.all([loaded, document.fonts ? document.fonts.ready : null]).then(() => (ready = true));
    const failsafe = setTimeout(() => (ready = true), 7000);

    const start = performance.now();
    let shown = 0;
    let raf;
    let finishing = false;

    const tick = (now) => {
      const t = Math.min(1, (now - start) / MIN_MS);
      const eased = 1 - Math.pow(1 - t, 2.2);
      const target = ready ? eased * 100 : Math.min(90, eased * 100);
      shown += (target - shown) * 0.12;
      const p = Math.min(100, shown);

      num.current.textContent = String(Math.round(p)).padStart(3, '0');
      arc.current.style.strokeDashoffset = String(CIRC * (1 - p / 100));
      head.current.style.transform = `rotate(${(p / 100) * 360}deg)`;
      line.current.style.transform = `translate(-50%, -50%) scaleX(${p / 100})`;

      if (ready && t >= 1 && p > 99.4 && !finishing) {
        finishing = true;
        num.current.textContent = '100';
        root.current.classList.add('is-out');
        // let the hero start its entrance as the ring opens
        setTimeout(() => html.classList.remove('is-loading'), 350);
        setTimeout(() => setGone(true), 1700);
        return;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(failsafe);
      html.classList.remove('is-loading');
    };
  }, []);

  if (gone) return null;

  return (
    <div className="loader" ref={root} role="status" aria-label="Loading Event Horizon">
      <div className="loader__glow" />
      <i className="loader__line" ref={line} />
      <div className="loader__ring">
        <svg viewBox="0 0 200 200" aria-hidden="true">
          <circle className="loader__track" cx="100" cy="100" r="80" />
          <circle
            className="loader__arc"
            ref={arc}
            cx="100"
            cy="100"
            r="80"
            strokeDasharray={CIRC}
            strokeDashoffset={CIRC}
          />
        </svg>
        <span className="loader__head" ref={head}>
          <i />
        </span>
        <img src="/logo-mark.png" alt="" className="loader__mark" />
      </div>
      <div className="loader__meta">
        <span>Approaching the horizon</span>
        <b ref={num}>000</b>
      </div>
    </div>
  );
}
