"use client";

import { useRef, useEffect } from "react";

interface HeroSectionProps {
  artistName?: string;
  subtitle?: string;
}

export default function HeroSection({
  artistName = "Cyberbabyangll",
  subtitle = "Graphite \u00b7 Ink \u00b7 Oil",
}: HeroSectionProps) {
  const heroRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const hero = heroRef.current;
    if (!hero) return;

    function onScroll() {
      const scrollY = window.scrollY;
      const vh = window.innerHeight;
      const p = Math.min(scrollY / vh, 1.5);
      hero!.style.opacity = String(Math.max(0, 1 - p * 1.2));
      hero!.style.transform = `translateY(${scrollY * 0.3}px)`;
    }

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <section ref={heroRef} className="hero">
      <h1 style={{ opacity: 0, transform: "translateY(40px)", animation: "heroIn 1.4s cubic-bezier(0.4,0,0.2,1) 0.6s forwards" }}>
        {artistName}
      </h1>

      <p className="sub" style={{ opacity: 0, transform: "translateY(20px)", animation: "heroIn 1.2s ease 1.1s forwards" }}>
        {subtitle}
      </p>

      <div className="hero-line" style={{ opacity: 0, animation: "heroIn 1s ease 1.6s forwards" }} />

      <span className="scroll-label" style={{ opacity: 0, animation: "heroIn 1s ease 1.8s forwards" }}>
        scroll ↓
      </span>
    </section>
  );
}
