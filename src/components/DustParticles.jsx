import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react';

const MAX_DPR = 2;

function createMote(width, height) {
  const isCool = Math.random() < 0.25 && width > 0 ? Math.random() < 0.5 : false;
  return {
    x: Math.random() * width,
    y: Math.random() * height,
    radius: 0.7 + Math.random() * 1.7,
    alpha: 0.14 + Math.random() * 0.36,
    vx: (Math.random() - 0.42) * 0.18,
    vy: -(0.1 + Math.random() * 0.24),
    driftPhase: Math.random() * Math.PI * 2,
    driftSpeed: 0.004 + Math.random() * 0.008,
    color: isCool ? '184, 210, 246' : '248, 198, 128',
  };
}

/**
 * Subtle floating dust particles rendered on a responsive full-bleed canvas.
 */
export const DustParticles = forwardRef(function DustParticles(
  { densityDivisor = 28000 },
  ref
) {
  const canvasRef = useRef(null);

  useImperativeHandle(ref, () => canvasRef.current);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;

    const context = canvas.getContext('2d');
    if (!context) return undefined;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let width = 0;
    let height = 0;
    let motes = [];
    let animationFrameId = null;

    const syncCanvasSize = () => {
      const rect = canvas.getBoundingClientRect();
      width = Math.max(1, rect.width);
      height = Math.max(1, rect.height);
      const dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR);

      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      context.setTransform(dpr, 0, 0, dpr, 0, 0);

      const targetCount = Math.min(
        75,
        Math.max(24, Math.floor((width * height) / densityDivisor))
      );
      motes = Array.from({ length: targetCount }, () =>
        createMote(width, height)
      );
    };

    const drawFrame = (shouldAnimate) => {
      context.clearRect(0, 0, width, height);

      for (const mote of motes) {
        if (shouldAnimate) {
          mote.driftPhase += mote.driftSpeed;
          mote.x += mote.vx + Math.sin(mote.driftPhase) * 0.14;
          mote.y += mote.vy;

          if (mote.y < -8) {
            mote.y = height + 8;
            mote.x = Math.random() * width;
          }
          if (mote.x < -8) mote.x = width + 8;
          if (mote.x > width + 8) mote.x = -8;
        }

        const shimmer = shouldAnimate
          ? 0.72 + 0.28 * Math.sin(mote.driftPhase * 1.4)
          : 0.85;

        context.beginPath();
        context.arc(mote.x, mote.y, mote.radius, 0, Math.PI * 2);
        context.fillStyle = `rgba(${mote.color}, ${(mote.alpha * shimmer).toFixed(3)})`;
        context.fill();
      }
    };

    syncCanvasSize();

    if (prefersReducedMotion) {
      drawFrame(false);
    } else {
      const renderLoop = () => {
        drawFrame(true);
        animationFrameId = window.requestAnimationFrame(renderLoop);
      };
      animationFrameId = window.requestAnimationFrame(renderLoop);
    }

    const resizeObserver =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(() => {
            syncCanvasSize();
            if (prefersReducedMotion) drawFrame(false);
          })
        : null;

    if (resizeObserver) {
      resizeObserver.observe(canvas);
    } else {
      window.addEventListener('resize', syncCanvasSize);
    }

    return () => {
      if (animationFrameId !== null) {
        window.cancelAnimationFrame(animationFrameId);
      }
      if (resizeObserver) {
        resizeObserver.disconnect();
      } else {
        window.removeEventListener('resize', syncCanvasSize);
      }
    };
  }, [densityDivisor]);

  return (
    <canvas
      ref={canvasRef}
      className="library-dust-canvas"
      aria-hidden="true"
    />
  );
});

export default DustParticles;
