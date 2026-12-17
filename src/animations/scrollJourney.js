import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  CANDLES,
  ENVIRONMENT_NATURAL_SIZE,
  computeCoverPlacement,
} from '../data/candles.js';
import {
  PHOTO_FRAME_ANCHOR,
  computeCameraFocusTransform,
} from '../data/photoFrame.js';
import {
  STUDY_TABLE_ANCHOR,
  computeTableFocusTransform,
} from '../data/studyTable.js';

gsap.registerPlugin(ScrollTrigger);

const CANDLE_THRESHOLDS = [0.04, 0.11, 0.18, 0.25, 0.32, 0.39];

function clamp01(value) {
  return Math.max(0, Math.min(1, value));
}

function lerp(a, b, t) {
  return a + (b - a) * clamp01(t);
}

function easeInOutCubic(t) {
  const x = clamp01(t);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
}

function easeOutCubic(t) {
  const x = clamp01(t);
  return 1 - Math.pow(1 - x, 3);
}

/**
 * Computes responsive horizontal object-position fraction on narrow portrait viewports
 * so the active candle, photo frame, and study table stay cleanly framed while scrubbing.
 */
function computePortraitObjectPosX(p) {
  if (p < 0.42) {
    const activeIndex = Math.min(
      CANDLES.length - 1,
      Math.max(0, Math.floor((p / 0.42) * CANDLES.length))
    );
    const prevIndex = Math.max(0, activeIndex - 1);
    const segmentSize = 0.42 / CANDLES.length;
    const localT = clamp01((p - activeIndex * segmentSize) / segmentSize);
    const startNx = activeIndex === 0 ? 0.52 : CANDLES[prevIndex].nx;
    const endNx = CANDLES[activeIndex].nx;
    return lerp(startNx, endNx, localT);
  }

  if (p < 0.48) {
    const lastCandleNx = CANDLES[CANDLES.length - 1].nx;
    return lerp(lastCandleNx, PHOTO_FRAME_ANCHOR.nx, (p - 0.42) / 0.06);
  }

  if (p < 0.68) {
    return PHOTO_FRAME_ANCHOR.nx;
  }

  if (p < 0.78) {
    return lerp(
      PHOTO_FRAME_ANCHOR.nx,
      STUDY_TABLE_ANCHOR.nx,
      (p - 0.68) / 0.1
    );
  }

  return STUDY_TABLE_ANCHOR.nx;
}

/**
 * Builds the bidirectional GSAP ScrollTrigger master timeline across Stages 3–5.
 * Uses a single scrubbed progress proxy so camera targets, overlays, candles,
 * welcome card, and fountain pen writing stay deterministic in both directions
 * and across any viewport resize.
 */
