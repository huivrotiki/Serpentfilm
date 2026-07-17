"use client";

import { useRef } from "react";
import Image from "next/image";
import {
  motion,
  useMotionValue,
  useSpring,
  useTransform,
} from "framer-motion";
import { gsap } from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type { Work } from "@/lib/types";
import type { ScatterPosition } from "@/lib/scatter";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

interface GalleryItemProps {
  work: Work;
  position: ScatterPosition;
  index: number;
  onOpen: (workId: string) => void;
}

export function GalleryItem({
  work,
  position,
  index,
  onOpen,
}: GalleryItemProps) {
  // Outer ref for GSAP (positioning + parallax target)
  const gsapRef = useRef<HTMLDivElement>(null);
  // Inner ref for Framer Motion (hover + drag)
  const itemRef = useRef<HTMLDivElement>(null);

  // ── Magnetic hover: track mouse offset from item center ──
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  // Spring physics for smooth return
  const springX = useSpring(mouseX, { stiffness: 150, damping: 15 });
  const springY = useSpring(mouseY, { stiffness: 150, damping: 15 });

  // Subtle rotation based on mouse position
  const rotateX = useTransform(springY, [-50, 50], [3, -3]);
  const rotateY = useTransform(springX, [-50, 50], [-3, 3]);

  function handleMouseMove(e: React.MouseEvent) {
    if (!itemRef.current) return;
    const rect = itemRef.current.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    mouseX.set((e.clientX - centerX) * 0.15);
    mouseY.set((e.clientY - centerY) * 0.15);
  }

  function handleMouseLeave() {
    mouseX.set(0);
    mouseY.set(0);
  }

  // ── GSAP: Inner parallax on <img> inside .g-item-img ──
  useGSAP(
    () => {
      if (!gsapRef.current || window.innerWidth < 680) return;
      const img = gsapRef.current.querySelector(".g-item-img img");
      if (!img) return;

      gsap.fromTo(
        img,
        { yPercent: -8 },
        {
          yPercent: 8,
          ease: "none",
          scrollTrigger: {
            trigger: gsapRef.current,
            start: "top bottom",
            end: "bottom top",
            scrub: true,
          },
        },
      );
    },
    { scope: gsapRef },
  );

  return (
    // Outer wrapper: GSAP parallax domain (absolute positioning)
    <div
      ref={gsapRef}
      className="g-item will-change-transform"
      style={{
        position: "absolute",
        left: `${position.left}%`,
        top: `${position.top}px`,
        width: `${position.width}%`,
      }}
    >
      {/* Inner: Framer Motion domain (hover, drag, FLIP, reveal) */}
      <motion.div
        ref={itemRef}
        style={{
          x: springX,
          y: springY,
          rotateX,
          rotateY,
          perspective: 800,
        }}
        drag
        dragConstraints={{ left: 0, right: 0, top: 0, bottom: 0 }}
        dragElastic={0.15}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        onClick={() => onOpen(work.id)}
        layoutId={`gallery-item-${work.id}`}
        initial={{ opacity: 0, y: 60 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-8%" }}
        transition={{
          duration: 0.8,
          delay: (index % 5) * 0.08,
          ease: [0.16, 1, 0.3, 1],
        }}
      >
        <div className="g-item-img">
          <Image
            src={work.src}
            alt={work.title}
            width={800}
            height={1000}
            sizes="(max-width: 680px) 100vw, 33vw"
            draggable={false}
            style={{ width: "100%", height: "auto", objectFit: "cover" }}
          />
        </div>
        <div className="g-item-info">
          <div className="g-item-title">{work.title}</div>
          <div className="g-item-desc">
            {[work.medium, work.year].filter(Boolean).join(", ")}
          </div>
        </div>
      </motion.div>
    </div>
  );
}
