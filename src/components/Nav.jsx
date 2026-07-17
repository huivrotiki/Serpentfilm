import { useState, useEffect } from 'react';
import { useSettings } from '../contexts/SettingsContext';

export default function Nav() {
  const [scrolled, setScrolled] = useState(false);
  const { settings } = useSettings();

  useEffect(() => {
    function onScroll() {
      setScrolled(window.scrollY > window.innerHeight * 0.5);
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleNavClick = (e, href) => {
    e.preventDefault();
    if (href === '#') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    const t = document.querySelector(href);
    if (t) t.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <nav id="mainNav" className={scrolled ? 'scrolled' : ''}>
      <a href="#" className="n-logo" id="nLogo" onClick={e => handleNavClick(e, '#')}>
        {settings.artistName}
      </a>
      <ul className="n-r">
        <li><a href="#works" onClick={e => handleNavClick(e, '#works')}>Works</a></li>
        <li><a href="#about" onClick={e => handleNavClick(e, '#about')}>About</a></li>
        <li><a href="#contact" onClick={e => handleNavClick(e, '#contact')}>Contact</a></li>
      </ul>
    </nav>
  );
}
