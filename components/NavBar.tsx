'use client';

import { useCallback } from 'react';

const NAV_LINKS = [
  { label: 'Works', href: 'works' },
  { label: 'About', href: 'about' },
  { label: 'Contact', href: 'contact' },
];

export default function NavBar() {
  const handleNavClick = useCallback(
    (e: React.MouseEvent<HTMLAnchorElement>, id: string) => {
      e.preventDefault();
      const el = document.getElementById(id);
      if (!el) return;
      const lenis = (window as unknown as { lenis?: { scrollTo: (el: HTMLElement) => void } }).lenis;
      if (lenis) {
        lenis.scrollTo(el);
      } else {
        el.scrollIntoView({ behavior: 'smooth' });
      }
    },
    [],
  );

  return (
    <nav className="nav">
      {/* Graphic mark — 3 thin lines */}
      <div className="nav-mark" aria-hidden="true">
        <span /><span /><span />
      </div>
      <ul className="nav-links">
        {NAV_LINKS.map(({ label, href }) => (
          <li key={href}>
            <a href={`#${href}`} onClick={(e) => handleNavClick(e, href)}>
              {label}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
