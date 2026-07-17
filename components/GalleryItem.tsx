"use client";

import Image from "next/image";
import type { Work } from "@/lib/types";

interface GalleryItemProps {
  work: Work;
  index: number;
  onOpen: (workId: string) => void;
}

/**
 * Diagonal gallery item — matches original `.dg-item` design.
 * CSS Grid handles positioning via nth-child(4n+N) in globals.css.
 * No Framer Motion / GSAP needed — CSS transitions handle hover.
 */
export function GalleryItem({ work, index, onOpen }: GalleryItemProps) {
  const side = index % 3 === 0 ? "left" : index % 3 === 1 ? "right" : "center";

  return (
    <div
      className="dg-item ns-reveal"
      data-side={side}
      onClick={() => onOpen(work.id)}
    >
      <Image
        src={work.src}
        alt={work.title}
        width={800}
        height={516}
        sizes="(max-width: 980px) 100vw, 50vw"
        draggable={false}
        style={{ width: "100%", height: "auto" }}
      />
      <div className="dg-label">
        <span>{work.title}</span>
        <small>{work.idx}</small>
      </div>
      <div className="dg-line" />
    </div>
  );
}
