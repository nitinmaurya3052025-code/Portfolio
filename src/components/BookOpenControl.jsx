import { useEffect, useRef } from 'react';
import gsap from 'gsap';

/**
 * Tactile 3D antique brass clasp / button control allowing the visitor
 * to intentionally open the leather-bound book once writing finishes.
 */
export function BookOpenControl({ visible, onOpenBook, disabled = false }) {
  const wrapRef = useRef(null);

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return undefined;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const ctx = gsap.context(() => {
      if (prefersReducedMotion) {
        gsap.set(el, {
          opacity: visible ? 1 : 0,
          y: 0,
          pointerEvents: visible ? 'auto' : 'none',
        });
        return;
      }

      if (visible) {
        gsap.fromTo(
          el,
          { opacity: 0, y: 14 },
          {
            opacity: 1,
            y: 0,
            duration: 0.85,
            ease: 'power2.out',
            pointerEvents: 'auto',
          }
        );
      } else {
        gsap.to(el, {
          opacity: 0,
          y: 8,
          duration: 0.45,
          ease: 'power2.in',
          pointerEvents: 'none',
        });
      }
    }, el);

    return () => ctx.revert();
  }, [visible]);

  return (
    <div ref={wrapRef} className="book-open-control-wrap">
      <button
        type="button"
        className="book-open-button"
        onClick={onOpenBook}
        disabled={!visible || disabled}
        aria-label="Open the antique book"
      >
        <span className="book-open-button-rim" aria-hidden="true" />
        <span className="book-open-button-face">
          <svg
            className="book-open-icon"
            viewBox="0 0 24 24"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
          >
            <path
              d="M12 5.5C9.8 4.2 6.8 3.8 3.5 4.2V18.2C6.8 17.8 9.8 18.3 12 19.8M12 5.5C14.2 4.2 17.2 3.8 20.5 4.2V18.2C17.2 17.8 14.2 18.3 12 19.8M12 5.5V19.8"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          <span className="book-open-label">Open Book</span>
        </span>
      </button>
    </div>
  );
}

export default BookOpenControl;
