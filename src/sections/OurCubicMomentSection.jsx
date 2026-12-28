import { Suspense, lazy, useCallback, useEffect, useState } from 'react';
import { AnimatePresence, motion as Motion, useReducedMotion } from 'framer-motion';
import { ArrowDown } from 'lucide-react';
import { RosePetalFall } from '../components/RosePetalFall';

const loadCubicPhotoAssembler = () => import('../components/CubicPhotoAssembler');
const CubicPhotoAssembler = lazy(() =>
  loadCubicPhotoAssembler().then((module) => ({
    default: module.CubicPhotoAssembler,
  })),
);

const EASE_CINEMA = [0.22, 1, 0.36, 1];

const CUBIC_DUST = [
  { id: 1, left: '14%', top: '22%', size: 3, duration: 10.5, delay: 0.2 },
  { id: 2, left: '84%', top: '28%', size: 3.5, duration: 12, delay: 0.9 },
  { id: 3, left: '18%', top: '76%', size: 3, duration: 11, delay: 1.3 },
  { id: 4, left: '82%', top: '74%', size: 3.5, duration: 13, delay: 0.5 },
  { id: 5, left: '50%', top: '14%', size: 3, duration: 9.8, delay: 1.7 },
];

export function OurCubicMomentSection({ content, onContinueToFinale }) {
  const prefersReducedMotion = useReducedMotion();
  const [phase, setPhase] = useState('intro'); // 'intro' | 'assembling' | 'revealed'
  const [showCanvas, setShowCanvas] = useState(false);
  const [showPromise, setShowPromise] = useState(false);

  const handleStartSurprise = () => {
    setShowCanvas(true);
    setShowPromise(false);
    setPhase('assembling');
  };

  const handleAssembled = useCallback(() => {
    setPhase('revealed');
  }, []);

  // Clean up Three.js canvas after smooth cross-fade into the complete photograph,
  // and wait 1.5s before revealing MY FOREVER PROMISE beneath it.
  useEffect(() => {
    if (phase !== 'revealed') return undefined;

    const cleanupTimer = window.setTimeout(() => {
      setShowCanvas(false);
    }, prefersReducedMotion ? 120 : 680);

    const promiseTimer = window.setTimeout(
      () => {
        setShowPromise(true);
      },
      prefersReducedMotion ? 200 : 1500,
    );

    return () => {
      window.clearTimeout(cleanupTimer);
      window.clearTimeout(promiseTimer);
    };
  }, [phase, prefersReducedMotion]);

  const isImmersive = phase !== 'intro';

  return (
    <section
      id="our-cubic-moment"
      className={`cubic-section ${isImmersive ? 'is-immersive' : ''}`}
      aria-labelledby="cubic-moment-heading"
    >
      <div className="cubic-ambient-lighting" aria-hidden="true" />
      {!prefersReducedMotion && <RosePetalFall className="cubic-petals" />}

      {!prefersReducedMotion && (
        <div className="light-particles-layer" aria-hidden="true">
          {CUBIC_DUST.map((mote) => (
            <span
              key={mote.id}
              className="light-particle"
              style={{
                left: mote.left,
                top: mote.top,
                width: mote.size,
                height: mote.size,
                '--dur': `${mote.duration}s`,
                '--delay': `${mote.delay}s`,
              }}
            />
          ))}
        </div>
      )}

      <div className="cubic-inner">
        <AnimatePresence mode="wait">
          {phase === 'intro' ? (
            <Motion.div
              key="cubic-intro"
              className="cubic-intro-card"
              initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              exit={
                prefersReducedMotion
                  ? { opacity: 0 }
                  : { opacity: 0, y: -12, transition: { duration: 0.45, ease: EASE_CINEMA } }
              }
              transition={{ duration: 0.9, ease: EASE_CINEMA }}
            >
              <span className="section-eyebrow">{content.eyebrow}</span>
              <h2 id="cubic-moment-heading" className="cubic-opening-prompt">
                {content.openingPrompt}
              </h2>

              <Motion.button
                type="button"
                className="btn-gold-outline cubic-trigger-btn"
                onClick={handleStartSurprise}
                onPointerEnter={() => {
                  void loadCubicPhotoAssembler();
                }}
                onFocus={() => {
                  void loadCubicPhotoAssembler();
                }}
                whileHover={prefersReducedMotion ? undefined : { y: -2 }}
                whileTap={prefersReducedMotion ? undefined : { scale: 0.98 }}
              >
                <span>{content.buttonLabel}</span>
              </Motion.button>
            </Motion.div>
          ) : (
            <Motion.div
              key="cubic-experience"
              className="cubic-stage-shell"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: prefersReducedMotion ? 0.2 : 0.75, ease: EASE_CINEMA }}
            >
              <h2 id="cubic-moment-heading" className="sr-only">
                {content.title}
              </h2>

              <div className="cubic-visual-viewport">
                {showCanvas && (
                  <div
                    className={`cubic-canvas-layer ${
                      phase === 'revealed' ? 'is-fading-out' : ''
                    }`}
                  >
                    <Suspense fallback={<div className="cubic-webgl-stage" aria-hidden="true" />}>
                      <CubicPhotoAssembler
                        src={content.photo.src}
                        width={content.photo.width}
                        height={content.photo.height}
                        onAssembled={handleAssembled}
                      />
                    </Suspense>
                  </div>
                )}

                {phase === 'revealed' && (
                  <Motion.figure
                    className="cubic-photo-frame"
                    initial={{ opacity: 0, scale: prefersReducedMotion ? 1 : 0.99 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{
                      duration: prefersReducedMotion ? 0.2 : 0.7,
                      ease: EASE_CINEMA,
                    }}
                  >
                    <div className="cubic-photo-glow" aria-hidden="true" />
                    <img
                      src={content.photo.src}
                      alt={content.photo.alt}
                      width={content.photo.width}
                      height={content.photo.height}
                      className="cubic-complete-image"
                    />
                  </Motion.figure>
                )}
              </div>

              <div className="cubic-promise-slot" aria-live="polite">
                {showPromise && (
                  <Motion.div
                    className="cubic-promise-inner"
                    initial={{ opacity: 0, y: prefersReducedMotion ? 0 : 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                      duration: prefersReducedMotion ? 0.25 : 1.05,
                      ease: EASE_CINEMA,
                    }}
                  >
                    <h3 className="cubic-promise-heading">{content.promiseHeading}</h3>

                    <Motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{
                        duration: prefersReducedMotion ? 0.2 : 0.7,
                        delay: prefersReducedMotion ? 0 : 0.5,
                      }}
                    >
                      <button
                        type="button"
                        className="btn-gold-outline cubic-finale-btn"
                        onClick={onContinueToFinale}
                      >
                        <span>{content.finaleCtaLabel}</span>
                        <ArrowDown size={14} aria-hidden="true" />
                      </button>
                    </Motion.div>
                  </Motion.div>
                )}
              </div>
            </Motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}
