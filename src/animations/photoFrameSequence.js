import gsap from 'gsap';

/**
 * Orchestrates Stage 4 after all six candles have ignited:
 * 1. Settles room illumination
 * 2. Guides camera attention smoothly to the tabletop photo frame
 * 3. Introduces a subtle warm highlight around the frame
 * 4. Reveals the portrait photograph inside the frame
 * 5. Presents the welcome introduction smoothly
 */
export function runPhotoFrameSequence({
  scopeElement,
  backdropElement,
  focusScrimElement,
  frameHandles,
  welcomeHandles,
  cameraTarget,
  onPhaseChange,
}) {
  if (!scopeElement || !backdropElement || !frameHandles || !welcomeHandles) {
    return () => {};
  }

  const prefersReducedMotion =
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const { glow, veil, portrait } = frameHandles;
  const { container, eyebrow, name, divider, role, tagline } = welcomeHandles;

  const ctx = gsap.context(() => {
    if (prefersReducedMotion) {
      onPhaseChange?.('frame-focus');
      gsap.set(backdropElement, {
        scale: cameraTarget.scale,
        x: cameraTarget.x,
        y: cameraTarget.y,
      });
      if (focusScrimElement) gsap.set(focusScrimElement, { opacity: 1 });
      if (glow) gsap.set(glow, { opacity: 0.9, scale: 1 });
      if (veil) gsap.set(veil, { opacity: 0 });
      if (portrait) gsap.set(portrait, { opacity: 1, scale: 1 });
      if (container) gsap.set(container, { opacity: 1, pointerEvents: 'auto' });
      [eyebrow, name, divider, role, tagline].forEach((el) => {
        if (el) gsap.set(el, { opacity: 1, y: 0, scaleX: 1 });
      });
      onPhaseChange?.('welcome-ready');
      return;
    }

    // Ensure clean initial state before transition begins
    if (focusScrimElement) gsap.set(focusScrimElement, { opacity: 0 });
    if (glow) gsap.set(glow, { opacity: 0, scale: 0.72 });
    if (veil) gsap.set(veil, { opacity: 1 });
    if (portrait) gsap.set(portrait, { opacity: 0.15, scale: 1.04 });
    if (container) gsap.set(container, { opacity: 0, pointerEvents: 'none' });
    if (eyebrow) gsap.set(eyebrow, { opacity: 0, y: 12 });
    if (name) gsap.set(name, { opacity: 0, y: 14 });
    if (divider) gsap.set(divider, { opacity: 0, scaleX: 0.25 });
    if (role) gsap.set(role, { opacity: 0, y: 12 });
    if (tagline) gsap.set(tagline, { opacity: 0, y: 12 });

    const tl = gsap.timeline({
      defaults: { ease: 'power2.out' },
    });

    // Step 1: Allow room illumination from the 6th candle to settle (~1.35s)
    tl.to({}, { duration: 1.35 })
      .call(() => onPhaseChange?.('frame-focus'))

      // Step 2: Smoothly direct camera attention toward the tabletop photo frame
      .to(backdropElement, {
        scale: cameraTarget.scale,
        x: cameraTarget.x,
        y: cameraTarget.y,
        duration: 2.1,
        ease: 'power2.inOut',
      })

      // Subtle atmospheric background softening to separate frame + typography
      .to(
        focusScrimElement,
        {
          opacity: 1,
          duration: 1.6,
          ease: 'sine.out',
        },
        '-=1.5'
      )

      // Step 3: Introduce subtle warm highlight around the frame
      .to(
        glow,
        {
          opacity: 0.92,
          scale: 1,
          duration: 1.15,
          ease: 'sine.out',
        },
        '-=0.7'
      )

      // Step 4: Reveal the actual photograph inside the frame
      .to(
        veil,
        {
          opacity: 0,
          duration: 1.15,
          ease: 'power2.inOut',
        },
        '-=0.55'
      )
      .to(
        portrait,
        {
          opacity: 1,
          scale: 1,
          duration: 1.35,
          ease: 'power2.out',
        },
        '<'
      )

      // Step 5: Present welcome introduction smoothly
      .set(container, { opacity: 1, pointerEvents: 'auto' }, '-=0.25')
      .to(
        eyebrow,
        {
          opacity: 1,
          y: 0,
          duration: 0.75,
        },
        '-=0.2'
      )
      .to(
        name,
        {
          opacity: 1,
          y: 0,
          duration: 0.85,
        },
        '-=0.45'
      )
      .to(
        divider,
        {
          opacity: 1,
          scaleX: 1,
          duration: 0.7,
          ease: 'power2.out',
        },
        '-=0.5'
      )
      .to(
        role,
        {
          opacity: 1,
          y: 0,
          duration: 0.75,
        },
        '-=0.45'
      )
      .to(
        tagline,
        {
          opacity: 1,
          y: 0,
          duration: 0.8,
        },
        '-=0.5'
      )
      .call(() => onPhaseChange?.('welcome-ready'));
  }, scopeElement);

  return () => ctx.revert();
}
