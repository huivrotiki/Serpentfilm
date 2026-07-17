import { useEffect, useRef } from 'react';
import { useSettings } from '../contexts/SettingsContext';

export default function About() {
  const { settings } = useSettings();
  const ref = useRef(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(entries => {
      entries.forEach(e => {
        if (e.isIntersecting) { e.target.classList.add('vis'); obs.unobserve(e.target); }
      });
    }, { threshold: 0.1 });
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  // Content is admin-only (password-protected), safe for innerHTML
  return (
    <section className="about rv" id="about" ref={ref}>
      <h2 id="aH" dangerouslySetInnerHTML={{ __html: settings.aboutHeading.replace(/\n/g, '<br>') }} />
      <div className="divider" />
      <p id="aT">{settings.aboutText}</p>
    </section>
  );
}
