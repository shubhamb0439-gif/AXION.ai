import { process } from '../content.js';

export default function Process() {
  return (
    <section className="section" id="process">
      <div className="wrap">
        <div className="head head--center">
          <span className="eyebrow" data-reveal>How we work</span>
          <h2 className="h2" data-reveal>
            A trajectory built for <em>velocity.</em>
          </h2>
        </div>

        <ol className="orbit">
          {process.map((s, i) => (
            <li key={s.no} className="orbit__step" data-reveal style={{ '--d': `${i * 120}ms` }}>
              <div className="orbit__node">
                <span>{s.no}</span>
              </div>
              <div className="orbit__sub">{s.sub}</div>
              <h3>{s.title}</h3>
              <p>{s.body}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
