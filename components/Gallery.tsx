"use client";

import { useMemo, useState, useCallback, useEffect, useRef } from "react";
import { AnimatePresence } from "framer-motion";
import type { Work } from "@/lib/types";
import { GalleryItem } from "./GalleryItem";
import { ImageViewer } from "./ImageViewer";

interface GalleryProps {
  works: Work[];
}

/**
 * Gallery — diagonal asymmetric grid + Neverland scroll-reveal.
 *
 * Layout: CSS Grid `.dgallery` with `nth-child(4n+N)` stagger.
 * Reveal: IntersectionObserver adds `.in` to `.ns-reveal` elements.
 * Filter: series tabs with ::before scaleX fill animation.
 */
export function Gallery({ works }: GalleryProps) {
  const [activeSeries, setActiveSeries] = useState("all");
  const [viewerWorkId, setViewerWorkId] = useState<string | null>(null);
  const galleryRef = useRef<HTMLDivElement>(null);

  // Filter works by active series
  const visibleWorks = useMemo(
    () =>
      works.filter(
        (w) => w.visible && (activeSeries === "all" || w.series === activeSeries),
      ),
    [works, activeSeries],
  );

  // Extract unique series for filter bar
  const allSeries = useMemo(() => {
    const set = new Set(works.filter((w) => w.series).map((w) => w.series));
    return Array.from(set);
  }, [works]);

  // ── Neverland scroll-reveal via IntersectionObserver ──
  useEffect(() => {
    if (!galleryRef.current) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("in");
          }
        });
      },
      { threshold: 0.1, rootMargin: "0px 0px -8% 0px" },
    );

    const items = galleryRef.current.querySelectorAll(".ns-reveal");
    items.forEach((el) => observer.observe(el));

    return () => observer.disconnect();
  }, [visibleWorks]);

  const handleOpen = useCallback((workId: string) => {
    setViewerWorkId(workId);
  }, []);

  const handleClose = useCallback(() => {
    setViewerWorkId(null);
  }, []);

  return (
    <>
      {/* Series Filter */}
      <section className="series-section" id="works">
        <div className="series-header">
          <h2>Works</h2>
          <div className="series-tabs">
            <button
              className={`sb-btn ${activeSeries === "all" ? "active" : ""}`}
              onClick={() => setActiveSeries("all")}
            >
              <span>ALL</span>
            </button>
            {allSeries.map((s) => (
              <button
                key={s}
                className={`sb-btn ${activeSeries === s ? "active" : ""}`}
                onClick={() => setActiveSeries(s)}
              >
                <span>{s.replace(/-/g, " ").toUpperCase()}</span>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Diagonal Asymmetric Gallery */}
      <div className="dgallery" ref={galleryRef}>
        {visibleWorks.map((work, i) => (
          <GalleryItem
            key={work.id}
            work={work}
            index={i}
            onOpen={handleOpen}
          />
        ))}
      </div>

      {/* Image Viewer */}
      <AnimatePresence>
        {viewerWorkId && (
          <ImageViewer
            works={visibleWorks}
            initialWorkId={viewerWorkId}
            onClose={handleClose}
          />
        )}
      </AnimatePresence>
    </>
  );
}
