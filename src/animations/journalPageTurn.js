import gsap from 'gsap';

/**
 * Smoothly animates a physical parchment leaf sweep across the book spine
 * while swapping the visible spread content midway through the turn.
 */
export function runJournalPageTurn({
  scopeElement,
  spreadElement,
  flipLeafElement,
  direction = 'forward',
  onSwapContent,
  onComplete,
}) {
  if (!scopeElement || !spreadElement) {
    onSwapContent?.();
    onComplete?.();
    return () => {};
  }

  const prefersReducedMotion =
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const ctx = gsap.context(() => {
    if (prefersReducedMotion || !flipLeafElement) {
      onSwapContent?.();
      gsap.set(spreadElement, { opacity: 1 });
      onComplete?.();
      return;
    }

    const isForward = direction !== 'backward';
    const startAngle = isForward ? 0 : -180;
    const endAngle = isForward ? -180 : 0;

    const tl = gsap.timeline({
      defaults: { ease: 'power2.inOut' },
      onComplete,
    });

    tl.to(spreadElement, {
      opacity: 0.36,
      duration: 0.2,
      ease: 'sine.in',
    })
      .set(flipLeafElement, {
        display: 'block',
        rotateY: startAngle,
        opacity: 0.96,
      }, 0.02)
      .to(
        flipLeafElement,
        {
          rotateY: endAngle,
          duration: 0.46,
          ease: 'power2.inOut',
        },
        0.02
      )
      .call(() => onSwapContent?.(), null, 0.24)
      .to(
        spreadElement,
        {
          opacity: 1,
          duration: 0.26,
          ease: 'sine.out',
        },
        0.24
      )
      .set(flipLeafElement, { display: 'none', opacity: 0 });
  }, scopeElement);

  return () => ctx.revert();
}
