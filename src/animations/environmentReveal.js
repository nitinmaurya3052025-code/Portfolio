import gsap from 'gsap';

/**
 * Creates the initial cinematic reveal timeline from darkness into the library scene.
 * Animates veil and backdrop opacity while leaving backdrop camera transforms
 * owned exclusively by ScrollTrigger.
 */
export function runEnvironmentReveal({
  scopeElement,
  backdropElement,
  veilElement,
  atmosphereElement,
  dustElement,
  onRevealComplete,
}) {
  if (!scopeElement || !backdropElement || !veilElement) {
    onRevealComplete?.();
    return () => {};
  }

  const prefersReducedMotion =
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const ctx = gsap.context(() => {
    if (prefersReducedMotion) {
      gsap.set(backdropElement, { opacity: 1 });
      gsap.set(veilElement, { opacity: 0 });
      if (atmosphereElement) gsap.set(atmosphereElement, { opacity: 1 });
      if (dustElement) gsap.set(dustElement, { opacity: 1 });
      onRevealComplete?.();
      return;
    }

    gsap.set(backdropElement, { opacity: 0.25 });
    gsap.set(veilElement, { opacity: 1 });
    if (atmosphereElement) gsap.set(atmosphereElement, { opacity: 0 });
    if (dustElement) gsap.set(dustElement, { opacity: 0 });

    const timeline = gsap.timeline({
      defaults: { ease: 'power2.out' },
    });

    timeline
      .to(veilElement, {
        opacity: 0,
        duration: 1.8,
        ease: 'power2.inOut',
      })
      .to(
        backdropElement,
        {
          opacity: 1,
          duration: 2.1,
          ease: 'power3.out',
        },
        0.15
      );

    if (atmosphereElement) {
      timeline.to(
        atmosphereElement,
        {
          opacity: 1,
          duration: 1.5,
          ease: 'sine.out',
        },
        0.45
      );
    }

    if (dustElement) {
      timeline.to(
        dustElement,
        {
          opacity: 1,
          duration: 1.4,
          ease: 'sine.out',
        },
        0.8
      );
    }

    timeline.call(() => {
      onRevealComplete?.();
    }, null, 0.9);
  }, scopeElement);

  return () => ctx.revert();
}
