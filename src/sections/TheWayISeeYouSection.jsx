import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowDown, RotateCcw } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { DialogueLine } from '../components/DialogueLine';
import { SoloMemoryFrame } from '../components/SoloMemoryFrame';

const EASE_CINEMA = [0.22, 1, 0.36, 1];

const GOLDEN_DUST = [
  { id: 1, left: '14%', top: '20%', size: 3, duration: 10.5, delay: 0 },
  { id: 2, left: '82%', top: '26%', size: 4, duration: 12, delay: 0.9 },
  { id: 3, left: '20%', top: '76%', size: 3, duration: 11, delay: 1.5 },
  { id: 4, left: '85%', top: '70%', size: 3.5, duration: 13, delay: 0.4 },
  { id: 5, left: '52%', top: '12%', size: 3, duration: 9.5, delay: 1.8 },
];

export function TheWayISeeYouSection({ content, onContinueToFinale }) {
  const prefersReducedMotion = useReducedMotion();
  const [stepIndex, setStepIndex] = useState(0); // 0..4 = 5 photos, 5 = final reveal
  const [dialogueDone, setDialogueDone] = useState(false);
  const [replayCount, setReplayCount] = useState(0);
  const [revealStage, setRevealStage] = useState(0);

  const totalPhotos = content.photos.length;
  const isFinalReveal = stepIndex >= totalPhotos;
  const currentPhoto = !isFinalReveal ? content.photos[stepIndex] : null;

  // Preload first & next photograph cleanly
  useEffect(() => {
    const first = content.photos[0];
    if (!first) return undefined;
    const img = new Image();
    img.src = first.src;
    return undefined;
  }, [content.photos]);

  useEffect(() => {
    const next = content.photos[stepIndex + 1];
    if (!next) return undefined;
    const img = new Image();
    img.src = next.src;
    return undefined;
  }, [content.photos, stepIndex]);

  // Brief pause between "To the girl who makes my world beautiful..." and "Happy Birthday, My Peralagi ❤️"
  useEffect(() => {
    if (!isFinalReveal) return undefined;

    if (prefersReducedMotion) {
      const immediate = window.setTimeout(() => setRevealStage(1), 0);
      return () => window.clearTimeout(immediate);
    }

    const timer = window.setTimeout(() => {
      setRevealStage(1);
    }, 1250);

    return () => window.clearTimeout(timer);
  }, [isFinalReveal, prefersReducedMotion]);

  const handleDialogueComplete = useCallback(() => {
    setDialogueDone(true);
  }, []);

  const handleContinue = () => {
    setDialogueDone(false);
    setRevealStage(0);
    setStepIndex((prev) => Math.min(prev + 1, totalPhotos));
  };

  const handleReplay = () => {
    setDialogueDone(false);
    setRevealStage(0);
    setStepIndex(0);
    setReplayCount((c) => c + 1);
  };

  return (
    <section
      id="the-way-i-see-you"
      className="way-section"
      aria-labelledby="way-section-heading"
    >
      <div className="way-ambient-lighting" aria-hidden="true" />

      {!prefersReducedMotion && (
        <div className="light-particles-layer" aria-hidden="true">
          {GOLDEN_DUST.map((mote) => (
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

      <div className="way-inner">
        <header className="way-header">
          <span className="section-eyebrow">{content.eyebrow}</span>
          <h2 id="way-section-heading" className="way-heading">
            {content.title}
          </h2>
          <p className="way-subtitle">{content.subtitle}</p>

          {!isFinalReveal && (
            <div className="childhood-controls-meta">
              <span
                className="childhood-counter"
                aria-label={`Photo ${stepIndex + 1} of ${totalPhotos}`}
              >
                0{stepIndex + 1} / 0{totalPhotos}
              </span>
              {stepIndex > 0 && (
                <button
                  type="button"
                  className="chapter-replay-link"
                  onClick={handleReplay}
                >
                  <RotateCcw size={12} aria-hidden="true" />
                  <span>{content.replayLabel}</span>
                </button>
              )}
            </div>
          )}
        </header>

        <div className="way-stage">
          <AnimatePresence mode="wait">
            {!isFinalReveal && currentPhoto ? (
              <motion.div
                key={`${currentPhoto.id}-${replayCount}`}
                className="way-scene"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{
                  duration: currentPhoto.mood === 'romance' ? 0.85 : 0.45,
                }}
              >
                <SoloMemoryFrame photo={currentPhoto} index={stepIndex} />

                <div className="way-dialogue-box">
                  <DialogueLine
                    key={`way-dialogue-${currentPhoto.id}-${replayCount}`}
                    photo={currentPhoto}
                    onComplete={handleDialogueComplete}
                    className={`way-dialogue mood-${currentPhoto.mood}`}
                  />
                </div>

                <div className="childhood-action-slot">
                  <AnimatePresence>
                    {dialogueDone && (
                      <motion.button
                        type="button"
                        className="btn-gold-outline way-continue-btn"
                        onClick={handleContinue}
                        initial={
                          prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 10 }
                        }
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.45, ease: EASE_CINEMA }}
                        whileHover={prefersReducedMotion ? undefined : { y: -2 }}
                        whileTap={prefersReducedMotion ? undefined : { scale: 0.98 }}
                      >
                        <span>{content.continueLabel}</span>
                      </motion.button>
                    )}
                  </AnimatePresence>
                </div>
              </motion.div>
            ) : (
              <motion.div
                key="way-final-reveal"
                className="way-final-reveal"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.9, ease: EASE_CINEMA }}
              >
                <div className="way-golden-horizon" aria-hidden="true" />

                <motion.p
                  className="way-final-lead"
                  initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.85, ease: EASE_CINEMA }}
                >
                  {content.finalReveal.leadText}
                </motion.p>

                <div className="way-final-slot">
                  {revealStage >= 1 && (
                    <motion.div
                      className="way-final-inner"
                      initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 18 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.95, ease: EASE_CINEMA }}
                    >
                      <h3 className="way-final-heading">
                        {content.finalReveal.birthdayHeading}
                      </h3>

                      <motion.div
                        className="finale-gold-line"
                        aria-hidden="true"
                        initial={prefersReducedMotion ? { scaleX: 1 } : { scaleX: 0 }}
                        animate={{ scaleX: 1 }}
                        transition={{ duration: 1.4, delay: 0.15, ease: EASE_CINEMA }}
                      />

                      {content.finalReveal.nextChapterEyebrow && (
                        <div className="finale-next-chapter">
                          <span className="section-eyebrow">
                            {content.finalReveal.nextChapterEyebrow}
                          </span>
                          <p className="finale-chapter-title">
                            {content.finalReveal.nextChapterTitle}
                          </p>
                        </div>
                      )}

                      <div className="finale-actions">
                        <button
                          type="button"
                          className="btn-gold-outline"
                          onClick={onContinueToFinale}
                        >
                          <span>{content.finalReveal.nextCtaLabel}</span>
                          <ArrowDown size={14} aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          className="chapter-replay-link"
                          onClick={handleReplay}
                        >
                          <RotateCcw size={13} aria-hidden="true" />
                          <span>{content.finalReveal.replayLabel}</span>
                        </button>
                      </div>
                    </motion.div>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
