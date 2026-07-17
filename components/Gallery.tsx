"use client";

import { useMemo, useState, useCallback, useEffect } from "react";
import { AnimatePresence } from "framer-motion";
import type { Work } from "@/lib/types";
import { calculateScatter, seedFromIds } from "@/lib/scatter";
import { GalleryItem } from "./GalleryItem";
import { ImageViewer } from "./ImageViewer";

interface GalleryProps {
  works: Work[];
}

export function Gallery({ works }: GalleryProps) {
  const [activeSeries, setActiveSeries] = useState("all");
  const [viewerWorkId, setViewerWorkId] = useState<string | null>(null);
  const [containerWidth, setContainerWidth] = useState(1440);

  // Filter works by active series
  const visibleWorks = useMemo(
    () =>
      works.filter(
        (w) => w.visible && (activeSeries === "all" || w.series === activeSeries),
      ),
    [works, activeSeries],
  );

  // Generate stable seed from visible work IDs
  const seed = useMemo(
    () => seedFromIds(visibleWorks.map((w) => w.id)),
    [visibleWorks],
  );

  // Calculate scatter positions
  const scatter = useMemo(
    () => calculateScatter(visibleWorks.length, containerWidth, seed),
    [visibleWorks.length, containerWidth, seed],
  );

  // Track container width for collision detection accuracy
  useEffect(() => {
    const update = () => setContainerWidth(window.innerWidth * 0.9); // 90vw gallery
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);

  // Extract unique series for filter bar
  const allSeries = useMemo(() => {
    const set = new Set(works.filter((w) => w.series).map((w) => w.series));
    return Array.from(set);
  }, [works]);

  const handleOpen = useCallback((workId: string) => {
    setViewerWorkId(workId);
  }, []);

  const handleClose = useCallback(() => {
    setViewerWorkId(null);
  }, []);

  const isMobile = containerWidth < 680;

  return (
    <>
      {/* Series Filter */}
      <div className="series-bar" id="seriesBar">
        <button
          className={`sb-btn ${activeSeries === "all" ? "active" : ""}`}
          onClick={() => setActiveSeries("all")}
        >
          ALL
        </button>
        {allSeries.map((s) => (
          <button
            key={s}
            className={`sb-btn ${activeSeries === s ? "active" : ""}`}
            onClick={() => setActiveSeries(s)}
          >
            {s.replace(/-/g, " ").toUpperCase()}
          </button>
        ))}
      </div>

      {/* Scattered Gallery */}
      <section className="gallery-wrap" id="works">
        <div
          className="gallery-scattered"
          style={{
            height: isMobile ? "auto" : `${scatter.totalHeight}px`,
          }}
        >
          {/* Primary set */}
          {visibleWorks.map((work, i) => (
            <GalleryItem
              key={work.id}
              work={work}
              position={
                isMobile
                  ? { left: 0, top: 0, width: 100 }
                  : scatter.positions[i]
              }
              index={i}
              onOpen={handleOpen}
            />
          ))}

          {/* Duplicate set for infinite scroll seamlessness */}
          {!isMobile &&
            visibleWorks.map((work, i) => (
              <GalleryItem
                key={`dup-${work.id}`}
                work={work}
                position={{
                  ...scatter.positions[i],
                  top: scatter.positions[i].top + scatter.totalHeight,
                }}
                index={i + visibleWorks.length}
                onOpen={handleOpen}
              />
            ))}
        </div>
      </section>

      {/* Image Viewer (FLIP animation via layoutId) */}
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
