import { useEffect, useRef } from 'react';

/*
 * Scroll-driven hero story around a gravitationally-lensed black hole.
 * Rendered with plain Canvas 2D (no WebGL), so it works on every GPU:
 *  - streaky ring + disk textures are generated once per resize
 *  - each frame composites them: back disk → shadow → lensed halo → photon ring → front disk
 *  - a bright "beaming" hotspot travels around the halo as you scroll
 */

const chapters = [
  {
    no: '01',
    tag: 'Software studio',
    title: 'Software, engineered at the edge of what’s possible.',
    body: 'Event Horizon designs, builds and ships secure products on demand — from AI receptionists to distributor platforms — hosted on Azure and AWS.',
  },
  {
    no: '02',
    tag: 'Gravity',
    title: 'Every idea has a pull. We find its centre.',
    body: 'In days, not months, we map the problem, shape the architecture and design the experience — so you know exactly what’s being built, and why.',
  },
  {
    no: '03',
    tag: 'Acceleration',
    title: 'Then we bend time.',
    body: 'Senior engineers ship weekly releases, with security reviewed at every commit. Launches measured in weeks, not quarters.',
  },
];

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = (a, b, v) => {
  const t = clamp((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};
const mix = (a, b, t) => a + (b - a) * t;

function rng(seed) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const canvasOf = (w, h) => {
  const c = document.createElement('canvas');
  c.width = Math.ceil(w);
  c.height = Math.ceil(h);
  return c;
};

/* streaky annulus; `soft` adds a blurred copy for bloom */
function makeAnnulus(Rd, inner, outer, count, seed, stops, warm) {
  const Ri = inner * Rd;
  const Ro = outer * Rd;
  const S = Math.ceil(Ro * 2 + 8);
  const c = S / 2;
  const raw = canvasOf(S, S);
  const g = raw.getContext('2d');
  g.globalCompositeOperation = 'lighter';

  const base = g.createRadialGradient(c, c, Ri * 0.98, c, c, Ro);
  stops.forEach(([o, col]) => base.addColorStop(o, col));
  g.fillStyle = base;
  g.beginPath();
  g.arc(c, c, Ro, 0, Math.PI * 2);
  g.fill();

  const r = rng(seed);
  const unit = Rd / 150;
  for (let i = 0; i < count; i++) {
    const t = Math.pow(r(), 1.9);
    const rad = Ri + (Ro - Ri) * t;
    const a0 = r() * Math.PI * 2;
    const len = 0.3 + r() * 2.4;
    const w = r() < warm ? '255,244,232' : '236,242,255';
    g.lineWidth = (0.35 + r() * 1.9) * unit;
    g.strokeStyle = `rgba(${w},${((0.04 + r() * 0.22) * Math.pow(1 - t, 1.2)).toFixed(3)})`;
    g.beginPath();
    g.arc(c, c, rad, a0, a0 + len);
    g.stroke();
  }

  const out = canvasOf(S, S);
  const o = out.getContext('2d');
  o.filter = `blur(${Math.max(2, Rd * 0.09)}px)`;
  o.globalAlpha = 0.8;
  o.drawImage(raw, 0, 0);
  o.filter = `blur(${Math.max(1, Rd * 0.025)}px)`;
  o.globalAlpha = 1;
  o.drawImage(raw, 0, 0);
  o.filter = 'none';
  o.globalCompositeOperation = 'lighter';
  o.globalAlpha = 0.55;
  o.drawImage(raw, 0, 0);
  return { cv: out, S };
}

/* two hero layouts: 'center' (black hole above, copy below) or 'split' (copy left, hole right).
   Preview the other with ?hero=split or ?hero=center */
const DEFAULT_LAYOUT = 'center';
const getLayout = () => {
  const q = new URLSearchParams(window.location.search).get('hero');
  return q === 'split' || q === 'center' ? q : DEFAULT_LAYOUT;
};

export default function Hero() {
  const layout = getLayout();
  const section = useRef(null);
  const stage = useRef(null);
  const canvas = useRef(null);

  useEffect(() => {
    const sec = section.current;
    const st = stage.current;
    const cv = canvas.current;
    const ctx = cv.getContext('2d');
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let W, H, dpr, baseR, genR, ring, disk, halo, hot;

    const build = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 1.75);
      W = st.clientWidth;
      H = st.clientHeight;
      cv.width = Math.round(W * dpr);
      cv.height = Math.round(H * dpr);
      baseR =
        (W < 980
          ? Math.min(W * 0.17, H * 0.1)
          : layout === 'center'
            ? Math.min(W * 0.085, H * 0.115)
            : Math.min(W * 0.095, H * 0.15)) * dpr;
      genR = baseR * 1.2; // textures made for the largest zoom
      ring = makeAnnulus(
        genR, 1.07, 1.8, 750, 7,
        [[0, 'rgba(255,255,255,0)'], [0.03, 'rgba(255,255,255,0.9)'], [0.1, 'rgba(242,246,255,0.42)'], [0.26, 'rgba(215,226,255,0.12)'], [0.55, 'rgba(195,210,255,0.025)'], [1, 'rgba(190,205,255,0)']],
        0.25
      );
      disk = makeAnnulus(
        genR, 1.2, 5.6, 1500, 19,
        [[0, 'rgba(255,255,255,0)'], [0.06, 'rgba(255,250,244,0.7)'], [0.12, 'rgba(255,246,238,0.5)'], [0.4, 'rgba(225,232,250,0.16)'], [1, 'rgba(200,215,255,0)']],
        0.45
      );
      halo = canvasOf(ring.S, ring.S);
      hot = canvasOf(ring.S, ring.S);
    };
    build();
    window.addEventListener('resize', build);

    const mouse = { x: 0, y: 0, tx: 0, ty: 0 };
    const onMove = (e) => {
      mouse.tx = e.clientX / window.innerWidth - 0.5;
      mouse.ty = e.clientY / window.innerHeight - 0.5;
    };
    window.addEventListener('pointermove', onMove, { passive: true });

    let visible = true;
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
    io.observe(sec);

    let p = 0;
    let raf;
    let lastChapter = -1;
    const t0 = performance.now();

    const drawDisk = (cx, cy, s, k, rot, half, alpha) => {
      ctx.save();
      ctx.beginPath();
      if (half === 'back') ctx.rect(0, 0, cv.width, cy);
      else ctx.rect(0, cy, cv.width, cv.height - cy);
      ctx.clip();
      ctx.globalAlpha = alpha;
      ctx.translate(cx, cy);
      ctx.scale(s, s * k);
      ctx.rotate(rot);
      ctx.drawImage(disk.cv, -disk.S / 2, -disk.S / 2);
      ctx.restore();
    };

    const frame = (now) => {
      raf = requestAnimationFrame(frame);
      const rect = sec.getBoundingClientRect();
      const total = sec.offsetHeight - window.innerHeight;
      const target = clamp(-rect.top / Math.max(1, total));
      const ch = Math.min(3, Math.floor(target * 4 + 0.08));
      if (ch !== lastChapter) {
        st.dataset.chapter = ch;
        lastChapter = ch;
      }
      if (!visible || document.hidden) return;

      const time = reduced ? 0 : (now - t0) / 1000;
      p += (target - p) * (reduced ? 1 : 0.08);
      mouse.x += (mouse.tx - mouse.x) * 0.05;
      mouse.y += (mouse.ty - mouse.y) * 0.05;
      st.style.setProperty('--p', p.toFixed(4));

      // ---- story-driven camera ----
      const narrow = W < 980;
      const stacked = narrow || layout === 'center';
      const zoom = mix(1, 1.18, smooth(0, 0.5, p)) * mix(1, 0.9, smooth(0.6, 1, p));
      const R = baseR * zoom;
      const s = R / genR;
      const k = mix(0.045, 0.095, smooth(0.1, 0.75, p)) + mouse.y * 0.012;
      const cx = (W * (stacked ? 0.5 : 0.68) + mouse.x * -16) * dpr;
      const cy = H * (narrow ? 0.27 : stacked ? 0.33 : 0.5) * dpr + mouse.y * -10 * dpr;
      // the light sweeps around the hole as you scroll
      const theta = ((-160 + p * 320 + Math.sin(time * 0.3) * 4) * Math.PI) / 180;
      const rot = time * 0.05;
      const diskRot = time * 0.11;

      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.globalCompositeOperation = 'source-over';
      ctx.globalAlpha = 1;
      ctx.clearRect(0, 0, cv.width, cv.height);

      // deep-space bloom behind the hole
      const bg = ctx.createRadialGradient(cx, cy, 0, cx, cy, R * 7.5);
      bg.addColorStop(0, 'rgba(70,92,150,0.34)');
      bg.addColorStop(0.3, 'rgba(26,38,70,0.24)');
      bg.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, cv.width, cv.height);

      ctx.globalCompositeOperation = 'lighter';
      drawDisk(cx, cy, s, k, diskRot, 'back', 0.85);

      // the shadow
      ctx.globalCompositeOperation = 'source-over';
      const sh = ctx.createRadialGradient(cx, cy, 0, cx, cy, R * 1.02);
      sh.addColorStop(0, '#000');
      sh.addColorStop(0.96, '#000');
      sh.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = sh;
      ctx.beginPath();
      ctx.arc(cx, cy, R * 1.02, 0, Math.PI * 2);
      ctx.fill();

      // lensed halo with a travelling hotspot
      const S = ring.S;
      const hc = hot.getContext('2d');
      hc.setTransform(1, 0, 0, 1, 0, 0);
      hc.globalCompositeOperation = 'source-over';
      hc.clearRect(0, 0, S, S);
      hc.translate(S / 2, S / 2);
      hc.rotate(rot);
      hc.drawImage(ring.cv, -S / 2, -S / 2);
      hc.setTransform(1, 0, 0, 1, 0, 0);
      hc.globalCompositeOperation = 'destination-in';
      const hx = S / 2 + Math.cos(theta) * genR * 1.45;
      const hy = S / 2 + Math.sin(theta) * genR * 1.45;
      const hg = hc.createRadialGradient(hx, hy, 0, hx, hy, genR * 1.5);
      hg.addColorStop(0, 'rgba(0,0,0,1)');
      hg.addColorStop(1, 'rgba(0,0,0,0)');
      hc.fillStyle = hg;
      hc.fillRect(0, 0, S, S);

      const lc = halo.getContext('2d');
      lc.setTransform(1, 0, 0, 1, 0, 0);
      lc.globalCompositeOperation = 'source-over';
      lc.clearRect(0, 0, S, S);
      lc.globalAlpha = 0.5;
      lc.translate(S / 2, S / 2);
      lc.rotate(rot);
      lc.drawImage(ring.cv, -S / 2, -S / 2);
      lc.setTransform(1, 0, 0, 1, 0, 0);
      lc.globalAlpha = 1;
      lc.globalCompositeOperation = 'lighter';
      lc.drawImage(hot, 0, 0);
      lc.globalAlpha = 0.7;
      lc.drawImage(hot, 0, 0);
      lc.globalAlpha = 1;

      ctx.globalCompositeOperation = 'lighter';
      // upper lensed image — the disk's far side bent over the top
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, 0, cv.width, cy);
      ctx.clip();
      ctx.translate(cx, cy);
      ctx.scale(s, s * mix(1, 0.94, smooth(0.1, 0.75, p)));
      ctx.drawImage(halo, -S / 2, -S / 2);
      ctx.restore();
      // lower lensed image — thinner and dimmer
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, cy, cv.width, cv.height - cy);
      ctx.clip();
      ctx.globalAlpha = 0.5;
      ctx.translate(cx, cy);
      ctx.scale(s * 0.95, s * 0.93);
      ctx.drawImage(halo, -S / 2, -S / 2);
      ctx.restore();

      // photon ring
      ctx.globalAlpha = 1;
      ctx.strokeStyle = 'rgba(200,215,255,0.16)';
      ctx.lineWidth = 7 * dpr;
      ctx.beginPath();
      ctx.arc(cx, cy, R * 1.035, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(255,255,255,0.8)';
      ctx.lineWidth = 1.1 * dpr;
      ctx.stroke();

      // near side of the disk, in front of the shadow
      // fill the texture's inner hole so the band crosses the shadow unbroken
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, cy, cv.width, cv.height - cy);
      ctx.clip();
      ctx.translate(cx, cy);
      ctx.scale(1, k);
      const fill = ctx.createRadialGradient(0, 0, 0, 0, 0, R * 1.32);
      fill.addColorStop(0, 'rgba(255,252,248,0.62)');
      fill.addColorStop(0.8, 'rgba(255,252,248,0.6)');
      fill.addColorStop(1, 'rgba(255,252,248,0)');
      ctx.fillStyle = fill;
      ctx.beginPath();
      ctx.arc(0, 0, R * 1.32, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      drawDisk(cx, cy, s, k, diskRot, 'front', 1);
      drawDisk(cx, cy, s * 0.98, k * 0.7, diskRot + 1.3, 'front', 0.5);

      // near-side band: one continuous bar of light across the hole
      ctx.save();
      ctx.translate(cx, cy + R * 0.02);
      ctx.scale(1, k * 1.15);
      const band = ctx.createRadialGradient(0, 0, 0, 0, 0, R * 4.2);
      band.addColorStop(0, 'rgba(255,255,255,0.95)');
      band.addColorStop(0.18, 'rgba(250,252,255,0.75)');
      band.addColorStop(0.42, 'rgba(225,234,255,0.22)');
      band.addColorStop(1, 'rgba(210,225,255,0)');
      ctx.fillStyle = band;
      ctx.beginPath();
      ctx.arc(0, 0, R * 4.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // core bloom + anamorphic streak (the line in the logo)
      const bl = ctx.createRadialGradient(cx, cy, R * 0.6, cx, cy, R * 3.2);
      bl.addColorStop(0, 'rgba(200,215,255,0.10)');
      bl.addColorStop(1, 'rgba(200,215,255,0)');
      ctx.fillStyle = bl;
      ctx.fillRect(0, 0, cv.width, cv.height);

      const sw = cv.width;
      const sg = ctx.createLinearGradient(0, 0, sw, 0);
      sg.addColorStop(0, 'rgba(210,225,255,0)');
      sg.addColorStop(0.5, 'rgba(235,242,255,0.55)');
      sg.addColorStop(1, 'rgba(210,225,255,0)');
      ctx.fillStyle = sg;
      ctx.fillRect(0, cy - 0.75 * dpr, sw, 1.5 * dpr);
      ctx.globalAlpha = 0.12;
      ctx.fillRect(0, cy - 8 * dpr, sw, 16 * dpr);
      ctx.globalAlpha = 1;

      // gentle vignette
      ctx.globalCompositeOperation = 'source-over';
      const vg = ctx.createRadialGradient(cv.width / 2, cv.height / 2, Math.min(cv.width, cv.height) * 0.3, cv.width / 2, cv.height / 2, Math.max(cv.width, cv.height) * 0.75);
      vg.addColorStop(0, 'rgba(0,0,0,0)');
      vg.addColorStop(1, 'rgba(0,0,0,0.65)');
      ctx.fillStyle = vg;
      ctx.fillRect(0, 0, cv.width, cv.height);

      // darken behind the copy so it always reads
      const sc = stacked
        ? ctx.createLinearGradient(0, cv.height * (narrow ? 0.4 : 0.5), 0, cv.height * (narrow ? 0.62 : 0.72))
        : ctx.createLinearGradient(0, 0, cv.width * 0.55, 0);
      sc.addColorStop(0, stacked ? 'rgba(0,0,0,0)' : 'rgba(0,0,0,0.82)');
      sc.addColorStop(stacked ? 1 : 0.55, stacked ? 'rgba(0,0,0,0.7)' : 'rgba(0,0,0,0.55)');
      if (!stacked) sc.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = sc;
      ctx.fillRect(0, 0, cv.width, cv.height);
    };
    raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', build);
      window.removeEventListener('pointermove', onMove);
      io.disconnect();
    };
  }, []);

  return (
    <section className="story" id="top" ref={section}>
      <div className="story__stage" ref={stage} data-chapter="0" data-layout={layout}>
        <canvas className="story__canvas" ref={canvas} aria-hidden="true" />

        <div className="story__copy">
          <div className="story__chapters">
            {chapters.map((c, i) => {
              const Title = i === 0 ? 'h1' : 'h2';
              return (
                <div key={c.no} className="chapter" data-i={i}>
                  <span className="chapter__tag">
                    {c.no} — {c.tag}
                  </span>
                  <Title className="chapter__title">{c.title}</Title>
                  <p className="chapter__body">{c.body}</p>
                </div>
              );
            })}
            <div className="chapter chapter--final" data-i={3}>
              <span className="chapter__tag">04 — Beyond the horizon</span>
              <img src="/logo-wordmark.png" alt="Event Horizon" className="chapter__word" />
              <p className="chapter__body">
                Rapid, secure software — engineered on demand, hardened on Azure &amp; AWS, and supported long after launch.
              </p>
            </div>
          </div>
          <div className="hero__cta">
            <a href="#contact" className="btn btn--light">
              Start a project <span aria-hidden="true">→</span>
            </a>
            <a href="#products" className="btn btn--ghost">
              See our products
            </a>
          </div>
        </div>

        <div className="story__progress" aria-hidden="true">
          {['01', '02', '03', '04'].map((n, i) => (
            <span key={n} className="story__dot" data-i={i}>
              {n}
            </span>
          ))}
          <i className="story__track">
            <i />
          </i>
        </div>

        <div className="story__hint" aria-hidden="true">
          <span>Scroll to cross</span>
          <i />
        </div>
      </div>
    </section>
  );
}
