import { useEffect, useRef } from 'react';
import gsap from 'gsap';

function formatCount(value) {
  return String(value).padStart(2, '0');
}

/**
 * Antique-library HUD displaying candle illumination progress and
 * scroll guidance before and after all candles awaken.
 */
export function IgnitionHud({
  litCount,
  totalCandles,
  isRevealed,
  stagePhase = 'candle-ignition',
  hideForJournal = false,
}) {
  const hudRef = useRef(null);
  const completeRef = useRef(null);
  const promptAreaRef = useRef(null);
  const isComplete = litCount >= totalCandles;
  const isPostIgnitionPhase =
    stagePhase !== 'candle-ignition' && stagePhase !== 'settling';

  useEffect(() => {
    if (!isComplete || !completeRef.current) return undefined;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const ctx = gsap.context(() => {
      if (prefersReducedMotion) {
        gsap.set(completeRef.current, { opacity: 1, y: 0 });
        return;
      }

      gsap.fromTo(
        completeRef.current,
        { opacity: 0, y: 8 },
        { opacity: 1, y: 0, duration: 0.85, ease: 'power2.out' }
      );
    }, hudRef);

    return () => ctx.revert();
  }, [isComplete]);

  useEffect(() => {
    if (!promptAreaRef.current) return undefined;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const ctx = gsap.context(() => {
      gsap.to(promptAreaRef.current, {
        opacity: isPostIgnitionPhase ? 0 : 1,
        duration: prefersReducedMotion ? 0.1 : 0.55,
        ease: 'power2.out',
      });
    }, hudRef);

    return () => ctx.revert();
  }, [isPostIgnitionPhase]);

  useEffect(() => {
    if (!hudRef.current) return undefined;

    const ctx = gsap.context(() => {
      gsap.to(hudRef.current, {
        opacity: hideForJournal ? 0 : 1,
        duration: 0.35,
        ease: 'power2.out',
      });
    }, hudRef);

    return () => ctx.revert();
  }, [hideForJournal]);

  if (!isRevealed) {
    return null;
  }

  return (
    <div ref={hudRef} className="ignition-hud" aria-live="polite">
      <div
        className={`ignition-progress ${isComplete ? 'is-complete' : ''}`}
        aria-label={`Candles illuminated: ${litCount} of ${totalCandles}`}
      >
        <span
          className={`ignition-progress-pip ${litCount > 0 ? 'is-active' : ''}`}
          aria-hidden="true"
        />
        <span>
          {formatCount(litCount)} / {formatCount(totalCandles)}
        </span>
      </div>

      <div ref={promptAreaRef} className="ignition-prompt-area">
        {!isComplete ? (
          <p className="ignition-instruction">SCROLL TO AWAKEN THE LIGHT</p>
        ) : (
          <div ref={completeRef} className="ignition-complete-banner">
            <p className="ignition-complete-title">
              THE LIGHT HAS BEEN AWAKENED.
            </p>
            <span className="ignition-explore-cue">
              <span>Continue scrolling</span>
              <span className="ignition-explore-chevron" aria-hidden="true" />
            </span>
          </div>
        )}
      </div>
    </div>
  );
}

export default IgnitionHud;
