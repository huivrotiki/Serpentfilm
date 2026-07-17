import { useEffect, useRef } from 'react';

export default function CustomCursor() {
  const dotRef = useRef(null);
  const ringRef = useRef(null);

  useEffect(() => {
    const dot = dotRef.current;
    const ring = ringRef.current;
    if (!dot || !ring) return;

    let mx = 0, my = 0, rx = 0, ry = 0;

    function onMouseMove(e) {
      mx = e.clientX;
      my = e.clientY;
      dot.style.left = mx - 2.5 + 'px';
      dot.style.top = my - 2.5 + 'px';
    }

    let animId;
    function animate() {
      rx += (mx - rx) * 0.1;
      ry += (my - ry) * 0.1;
      ring.style.left = rx - 20 + 'px';
      ring.style.top = ry - 20 + 'px';
      animId = requestAnimationFrame(animate);
    }

    document.addEventListener('mousemove', onMouseMove);
    animId = requestAnimationFrame(animate);

    // Hover expansion via event delegation
    function onMouseOver(e) {
      if (e.target.closest('.g-item,a,button')) {
        ring.classList.add('big');
      }
    }
    function onMouseOut(e) {
      if (e.target.closest('.g-item,a,button')) {
        ring.classList.remove('big');
      }
    }
    document.addEventListener('mouseover', onMouseOver);
    document.addEventListener('mouseout', onMouseOut);

    return () => {
      cancelAnimationFrame(animId);
      document.removeEventListener('mousemove', onMouseMove);
      document.removeEventListener('mouseover', onMouseOver);
      document.removeEventListener('mouseout', onMouseOut);
    };
  }, []);

  return (
    <>
      <div className="cur cur-d" id="cd" ref={dotRef} />
      <div className="cur cur-r" id="cr" ref={ringRef} />
    </>
  );
}
