import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import {
  createInnerPageTexture,
  createLeatherCoverTextures,
  createPageEdgeTexture,
} from '../../three/proceduralTextures.js';

const BOOK_WIDTH = 1.72;
const BOOK_DEPTH = 2.26;
const COVER_THICKNESS = 0.044;
const PAGE_WIDTH = 1.62;
const PAGE_DEPTH = 2.14;
const CLOSED_PAGE_THICKNESS = 0.27;
const SPINE_BAND_Z = [-0.82, -0.41, 0, 0.41, 0.82];

function createCurvedPageGeometry() {
  const geom = new THREE.PlaneGeometry(PAGE_WIDTH, PAGE_DEPTH, 18, 1);
  geom.rotateX(-Math.PI / 2);
  // Shift geometry so x = 0 sits along the spine hinge and spans 0 .. PAGE_WIDTH
  geom.translate(PAGE_WIDTH / 2, 0, 0);
  return geom;
}

function bendPageGeometry(geometry, basePositions, turnProgress, liftHeight) {
  const posAttr = geometry.attributes.position;
  const count = posAttr.count;
  const angle = turnProgress * Math.PI * 0.945;
  const arch = Math.sin(turnProgress * Math.PI);

  for (let i = 0; i < count; i += 1) {
    const bx = basePositions[i * 3];
    const bz = basePositions[i * 3 + 2];
    const u = Math.max(0, Math.min(1, bx / PAGE_WIDTH));

    // Gentle S-curve flex along page width while turning
    const flexAngle = angle - arch * 0.34 * Math.sin(u * Math.PI * 0.9);
    const radial = bx;
    const x = Math.cos(flexAngle) * radial;
    const y =
      Math.sin(flexAngle) * radial +
      arch * 0.14 * Math.sin(u * Math.PI) +
      liftHeight * (1 - turnProgress);

    posAttr.setXYZ(i, x, y, bz);
  }

  posAttr.needsUpdate = true;
  geometry.computeVertexNormals();
}

/**
 * Physical 3D antique leather-bound book with spine hinge, visible page thickness,
 * aged ivory pages, embossed gold details, and curved turning pages.
 */
