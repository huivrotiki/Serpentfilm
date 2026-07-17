import { useState, useEffect, useRef, useCallback } from 'react';
import { gsap } from 'gsap';
import { useWorks } from '../contexts/WorksContext';

// Cinematic gallery navigation presets — different camera path each transition
const NAV_PRESETS = [
  // Turn right around corner
  { exitX: -300, exitY: 0, exitZ: -100, exitRotY: 25, entX: 600, entY: 0, entZ: -200, entRotY: -20, desc: 'right-corner' },
  // Look up then settle
  { exitX: 0, exitY: 200, exitZ: -150, exitRotY: 0, entX: 0, entY: -300, entZ: -200, entRotY: 0, desc: 'up-sweep' },
  // Slide forward then back wall
  { exitX: -200, exitY: 0, exitZ: 300, exitRotY: 10, entX: 200, entY: 0, entZ: -400, entRotY: -10, desc: 'depth-push' },
  // Turn left around corner
  { exitX: 300, exitY: 0, exitZ: -100, exitRotY: -25, entX: -600, entY: 0, entZ: -200, entRotY: 20, desc: 'left-corner' },
  // Diagonal arc — inner trajectory
  { exitX: -400, exitY: -100, exitZ: -50, exitRotY: 15, entX: 400, entY: 100, entZ: -300, entRotY: -15, desc: 'arc-inner' },
  // Outer trajectory — wide swing
  { exitX: 200, exitY: -200, exitZ: 100, exitRotY: -20, entX: -300, entY: 200, entZ: -200, entRotY: 15, desc: 'arc-outer' },
];

let presetCursor = 0;

