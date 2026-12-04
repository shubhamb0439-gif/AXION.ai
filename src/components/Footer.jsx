import { contact, nav } from '../content.js';

export default function Footer() {
  return (
    <footer className="footer">
      <div className="wrap">
        <div className="footer__top">
          <div>
            <img src="/logo-mark.png" alt="" className="footer__mark" />
            <p className="footer__tag">
              Rapid, secure software — engineered on demand and hosted on Azure & AWS.
            </p>
          </div>
          <nav className="footer__nav" aria-label="Footer">
            {nav.map((l) => (
              <a key={l.href} href={l.href}>
                {l.label}
              </a>
            ))}
            <a href="#contact">Contact</a>
          </nav>
          <div className="footer__contact">
            <a href={`mailto:${contact.email}`}>{contact.email}</a>
            <a href={contact.phoneHref}>{contact.phone}</a>
          </div>
        </div>
        <img src="/logo-wordmark.png" alt="Event Horizon" className="footer__word" />
        <div className="footer__base">
          <span>© {new Date().getFullYear()} Event Horizon. All rights reserved.</span>
          <span>Space imagery courtesy of NASA, ESA, CSA & STScI.</span>
        </div>
      </div>
    </footer>
  );
}
