"use client";

import { useState, useEffect, useCallback } from "react";
import { motion } from "framer-motion";
import type { Work } from "@/lib/types";
import { useLenis } from "./SmoothScroll";

interface ImageViewerProps {
  works: Work[];
  initialWorkId: string;
  onClose: () => void;
}

export function ImageViewer({
  works,
  initialWorkId,
  onClose,
}: ImageViewerProps) {
  const lenis = useLenis();
  const [currentIndex, setCurrentIndex] = useState(() =>
    works.findIndex((w) => w.id === initialWorkId),
  );
  const [hiresLoaded, setHiresLoaded] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const current = works[currentIndex];

  // Lock scroll on open
  useEffect(() => {
    lenis?.stop();
    document.body.style.overflow = "hidden";
    return () => {
      lenis?.start();
      document.body.style.overflow = "";
    };
  }, [lenis]);

  // Progressive loading: swap to hi-res
  useEffect(() => {
    setHiresLoaded(false);
    if (current?.srcHires && current.srcHires !== current.src) {
      const img = new Image();
      img.onload = () => setHiresLoaded(true);
      img.src = current.srcHires;
    }
  }, [current]);

  // Keyboard navigation
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowLeft") navigate(-1);
      if (e.key === "ArrowRight") navigate(1);
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  });

  const navigate = useCallback(
    (dir: number) => {
      setCurrentIndex((prev) => (prev + dir + works.length) % works.length);
    },
    [works.length],
  );

  // Touch swipe
  const [touchStart, setTouchStart] = useState<number | null>(null);

  if (!current) return null;

  return (
    <motion.div
      className="viewer open"
      style={{
        opacity: 1,
        visibility: "visible",
        backdropFilter: "blur(24px)",
      }}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.35 }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      {/* Close */}
      <button className="v-ui v-x" onClick={onClose}>
        Close
      </button>

      {/* Prev */}
      <button
        className="v-ui v-arr v-prv"
        onClick={(e) => {
          e.stopPropagation();
          navigate(-1);
        }}
      >
        &larr;
      </button>

      {/* Next */}
      <button
        className="v-ui v-arr v-nxt"
        onClick={(e) => {
          e.stopPropagation();
          navigate(1);
        }}
      >
        &rarr;
      </button>

      {/* Stage */}
      <div
        className={`v-stage ${isFullscreen ? "fullscreen" : ""}`}
        onDoubleClick={() => setIsFullscreen((f) => !f)}
        onTouchStart={(e) => setTouchStart(e.touches[0].clientX)}
        onTouchEnd={(e) => {
          if (touchStart === null) return;
          const dx = e.changedTouches[0].clientX - touchStart;
          if (Math.abs(dx) > 50) navigate(dx > 0 ? -1 : 1);
          setTouchStart(null);
        }}
      >
        <motion.img
          key={current.id}
          layoutId={`gallery-item-${current.id}`}
          src={hiresLoaded ? current.srcHires : current.src}
          alt={current.title}
          className="v-img"
          draggable={false}
          style={{
            maxWidth: isFullscreen ? "100%" : "85%",
            maxHeight: isFullscreen ? "100dvh" : "85dvh",
          }}
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.85, opacity: 0 }}
          transition={{
            type: "spring",
            stiffness: 200,
            damping: 25,
          }}
        />
      </div>

      {/* Info bar */}
      <div className="v-ui v-bot">
        <div className="vt">{current.title}</div>
        <div className="vc">
          {String(currentIndex + 1).padStart(2, "0")} /{" "}
          {String(works.length).padStart(2, "0")}
        </div>
      </div>
    </motion.div>
  );
}