export default function Viewer({ open, initialWorkId, onClose }) {
  const { filteredWorks } = useWorks();
  const [vIdx, setVIdx] = useState(0);
  const [fullscreen, setFullscreen] = useState(false);
  const busyRef = useRef(false);
  const stageRef = useRef(null);
  const viewerRef = useRef(null);
  const flashRef = useRef(null);
  const panRef = useRef({ x: 0, y: 0, active: false });

  useEffect(() => {
    if (open && initialWorkId) {
      const idx = filteredWorks.findIndex(w => w.id === initialWorkId);
      if (idx >= 0) setVIdx(idx);
      setFullscreen(false);
      busyRef.current = false;
    }
  }, [open, initialWorkId, filteredWorks]);

  // Open animation — cinematic depth entrance with white flash
  useEffect(() => {
    if (!open || !stageRef.current) return;
    const stage = stageRef.current;
    while (stage.firstChild) stage.removeChild(stage.firstChild);

    const work = filteredWorks[vIdx];
    if (!work) return;

    const img = document.createElement('img');
    img.src = work.src;
    img.alt = work.title;
    img.className = 'v-img active';

    // White flash overlay
    const flash = flashRef.current;
    if (flash) {
      gsap.set(flash, { opacity: 0.6, display: 'block' });
      gsap.to(flash, { opacity: 0, duration: 0.7, ease: 'power2.out', onComplete: () => { flash.style.display = 'none'; } });
    }

    gsap.set(img, {
      opacity: 0,
      scale: 0.7,
      z: -500,
      rotateY: 10,
      rotateX: -6,
      filter: 'blur(16px)',
    });
    stage.appendChild(img);
    document.body.style.overflow = 'hidden';

    const tl = gsap.timeline();
    tl.to(img, {
      opacity: 1, scale: 1, z: 0,
      rotateY: 0, rotateX: 0,
      filter: 'blur(0px)',
      duration: 1.1,
      ease: 'expo.out',
    });
  }, [open, initialWorkId]); // eslint-disable-line react-hooks/exhaustive-deps

  // Navigate with complex cinematic 3D gallery walk
  const navV = useCallback((d) => {
    if (busyRef.current || !stageRef.current) return;
    busyRef.current = true;
    const stage = stageRef.current;
    const newIdx = (vIdx + d + filteredWorks.length) % filteredWorks.length;

    const oldImg = stage.querySelector('.v-img.active');
    const newImg = document.createElement('img');
    newImg.src = filteredWorks[newIdx].src;
    newImg.alt = filteredWorks[newIdx].title;
    newImg.className = 'v-img incoming';

    // Pick next preset in sequence
    const preset = NAV_PRESETS[presetCursor % NAV_PRESETS.length];
    presetCursor++;
    const dir = d > 0 ? 1 : -1;

    // White flash transition
    const flash = flashRef.current;
    if (flash) {
      flash.style.display = 'block';
      gsap.killTweensOf(flash);
      gsap.fromTo(flash,
        { opacity: 0 },
        { opacity: 0.35, duration: 0.2, yoyo: true, repeat: 1, ease: 'power2.out',
          onComplete: () => { flash.style.display = 'none'; } }
      );
    }

    // New image starts from complex position based on preset
    gsap.set(newImg, {
      x: preset.entX * dir,
      y: preset.entY,
      opacity: 0,
      scale: 0.65,
      z: preset.entZ,
      rotateY: preset.entRotY * dir,
      rotateX: 3,
      filter: 'blur(10px)',
    });
    stage.appendChild(newImg);

    const tl = gsap.timeline({
      onComplete() {
        if (oldImg) oldImg.remove();
        newImg.classList.remove('incoming');
        newImg.classList.add('active');
        busyRef.current = false;
      }
    });

    // Old exits via preset path
    if (oldImg) {
      tl.to(oldImg, {
        x: preset.exitX * dir,
        y: preset.exitY,
        opacity: 0,
        scale: 0.75,
        z: preset.exitZ,
        rotateY: preset.exitRotY * dir,
        filter: 'blur(8px)',
        duration: 0.55,
        ease: 'power3.in',
      }, 0);
    }

    // New arrives with spring ease
    tl.to(newImg, {
      x: 0, y: 0,
      opacity: 1, scale: 1, z: 0,
      rotateY: 0, rotateX: 0,
      filter: 'blur(0px)',
      duration: 0.85,
      ease: 'expo.out',
    }, 0.2);

    setVIdx(newIdx);
  }, [vIdx, filteredWorks]);

  // Close with depth recession + white flash
  const closeV = useCallback(() => {
    setFullscreen(false);
    const stage = stageRef.current;
    const img = stage?.querySelector('.v-img');

    const flash = flashRef.current;
    if (flash) {
      flash.style.display = 'block';
      gsap.fromTo(flash, { opacity: 0 }, { opacity: 0.5, duration: 0.3, ease: 'power2.out' });
    }

    if (img) {
      gsap.to(img, {
        scale: 0.6, opacity: 0, z: -400, rotateX: 8,
        filter: 'blur(12px)',
        duration: 0.5, ease: 'power3.in',
      });
    }

    setTimeout(() => {
      document.body.style.overflow = '';
      if (flash) { flash.style.display = 'none'; gsap.set(flash, { opacity: 0 }); }
      onClose();
      setTimeout(() => {
        if (stage) while (stage.firstChild) stage.removeChild(stage.firstChild);
      }, 500);
    }, 400);
  }, [onClose]);

  // Keyboard navigation
  useEffect(() => {
    if (!open) return;
    function onKey(e) {
      if (e.key === 'Escape') closeV();
      if (e.key === 'ArrowLeft') navV(-1);
      if (e.key === 'ArrowRight') navV(1);
    }
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, closeV, navV]);

  // Enhanced mouse parallax — stronger effect, continuous
  const handleMouseMove = useCallback((e) => {
    const img = stageRef.current?.querySelector('.v-img.active');
    if (!img) return;
    if (fullscreen) {
      // In fullscreen: allow panning the image
      if (panRef.current.active) {
        const dx = e.clientX - panRef.current.x;
        const dy = e.clientY - panRef.current.y;
        gsap.to(img, { x: dx, y: dy, duration: 0.3, ease: 'power2.out' });
      }
      return;
    }
    const cx = (e.clientX / innerWidth - 0.5) * 40; // stronger
    const cy = (e.clientY / innerHeight - 0.5) * 22; // stronger
    gsap.to(img, {
      x: cx * 1.2,
      y: cy * 1.2,
      rotateY: cx * 0.6,
      rotateX: -cy * 0.55,
      duration: 1.2,
      ease: 'power2.out',
    });
  }, [fullscreen]);

  // Touch swipe — both horizontal and diagonal
  const touchRef = useRef({ x: 0, y: 0 });
  const handleTouchStart = useCallback((e) => {
    touchRef.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
  }, []);

  const handleTouchEnd = useCallback((e) => {
    const dx = e.changedTouches[0].clientX - touchRef.current.x;
    const dy = e.changedTouches[0].clientY - touchRef.current.y;
    // Diagonal swipe support
    if (Math.abs(dx) > 40) navV(dx > 0 ? -1 : 1);
  }, [navV]);

  // Double-click fullscreen toggle
  const handleDblClick = useCallback(() => {
    setFullscreen(prev => {
      const next = !prev;
      const img = stageRef.current?.querySelector('.v-img.active');
      if (img) {
        gsap.to(img, {
          x: 0, y: 0, rotateX: 0, rotateY: 0,
          scale: next ? 1.1 : 1,
          duration: 0.6, ease: 'expo.out',
        });
      }
      return next;
    });
  }, []);

  const handleBgClick = useCallback((e) => {
    if (e.target === viewerRef.current || e.target === stageRef.current) closeV();
  }, [closeV]);

  const work = filteredWorks[vIdx];
  const counter = work ? `${String(vIdx + 1).padStart(2, '0')} / ${String(filteredWorks.length).padStart(2, '0')}` : '';

  return (
    <div
      ref={viewerRef}
      className={`viewer${open ? ' open' : ''}${fullscreen ? ' fullscreen' : ''}`}
      onMouseMove={handleMouseMove}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      onClick={handleBgClick}
    >
      {/* White flash overlay */}
      <div
        ref={flashRef}
        style={{
          position: 'fixed', inset: 0, background: '#fff',
          zIndex: 12100, pointerEvents: 'none',
          display: 'none', opacity: 0
        }}
      />

      {/* Stage */}
      <div
        ref={stageRef}
        className="v-stage"
        onDoubleClick={handleDblClick}
      />

      {/* Close */}
      <button className="v-ui v-x" onClick={e => { e.stopPropagation(); closeV(); }}>ESC</button>

      {/* Arrows */}
      <button className="v-ui v-arr v-prv" onClick={e => { e.stopPropagation(); navV(-1); }}>←</button>
      <button className="v-ui v-arr v-nxt" onClick={e => { e.stopPropagation(); navV(1); }}>→</button>

      {/* Info */}
      <div className="v-ui v-bot">
        <div className="vt">{work?.title || ''}</div>
        <div className="vc">{counter}</div>
      </div>
    </div>
  );
}
