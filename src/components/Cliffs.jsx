import { useEffect, useRef } from 'react';

export default function Cliffs() {
  const img = useRef(null);

  useEffect(() => {
    const el = img.current;
    let raf;
    const update = () => {
      raf = null;
      const r = el.parentElement.getBoundingClientRect();
      const p = (r.top + r.height / 2 - window.innerHeight / 2) / window.innerHeight;
      el.style.transform = `translate3d(0, ${p * -12}%, 0) scale(1.18)`;
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <section className="cliffs" aria-label="Our promise">
      <img ref={img} src="/images/cosmic-cliffs.jpg" alt="The Cosmic Cliffs of the Carina Nebula, captured by the James Webb Space Telescope" loading="lazy" />
      <div className="cliffs__shade" />
      <div className="wrap cliffs__inner">
        <blockquote data-reveal>
          “We don’t build for launch day.
          <br />
          We build for <em>everything after it.</em>”
        </blockquote>
        <div className="cliffs__facts" data-reveal>
          <div>
            <b>Weekly</b>
            <span>demos of working software</span>
          </div>
          <div>
            <b>Day one</b>
            <span>CI/CD & security scanning</span>
          </div>
          <div>
            <b>100%</b>
            <span>code & IP ownership is yours</span>
          </div>
        </div>
      </div>
      <span className="credit">Image: NASA, ESA, CSA, STScI</span>
    </section>
  );
}
