import { cloudPillars } from '../content.js';

export default function Cloud() {
  return (
    <section className="section cloud" id="cloud">
      <div className="cloud__bg" aria-hidden="true">
        <img src="/images/earth-horizon.jpg" alt="" loading="lazy" />
      </div>
      <div className="wrap">
        <div className="cloud__intro">
          <div className="head">
            <span className="eyebrow" data-reveal>Cloud & security</span>
            <h2 className="h2" data-reveal>
              Secure by design. <em>Hosted at planetary scale.</em>
            </h2>
            <p className="lede" data-reveal>
              We architect, deploy and operate on the two clouds enterprises trust most. Your software
              lands on hardened infrastructure, with security practices built into every stage of
              delivery.
            </p>
          </div>
          <div className="clouds" data-reveal>
            <div className="cloudcard">
              <span className="cloudcard__k">Microsoft</span>
              <b>Azure</b>
              <span>App Service · AKS · Functions · Entra ID · Key Vault · Azure SQL</span>
            </div>
            <div className="cloudcard">
              <span className="cloudcard__k">Amazon</span>
              <b>AWS</b>
              <span>ECS · Lambda · RDS · S3 · CloudFront · IAM · KMS</span>
            </div>
          </div>
        </div>

        <div className="pillars">
          {cloudPillars.map((p, i) => (
            <div key={p.title} className="pillar">
              <div data-reveal style={{ '--d': `${(i % 3) * 90}ms` }}>
                <span className="pillar__idx">{String(i + 1).padStart(2, '0')}</span>
                <h3>{p.title}</h3>
                <p>{p.body}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
