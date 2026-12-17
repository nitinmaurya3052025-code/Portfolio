import { forwardRef, useImperativeHandle, useRef } from 'react';
import { WELCOME_CONTENT } from '../data/photoFrame.js';

/**
 * Cinematic welcome introduction displayed after the tabletop portrait reveal.
 */
export const WelcomeIntro = forwardRef(function WelcomeIntro(_props, ref) {
  const containerRef = useRef(null);
  const eyebrowRef = useRef(null);
  const nameRef = useRef(null);
  const dividerRef = useRef(null);
  const roleRef = useRef(null);
  const taglineRef = useRef(null);

  useImperativeHandle(ref, () => ({
    container: containerRef.current,
    eyebrow: eyebrowRef.current,
    name: nameRef.current,
    divider: dividerRef.current,
    role: roleRef.current,
    tagline: taglineRef.current,
  }));

  return (
    <aside
      ref={containerRef}
      className="welcome-intro"
      aria-label="Welcome introduction"
    >
      <div className="welcome-intro-card">
        <p ref={eyebrowRef} className="welcome-eyebrow">
          {WELCOME_CONTENT.eyebrow}
        </p>
        <h1 ref={nameRef} className="welcome-name">
          {WELCOME_CONTENT.name}
        </h1>
        <div ref={dividerRef} className="welcome-divider" aria-hidden="true" />
        <p ref={roleRef} className="welcome-role">
          {WELCOME_CONTENT.role}
        </p>
        <p ref={taglineRef} className="welcome-tagline">
          {WELCOME_CONTENT.tagline}
        </p>
      </div>
    </aside>
  );
});

export default WelcomeIntro;
