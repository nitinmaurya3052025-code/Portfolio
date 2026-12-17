import { forwardRef, useCallback, useEffect, useImperativeHandle, useRef, useState } from 'react';
import {
  CANDLES,
  ENVIRONMENT_NATURAL_SIZE,
  computeCoverPlacement,
  parseObjectPositionFractions,
} from '../data/candles.js';
import { CandleFlame } from './CandleFlame.jsx';

/**
 * Maps normalized candle coordinates from environment.jpeg onto the rendered
 * object-fit: cover frame using ResizeObserver and exposes imperative syncPlacement
 * so scrubbed portrait panning stays pixel-locked without extra React renders.
 */
export const CandleLayer = forwardRef(function CandleLayer(
  { containerRef, imageRef, litCount },
  ref
) {
  const anchorRefs = useRef([]);
  const lastPosXRef = useRef(null);

  const [placement, setPlacement] = useState({
    scale: 1,
    renderedWidth: ENVIRONMENT_NATURAL_SIZE.width,
    renderedHeight: ENVIRONMENT_NATURAL_SIZE.height,
    offsetX: 0,
    offsetY: 0,
  });

  const computeCurrentPlacement = useCallback(
    (explicitPosX = null) => {
      const container = containerRef?.current;
      if (!container) return null;

      const rect = container.getBoundingClientRect();
      const img = imageRef?.current;

      const naturalWidth =
        (img && img.naturalWidth) || ENVIRONMENT_NATURAL_SIZE.width;
      const naturalHeight =
        (img && img.naturalHeight) || ENVIRONMENT_NATURAL_SIZE.height;

      const positionString = img
        ? window.getComputedStyle(img).objectPosition
        : '';
      const parsed = parseObjectPositionFractions(positionString);

      return computeCoverPlacement({
        containerWidth: rect.width,
        containerHeight: rect.height,
        naturalWidth,
        naturalHeight,
        posX: explicitPosX !== null ? explicitPosX : parsed.posX,
        posY: parsed.posY,
      });
    },
    [containerRef, imageRef]
  );

  const syncDomPositions = useCallback(
    (explicitPosX = null) => {
      if (explicitPosX !== null) {
        lastPosXRef.current = explicitPosX;
      }
      const next = computeCurrentPlacement(lastPosXRef.current);
      if (!next) return;

      const responsiveScaleFactor = Math.max(0.68, Math.min(1.55, next.scale));
      CANDLES.forEach((candle, index) => {
        const el = anchorRefs.current[index];
        if (!el) return;
        const x = next.offsetX + candle.nx * next.renderedWidth;
        const y = next.offsetY + candle.ny * next.renderedHeight;
        el.style.left = `${x}px`;
        el.style.top = `${y}px`;
        el.style.setProperty(
          '--candle-scale',
          String(candle.scale * responsiveScaleFactor)
        );
      });
    },
    [computeCurrentPlacement]
  );

  useImperativeHandle(
    ref,
    () => ({
      syncPlacement: syncDomPositions,
    }),
    [syncDomPositions]
  );

  useEffect(() => {
    const container = containerRef?.current;
    if (!container) return undefined;

    const updatePlacement = () => {
      const next = computeCurrentPlacement(lastPosXRef.current);
      if (next) setPlacement(next);
    };

    updatePlacement();

    const resizeObserver =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(updatePlacement)
        : null;

    if (resizeObserver) {
      resizeObserver.observe(container);
    }
    window.addEventListener('resize', updatePlacement);

    return () => {
      if (resizeObserver) {
        resizeObserver.disconnect();
      }
      window.removeEventListener('resize', updatePlacement);
    };
  }, [containerRef, computeCurrentPlacement]);

  const responsiveScaleFactor = Math.max(0.68, Math.min(1.55, placement.scale));

  return (
    <div className="candle-layer" aria-hidden="true">
      {CANDLES.map((candle, index) => {
        const x = placement.offsetX + candle.nx * placement.renderedWidth;
        const y = placement.offsetY + candle.ny * placement.renderedHeight;
        const effectiveScale = candle.scale * responsiveScaleFactor;

        return (
          <CandleFlame
            key={candle.id}
            anchorRef={(node) => {
              anchorRefs.current[index] = node;
            }}
            x={x}
            y={y}
            scale={effectiveScale}
            isLit={index < litCount}
            flickerDuration={candle.flickerDuration}
            flickerDelay={candle.flickerDelay}
          />
        );
      })}
    </div>
  );
});

export default CandleLayer;