export function AntiqueBook3D({ openProgressRef, basePosition = [-0.52, 0, -0.08] }) {
  const bookGroupRef = useRef(null);
  const frontCoverPivotRef = useRef(null);
  const rightPagesRef = useRef(null);
  const leftPagesRef = useRef(null);
  const pageMeshRefs = useRef([null, null, null]);

  const { colorMap: leatherMap, bumpMap: leatherBump } = useMemo(
    () => createLeatherCoverTextures(),
    []
  );
  const pageEdgeMap = useMemo(() => createPageEdgeTexture(), []);
  const rightPageTopMap = useMemo(
    () => createInnerPageTexture({ side: 'right' }),
    []
  );
  const leftPageTopMap = useMemo(
    () => createInnerPageTexture({ side: 'left' }),
    []
  );

  // Materials for the right/left page blocks (6 faces: +x,-x,+y,-y,+z,-z)
  const rightBlockMaterials = useMemo(() => {
    const edgeMat = new THREE.MeshStandardMaterial({
      map: pageEdgeMap,
      roughness: 0.88,
      metalness: 0.02,
    });
    const topMat = new THREE.MeshStandardMaterial({
      map: rightPageTopMap,
      roughness: 0.92,
      metalness: 0.01,
    });
    const hiddenMat = new THREE.MeshStandardMaterial({
      color: '#cab68f',
      roughness: 0.92,
    });
    return [edgeMat, hiddenMat, topMat, hiddenMat, edgeMat, edgeMat];
  }, [pageEdgeMap, rightPageTopMap]);

  const leftBlockMaterials = useMemo(() => {
    const edgeMat = new THREE.MeshStandardMaterial({
      map: pageEdgeMap,
      roughness: 0.88,
      metalness: 0.02,
    });
    const topMat = new THREE.MeshStandardMaterial({
      map: leftPageTopMap,
      roughness: 0.92,
      metalness: 0.01,
    });
    const hiddenMat = new THREE.MeshStandardMaterial({
      color: '#cab68f',
      roughness: 0.92,
    });
    return [hiddenMat, edgeMat, topMat, hiddenMat, edgeMat, edgeMat];
  }, [pageEdgeMap, leftPageTopMap]);

  const turningPageGeometries = useMemo(
    () => [
      createCurvedPageGeometry(),
      createCurvedPageGeometry(),
      createCurvedPageGeometry(),
    ],
    []
  );

  const turningPageBases = useMemo(
    () =>
      turningPageGeometries.map(
        (g) => new Float32Array(g.attributes.position.array)
      ),
    [turningPageGeometries]
  );

  const turningPageMaterial = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        map: rightPageTopMap,
        roughness: 0.9,
        metalness: 0.01,
        side: THREE.DoubleSide,
      }),
    [rightPageTopMap]
  );

  useEffect(() => {
    return () => {
      leatherMap.dispose();
      leatherBump.dispose();
      pageEdgeMap.dispose();
      rightPageTopMap.dispose();
      leftPageTopMap.dispose();
      rightBlockMaterials.forEach((m) => m.dispose());
      leftBlockMaterials.forEach((m) => m.dispose());
      turningPageGeometries.forEach((g) => g.dispose());
      turningPageMaterial.dispose();
    };
  }, [
    leatherMap,
    leatherBump,
    pageEdgeMap,
    rightPageTopMap,
    leftPageTopMap,
    rightBlockMaterials,
    leftBlockMaterials,
    turningPageGeometries,
    turningPageMaterial,
  ]);

  const lastProgressRef = useRef(-1);

  useFrame(() => {
    const rawProgress = openProgressRef?.current ?? 0;
    const t = Math.max(0, Math.min(1, rawProgress));
    if (Math.abs(t - lastProgressRef.current) < 0.0002) return;
    lastProgressRef.current = t;

    const easeOpen = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;

    // Shift book horizontally so open two-page spread sits balanced in center
    if (bookGroupRef.current) {
      bookGroupRef.current.position.x = basePosition[0] + easeOpen * 0.78;
      bookGroupRef.current.rotation.y = 0.08 * (1 - easeOpen);
    }

    // Rotate front cover smoothly around the spine hinge
    if (frontCoverPivotRef.current) {
      frontCoverPivotRef.current.rotation.z = easeOpen * Math.PI * 0.962;
    }

    // Conserve page stack volume as pages transfer from right to left stack
    const rightScaleY = 1 - easeOpen * 0.44;
    if (rightPagesRef.current) {
      rightPagesRef.current.scale.y = rightScaleY;
      rightPagesRef.current.position.y =
        COVER_THICKNESS + (CLOSED_PAGE_THICKNESS * rightScaleY) / 2;
    }

    if (leftPagesRef.current) {
      const leftScaleY = 0.04 + easeOpen * 0.44;
      leftPagesRef.current.visible = easeOpen > 0.08;
      leftPagesRef.current.scale.y = leftScaleY;
      leftPagesRef.current.position.y =
        COVER_THICKNESS + (CLOSED_PAGE_THICKNESS * leftScaleY) / 2;
    }

    // Animate 3 staggered flexible paper sheets sweeping behind the front cover
    const offsets = [0.14, 0.28, 0.42];
    const spans = [0.54, 0.52, 0.5];
    for (let i = 0; i < 3; i += 1) {
      const mesh = pageMeshRefs.current[i];
      if (!mesh) continue;

      const localT = Math.max(0, Math.min(1, (t - offsets[i]) / spans[i]));
      mesh.visible = t > 0.05 && t < 0.995;

      if (mesh.visible) {
        bendPageGeometry(
          turningPageGeometries[i],
          turningPageBases[i],
          localT,
          0.015 + i * 0.008
        );
      }
    }
  });

  const spineX = -BOOK_WIDTH / 2;
  const coverCenterX = BOOK_WIDTH / 2;
  const hingeY = COVER_THICKNESS + CLOSED_PAGE_THICKNESS;

  return (
    <group
      ref={bookGroupRef}
      position={basePosition}
      rotation={[0, 0.08, 0]}
    >
      {/* Back leather cover */}
      <mesh
        position={[0, COVER_THICKNESS / 2, 0]}
        castShadow
        receiveShadow
      >
        <boxGeometry args={[BOOK_WIDTH, COVER_THICKNESS, BOOK_DEPTH]} />
        <meshStandardMaterial
          color="#23100b"
          roughness={0.68}
          metalness={0.08}
        />
      </mesh>

      {/* Curved leather spine with raised bands */}
      <group position={[spineX, COVER_THICKNESS + CLOSED_PAGE_THICKNESS / 2, 0]}>
        <mesh rotation={[Math.PI / 2, 0, Math.PI / 2]} castShadow receiveShadow>
          <cylinderGeometry
            args={[
              CLOSED_PAGE_THICKNESS / 2 + COVER_THICKNESS * 0.85,
              CLOSED_PAGE_THICKNESS / 2 + COVER_THICKNESS * 0.85,
              BOOK_DEPTH,
              20,
              1,
              false,
              0,
              Math.PI,
            ]}
          />
          <meshStandardMaterial
            color="#2b130d"
            roughness={0.62}
            metalness={0.12}
          />
        </mesh>

        {SPINE_BAND_Z.map((zPos) => (
          <group key={zPos} position={[0, 0, zPos]}>
            <mesh rotation={[Math.PI / 2, 0, Math.PI / 2]} castShadow>
              <cylinderGeometry
                args={[
                  CLOSED_PAGE_THICKNESS / 2 + COVER_THICKNESS * 1.05,
                  CLOSED_PAGE_THICKNESS / 2 + COVER_THICKNESS * 1.05,
                  0.045,
                  18,
                  1,
                  false,
                  0,
                  Math.PI,
                ]}
              />
              <meshStandardMaterial
                color="#381911"
                roughness={0.55}
                metalness={0.14}
              />
            </mesh>
            <mesh rotation={[Math.PI / 2, 0, Math.PI / 2]}>
              <cylinderGeometry
                args={[
                  CLOSED_PAGE_THICKNESS / 2 + COVER_THICKNESS * 1.08,
                  CLOSED_PAGE_THICKNESS / 2 + COVER_THICKNESS * 1.08,
                  0.014,
                  18,
                  1,
                  false,
                  0,
                  Math.PI,
                ]}
              />
              <meshStandardMaterial
                color="#c89b4b"
                roughness={0.38}
                metalness={0.78}
              />
            </mesh>
          </group>
        ))}
      </group>

      {/* Right-hand aged ivory page block */}
      <mesh
        ref={rightPagesRef}
        position={[
          spineX + PAGE_WIDTH / 2 + 0.02,
          COVER_THICKNESS + CLOSED_PAGE_THICKNESS / 2,
          0,
        ]}
        material={rightBlockMaterials}
        castShadow
        receiveShadow
      >
        <boxGeometry args={[PAGE_WIDTH, CLOSED_PAGE_THICKNESS, PAGE_DEPTH]} />
      </mesh>

      {/* Hinged front cover group pivoting around the spine */}
      <group ref={frontCoverPivotRef} position={[spineX, hingeY, 0]}>
        {/* Front cover leather board */}
        <mesh
          position={[coverCenterX, COVER_THICKNESS / 2, 0]}
          castShadow
          receiveShadow
        >
          <boxGeometry args={[BOOK_WIDTH, COVER_THICKNESS, BOOK_DEPTH]} />
          <meshStandardMaterial
            map={leatherMap}
            bumpMap={leatherBump}
            bumpScale={0.014}
            roughness={0.58}
            metalness={0.14}
          />
        </mesh>

        {/* Brass corner caps on front cover fore-edges */}
        {[
          [BOOK_WIDTH - 0.07, COVER_THICKNESS + 0.003, -BOOK_DEPTH / 2 + 0.07],
          [BOOK_WIDTH - 0.07, COVER_THICKNESS + 0.003, BOOK_DEPTH / 2 - 0.07],
        ].map(([cx, cy, cz], idx) => (
          <mesh key={idx} position={[cx, cy, cz]} castShadow>
            <boxGeometry args={[0.14, 0.012, 0.14]} />
            <meshStandardMaterial
              color="#cfa14e"
              roughness={0.32}
              metalness={0.85}
            />
          </mesh>
        ))}

        {/* Left-hand resting page stack visible when book opens */}
        <mesh
          ref={leftPagesRef}
          position={[coverCenterX - 0.02, -0.02, 0]}
          rotation={[Math.PI, 0, 0]}
          material={leftBlockMaterials}
          visible={false}
          castShadow
          receiveShadow
        >
          <boxGeometry args={[PAGE_WIDTH, CLOSED_PAGE_THICKNESS, PAGE_DEPTH]} />
        </mesh>
      </group>

      {/* Flexible curved turning pages */}
      <group position={[spineX + 0.02, COVER_THICKNESS + CLOSED_PAGE_THICKNESS * 0.58, 0]}>
        {[0, 1, 2].map((index) => (
          <mesh
            key={index}
            ref={(el) => {
              pageMeshRefs.current[index] = el;
            }}
            geometry={turningPageGeometries[index]}
            material={turningPageMaterial}
            visible={false}
            castShadow
            receiveShadow
          />
        ))}
      </group>
    </group>
  );
}

export default AntiqueBook3D;
