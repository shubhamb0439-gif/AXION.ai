import { services } from '../content.js';

const track = (e) => {
  const r = e.currentTarget.getBoundingClientRect();
  e.currentTarget.style.setProperty('--mx', `${e.clientX - r.left}px`);
  e.currentTarget.style.setProperty('--my', `${e.clientY - r.top}px`);
};

export default function Services() {
  return (
    <section className="section" id="services">
      <div className="wrap">
        <div className="head">
          <span className="eyebrow" data-reveal>Services</span>
          <h2 className="h2" data-reveal>
            Everything you need to go from <em>idea</em> to <em>orbit.</em>
          </h2>
          <p className="lede" data-reveal>
            A senior engineering team that plugs into your business, moves fast, and leaves behind
            software that is secure, documented and built to last.
          </p>
        </div>

        <div className="svc">
          {services.map((s, i) => (
            <article
              key={s.no}
              className="svc__card"
              data-reveal
              style={{ '--d': `${(i % 3) * 90}ms` }}
              onPointerMove={track}
            >
              <div className="svc__no">{s.no}</div>
              <h3>{s.title}</h3>
              <p>{s.body}</p>
              <ul className="tags">
                {s.tags.map((t) => (
                  <li key={t}>{t}</li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
