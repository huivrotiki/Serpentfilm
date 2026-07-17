"use client";

import { useEffect, useRef } from "react";
import type { Work, Settings } from "@/lib/types";
import { Footer } from "./Footer";
import { useAdminOverlay } from "./AdminOverlay";

interface PageShellProps {
  works: Work[];
  settings: Settings;
  artistName?: string;
  instagramUrl?: string;
  emailAddress?: string;
  aboutHeading?: string;
  aboutText?: string;
  children: React.ReactNode;
}

/**
 * Client-side shell that wraps the page content and provides:
 * 1. Footer with triple-click admin trigger
 * 2. Admin overlay (circular reveal)
 */
export function PageShell({
  works,
  settings,
  artistName,
  instagramUrl,
  emailAddress,
  aboutHeading,
  aboutText,
  children,
}: PageShellProps) {
  const { handleOpen, overlay } = useAdminOverlay(works, settings);
  const shellRef = useRef<HTMLDivElement>(null);

  // IntersectionObserver for .ns-reveal sections (about, contact)
  useEffect(() => {
    const el = shellRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) entry.target.classList.add("in");
        });
      },
      { threshold: 0.1, rootMargin: "0px 0px -8% 0px" },
    );
    el.querySelectorAll(".ns-reveal").forEach((node) => observer.observe(node));
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={shellRef}>
      {children}

      {/* About */}
      <section className="about ns-reveal" id="about">
        <div className="divider" />
        <h2>{aboutHeading || "Where form dissolves into feeling"}</h2>
        <p>
          {aboutText ||
            "Dark romanticism rendered in graphite, ink, and oil. Each work explores the space between body and spirit — where beauty decays into something more honest."}
        </p>
      </section>

      {/* Contact */}
      <section className="contact ns-reveal" id="contact">
        <div className="contact-links">
          {instagramUrl ? (
            <a
              href={instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
            >
              Follow on Instagram →
            </a>
          ) : (
            <a
              href="https://instagram.com/cyberbabyangll"
              target="_blank"
              rel="noopener noreferrer"
            >
              Follow on Instagram →
            </a>
          )}
          {emailAddress && (
            <a href={`mailto:${emailAddress}`}>
              {emailAddress}
            </a>
          )}
        </div>
      </section>

      {/* Footer with admin entry */}
      <Footer artistName={artistName} onAdminOpen={handleOpen} />

      {/* Admin overlay */}
      {overlay}

      {/* Grain overlays */}
      <div className="grain" />
      <div className="g-grain" />
    </div>
  );
}
