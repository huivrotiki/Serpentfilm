import { useState, useEffect } from 'react';

export default function Loader() {
  const [out, setOut] = useState(false);

  useEffect(() => {
    const t1 = setTimeout(() => setOut(true), 400);
    const t2 = setTimeout(() => document.body.classList.add('loaded'), 700);
    // Fallback
    const t3 = setTimeout(() => {
      setOut(true);
      document.body.classList.add('loaded');
    }, 4000);
    return () => { clearTimeout(t1); clearTimeout(t2); clearTimeout(t3); };
  }, []);

  return (
    <div className={`loader${out ? ' out' : ''}`} id="loader">
      <span className="l-name">cyberbabyangll</span>
      <div className="l-bar">
        <div className="l-fill" />
      </div>
    </div>
  );
}