export function createScrollJourney({
  trackElement,
  stageElement,
  backdropElement,
  imageElement,
  focusScrimElement,
  frameHandles,
  welcomeHandles,
  candleLayerHandle,
  writingProgressRef,
  isBookOpenRef,
  latestScrollPhaseRef,
  onLitCountChange,
  onShow3DTableChange,
  onPhaseChange,
  onRequestCloseBook,
}) {
  if (!trackElement || !stageElement || !backdropElement) {
    return () => {};
  }

  const prefersReducedMotion =
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const getNaturalSize = () => ({
    naturalWidth:
      (imageElement && imageElement.naturalWidth) ||
      ENVIRONMENT_NATURAL_SIZE.width,
    naturalHeight:
      (imageElement && imageElement.naturalHeight) ||
      ENVIRONMENT_NATURAL_SIZE.height,
  });

  const getViewport = () => {
    const rect = stageElement.getBoundingClientRect();
    return {
      width: rect.width || window.innerWidth,
      height: rect.height || window.innerHeight,
    };
  };

  const getFrameCameraTarget = () => {
    const { width, height } = getViewport();
    const { naturalWidth, naturalHeight } = getNaturalSize();
    const isPortrait = width / Math.max(1, height) < 0.9;
    const placement = computeCoverPlacement({
      containerWidth: width,
      containerHeight: height,
      naturalWidth,
      naturalHeight,
      posX: isPortrait ? PHOTO_FRAME_ANCHOR.nx : 0.52,
      posY: 0.48,
    });
    const fx = placement.offsetX + PHOTO_FRAME_ANCHOR.nx * placement.renderedWidth;
    const fy = placement.offsetY + PHOTO_FRAME_ANCHOR.ny * placement.renderedHeight;
    return computeCameraFocusTransform({
      viewportWidth: width,
      viewportHeight: height,
      frameX: fx,
      frameY: fy,
    });
  };

  const getTableCameraTarget = () => {
    const { width, height } = getViewport();
    const { naturalWidth, naturalHeight } = getNaturalSize();
    const isPortrait = width / Math.max(1, height) < 0.9;
    const placement = computeCoverPlacement({
      containerWidth: width,
      containerHeight: height,
      naturalWidth,
      naturalHeight,
      posX: isPortrait ? STUDY_TABLE_ANCHOR.nx : 0.52,
      posY: 0.48,
    });
    const tx = placement.offsetX + STUDY_TABLE_ANCHOR.nx * placement.renderedWidth;
    const ty = placement.offsetY + STUDY_TABLE_ANCHOR.ny * placement.renderedHeight;
    return computeTableFocusTransform({
      viewportWidth: width,
      viewportHeight: height,
      tableX: tx,
      tableY: ty,
    });
  };

  let lastLitCount = -1;
  let lastPhase = '';
  let lastShow3D = false;

  const ctx = gsap.context(() => {
    const { glow, veil, portrait } = frameHandles || {};
    const { container, eyebrow, name, divider, role, tagline } =
      welcomeHandles || {};

    const proxy = { p: 0 };

    const syncStateFromProgress = (rawP) => {
      const p = clamp01(rawP);
      stageElement.style.setProperty('--journey-progress', p.toFixed(4));

      // 1. Progressive room illumination (0.00 -> 0.42)
      const lightP = clamp01(p / 0.42);
      stageElement.style.setProperty(
        '--room-darkness',
        (0.76 - lightP * 0.58).toFixed(3)
      );
      stageElement.style.setProperty(
        '--room-brightness',
        (0.38 + lightP * 0.52).toFixed(3)
      );
      stageElement.style.setProperty(
        '--warm-atmosphere-opacity',
        (0.16 + lightP * 0.74).toFixed(3)
      );
      stageElement.style.setProperty(
        '--frame-ambient-brightness',
        (0.42 + lightP * 0.56).toFixed(3)
      );

      // 2. Sync portrait object-position + candle & frame anchors
      const { width, height } = getViewport();
      const { naturalWidth, naturalHeight } = getNaturalSize();
      const isPortrait = width / Math.max(1, height) < 0.9;
      const posX = isPortrait ? computePortraitObjectPosX(p) : 0.52;

      if (imageElement) {
        imageElement.style.objectPosition = `${(posX * 100).toFixed(2)}% 48%`;
      }
      candleLayerHandle?.syncPlacement?.(posX);

      if (frameHandles?.root) {
        const placement = computeCoverPlacement({
          containerWidth: width,
          containerHeight: height,
          naturalWidth,
          naturalHeight,
          posX,
          posY: 0.48,
        });
        const fx =
          placement.offsetX + PHOTO_FRAME_ANCHOR.nx * placement.renderedWidth;
        const fy =
          placement.offsetY + PHOTO_FRAME_ANCHOR.ny * placement.renderedHeight;
        const responsiveFactor = Math.max(0.68, Math.min(1.55, placement.scale));
        frameHandles.root.style.left = `${fx}px`;
        frameHandles.root.style.top = `${fy}px`;
        frameHandles.root.style.setProperty(
          '--frame-width',
          `${(PHOTO_FRAME_ANCHOR.baseWidth * responsiveFactor).toFixed(1)}px`
        );
      }

      // 3. Camera focus transform (wide -> frame focus -> table focus)
      const frameCam = getFrameCameraTarget();
      const tableCam = getTableCameraTarget();
      let camScale = 1;
      let camX = 0;
      let camY = 0;

      if (p >= 0.42 && p < 0.685) {
        const tFrame = easeInOutCubic((p - 0.42) / 0.13);
        camScale = lerp(1, frameCam.scale, tFrame);
        camX = lerp(0, frameCam.x, tFrame);
        camY = lerp(0, frameCam.y, tFrame);
      } else if (p >= 0.685) {
        const tTable = easeInOutCubic((p - 0.685) / 0.1);
        camScale = lerp(frameCam.scale, tableCam.scale, tTable);
        camX = lerp(frameCam.x, tableCam.x, tTable);
        camY = lerp(frameCam.y, tableCam.y, tTable);
      }

      backdropElement.style.transform = `translate3d(${camX.toFixed(2)}px, ${camY.toFixed(2)}px, 0) scale(${camScale.toFixed(4)})`;

      // 4. Focus scrim, photo frame glow, veil, and portrait reveal
      if (focusScrimElement) {
        const scrimIn = easeOutCubic((p - 0.435) / 0.1);
        const scrimAdjust =
          p >= 0.685 ? lerp(1, 0.48, clamp01((p - 0.685) / 0.07)) : scrimIn;
        focusScrimElement.style.opacity = scrimAdjust.toFixed(3);
      }

      if (glow) {
        const glowIn = easeOutCubic((p - 0.47) / 0.08);
        const glowOpacity =
          p >= 0.68
            ? lerp(0.92, 0.25, clamp01((p - 0.68) / 0.06))
            : glowIn * 0.92;
        const glowScale = lerp(0.72, 1, glowIn);
        glow.style.opacity = glowOpacity.toFixed(3);
        glow.style.transform = `translate(-50%, -62%) scale(${glowScale.toFixed(3)})`;
      }

      if (veil) {
        const portraitReveal = easeInOutCubic((p - 0.485) / 0.08);
        veil.style.opacity = (1 - portraitReveal).toFixed(3);
      }

      if (portrait) {
        const portraitReveal = easeOutCubic((p - 0.485) / 0.085);
        portrait.style.opacity = lerp(0.15, 1, portraitReveal).toFixed(3);
        portrait.style.transform = `scale(${lerp(1.04, 1, portraitReveal).toFixed(3)})`;
      }

      // 5. Welcome introduction card (5.3..6.1 in, 6.1..6.8 hold, 6.8..7.35 out)
      if (container) {
        const welcomeIn = easeOutCubic((p - 0.53) / 0.05);
        const welcomeOut = p >= 0.68 ? clamp01((p - 0.68) / 0.055) : 0;
        const cardOpacity = welcomeIn * (1 - welcomeOut);
        const cardShiftY = lerp(0, -10, welcomeOut);
        container.style.opacity = cardOpacity.toFixed(3);
        container.style.transform = `translate3d(0, ${cardShiftY.toFixed(1)}px, 0)`;
        container.style.pointerEvents = p >= 0.54 && p < 0.69 ? 'auto' : 'none';

        const applyLine = (el, start, span) => {
          if (!el) return;
          const t = easeOutCubic((p - start) / span);
          el.style.opacity = t.toFixed(3);
          el.style.transform = `translate3d(0, ${lerp(12, 0, t).toFixed(1)}px, 0)`;
        };

        applyLine(eyebrow, 0.535, 0.045);
        applyLine(name, 0.548, 0.05);
        if (divider) {
          const td = easeOutCubic((p - 0.56) / 0.04);
          divider.style.opacity = td.toFixed(3);
          divider.style.transform = `scaleX(${lerp(0.25, 1, td).toFixed(3)})`;
        }
        applyLine(role, 0.57, 0.045);
        applyLine(tagline, 0.582, 0.05);
      }

      // 6. Fountain pen writing progress (0.78 -> 0.94)
      if (writingProgressRef) {
        writingProgressRef.current = clamp01((p - 0.78) / 0.16);
      }

      // 7. Discrete lit candle count (bidirectional)
      let nextLit = 0;
      for (let i = 0; i < CANDLE_THRESHOLDS.length; i += 1) {
        if (p >= CANDLE_THRESHOLDS[i]) nextLit += 1;
      }
      if (nextLit !== lastLitCount) {
        lastLitCount = nextLit;
        onLitCountChange?.(nextLit);
      }

      // 8. Show 3D study table once approaching the desk
      const shouldShow3D = p >= 0.7;
      if (shouldShow3D !== lastShow3D) {
        lastShow3D = shouldShow3D;
        onShow3DTableChange?.(shouldShow3D);
      }

      // 9. Close book naturally if visitor scrolls back up above the desk zone
      if (isBookOpenRef?.current && p < 0.88) {
        onRequestCloseBook?.();
      }

      // 10. Discrete phase state
      let nextPhase = 'candle-ignition';
      if (p >= 0.94) {
        nextPhase = 'ready-to-open';
      } else if (p >= 0.78) {
        nextPhase = 'writing';
      } else if (p >= 0.68) {
        nextPhase = 'table-focus';
      } else if (p >= 0.56) {
        nextPhase = 'welcome-ready';
      } else if (p >= 0.43) {
        nextPhase = 'frame-focus';
      }

      if (latestScrollPhaseRef) {
        latestScrollPhaseRef.current = nextPhase;
      }

      if (!isBookOpenRef?.current && nextPhase !== lastPhase) {
        lastPhase = nextPhase;
        onPhaseChange?.(nextPhase);
      }
    };

    const master = gsap.timeline({
      scrollTrigger: {
        trigger: trackElement,
        start: 'top top',
        end: 'bottom bottom',
        scrub: prefersReducedMotion ? true : 0.45,
        invalidateOnRefresh: true,
        onRefresh: () => syncStateFromProgress(proxy.p),
      },
    });

    master.to(proxy, {
      p: 1,
      duration: 10,
      ease: 'none',
      onUpdate: () => syncStateFromProgress(proxy.p),
    });

    syncStateFromProgress(proxy.p);
  }, trackElement);

  return () => ctx.revert();
}
