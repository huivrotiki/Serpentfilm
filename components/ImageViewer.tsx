"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import type { Work } from "@/lib/types";
import { useLenis } from "./SmoothScroll";

interface ImageViewerProps {
  works: Work[];
  initialWorkId: string;
  onClose: () => void;
}

export function ImageViewer({ works, initialWorkId, onClose }: ImageViewerProps) {
  const lenis = useLenis();
  const [currentIndex, setCurrentIndex] = useState(() =>
    Math.max(0, works.findIndex((w) => w.id === initialWorkId)),
  );
  const [isOpen, setIsOpen] = useState(false);
  const [isClosing, setIsClosing] = useState(false);
  const [transitioning, setTransitioning] = useState(false);
  const [slideDir, setSlideDir] = useState<"left" | "right" | null>(null);
  const [zoomLevel, setZoomLevel] = useState(1);
  const [panOffset, setPanOffset] = useState({ x: 0, y: 0 });
  const [isFullscreen, setIsFullscreen] = useState(false);

  const stageRef = useRef<HTMLDivElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);
  const isDragging = useRef(false);
  const dragStart = useRef({ x: 0, y: 0 });
  const panStart = useRef({ x: 0, y: 0 });
  const touchStartX = useRef<number | null>(null);
  const pinchStartDist = useRef<number | null>(null);

  const current = works[currentIndex];

  // Open animation
  useEffect(() => {
    requestAnimationFrame(() => setIsOpen(true));
  }, []);

  // Lock scroll
  useEffect(() => {
    lenis?.stop();
    document.body.style.overflow = "hidden";
    return () => {
      lenis?.start();
      document.body.style.overflow = "";
    };
  }, [lenis]);

  // Preload adjacent images
  useEffect(() => {
    const next = works[(currentIndex + 1) % works.length];
    const prev = works[(currentIndex - 1 + works.length) % works.length];
    if (next?.src) { const i = new window.Image(); i.src = next.src; }
    if (prev?.src) { const i = new window.Image(); i.src = prev.src; }
  }, [currentIndex, works]);

  // Reset zoom on image change
  useEffect(() => {
    setZoomLevel(1);
    setPanOffset({ x: 0, y: 0 });
  }, [currentIndex]);

  // Keyboard
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") handleClose();
      if (e.key === "ArrowLeft") navigate(-1);
      if (e.key === "ArrowRight") navigate(1);
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  });

  // Wheel zoom (passive: false needed)
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      setZoomLevel((z) => {
        const next = z - e.deltaY * 0.002;
        return Math.min(4, Math.max(1, next));
      });
    };
    stage.addEventListener("wheel", onWheel, { passive: false });
    return () => stage.removeEventListener("wheel", onWheel);
  }, []);

  // Fullscreen change listener
  useEffect(() => {
    const onChange = () => setIsFullscreen(!!document.fullscreenElement);
    document.addEventListener("fullscreenchange", onChange);
    document.addEventListener("webkitfullscreenchange", onChange);
    return () => {
      document.removeEventListener("fullscreenchange", onChange);
      document.removeEventListener("webkitfullscreenchange", onChange);
    };
  }, []);

  const navigate = useCallback(
    (dir: number) => {
      if (transitioning) return;
      setTransitioning(true);
      setSlideDir(dir > 0 ? "left" : "right");
      setTimeout(() => {
        setCurrentIndex((p) => (p + dir + works.length) % works.length);
        setSlideDir(null);
        setTransitioning(false);
      }, 400);
    },
    [works.length, transitioning],
  );

  const handleClose = useCallback(() => {
    setIsClosing(true);
    setTimeout(() => onClose(), 500);
  }, [onClose]);

  const handleDoubleClick = useCallback(() => {
    if (zoomLevel > 1) {
      setZoomLevel(1);
      setPanOffset({ x: 0, y: 0 });
    } else {
      setZoomLevel(2.5);
    }
  }, [zoomLevel]);

  const toggleFullscreen = useCallback(() => {
    const el = stageRef.current;
    if (!el) return;
    if (document.fullscreenElement) {
      document.exitFullscreen?.();
    } else {
      (el.requestFullscreen?.() || (el as any).webkitRequestFullscreen?.());
    }
  }, []);

  // Mouse drag for pan when zoomed
  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    if (zoomLevel <= 1) return;
    isDragging.current = true;
    dragStart.current = { x: e.clientX, y: e.clientY };
    panStart.current = { ...panOffset };
  }, [zoomLevel, panOffset]);

  const handleMouseMove = useCallback((e: React.MouseEvent) => {
    if (!isDragging.current || zoomLevel <= 1) return;
    const dx = e.clientX - dragStart.current.x;
    const dy = e.clientY - dragStart.current.y;
    const maxPan = (zoomLevel - 1) * 200;
    setPanOffset({
      x: Math.max(-maxPan, Math.min(maxPan, panStart.current.x + dx)),
      y: Math.max(-maxPan, Math.min(maxPan, panStart.current.y + dy)),
    });
  }, [zoomLevel]);

  const handleMouseUp = useCallback(() => {
    isDragging.current = false;
  }, []);

  // Touch: swipe + pinch
  const handleTouchStart = useCallback((e: React.TouchEvent) => {
    if (e.touches.length === 2) {
      const d = Math.hypot(
        e.touches[0].clientX - e.touches[1].clientX,
        e.touches[0].clientY - e.touches[1].clientY,
      );
      pinchStartDist.current = d;
    } else if (e.touches.length === 1 && zoomLevel <= 1) {
      touchStartX.current = e.touches[0].clientX;
    }
  }, [zoomLevel]);

  const handleTouchMove = useCallback((e: React.TouchEvent) => {
    if (e.touches.length === 2 && pinchStartDist.current !== null) {
      const d = Math.hypot(
        e.touches[0].clientX - e.touches[1].clientX,
        e.touches[0].clientY - e.touches[1].clientY,
      );
      const scale = d / pinchStartDist.current;
      setZoomLevel((z) => Math.min(4, Math.max(1, z * scale)));
      pinchStartDist.current = d;
    }
  }, []);

  const handleTouchEnd = useCallback((e: React.TouchEvent) => {
    if (touchStartX.current !== null && e.changedTouches.length === 1) {
      const dx = e.changedTouches[0].clientX - touchStartX.current;
      if (Math.abs(dx) > 60) navigate(dx > 0 ? -1 : 1);
      touchStartX.current = null;
    }
    pinchStartDist.current = null;
  }, [navigate]);

  if (!current) return null;

  const viewerClass = [
    "viewer",
    isOpen && !isClosing ? "open" : "",
    isClosing ? "closing" : "",
  ].filter(Boolean).join(" ");

  const imgClass = [
    "v-img",
    slideDir === "left" ? "v-slide-out-l" : "",
    slideDir === "right" ? "v-slide-out-r" : "",
  ].filter(Boolean).join(" ");

  return (
    <div className={viewerClass} onClick={(e) => { if (e.target === e.currentTarget) handleClose(); }}>
      {/* Close */}
      <button className="v-ui v-x" onClick={handleClose}>Close</button>

      {/* Fullscreen toggle */}
      <button
        className="v-ui v-fullscreen"
        onClick={toggleFullscreen}
        aria-label="Fullscreen"
      >
        {isFullscreen ? "⊟" : "⊞"}
      </button>

      {/* Prev */}
      <button className="v-ui v-arr v-prv" onClick={(e) => { e.stopPropagation(); navigate(-1); }}>
        ←
      </button>

      {/* Next */}
      <button className="v-ui v-arr v-nxt" onClick={(e) => { e.stopPropagation(); navigate(1); }}>
        →
      </button>

      {/* Stage */}
      <div
        ref={stageRef}
        className="v-stage"
        onDoubleClick={handleDoubleClick}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        style={{ cursor: zoomLevel > 1 ? "grab" : "default" }}
      >
        <img
          ref={imgRef}
          key={current.id}
          src={current.src}
          alt={current.title}
          className={imgClass}
          draggable={false}
          style={{
            transform: `scale(${zoomLevel}) translate(${panOffset.x / zoomLevel}px, ${panOffset.y / zoomLevel}px)`,
            maxWidth: isFullscreen ? "100vw" : "92vw",
            maxHeight: isFullscreen ? "100dvh" : "92dvh",
          }}
        />
      </div>

      {/* Bottom info bar */}
      <div className={`v-ui v-bot${isFullscreen ? " v-bot-hidden" : ""}`}>
        <div className="v-bot-line" />
        <div className="v-bot-row">
          <span className="vt">{current.title}</span>
          <span className="vc">
            {String(currentIndex + 1).padStart(2, "0")} / {String(works.length).padStart(2, "0")}
          </span>
        </div>
      </div>
    </div>
  );
}
