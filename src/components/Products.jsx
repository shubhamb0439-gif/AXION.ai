import { useEffect, useRef, useState } from 'react';
import { products } from '../content.js';
import './products.css';

/* ---------- small hooks ---------- */
function useInView(threshold = 0.25) {
  const ref = useRef(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { threshold });
    io.observe(ref.current);
    return () => io.disconnect();
  }, [threshold]);
  return [ref, inView];
}

function useCountUp(target, active, duration = 1800) {
  const [n, setN] = useState(0);
  const done = useRef(false);
  useEffect(() => {
    if (!active || done.current) return;
    done.current = true;
    let raf;
    const start = performance.now();
    const step = (t) => {
      const k = Math.min(1, (t - start) / duration);
      setN(target * (1 - Math.pow(1 - k, 3)));
      if (k < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [active, target, duration]);
  return n;
}

/* smooth SVG path through points (Catmull-Rom → Bézier) */
function smoothPath(pts) {
  let d = `M ${pts[0][0]} ${pts[0][1]}`;
  for (let i = 1; i < pts.length; i++) {
    const p0 = pts[i - 2] || pts[i - 1];
    const p1 = pts[i - 1];
    const p2 = pts[i];
    const p3 = pts[i + 1] || p2;
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += ` C ${c1[0].toFixed(1)} ${c1[1].toFixed(1)}, ${c2[0].toFixed(1)} ${c2[1].toFixed(1)}, ${p2[0]} ${p2[1]}`;
  }
  return d;
}
const toPts = (vals, w, h, pad = 6) =>
  vals.map((v, i) => [Math.round((i / (vals.length - 1)) * w), Math.round(h - pad - (v / 100) * (h - pad * 2))]);

/* ============================================================
   CALDWELL24 — live AI call console
   ============================================================ */
const SCRIPT = [
  { who: 'caller', text: 'Hi — can I book a cleaning for this Thursday?' },
  { who: 'ai', text: 'Of course. I have 11:30 AM or 4:15 PM open on Thursday. Which suits you?' },
  { who: 'caller', text: '4:15 works for me.' },
  { who: 'ai', text: 'You’re booked for Thursday at 4:15 PM. A confirmation is on its way by SMS.' },
];
const STAGES = [
  { k: 'Understand', d: 'Intent · Book appointment', at: 1 },
  { k: 'Schedule', d: 'Slot · Thu, 4:15 PM', at: 3 },
  { k: 'Confirm', d: 'SMS sent · CRM logged', at: 4 },
];

function CaldwellConsole() {
  const [ref, inView] = useInView(0.3);
  const [s, setS] = useState({ line: 0, chars: 0, hold: 0, done: false, secs: 0 });

  useEffect(() => {
    if (!inView) return;
    const started = performance.now();
    const id = setInterval(() => {
      setS((p) => {
        const secs = Math.floor((performance.now() - started) / 1000) + 0;
        const cur = SCRIPT[p.line];
        if (p.chars < cur.text.length) return { ...p, chars: p.chars + (cur.who === 'ai' ? 2 : 1), secs };
        if (p.line < SCRIPT.length - 1) {
          return p.hold < 22 ? { ...p, hold: p.hold + 1, secs } : { ...p, line: p.line + 1, chars: 0, hold: 0, secs };
        }
        if (!p.done) return { ...p, done: true, hold: 0, secs };
        return p.hold < 110 ? { ...p, hold: p.hold + 1, secs } : { line: 0, chars: 0, hold: 0, done: false, secs };
      });
    }, 34);
    return () => clearInterval(id);
  }, [inView]);

  const progress = s.done ? 4 : s.line + (s.chars >= SCRIPT[s.line].text.length ? 1 : 0);
  const typing = !s.done && s.chars < SCRIPT[s.line].text.length;
  const speaker = typing ? SCRIPT[s.line].who : 'idle';
  const mm = String(Math.floor(s.secs / 60)).padStart(2, '0');
  const ss = String(s.secs % 60).padStart(2, '0');

  return (
    <div className={`panel cw ${inView ? 'is-on' : ''}`} ref={ref}>
      <div className="panel__sheen" />
      <header className="cw__head">
        <div className={`cw__orb cw__orb--${speaker}`}>
          <i />
          <i />
          <b />
        </div>
        <div className="cw__id">
          <strong>Caldwell24</strong>
          <span>Inbound call · Sunrise Dental</span>
        </div>
        <div className="cw__live">
          <i /> {mm}:{ss}
        </div>
      </header>

      <div className={`cw__wave cw__wave--${speaker}`} aria-hidden="true">
        {Array.from({ length: 56 }).map((_, i) => (
          <span key={i} style={{ '--i': i, '--a': (0.35 + 0.65 * Math.abs(Math.sin(i * 0.38) * Math.cos(i * 0.11))).toFixed(2) }} />
        ))}
      </div>
      <div className="cw__speaking">
        {speaker === 'ai' ? 'Caldwell24 is speaking' : speaker === 'caller' ? 'Caller is speaking' : 'Listening…'}
      </div>

      <div className="cw__log">
        {SCRIPT.slice(0, s.line + 1).map((l, i) => {
          const text = i < s.line || s.done ? l.text : l.text.slice(0, s.chars);
          return (
            <div key={i} className={`cw__msg cw__msg--${l.who}`}>
              <span className="cw__who">{l.who === 'ai' ? 'Caldwell24' : 'Caller'}</span>
              <p>
                {text}
                {i === s.line && typing && <i className="cw__caret" />}
              </p>
            </div>
          );
        })}
      </div>

      <div className="cw__pipe">
        {STAGES.map((st, i) => {
          const state = progress >= st.at ? 'done' : progress >= (STAGES[i - 1]?.at ?? 0) ? 'active' : 'wait';
          return (
            <div key={st.k} className={`cw__stage is-${state}`}>
              <div className="cw__stagehead">
                <span className="cw__tick">{state === 'done' ? '✓' : String(i + 1).padStart(2, '0')}</span>
                <b>{st.k}</b>
              </div>
              <span className="cw__bar">
                <i />
              </span>
              <em>{st.d}</em>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* ============================================================
   VITARAN — distribution command centre
   ============================================================ */
const FEED = [
  { n: 'Ravi K.', a: 'Order placed', v: '₹18,450', loc: 'Jayanagar' },
  { n: 'Anita S.', a: 'Payment collected', v: '₹9,200', loc: 'Indiranagar' },
  { n: 'Farhan M.', a: 'Outlet check-in', v: 'Beat 7', loc: 'Whitefield' },
  { n: 'Meera P.', a: 'Order placed', v: '₹27,300', loc: 'Koramangala' },
  { n: 'Arjun R.', a: 'Return logged', v: '₹1,150', loc: 'HSR Layout' },
  { n: 'Divya N.', a: 'Payment collected', v: '₹14,800', loc: 'Malleshwaram' },
];
const SALES = [34, 48, 42, 61, 55, 72, 66, 84];
const CW = 320;
const CH = 130;

function Spark({ vals }) {
  const pts = toPts(vals, 64, 22, 3);
  return (
    <svg className="vt__spark" viewBox="0 0 64 22" preserveAspectRatio="none" aria-hidden="true">
      <path d={smoothPath(pts)} />
    </svg>
  );
}

function VitaranCommand() {
  const [ref, inView] = useInView(0.3);
  const [tick, setTick] = useState(0);
  const orders = useCountUp(342, inView);
  const coll = useCountUp(4.82, inView);
  const reps = useCountUp(27, inView, 1400);
  const vouchers = useCountUp(1284, inView, 2200);

  useEffect(() => {
    if (!inView) return;
    const id = setInterval(() => setTick((t) => t + 1), 2600);
    return () => clearInterval(id);
  }, [inView]);

  const pts = toPts(SALES, CW, CH, 10);
  const line = smoothPath(pts);
  const area = `${line} L ${CW} ${CH} L 0 ${CH} Z`;
  const last = pts[pts.length - 1];
  const feed = [0, 1, 2].map((k) => ({ ...FEED[(tick + k) % FEED.length], key: tick + k }));

  return (
    <div className={`panel vt ${inView ? 'is-on' : ''}`} ref={ref}>
      <div className="panel__sheen" />
      <header className="vt__head">
        <div>
          <strong>VITARAN</strong>
          <span>Command · South zone</span>
        </div>
        <span className="vt__pill">
          <i /> Live
        </span>
      </header>

      <div className="vt__kpis">
        <div>
          <span>Orders today</span>
          <b>{Math.round(orders)}</b>
          <Spark vals={[20, 35, 30, 52, 47, 66, 80]} />
        </div>
        <div>
          <span>Collections</span>
          <b>₹{coll.toFixed(2)}L</b>
          <Spark vals={[30, 28, 44, 40, 58, 62, 74]} />
        </div>
        <div>
          <span>Reps on field</span>
          <b>
            {Math.round(reps)}
            <small>/30</small>
          </b>
          <Spark vals={[50, 62, 70, 76, 82, 86, 90]} />
        </div>
      </div>

      <div className="vt__grid">
        <div className="vt__card vt__chart">
          <div className="vt__label">
            Weekly sales <em>+18.4%</em>
          </div>
          <div className="vt__plot">
          <svg viewBox={`0 0 ${CW} ${CH}`} preserveAspectRatio="none" aria-hidden="true">
            <defs>
              <linearGradient id="vtArea" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="rgba(225,233,250,0.28)" />
                <stop offset="100%" stopColor="rgba(225,233,250,0)" />
              </linearGradient>
            </defs>
            {[0.25, 0.5, 0.75].map((g) => (
              <line key={g} x1="0" x2={CW} y1={CH * g} y2={CH * g} className="vt__gridline" />
            ))}
            <path d={area} fill="url(#vtArea)" className="vt__area" />
            <path d={line} className="vt__line" pathLength="1" />
          </svg>
          <span className="vt__dot" style={{ left: `${(last[0] / CW) * 100}%`, top: `${(last[1] / CH) * 100}%` }} />
          </div>
        </div>

        <div className="vt__card vt__sync">
          <div className="vt__label">Tally sync</div>
          <div className="vt__flow">
            <span className="vt__node">Vitaran</span>
            <div className="vt__pipes" aria-hidden="true">
              <span className="vt__pipe vt__pipe--down">
                <i />
                <i />
                <i />
              </span>
              <span className="vt__pipe vt__pipe--up">
                <i />
                <i />
                <i />
              </span>
            </div>
            <span className="vt__node">Tally</span>
          </div>
          <div className="vt__syncstat">
            <b>{Math.round(vouchers).toLocaleString('en-IN')}</b>
            <span>vouchers synced today</span>
          </div>
        </div>
      </div>

      <div className="vt__card vt__feed">
        <div className="vt__label">
          Field activity <span className="vt__ago">updated just now</span>
        </div>
        <ul>
          {feed.map((f, i) => (
            <li key={f.key} className={i === 0 ? 'is-new' : ''}>
              <span className="vt__avatar">
                {f.n
                  .split(' ')
                  .map((w) => w[0])
                  .join('')}
              </span>
              <div>
                <b>{f.n}</b>
                <span>
                  {f.a} · {f.loc}
                </span>
              </div>
              <em>{f.v}</em>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

export default function Products() {
  return (
    <section className="section products" id="products">
      <div className="wrap">
        <div className="head">
          <span className="eyebrow" data-reveal>Our products</span>
          <h2 className="h2" data-reveal>
            Built in-house. <em>Proven in the field.</em>
          </h2>
          <p className="lede" data-reveal>
            Alongside client work, we build and run our own software products — the same engineering
            we bring to every engagement.
          </p>
        </div>

        {products.map((p, i) => (
          <article key={p.id} className={`prod ${i % 2 ? 'prod--flip' : ''}`} id={p.id}>
            <div className="prod__copy" data-reveal>
              <div className="prod__kind">
                <span>{String(i + 1).padStart(2, '0')}</span> {p.kind}
              </div>
              <h3 className="prod__name">{p.name}</h3>
              <p className="prod__headline">{p.headline}</p>
              <p className="prod__body">{p.body}</p>
              <ul className="prod__list">
                {p.features.map((f) => (
                  <li key={f}>{f}</li>
                ))}
              </ul>
              <a href="#contact" className="btn btn--ghost">
                Request a demo of {p.name} <span aria-hidden="true">→</span>
              </a>
            </div>
            <div className="prod__visual" data-reveal>
              <div className={`prod__halo prod__halo--${p.id}`} aria-hidden="true" />
              {p.id === 'caldwell' ? <CaldwellConsole /> : <VitaranCommand />}
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
