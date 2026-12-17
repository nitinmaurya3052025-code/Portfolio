export const PORTRAIT_IMAGE_SRC = '/assets/PHOTO.jpg';

/**
 * Normalized position on environment.jpeg (800 x 600) where the standing
 * tabletop photo frame rests on the rear-center surface of the study desk.
 */
export const PHOTO_FRAME_ANCHOR = {
  nx: 0.575,
  ny: 0.525,
  baseWidth: 84,
};

export const WELCOME_CONTENT = {
  eyebrow: 'WELCOME TO THE WORLD OF',
  name: 'NITIN MAURYA',
  role: 'Computer Science & Engineering Student',
  tagline:
    'Building software, exploring technology, and turning ideas into reality.',
};

/**
 * Computes clamped GSAP { scale, x, y } camera transform on `.library-backdrop-frame`
 * (with transform-origin: 50% 50%) so the frame lands in the desired focal zone
 * without ever exposing black edges outside the scaled backdrop.
 */
export function computeCameraFocusTransform({
  viewportWidth,
  viewportHeight,
  frameX,
  frameY,
}) {
  if (!viewportWidth || !viewportHeight) {
    return { scale: 1, x: 0, y: 0 };
  }

  const isDesktopSplit = viewportWidth >= 900;
  const scale = isDesktopSplit ? 1.72 : 1.46;

  // Center of the visual frame lies slightly above its tabletop base
  const visualCenterY = frameY - 54 * Math.max(0.68, Math.min(1.55, viewportWidth / 800));

  const targetScreenX = isDesktopSplit
    ? viewportWidth * 0.33
    : viewportWidth * 0.5;
  const targetScreenY = isDesktopSplit
    ? viewportHeight * 0.5
    : viewportHeight * 0.33;

  const cx = viewportWidth / 2;
  const cy = viewportHeight / 2;

  const rawX = targetScreenX - cx - (frameX - cx) * scale;
  const rawY = targetScreenY - cy - (visualCenterY - cy) * scale;

  const maxOffsetX = cx * (scale - 1);
  const maxOffsetY = cy * (scale - 1);

  return {
    scale,
    x: Math.max(-maxOffsetX, Math.min(maxOffsetX, rawX)),
    y: Math.max(-maxOffsetY, Math.min(maxOffsetY, rawY)),
  };
}
