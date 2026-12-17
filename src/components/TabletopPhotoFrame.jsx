import { forwardRef, useImperativeHandle, useRef } from 'react';
import { PHOTO_FRAME_ANCHOR, PORTRAIT_IMAGE_SRC } from '../data/photoFrame.js';

/**
 * Standing antique gold and dark walnut tabletop photo frame resting on the study desk.
 * Displays the user's real portrait photograph without external reference background objects.
 */
export const TabletopPhotoFrame = forwardRef(function TabletopPhotoFrame(
  { x, y, placementScale = 1, isPortraitRevealed = false },
  ref
) {
  const rootRef = useRef(null);
  const glowRef = useRef(null);
  const veilRef = useRef(null);
  const portraitRef = useRef(null);

  useImperativeHandle(ref, () => ({
    root: rootRef.current,
    glow: glowRef.current,
    veil: veilRef.current,
    portrait: portraitRef.current,
  }));

  const responsiveFactor = Math.max(0.68, Math.min(1.55, placementScale));
  const frameWidth = PHOTO_FRAME_ANCHOR.baseWidth * responsiveFactor;

  return (
    <div
      ref={rootRef}
      className={`tabletop-frame-anchor ${isPortraitRevealed ? 'is-revealed' : ''}`}
      style={{
        left: `${x}px`,
        top: `${y}px`,
        '--frame-width': `${frameWidth.toFixed(1)}px`,
      }}
    >
      {/* Subtle warm radial highlight behind/around the frame */}
      <div ref={glowRef} className="tabletop-frame-glow" aria-hidden="true" />

      {/* Contact shadow on the wooden desk */}
      <div className="tabletop-frame-desk-shadow" aria-hidden="true" />

      <div className="tabletop-frame-body">
        {/* Ornate antique brass/gold crown crest */}
        <div className="tabletop-frame-crest" aria-hidden="true">
          <svg viewBox="0 0 120 22" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path
              d="M14 20C24 18 32 10 42 10C48 10 52 14 60 3C68 14 72 10 78 10C88 10 96 18 106 20H14Z"
              fill="url(#crestGold)"
              stroke="rgba(255, 224, 152, 0.45)"
              strokeWidth="0.9"
            />
            <circle cx="60" cy="11" r="2.2" fill="#f7dca0" />
            <defs>
              <linearGradient id="crestGold" x1="14" y1="3" x2="106" y2="20" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#6c4d21" />
                <stop offset="50%" stopColor="#c89d54" />
                <stop offset="100%" stopColor="#5e411a" />
              </linearGradient>
            </defs>
          </svg>
        </div>

        {/* Outer dark walnut & antique gold molding */}
        <div className="tabletop-frame-molding">
          <div className="tabletop-frame-fillet">
            <div className="tabletop-frame-mat">
              <div className="tabletop-frame-aperture">
                <img
                  ref={portraitRef}
                  src={PORTRAIT_IMAGE_SRC}
                  alt="Portrait of Nitin Maurya"
                  className="tabletop-frame-portrait"
                  decoding="async"
                />
                <div className="tabletop-frame-portrait-grade" aria-hidden="true" />
                <div className="tabletop-frame-glass" aria-hidden="true" />
                <div
                  ref={veilRef}
                  className="tabletop-frame-veil"
                  aria-hidden="true"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Subtle carved base molding resting on the desk */}
        <div className="tabletop-frame-plinth" aria-hidden="true" />
      </div>
    </div>
  );
});

export default TabletopPhotoFrame;
