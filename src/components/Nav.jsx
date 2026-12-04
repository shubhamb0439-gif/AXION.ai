import { useEffect, useState } from 'react';
import { nav } from '../content.js';

export default function Nav() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header className={`nav ${scrolled ? 'nav--scrolled' : ''} ${open ? 'nav--open' : ''}`}>
      <a href="#top" className="nav__brand" aria-label="Event Horizon — home" onClick={() => setOpen(false)}>
        <img src="/logo-wordmark.png" alt="Event Horizon" />
      </a>
      <nav className="nav__links" aria-label="Primary">
        {nav.map((l) => (
          <a key={l.href} href={l.href} onClick={() => setOpen(false)}>
            {l.label}
          </a>
        ))}
        <a href="#contact" className="btn btn--sm btn--light" onClick={() => setOpen(false)}>
          Contact us
        </a>
      </nav>
      <button
        className="nav__toggle"
        aria-label={open ? 'Close menu' : 'Open menu'}
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
      >
        <span />
        <span />
      </button>
    </header>
  );
}
