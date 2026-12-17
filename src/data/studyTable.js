/**
 * Normalized position on environment.jpeg (800 x 600) for the central study desk.
 */
export const STUDY_TABLE_ANCHOR = {
  nx: 0.52,
  ny: 0.71,
};

export const WRITING_PHRASE = {
  line1: 'Every story begins',
  line2: 'with a single stroke of ink.',
};

/**
 * Computes clamped GSAP { scale, x, y } camera transform on `.library-backdrop-frame`
 * to guide attention smoothly from the tabletop photo frame toward the central study table.
 */
export function computeTableFocusTransform({
  viewportWidth,
  viewportHeight,
  tableX,
  tableY,
}) {
  if (!viewportWidth || !viewportHeight) {
    return { scale: 1, x: 0, y: 0 };
  }

  const isDesktop = viewportWidth >= 900;
  const scale = isDesktop ? 1.44 : 1.28;

  const targetScreenX = viewportWidth * 0.5;
  const targetScreenY = isDesktop ? viewportHeight * 0.54 : viewportHeight * 0.52;

  const cx = viewportWidth / 2;
  const cy = viewportHeight / 2;

  const rawX = targetScreenX - cx - (tableX - cx) * scale;
  const rawY = targetScreenY - cy - (tableY - cy) * scale;

  const maxOffsetX = cx * (scale - 1);
  const maxOffsetY = cy * (scale - 1);

  return {
    scale,
    x: Math.max(-maxOffsetX, Math.min(maxOffsetX, rawX)),
    y: Math.max(-maxOffsetY, Math.min(maxOffsetY, rawY)),
  };
}
