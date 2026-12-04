import { useState } from 'react';
import { contact } from '../content.js';

const interests = ['New product / MVP', 'Custom software', 'AI & automation', 'Cloud & security', 'Caldwell24', 'VITARAN'];

export default function Contact() {
  const [picked, setPicked] = useState([]);
  const [form, setForm] = useState({ name: '', email: '', company: '', message: '' });

  const toggle = (i) => setPicked((p) => (p.includes(i) ? p.filter((x) => x !== i) : [...p, i]));
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  // No backend yet: compose an email in the visitor's mail client.
  const submit = (e) => {
    e.preventDefault();
    const subject = `Project enquiry — ${form.name}${form.company ? ` (${form.company})` : ''}`;
    const lines = [`Name: ${form.name}`, `Email: ${form.email}`];
    if (form.company) lines.push(`Company: ${form.company}`);
    if (picked.length) lines.push(`Interested in: ${picked.join(', ')}`);
    const body = [...lines, '', form.message].join('\n');
    window.location.href = `mailto:${contact.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  };

  return (
    <section className="section contact" id="contact">
      <div className="contact__bg" aria-hidden="true">
        <img src="/images/deep-galaxy.jpg" alt="" loading="lazy" />
      </div>
      <div className="wrap contact__grid">
        <div className="contact__copy">
          <span className="eyebrow" data-reveal>Contact us</span>
          <h2 className="h2 h2--xl" data-reveal>
            Cross the <em>horizon</em>
            <br />
            with us.
          </h2>
          <p className="lede" data-reveal>
            Tell us what you’re building. We’ll respond within one business day with next steps — and
            an honest view of how fast we can get you there.
          </p>

          <ul className="channels" data-reveal>
            <li>
              <span>Email</span>
              <a href={`mailto:${contact.email}`}>{contact.email}</a>
            </li>
            <li>
              <span>Phone</span>
              <a href={contact.phoneHref}>{contact.phone}</a>
            </li>
            <li>
              <span>Discovery call</span>
              <a href={contact.calendly} target="_blank" rel="noreferrer">
                Book 30 minutes →
              </a>
            </li>
          </ul>
        </div>

        <form className="form" onSubmit={submit} data-reveal>
          <div className="form__row">
            <label>
              <span>Name</span>
              <input required value={form.name} onChange={set('name')} autoComplete="name" />
            </label>
            <label>
              <span>Email</span>
              <input required type="email" value={form.email} onChange={set('email')} autoComplete="email" />
            </label>
          </div>
          <label>
            <span>Company</span>
            <input value={form.company} onChange={set('company')} autoComplete="organization" />
          </label>

          <fieldset>
            <legend>I’m interested in</legend>
            <div className="pills">
              {interests.map((i) => (
                <button
                  type="button"
                  key={i}
                  className={`pill ${picked.includes(i) ? 'pill--on' : ''}`}
                  aria-pressed={picked.includes(i)}
                  onClick={() => toggle(i)}
                >
                  {i}
                </button>
              ))}
            </div>
          </fieldset>

          <label>
            <span>Tell us about your project</span>
            <textarea required rows={4} value={form.message} onChange={set('message')} />
          </label>

          <button className="btn btn--light btn--block" type="submit">
            Send message <span aria-hidden="true">→</span>
          </button>
        </form>
      </div>
      <span className="credit">Image: NASA, ESA, Hubble</span>
    </section>
  );
}
