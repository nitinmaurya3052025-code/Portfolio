import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { WRITING_PHRASE } from '../../data/studyTable.js';
import { createParchmentWritingSurface } from '../../three/proceduralTextures.js';

const PARCHMENT_WIDTH = 1.48;
const PARCHMENT_DEPTH = 0.94;
const PARCHMENT_POS = [1.22, 0.008, 0.44];
const PARCHMENT_ROT_Y = -0.09;

const INKPOT_POS = [1.46, 0, -0.58];
const PEN_REST_POS = [2.02, 0.042, -0.52];
const PEN_REST_ROT = [Math.PI / 2 - 0.02, 0.14, 0.18];

function clamp01(v) {
  return Math.max(0, Math.min(1, v));
}

function localParchmentToWorld(localX, localZ) {
  const cos = Math.cos(PARCHMENT_ROT_Y);
  const sin = Math.sin(PARCHMENT_ROT_Y);
  return {
    x: PARCHMENT_POS[0] + localX * cos + localZ * sin,
    z: PARCHMENT_POS[2] - localX * sin + localZ * cos,
  };
}

/**
 * Physical 3D antique ink pot, fountain pen, and aged parchment writing sheet.
 * Drives natural pen motion synchronized with progressive ink reveal.
 */
export function FountainPenAndInkPot3D({
  writingProgressRef,
  openProgressRef,
}) {
  const groupRef = useRef(null);
  const penGroupRef = useRef(null);

  const parchmentSurface = useMemo(
    () => createParchmentWritingSurface(WRITING_PHRASE),
    []
  );

  // Sculpted gold nib geometry with tapered tip at local origin (0, 0, 0)
  const nibGeometry = useMemo(() => {
    const shape = new THREE.Shape();
    shape.moveTo(0, 0);
    shape.lineTo(-0.026, 0.085);
    shape.lineTo(-0.016, 0.135);
    shape.lineTo(0.016, 0.135);
    shape.lineTo(0.026, 0.085);
    shape.closePath();

    const geom = new THREE.ExtrudeGeometry(shape, {
      depth: 0.008,
      bevelEnabled: true,
      bevelThickness: 0.003,
      bevelSize: 0.002,
      bevelSegments: 2,
    });
    geom.center();
    // Re-anchor so the nib tip sits cleanly near (0, 0, 0)
    geom.translate(0, 0.068, 0);
    return geom;
  }, []);

  useEffect(() => {
    return () => {
      parchmentSurface.texture.dispose();
      nibGeometry.dispose();
    };
  }, [parchmentSurface, nibGeometry]);

  useFrame(() => {
    const w = clamp01(writingProgressRef?.current ?? 0);
    const openT = clamp01(openProgressRef?.current ?? 0);

    // Shift desk accessories subtly right as book opens so there is zero collision
    if (groupRef.current) {
      const easeOpen =
        openT < 0.5 ? 2 * openT * openT : 1 - Math.pow(-2 * openT + 2, 2) / 2;
      groupRef.current.position.x = easeOpen * 0.92;
    }

    // Map writingProgress (0..1) into phases:
    // 0.00 -> 0.12 : lift from rest & dip gently at ink pot
    // 0.12 -> 0.22 : glide to Line 1 start
    // 0.22 -> 0.52 : write Line 1
    // 0.52 -> 0.60 : lift & arc to Line 2 start
    // 0.60 -> 0.90 : write Line 2
    // 0.90 -> 1.00 : return smoothly to desk rest beside ink pot
    const line1P = clamp01((w - 0.22) / 0.3);
    const line2P = clamp01((w - 0.6) / 0.3);
    parchmentSurface.renderProgress(line1P, line2P);

    const pen = penGroupRef.current;
    if (!pen) return;

    const m = parchmentSurface.metrics;
    const l1StartWorld = localParchmentToWorld(
      (m.line1NormStartX - 0.5) * PARCHMENT_WIDTH,
      (m.line1NormY - 0.5) * PARCHMENT_DEPTH
    );
    const l1EndWorld = localParchmentToWorld(
      (m.line1NormEndX - 0.5) * PARCHMENT_WIDTH,
      (m.line1NormY - 0.5) * PARCHMENT_DEPTH
    );
    const l2StartWorld = localParchmentToWorld(
      (m.line2NormStartX - 0.5) * PARCHMENT_WIDTH,
      (m.line2NormY - 0.5) * PARCHMENT_DEPTH
    );
    const l2EndWorld = localParchmentToWorld(
      (m.line2NormEndX - 0.5) * PARCHMENT_WIDTH,
      (m.line2NormY - 0.5) * PARCHMENT_DEPTH
    );

    const inkRim = {
      x: INKPOT_POS[0] - 0.01,
      y: 0.32,
      z: INKPOT_POS[2] + 0.02,
    };

    let px = PEN_REST_POS[0];
    let py = PEN_REST_POS[1];
    let pz = PEN_REST_POS[2];
    let pitchX = 0.03;
    let rollZ = 0.04;
    let yawY = -0.35;

    if (w <= 0.001) {
      // Resting cleanly flat on the desk beside the ink pot
      pen.position.set(PEN_REST_POS[0], PEN_REST_POS[1], PEN_REST_POS[2]);
      pen.rotation.set(PEN_REST_ROT[0], PEN_REST_ROT[1], PEN_REST_ROT[2]);
      return;
    }

    if (w < 0.12) {
      const u = w / 0.12;
      const ease = u * u * (3 - 2 * u);
      px = THREE.MathUtils.lerp(PEN_REST_POS[0], inkRim.x, ease);
      py =
        THREE.MathUtils.lerp(PEN_REST_POS[1], inkRim.y, ease) +
        Math.sin(u * Math.PI) * 0.24;
      pz = THREE.MathUtils.lerp(PEN_REST_POS[2], inkRim.z, ease);
      pitchX = THREE.MathUtils.lerp(PEN_REST_ROT[0], 0.42, ease);
      rollZ = THREE.MathUtils.lerp(PEN_REST_ROT[2], -0.28, ease);
      yawY = THREE.MathUtils.lerp(PEN_REST_ROT[1], 0.15, ease);
    } else if (w < 0.22) {
      const u = (w - 0.12) / 0.1;
      const ease = u * u * (3 - 2 * u);
      px = THREE.MathUtils.lerp(inkRim.x, l1StartWorld.x, ease);
      py =
        THREE.MathUtils.lerp(inkRim.y, 0.024, ease) +
        Math.sin(u * Math.PI) * 0.18;
      pz = THREE.MathUtils.lerp(inkRim.z, l1StartWorld.z, ease);
      pitchX = THREE.MathUtils.lerp(0.42, 0.62, ease);
      rollZ = THREE.MathUtils.lerp(-0.28, -0.34, ease);
      yawY = THREE.MathUtils.lerp(0.15, 0.18, ease);
    } else if (w < 0.52) {
      const u = line1P;
      const strokeWave = Math.sin(u * Math.PI * 16) * 0.015;
      const strokeBob = Math.abs(Math.sin(u * Math.PI * 16)) * 0.005;
      px = THREE.MathUtils.lerp(l1StartWorld.x, l1EndWorld.x, u);
      pz = THREE.MathUtils.lerp(l1StartWorld.z, l1EndWorld.z, u) + strokeWave;
      py = 0.022 + strokeBob;
      pitchX = 0.62 + Math.sin(u * Math.PI * 16) * 0.035;
      rollZ = -0.34 + Math.cos(u * Math.PI * 14) * 0.04;
      yawY = 0.18;
    } else if (w < 0.6) {
      const u = (w - 0.52) / 0.08;
      const ease = u * u * (3 - 2 * u);
      px = THREE.MathUtils.lerp(l1EndWorld.x, l2StartWorld.x, ease);
      pz = THREE.MathUtils.lerp(l1EndWorld.z, l2StartWorld.z, ease);
      py = 0.022 + Math.sin(u * Math.PI) * 0.16;
      pitchX = 0.62 - Math.sin(u * Math.PI) * 0.1;
      rollZ = -0.34;
      yawY = 0.18;
    } else if (w < 0.9) {
      const u = line2P;
      const strokeWave = Math.sin(u * Math.PI * 20) * 0.015;
      const strokeBob = Math.abs(Math.sin(u * Math.PI * 20)) * 0.005;
      px = THREE.MathUtils.lerp(l2StartWorld.x, l2EndWorld.x, u);
      pz = THREE.MathUtils.lerp(l2StartWorld.z, l2EndWorld.z, u) + strokeWave;
      py = 0.022 + strokeBob;
      pitchX = 0.62 + Math.sin(u * Math.PI * 20) * 0.035;
      rollZ = -0.34 + Math.cos(u * Math.PI * 18) * 0.04;
      yawY = 0.18;
    } else {
      const u = (w - 0.9) / 0.1;
      const ease = u * u * (3 - 2 * u);
      px = THREE.MathUtils.lerp(l2EndWorld.x, PEN_REST_POS[0], ease);
      pz = THREE.MathUtils.lerp(l2EndWorld.z, PEN_REST_POS[2], ease);
      py =
        THREE.MathUtils.lerp(0.022, PEN_REST_POS[1], ease) +
        Math.sin(u * Math.PI) * 0.2;
      pitchX = THREE.MathUtils.lerp(0.62, PEN_REST_ROT[0], ease);
      rollZ = THREE.MathUtils.lerp(-0.34, PEN_REST_ROT[2], ease);
      yawY = THREE.MathUtils.lerp(0.18, PEN_REST_ROT[1], ease);
    }

    pen.position.set(px, py, pz);
    pen.rotation.set(pitchX, yawY, rollZ);
  });

  return (
    <group ref={groupRef}>
      {/* Aged parchment dedication sheet resting beside the book */}
      <mesh
        position={PARCHMENT_POS}
        rotation={[-Math.PI / 2, 0, PARCHMENT_ROT_Y]}
        receiveShadow
        castShadow
      >
        <planeGeometry args={[PARCHMENT_WIDTH, PARCHMENT_DEPTH]} />
        <meshStandardMaterial
          map={parchmentSurface.texture}
          roughness={0.92}
          metalness={0.02}
        />
      </mesh>

      {/* Subtle parchment thickness bevel underneath */}
      <mesh
        position={[PARCHMENT_POS[0], 0.004, PARCHMENT_POS[2]]}
        rotation={[0, PARCHMENT_ROT_Y, 0]}
        castShadow
        receiveShadow
      >
        <boxGeometry args={[PARCHMENT_WIDTH, 0.008, PARCHMENT_DEPTH]} />
        <meshStandardMaterial color="#c4af86" roughness={0.9} />
      </mesh>

      {/* Antique faceted glass & brass ink pot */}
      <group position={INKPOT_POS}>
        {/* Stepped brass saucer base */}
        <mesh position={[0, 0.022, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.25, 0.29, 0.044, 16]} />
          <meshStandardMaterial
            color="#8a652d"
            roughness={0.42}
            metalness={0.82}
          />
        </mesh>

        {/* Faceted dark smoked-glass reservoir */}
        <mesh position={[0, 0.145, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.19, 0.23, 0.21, 8]} />
          <meshPhysicalMaterial
            color="#1e1714"
            roughness={0.18}
            metalness={0.12}
            clearcoat={0.85}
            clearcoatRoughness={0.12}
          />
        </mesh>

        {/* Brass neck collar */}
        <mesh position={[0, 0.265, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.115, 0.135, 0.055, 16]} />
          <meshStandardMaterial
            color="#c59648"
            roughness={0.34}
            metalness={0.86}
          />
        </mesh>

        {/* Glossy dark ink surface inside well */}
        <mesh position={[0, 0.291, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.095, 16]} />
          <meshStandardMaterial
            color="#070608"
            roughness={0.08}
            metalness={0.2}
          />
        </mesh>

        {/* Hinged antique brass lid resting open */}
        <group position={[0.11, 0.29, -0.02]} rotation={[0, 0, -1.85]}>
          <mesh position={[0, 0.05, 0]} castShadow>
            <cylinderGeometry args={[0.09, 0.105, 0.028, 16]} />
            <meshStandardMaterial
              color="#c89a4d"
              roughness={0.35}
              metalness={0.86}
            />
          </mesh>
          <mesh position={[0, 0.075, 0]} castShadow>
            <sphereGeometry args={[0.025, 12, 12]} />
            <meshStandardMaterial
              color="#dfba72"
              roughness={0.3}
              metalness={0.88}
            />
          </mesh>
        </group>
      </group>

      {/* Fountain pen pivoted at nib tip (0, 0, 0) */}
      <group
        ref={penGroupRef}
        position={PEN_REST_POS}
        rotation={PEN_REST_ROT}
      >
        {/* Gold nib */}
        <mesh geometry={nibGeometry} castShadow>
          <meshStandardMaterial
            color="#e2b969"
            roughness={0.24}
            metalness={0.92}
          />
        </mesh>

        {/* Ebony ink feed under nib */}
        <mesh position={[0, 0.08, -0.008]} castShadow>
          <boxGeometry args={[0.028, 0.11, 0.012]} />
          <meshStandardMaterial color="#141110" roughness={0.65} />
        </mesh>

        {/* Tapered dark grip section */}
        <mesh position={[0, 0.23, 0]} castShadow>
          <cylinderGeometry args={[0.036, 0.024, 0.2, 16]} />
          <meshStandardMaterial
            color="#1c1411"
            roughness={0.38}
            metalness={0.18}
          />
        </mesh>

        {/* Gold trim ring */}
        <mesh position={[0, 0.34, 0]} castShadow>
          <cylinderGeometry args={[0.041, 0.041, 0.025, 16]} />
          <meshStandardMaterial
            color="#d8ac5a"
            roughness={0.28}
            metalness={0.88}
          />
        </mesh>

        {/* Deep burgundy-ebony lacquered barrel */}
        <mesh position={[0, 0.72, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.036, 0.043, 0.74, 18]} />
          <meshPhysicalMaterial
            color="#3d1410"
            roughness={0.22}
            metalness={0.1}
            clearcoat={0.9}
            clearcoatRoughness={0.12}
          />
        </mesh>

        {/* Tail brass band & finial */}
        <mesh position={[0, 1.1, 0]} castShadow>
          <cylinderGeometry args={[0.026, 0.036, 0.06, 16]} />
          <meshStandardMaterial
            color="#d4a652"
            roughness={0.3}
            metalness={0.88}
          />
        </mesh>

        {/* Brass pocket clip */}
        <mesh position={[0, 0.96, 0.042]} castShadow>
          <boxGeometry args={[0.014, 0.26, 0.008]} />
          <meshStandardMaterial
            color="#d8ac5a"
            roughness={0.3}
            metalness={0.88}
          />
        </mesh>
      </group>
    </group>
  );
}

export default FountainPenAndInkPot3D;
