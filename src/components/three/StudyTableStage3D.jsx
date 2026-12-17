import { useEffect, useRef } from 'react';
import { Canvas, useThree } from '@react-three/fiber';
import gsap from 'gsap';
import { AntiqueBook3D } from './AntiqueBook3D.jsx';
import { FountainPenAndInkPot3D } from './FountainPenAndInkPot3D.jsx';

function ResponsiveCameraRig({ stagePhase }) {
  const { camera, size } = useThree();
  const hasInitializedRef = useRef(false);

  useEffect(() => {
    const aspect = size.width / Math.max(1, size.height);
    const vFovRad = (camera.fov * Math.PI) / 180;

    const desiredWorldWidth =
      stagePhase === 'opening-book' || stagePhase === 'book-open' ? 4.35 : 4.75;
    const minDistForWidth =
      desiredWorldWidth / (2 * Math.tan(vFovRad / 2) * Math.max(0.42, aspect));

    const isMobile = size.width < 768;
    const baseDist = isMobile ? 5.9 : 5.15;
    const distance = Math.max(baseDist, minDistForWidth);

    const targetPos = {
      x: 0.28,
      y: distance * 0.72,
      z: distance * 0.68,
    };

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion || !hasInitializedRef.current) {
      hasInitializedRef.current = true;
      camera.position.set(targetPos.x, targetPos.y, targetPos.z);
      camera.lookAt(0.28, 0.08, 0.06);
      return undefined;
    }

    const tween = gsap.to(camera.position, {
      x: targetPos.x,
      y: targetPos.y,
      z: targetPos.z,
      duration: 0.9,
      ease: 'power2.out',
      onUpdate: () => {
        camera.lookAt(0.28, 0.08, 0.06);
      },
    });

    return () => {
      tween.kill();
    };
  }, [camera, size.width, size.height, stagePhase]);

  return null;
}

/**
 * 3D study table overlay hosting the physical antique book, fountain pen,
 * and antique ink pot. Keeps WebGL context alive once entered and pauses
 * rendering when scrolled back up for smooth bidirectional performance.
 */
export function StudyTableStage3D({
  isMounted,
  isActive,
  isDimmed = false,
  stagePhase,
  writingProgressRef,
  openProgressRef,
}) {
  const wrapperRef = useRef(null);

  useEffect(() => {
    const el = wrapperRef.current;
    if (!el) return undefined;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const targetOpacity = !isActive ? 0 : isDimmed ? 0.35 : 1;

    const ctx = gsap.context(() => {
      gsap.to(el, {
        opacity: targetOpacity,
        duration: prefersReducedMotion ? 0.15 : 0.75,
        ease: 'power2.out',
      });
    }, el);

    return () => ctx.revert();
  }, [isActive, isDimmed]);

  if (!isMounted) {
    return null;
  }

  return (
    <div
      ref={wrapperRef}
      className="study-table-3d-layer"
      aria-hidden="true"
    >
      <div className="study-table-shadow-pool" />
      <Canvas
        frameloop={isActive ? 'always' : 'never'}
        shadows
        dpr={[1, 2]}
        camera={{ fov: 36, position: [0.28, 3.7, 3.5], near: 0.1, far: 40 }}
        gl={{
          alpha: true,
          antialias: true,
          powerPreference: 'high-performance',
        }}
      >
        <ResponsiveCameraRig stagePhase={stagePhase} />

        <ambientLight intensity={0.48} color="#ffe3b5" />
        <hemisphereLight
          args={['#88a2d4', '#26170d', 0.52]}
          position={[0, 6, 0]}
        />

        <directionalLight
          position={[3.4, 5.2, 2.2]}
          intensity={2.45}
          color="#ffc274"
          castShadow
          shadow-mapSize-width={1024}
          shadow-mapSize-height={1024}
          shadow-camera-near={0.5}
          shadow-camera-far={16}
          shadow-camera-left={-3.5}
          shadow-camera-right={3.5}
          shadow-camera-top={3.5}
          shadow-camera-bottom={-3.5}
          shadow-bias={-0.0005}
        />

        <pointLight
          position={[-2.8, 2.3, 1.4]}
          intensity={4.2}
          distance={12}
          decay={2}
          color="#ffaa48"
        />

        <directionalLight
          position={[-3.5, 4.0, -3.0]}
          intensity={0.72}
          color="#7ba4e2"
        />

        <mesh
          rotation={[-Math.PI / 2, 0, 0]}
          position={[0, 0, 0]}
          receiveShadow
        >
          <planeGeometry args={[14, 14]} />
          <shadowMaterial transparent opacity={0.54} />
        </mesh>

        <AntiqueBook3D openProgressRef={openProgressRef} />
        <FountainPenAndInkPot3D
          writingProgressRef={writingProgressRef}
          openProgressRef={openProgressRef}
        />
      </Canvas>
    </div>
  );
}

export default StudyTableStage3D;
