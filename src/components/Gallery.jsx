import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useWorks } from '../contexts/WorksContext';
import GalleryItem from './GalleryItem';

gsap.registerPlugin(ScrollTrigger);

export default function Gallery({ onOpenViewer }) {
  const { filteredWorks } = useWorks();
  const blockRef = useRef(null);
  const rafRef = useRef(null);

  useEffect(() => {
    const block = blockRef.current;
    if (!block) return;

    ScrollTrigger.getAll().forEach(st => st.kill());

    const isMobile = window.innerWidth <= 680;
    const items = block.querySelectorAll('.g-item');

    if (!isMobile) {
      const shiftAmount = 6;
      let scTarget = 0, scCurrent = 0;

      items.forEach(item => {
        const yPos = item.offsetTop - item.offsetHeight;
        const xOff = Math.round(yPos / shiftAmount);
        gsap.set(item, { x: xOff });
      });

      // Much smoother drift: lerp factor 1/12 instead of 1/4
      function updateDrift() {
        scTarget = Math.round(window.scrollY / -shiftAmount);
        scCurrent += (scTarget - scCurrent) * 0.08;
        block.style.transform = `translate3d(${scCurrent}px, 0, 0)`;
        rafRef.current = requestAnimationFrame(updateDrift);
      }
      rafRef.current = requestAnimationFrame(updateDrift);
    }

    // Staggered fade-in with scrub for smooth scroll-linked animation
    items.forEach((item, i) => {
      gsap.set(item, { opacity: 0, y: 40, scale: 0.97 });
      gsap.to(item, {
        opacity: 1, y: 0, scale: 1,
        duration: 1.2,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: item,
          start: 'top 95%',
          end: 'top 55%',
          scrub: 0.8,
        },
      });
    });

    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      ScrollTrigger.getAll().forEach(st => st.kill());
    };
  }, [filteredWorks]);

  return (
    <section className="gallery-wrap" id="works">
      <div className="gallery-block" id="galleryBlock" ref={blockRef}>
        {filteredWorks.map(w => (
          <GalleryItem key={w.id} work={w} onClick={onOpenViewer} />
        ))}
      </div>
    </section>
  );
}
