import { useEffect, useId, useRef } from 'react';
import gsap from 'gsap';

/**
 * Individual layered candle flame and warm radial glow overlay.
 * Ignites smoothly when `isLit` turns true and extinguishes gently when reversed.
 */
export function CandleFlame({
  x,
  y,
  scale = 1,
  isLit = false,
  flickerDuration = 3.0,
  flickerDelay = 0,
  anchorRef = null,
}) {
  const internalRootRef = useRef(null);
  const unlitMaskRef = useRef(null);
  const flameWrapRef = useRef(null);
  const innerGlowRef = useRef(null);
  const outerGlowRef = useRef(null);
  const hasMountedRef = useRef(false);
  const uid = useId().replace(/:/g, '');

  const setRootNode = (node) => {
    internalRootRef.current = node;
    if (typeof anchorRef === 'function') {
      anchorRef(node);
    } else if (anchorRef) {
      anchorRef.current = node;
    }
  };

  useEffect(() => {
    const root = internalRootRef.current;
    const unlitMask = unlitMaskRef.current;
    const flameWrap = flameWrapRef.current;
    const innerGlow = innerGlowRef.current;
    const outerGlow = outerGlowRef.current;

    if (!root || !flameWrap || !innerGlow || !outerGlow) return undefined;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const isInitialMount = !hasMountedRef.current;
    hasMountedRef.current = true;

    const ctx = gsap.context(() => {
      if (!isLit) {
        if (isInitialMount || prefersReducedMotion) {
          gsap.set(flameWrap, { opacity: 0, scaleX: 0.35, scaleY: 0.15 });
          gsap.set(innerGlow, { opacity: 0, scale: 0.25 });
          gsap.set(outerGlow, { opacity: 0, scale: 0.35 });
          if (unlitMask) gsap.set(unlitMask, { opacity: 0.9 });
          return;
        }

        // Extinguish gracefully when visitor scrolls back up
        gsap.to(flameWrap, {
          opacity: 0,
          scaleX: 0.35,
          scaleY: 0.15,
          duration: 0.34,
          ease: 'power2.in',
        });
        gsap.to([innerGlow, outerGlow], {
          opacity: 0,
          scale: 0.3,
          duration: 0.42,
          ease: 'power2.out',
        });
        if (unlitMask) {
          gsap.to(unlitMask, { opacity: 0.9, duration: 0.4, ease: 'sine.out' });
        }
        return;
      }

      if (prefersReducedMotion) {
        if (unlitMask) gsap.to(unlitMask, { opacity: 0, duration: 0.25 });
        gsap.to(flameWrap, { opacity: 1, scaleX: 1, scaleY: 1, duration: 0.25 });
        gsap.to(innerGlow, { opacity: 0.92, scale: 1, duration: 0.25 });
        gsap.to(outerGlow, { opacity: 0.85, scale: 1, duration: 0.25 });
        return;
      }

      const tl = gsap.timeline({ defaults: { ease: 'power2.out' } });

      if (unlitMask) {
        tl.to(
          unlitMask,
          {
            opacity: 0,
            duration: 0.5,
            ease: 'power2.inOut',
          },
          0
        );
      }

      tl.fromTo(
        flameWrap,
        { opacity: 0, scaleX: 0.32, scaleY: 0.14 },
        {
          opacity: 1,
          scaleX: 1.08,
          scaleY: 1.2,
          duration: 0.4,
          ease: 'back.out(1.6)',
        },
        0.04
      ).to(
        flameWrap,
        {
          scaleX: 1,
          scaleY: 1,
          duration: 0.38,
          ease: 'sine.inOut',
        },
        0.44
      );

      tl.fromTo(
        innerGlow,
        { opacity: 0, scale: 0.22 },
        {
          opacity: 1,
          scale: 1.15,
          duration: 0.6,
          ease: 'power2.out',
        },
        0.08
      ).to(
        innerGlow,
        {
          opacity: 0.9,
          scale: 1,
          duration: 0.65,
          ease: 'sine.inOut',
        },
        0.68
      );

      tl.fromTo(
        outerGlow,
        { opacity: 0, scale: 0.3 },
        {
          opacity: 0.96,
          scale: 1.12,
          duration: 0.9,
          ease: 'power2.out',
        },
        0.12
      ).to(
        outerGlow,
        {
          opacity: 0.82,
          scale: 1,
          duration: 0.85,
          ease: 'sine.inOut',
        },
        1.02
      );
    }, root);

    return () => ctx.revert();
  }, [isLit]);

  return (
    <div
      ref={setRootNode}
      className={`candle-anchor ${isLit ? 'is-lit' : 'is-unlit'}`}
      style={{
        left: `${x}px`,
        top: `${y}px`,
        '--candle-scale': scale,
        '--flicker-duration': `${flickerDuration}s`,
        '--flicker-delay': `${flickerDelay}s`,
      }}
      aria-hidden="true"
    >
      <div ref={unlitMaskRef} className="candle-unlit-mask" />
      <div ref={outerGlowRef} className="candle-glow-outer" />
      <div ref={innerGlowRef} className="candle-glow-inner" />

      <div ref={flameWrapRef} className="candle-flame-wrap">
        <svg
          className="candle-flame-svg"
          viewBox="0 0 40 72"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            <radialGradient
              id={`outer-${uid}`}
              cx="50%"
              cy="68%"
              r="55%"
              fx="50%"
              fy="74%"
            >
              <stop offset="0%" stopColor="#ffe799" stopOpacity="0.95" />
              <stop offset="45%" stopColor="#ff9a2e" stopOpacity="0.88" />
              <stop offset="82%" stopColor="#e8580c" stopOpacity="0.45" />
              <stop offset="100%" stopColor="#c43800" stopOpacity="0" />
            </radialGradient>

            <linearGradient
              id={`core-${uid}`}
              x1="50%"
              y1="14%"
              x2="50%"
              y2="96%"
            >
              <stop offset="0%" stopColor="#fffef8" stopOpacity="0.96" />
              <stop offset="45%" stopColor="#ffeaa6" stopOpacity="0.98" />
              <stop offset="82%" stopColor="#ffb347" stopOpacity="0.85" />
              <stop offset="100%" stopColor="#6c8cd5" stopOpacity="0.32" />
            </linearGradient>

            <filter id={`soft-${uid}`} x="-30%" y="-30%" width="160%" height="160%">
              <feGaussianBlur stdDeviation="1.4" />
            </filter>
          </defs>

          <path
            d="M20 4C21.5 14 31 28 31 44C31 54.5 26 63 20 63C14 63 9 54.5 9 44C9 28 18.5 14 20 4Z"
            fill={`url(#outer-${uid})`}
            filter={`url(#soft-${uid})`}
          />

          <path
            d="M20 9C21.4 19.5 27.6 31.2 27.6 44.2C27.6 52.8 24.2 59.5 20 59.5C15.8 59.5 12.4 52.8 12.4 44.2C12.4 31.2 18.6 19.5 20 9Z"
            fill={`url(#outer-${uid})`}
          />

          <path
            d="M20 22C21.2 29.5 24.2 37.5 24.2 46.2C24.2 52.1 22.3 56.8 20 56.8C17.7 56.8 15.8 52.1 15.8 46.2C15.8 37.5 18.8 29.5 20 22Z"
            fill={`url(#core-${uid})`}
          />
        </svg>
      </div>
    </div>
  );
}

export default CandleFlame;
