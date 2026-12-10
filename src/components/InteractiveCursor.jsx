import { useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';

/**
 * Desktop-only interactive cursor dot & trailing ring that expands on clickable elements.
 * Automatically disables on touch devices and when prefers-reduced-motion is enabled.
 */
export default function InteractiveCursor() {
  const dotRef = useRef(null);
  const ringRef = useRef(null);
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    const isTouch = window.matchMedia('(pointer: coarse)').matches;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (isTouch || reduced) return;

    setEnabled(true);
  }, []);

  useEffect(() => {
    if (!enabled || !dotRef.current || !ringRef.current) return;

    const dot = dotRef.current;
    const ring = ringRef.current;

    const xDot = gsap.quickTo(dot, 'x', { duration: 0.12, ease: 'power3.out' });
    const yDot = gsap.quickTo(dot, 'y', { duration: 0.12, ease: 'power3.out' });
    const xRing = gsap.quickTo(ring, 'x', { duration: 0.32, ease: 'power3.out' });
    const yRing = gsap.quickTo(ring, 'y', { duration: 0.32, ease: 'power3.out' });

    const onMove = (e) => {
      xDot(e.clientX);
      yDot(e.clientY);
      xRing(e.clientX);
      yRing(e.clientY);
    };

    const onOver = (e) => {
      const interactive = e.target.closest('a, button, input, select, [role="button"], .interactive-card');
      if (interactive) {
        ring.classList.add('is-hovering');
        gsap.to(dot, { scale: 0.5, duration: 0.2 });
      } else {
        ring.classList.remove('is-hovering');
        gsap.to(dot, { scale: 1, duration: 0.2 });
      }
    };

    const onDown = () => {
      gsap.to(ring, { scale: 0.8, duration: 0.12 });
    };

    const onUp = () => {
      gsap.to(ring, { scale: 1, duration: 0.2, ease: 'back.out(2)' });
    };

    window.addEventListener('mousemove', onMove, { passive: true });
    window.addEventListener('mouseover', onOver, { passive: true });
    window.addEventListener('mousedown', onDown);
    window.addEventListener('mouseup', onUp);

    return () => {
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseover', onOver);
      window.removeEventListener('mousedown', onDown);
      window.removeEventListener('mouseup', onUp);
    };
  }, [enabled]);

  if (!enabled) return null;

  return (
    <>
      <div ref={dotRef} className="custom-cursor hidden lg:block" aria-hidden="true" />
      <div ref={ringRef} className="custom-cursor-follower hidden lg:block" aria-hidden="true" />
    </>
  );
}
