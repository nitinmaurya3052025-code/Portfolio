import { forwardRef } from 'react';

/**
 * Layered atmospheric lighting overlays providing subtle moonlight,
 * ambient warm hearth glow, and deep cinematic edge shadows.
 */
export const AtmosphericLighting = forwardRef(function AtmosphericLighting(
  _props,
  ref
) {
  return (
    <div ref={ref} className="library-atmosphere" aria-hidden="true">
      <div className="atmosphere-moonlight" />
      <div className="atmosphere-amber-hearth" />
      <div className="atmosphere-shadow-depth" />
    </div>
  );
});

export default AtmosphericLighting;
