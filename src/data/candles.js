/**
 * Natural pixel dimensions of public/assets/environment.jpeg (800 x 600).
 * Normalized coordinates (nx, ny) anchor at the base/wick of each flame.
 */
export const ENVIRONMENT_NATURAL_SIZE = {
  width: 800,
  height: 600,
};

export const CANDLES = [
  {
    id: 'window-table',
    zone: 'left-table',
    nx: 117.3 / 800,
    ny: 198.0 / 600,
    scale: 0.72,
    flickerDuration: 2.9,
    flickerDelay: 0.0,
  },
  {
    id: 'desk-left',
    zone: 'foreground-desk',
    nx: 314.0 / 800,
    ny: 180.0 / 600,
    scale: 0.94,
    flickerDuration: 3.3,
    flickerDelay: 0.45,
  },
  {
    id: 'mantel-left',
    zone: 'fireplace-mantel',
    nx: 555.6 / 800,
    ny: 127.0 / 600,
    scale: 0.56,
    flickerDuration: 2.7,
    flickerDelay: 0.9,
  },
  {
    id: 'mantel-right',
    zone: 'fireplace-mantel',
    nx: 677.1 / 800,
    ny: 117.0 / 600,
    scale: 0.54,
    flickerDuration: 3.1,
    flickerDelay: 0.25,
  },
  {
    id: 'fireplace-hearth',
    zone: 'fireplace-hearth',
    nx: 653.2 / 800,
    ny: 357.0 / 600,
    scale: 0.58,
    flickerDuration: 2.6,
    flickerDelay: 0.7,
  },
  {
    id: 'foreground-right',
    zone: 'foreground-desk',
    nx: 701.6 / 800,
    ny: 185.0 / 600,
    scale: 1.45,
    flickerDuration: 3.5,
    flickerDelay: 0.15,
  },
];

/**
 * Computes exact rendered rectangle and pixel mapping for an image using
 * CSS object-fit: cover with object-position fractions (posX, posY in 0..1).
 */
export function computeCoverPlacement({
  containerWidth,
  containerHeight,
  naturalWidth,
  naturalHeight,
  posX = 0.52,
  posY = 0.48,
}) {
  if (
    !containerWidth ||
    !containerHeight ||
    !naturalWidth ||
    !naturalHeight
  ) {
    return {
      scale: 1,
      renderedWidth: containerWidth,
      renderedHeight: containerHeight,
      offsetX: 0,
      offsetY: 0,
    };
  }

  const scale = Math.max(
    containerWidth / naturalWidth,
    containerHeight / naturalHeight
  );
  const renderedWidth = naturalWidth * scale;
  const renderedHeight = naturalHeight * scale;
  const offsetX = (containerWidth - renderedWidth) * posX;
  const offsetY = (containerHeight - renderedHeight) * posY;

  return {
    scale,
    renderedWidth,
    renderedHeight,
    offsetX,
    offsetY,
  };
}

/**
 * Parses computed CSS object-position (e.g., "52% 48%" or "0px 0px")
 * into normalized 0..1 fractions when percentages are used.
 */
export function parseObjectPositionFractions(objectPositionValue) {
  if (!objectPositionValue) {
    return { posX: 0.52, posY: 0.48 };
  }

  const parts = objectPositionValue.trim().split(/\s+/);
  const toFraction = (token, fallback) => {
    if (!token) return fallback;
    if (token.endsWith('%')) {
      const parsed = Number.parseFloat(token);
      return Number.isFinite(parsed) ? parsed / 100 : fallback;
    }
    if (token === 'left' || token === 'top') return 0;
    if (token === 'center') return 0.5;
    if (token === 'right' || token === 'bottom') return 1;
    return fallback;
  };

  return {
    posX: toFraction(parts[0], 0.52),
    posY: toFraction(parts[1] ?? parts[0], 0.48),
  };
}
