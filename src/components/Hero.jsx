import { useEffect, useRef } from 'react';
import { useSettings } from '../contexts/SettingsContext';

export default function Hero() {
  const { settings } = useSettings();
  const hRef = useRef(null);
  const pRef = useRef(null);
  const rafRef = useRef(null);

  useEffect(() => {
    let rafPending = false;
    
    function updateHeroFade() {
      const vh = window.innerHeight;
      const y = window.scrollY;
      const fadeDistance = vh * 0.5;
      const opacity = Math.max(0, 1 - (y / fadeDistance));
      const translateY = -y * 0.2;

      if (hRef.current) {
        hRef.current.style.opacity = opacity;
        hRef.current.style.transform = `translateY(${translateY}px)`;
      }
      if (pRef.current) {
        pRef.current.style.opacity = opacity * 0.8;
        pRef.current.style.transform = `translateY(${translateY * 0.6}px)`;
      }
      rafPending = false;
    }

    function onScroll() {
      if (!rafPending) {
        rafPending = true;
        rafRef.current = requestAnimationFrame(updateHeroFade);
      }
    }

    window.addEventListener('scroll', onScroll, { passive: true });
    updateHeroFade();

    return () => {
      window.removeEventListener('scroll', onScroll);
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  // Content is admin-only (password-protected), safe for innerHTML.
  return (
    <section className="hero">
      <h1 id="ht" ref={hRef}>{settings.artistName}</h1>
      <p className="sub" ref={pRef}>{settings.artistBio}</p>
      <div className="hero-line" />
      <span className="scroll-label">SCROLL</span>
    </section>
  );
}
