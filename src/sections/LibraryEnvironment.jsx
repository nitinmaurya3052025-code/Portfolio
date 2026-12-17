import { useCallback, useEffect, useRef, useState } from 'react';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { runEnvironmentReveal } from '../animations/environmentReveal.js';
import { createScrollJourney } from '../animations/scrollJourney.js';
import {
  runBookCloseAnimation,
  runBookOpenAnimation,
} from '../animations/studyTableSequence.js';
import { AtmosphericLighting } from '../components/AtmosphericLighting.jsx';
import { BookOpenControl } from '../components/BookOpenControl.jsx';
import { CandleLayer } from '../components/CandleLayer.jsx';
import { DustParticles } from '../components/DustParticles.jsx';
import { IgnitionHud } from '../components/IgnitionHud.jsx';
import { OpenBookJournal } from '../components/OpenBookJournal.jsx';
import { TabletopPhotoFrame } from '../components/TabletopPhotoFrame.jsx';
import { StudyTableStage3D } from '../components/three/StudyTableStage3D.jsx';
import { WelcomeIntro } from '../components/WelcomeIntro.jsx';
import {
  CANDLES,
  ENVIRONMENT_NATURAL_SIZE,
  computeCoverPlacement,
  parseObjectPositionFractions,
} from '../data/candles.js';
import { PHOTO_FRAME_ANCHOR } from '../data/photoFrame.js';
import '../styles/environment.css';
import '../styles/candles.css';
import '../styles/photoframe.css';
import '../styles/studyTable.css';

const ENVIRONMENT_IMAGE_SRC = '/assets/environment.jpeg';

const TABLE_ACTIVE_PHASES = new Set([
  'table-focus',
  'writing',
  'ready-to-open',
  'opening-book',
  'book-open',
]);

/**
 * Complete immersive antique-library portfolio experience:
 * - Initial dark reveal & ambient particles (Stage 2)
 * - Bidirectional scrubbed scroll progression across 6 candles (Stage 3),
 *   tabletop photo frame + welcome intro (Stage 4), and central desk + writing (Stage 5)
 * - Visitor-controlled physical book opening revealing the populated journal (Stage 6+)
 */
