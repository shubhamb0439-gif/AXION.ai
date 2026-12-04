import { useEffect } from 'react';
import Loader from './components/Loader.jsx';
import Nav from './components/Nav.jsx';
import Hero from './components/Hero.jsx';
import Manifesto from './components/Manifesto.jsx';
import Services from './components/Services.jsx';
import Products from './components/Products.jsx';
import Cloud from './components/Cloud.jsx';
import Process from './components/Process.jsx';
import Cliffs from './components/Cliffs.jsx';
import Contact from './components/Contact.jsx';
import Footer from './components/Footer.jsx';

export default function App() {
  // one observer drives every [data-reveal] entrance animation
  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add('is-in');
            io.unobserve(e.target);
          }
        }),
      { rootMargin: '0px 0px -10% 0px', threshold: 0.12 }
    );
    document.querySelectorAll('[data-reveal]').forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  return (
    <>
      <Loader />
      <Nav />
      <main>
        <Hero />
        <Manifesto />
        <Services />
        <Products />
        <Cloud />
        <Process />
        <Cliffs />
        <Contact />
      </main>
      <Footer />
    </>
  );
}
