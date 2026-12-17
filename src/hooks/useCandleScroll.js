import { useEffect, useRef } from 'react';

const WHEEL_THRESHOLD_PX = 44;
const GESTURE_COOLDOWN_MS = 700;
const TRACKPAD_SILENCE_MS = 140;
const TOUCH_THRESHOLD_PX = 40;

function normalizeWheelDeltaY(event) {
  if (event.deltaMode === 1) return event.deltaY * 16;
  if (event.deltaMode === 2) return event.deltaY * window.innerHeight;
  return event.deltaY;
}

/**
 * Captures deliberate wheel, trackpad, touch, and keyboard navigation gestures
 * to ignite candles sequentially (at most one candle per deliberate gesture).
 */
export function useCandleScroll({
  enabled = true,
  litCount,
  totalCandles,
  onIgniteNext,
}) {
  const litCountRef = useRef(litCount);
  const onIgniteNextRef = useRef(onIgniteNext);

  litCountRef.current = litCount;
  onIgniteNextRef.current = onIgniteNext;

  useEffect(() => {
    if (!enabled) return undefined;

    let accumulatedWheel = 0;
    let cooldownUntil = 0;
    let lastWheelTimestamp = 0;
    let resetAccumulatorTimer = null;
    let awaitWheelSilence = false;

    let touchStartY = null;
    let touchGestureConsumed = false;

    const tryTrigger = (now) => {
      if (litCountRef.current >= totalCandles) return false;
      if (now < cooldownUntil) return false;

      cooldownUntil = now + GESTURE_COOLDOWN_MS;
      accumulatedWheel = 0;
      awaitWheelSilence = true;
      onIgniteNextRef.current?.();
      return true;
    };

    const handleWheel = (event) => {
      event.preventDefault();

      if (litCountRef.current >= totalCandles) return;

      const now = performance.now();
      const deltaY = normalizeWheelDeltaY(event);
      const timeSinceLastWheel = now - lastWheelTimestamp;
      lastWheelTimestamp = now;

      if (resetAccumulatorTimer) {
        window.clearTimeout(resetAccumulatorTimer);
      }

      // Wait for trackpad inertia tail to settle before accepting a new swipe
      if (awaitWheelSilence) {
        if (timeSinceLastWheel > TRACKPAD_SILENCE_MS && now >= cooldownUntil) {
          awaitWheelSilence = false;
        } else {
          resetAccumulatorTimer = window.setTimeout(() => {
            awaitWheelSilence = false;
            accumulatedWheel = 0;
          }, TRACKPAD_SILENCE_MS);
          return;
        }
      }

      if (now < cooldownUntil) {
        return;
      }

      // Ignore tiny opposing jitter; require deliberate forward scroll
      if (deltaY <= 0) {
        if (deltaY < -12) accumulatedWheel = 0;
        return;
      }

      accumulatedWheel += deltaY;

      resetAccumulatorTimer = window.setTimeout(() => {
        accumulatedWheel = 0;
        awaitWheelSilence = false;
      }, 180);

      if (accumulatedWheel >= WHEEL_THRESHOLD_PX) {
        tryTrigger(now);
      }
    };

    const handleTouchStart = (event) => {
      if (event.touches.length !== 1) return;
      touchStartY = event.touches[0].clientY;
      touchGestureConsumed = false;
    };

    const handleTouchMove = (event) => {
      event.preventDefault();

      if (
        litCountRef.current >= totalCandles ||
        touchStartY === null ||
        touchGestureConsumed ||
        event.touches.length !== 1
      ) {
        return;
      }

      const deltaY = touchStartY - event.touches[0].clientY;
      if (deltaY >= TOUCH_THRESHOLD_PX) {
        const triggered = tryTrigger(performance.now());
        if (triggered) {
          touchGestureConsumed = true;
        }
      }
    };

    const handleTouchEnd = () => {
      touchStartY = null;
      touchGestureConsumed = false;
    };

    const handleKeyDown = (event) => {
      if (litCountRef.current >= totalCandles) return;
      if (
        event.key === 'ArrowDown' ||
        event.key === 'PageDown' ||
        event.key === ' '
      ) {
        event.preventDefault();
        tryTrigger(performance.now());
      }
    };

    window.addEventListener('wheel', handleWheel, { passive: false });
    window.addEventListener('touchstart', handleTouchStart, { passive: true });
    window.addEventListener('touchmove', handleTouchMove, { passive: false });
    window.addEventListener('touchend', handleTouchEnd, { passive: true });
    window.addEventListener('touchcancel', handleTouchEnd, { passive: true });
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      if (resetAccumulatorTimer) {
        window.clearTimeout(resetAccumulatorTimer);
      }
      window.removeEventListener('wheel', handleWheel);
      window.removeEventListener('touchstart', handleTouchStart);
      window.removeEventListener('touchmove', handleTouchMove);
      window.removeEventListener('touchend', handleTouchEnd);
      window.removeEventListener('touchcancel', handleTouchEnd);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [enabled, totalCandles]);
}

export default useCandleScroll;