export function LibraryEnvironment() {
  const trackRef = useRef(null);
  const stageRef = useRef(null);
  const backdropRef = useRef(null);
  const atmosphereRef = useRef(null);
  const dustRef = useRef(null);
  const veilRef = useRef(null);
  const imageRef = useRef(null);
  const focusScrimRef = useRef(null);
  const photoFrameRef = useRef(null);
  const welcomeRef = useRef(null);
  const candleLayerRef = useRef(null);

  const [isImageReady, setIsImageReady] = useState(false);
  const [isRevealed, setIsRevealed] = useState(false);
  const [litCount, setLitCount] = useState(0);
  const [stagePhase, setStagePhase] = useState('candle-ignition');
  const [hasEntered3DTable, setHasEntered3DTable] = useState(false);
  const [show3DTable, setShow3DTable] = useState(false);
  const [isJournalVisible, setIsJournalVisible] = useState(false);
  const [frameCoords, setFrameCoords] = useState({
    x: ENVIRONMENT_NATURAL_SIZE.width * PHOTO_FRAME_ANCHOR.nx,
    y: ENVIRONMENT_NATURAL_SIZE.height * PHOTO_FRAME_ANCHOR.ny,
    scale: 1,
  });

  const writingProgressRef = useRef(0);
  const openProgressRef = useRef(0);
  const isBookOpenRef = useRef(false);
  const isClosingBookRef = useRef(false);
  const latestScrollPhaseRef = useRef('candle-ignition');
  const bookAnimCleanupRef = useRef(null);

  const totalCandles = CANDLES.length;

  useEffect(() => {
    const img = imageRef.current;
    if (img && img.complete && img.naturalWidth > 0) {
      setIsImageReady(true);
    }
  }, []);

  useEffect(() => {
    return () => {
      bookAnimCleanupRef.current?.();
    };
  }, []);

  useEffect(() => {
    if (!isImageReady) return undefined;

    return runEnvironmentReveal({
      scopeElement: stageRef.current,
      backdropElement: backdropRef.current,
      veilElement: veilRef.current,
      atmosphereElement: atmosphereRef.current,
      dustElement: dustRef.current,
      onRevealComplete: () => setIsRevealed(true),
    });
  }, [isImageReady]);

  // Initial base placement calculation for the tabletop frame
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return undefined;

    const updateBaseFrameCoords = () => {
      const rect = stage.getBoundingClientRect();
      const img = imageRef.current;
      const naturalWidth =
        (img && img.naturalWidth) || ENVIRONMENT_NATURAL_SIZE.width;
      const naturalHeight =
        (img && img.naturalHeight) || ENVIRONMENT_NATURAL_SIZE.height;
      const positionString = img
        ? window.getComputedStyle(img).objectPosition
        : '';
      const { posX, posY } = parseObjectPositionFractions(positionString);

      const placement = computeCoverPlacement({
        containerWidth: rect.width,
        containerHeight: rect.height,
        naturalWidth,
        naturalHeight,
        posX,
        posY,
      });

      setFrameCoords({
        x: placement.offsetX + PHOTO_FRAME_ANCHOR.nx * placement.renderedWidth,
        y: placement.offsetY + PHOTO_FRAME_ANCHOR.ny * placement.renderedHeight,
        scale: placement.scale,
      });
    };

    updateBaseFrameCoords();
    window.addEventListener('resize', updateBaseFrameCoords);
    return () => window.removeEventListener('resize', updateBaseFrameCoords);
  }, [isImageReady]);

  const handleShow3DTableChange = useCallback((visible) => {
    setShow3DTable(visible);
    if (visible) {
      setHasEntered3DTable(true);
    }
  }, []);

  const handleCloseBook = useCallback(() => {
    if (!isBookOpenRef.current || isClosingBookRef.current) return;

    isClosingBookRef.current = true;
    setIsJournalVisible(false);

    bookAnimCleanupRef.current?.();
    bookAnimCleanupRef.current = runBookCloseAnimation({
      scopeElement: stageRef.current,
      openProgressRef,
      onComplete: () => {
        isBookOpenRef.current = false;
        isClosingBookRef.current = false;
        setStagePhase(latestScrollPhaseRef.current || 'ready-to-open');
      },
    });
  }, []);

  // Unified bidirectional ScrollTrigger master timeline (candles -> frame -> welcome -> desk -> pen)
  useEffect(() => {
    if (!isImageReady) return undefined;

    const cleanup = createScrollJourney({
      trackElement: trackRef.current,
      stageElement: stageRef.current,
      backdropElement: backdropRef.current,
      imageElement: imageRef.current,
      focusScrimElement: focusScrimRef.current,
      frameHandles: photoFrameRef.current,
      welcomeHandles: welcomeRef.current,
      candleLayerHandle: candleLayerRef.current,
      writingProgressRef,
      isBookOpenRef,
      latestScrollPhaseRef,
      onLitCountChange: setLitCount,
      onShow3DTableChange: handleShow3DTableChange,
      onPhaseChange: setStagePhase,
      onRequestCloseBook: handleCloseBook,
    });

    ScrollTrigger.refresh();
    return cleanup;
  }, [isImageReady, handleShow3DTableChange, handleCloseBook]);

  const handleOpenBook = useCallback(() => {
    if (
      stagePhase !== 'ready-to-open' ||
      isBookOpenRef.current ||
      isClosingBookRef.current
    ) {
      return;
    }

    isBookOpenRef.current = true;
    bookAnimCleanupRef.current?.();
    bookAnimCleanupRef.current = runBookOpenAnimation({
      scopeElement: stageRef.current,
      openProgressRef,
      onPhaseChange: setStagePhase,
      onJournalReady: () => setIsJournalVisible(true),
    });
  }, [stagePhase]);

  const isPortraitFrameFocus =
    stagePhase === 'frame-focus' ||
    stagePhase === 'welcome-ready' ||
    TABLE_ACTIVE_PHASES.has(stagePhase);

  return (
    <div ref={trackRef} className="scroll-journey-track">
      <section
        ref={stageRef}
        className="library-stage"
        aria-label="Antique library portfolio experience"
      >
        <div ref={backdropRef} className="library-backdrop-frame">
          <img
            ref={imageRef}
            src={ENVIRONMENT_IMAGE_SRC}
            alt="Dark wooden antique library with warm candlelight and cool moonlight"
            className="library-backdrop-image"
            decoding="async"
            fetchPriority="high"
            onLoad={() => setIsImageReady(true)}
            onError={() => setIsImageReady(true)}
          />

          <div className="library-room-darkness" aria-hidden="true" />

          <TabletopPhotoFrame
            ref={photoFrameRef}
            x={frameCoords.x}
            y={frameCoords.y}
            placementScale={frameCoords.scale}
            isPortraitRevealed={isPortraitFrameFocus}
          />

          <CandleLayer
            ref={candleLayerRef}
            containerRef={stageRef}
            imageRef={imageRef}
            litCount={litCount}
          />
        </div>

        <AtmosphericLighting ref={atmosphereRef} />
        <div
          ref={focusScrimRef}
          className="library-focus-scrim"
          aria-hidden="true"
        />
        <StudyTableStage3D
          isMounted={hasEntered3DTable}
          isActive={show3DTable}
          isDimmed={isJournalVisible}
          stagePhase={stagePhase}
          writingProgressRef={writingProgressRef}
          openProgressRef={openProgressRef}
        />
        <DustParticles ref={dustRef} />
        <div
          ref={veilRef}
          className="library-darkness-veil"
          aria-hidden="true"
        />
        <IgnitionHud
          litCount={litCount}
          totalCandles={totalCandles}
          isRevealed={isRevealed}
          stagePhase={stagePhase}
          hideForJournal={isJournalVisible || stagePhase === 'opening-book'}
        />
        <div
          className={`journey-progress-rail ${
            !isRevealed || isJournalVisible ? 'is-hidden' : ''
          }`}
          aria-hidden="true"
        >
          <div className="journey-progress-fill" />
        </div>
        <WelcomeIntro ref={welcomeRef} />
        <BookOpenControl
          visible={stagePhase === 'ready-to-open' && !isJournalVisible}
          onOpenBook={handleOpenBook}
          disabled={stagePhase !== 'ready-to-open' || isJournalVisible}
        />
        <OpenBookJournal
          visible={isJournalVisible}
          onCloseBook={handleCloseBook}
        />
      </section>
    </div>
  );
}

export default LibraryEnvironment;
