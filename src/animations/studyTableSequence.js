import gsap from 'gsap';

/**
 * Animates the physical opening of the antique leather-bound book when activated
 * by the visitor and triggers `onJournalReady` as the spread finishes opening.
 */
export function runBookOpenAnimation({
  scopeElement,
  openProgressRef,
  onPhaseChange,
  onJournalReady,
}) {
  if (!scopeElement || !openProgressRef) {
    return () => {};
  }

  const prefersReducedMotion =
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const ctx = gsap.context(() => {
    onPhaseChange?.('opening-book');

    if (prefersReducedMotion) {
      openProgressRef.current = 1;
      onPhaseChange?.('book-open');
      onJournalReady?.();
      return;
    }

    let firedJournal = false;
    gsap.to(openProgressRef, {
      current: 1,
      duration: 2.1,
      ease: 'power2.inOut',
      onUpdate: () => {
        if (!firedJournal && openProgressRef.current >= 0.86) {
          firedJournal = true;
          onJournalReady?.();
        }
      },
      onComplete: () => {
        if (!firedJournal) onJournalReady?.();
        onPhaseChange?.('book-open');
      },
    });
  }, scopeElement);

  return () => ctx.revert();
}

/**
 * Smoothly closes the physical 3D book when the visitor returns to the desk
 * or scrolls back up above the study table zone.
 */
export function runBookCloseAnimation({
  scopeElement,
  openProgressRef,
  onComplete,
}) {
  if (!scopeElement || !openProgressRef) {
    onComplete?.();
    return () => {};
  }

  const prefersReducedMotion =
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const ctx = gsap.context(() => {
    if (prefersReducedMotion) {
      openProgressRef.current = 0;
      onComplete?.();
      return;
    }

    gsap.to(openProgressRef, {
      current: 0,
      duration: 1.25,
      ease: 'power2.inOut',
      onComplete,
    });
  }, scopeElement);

  return () => ctx.revert();
}
