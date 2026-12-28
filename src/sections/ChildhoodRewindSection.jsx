import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowDown, ArrowRight, RotateCcw } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { ChildhoodPhotoFrame } from '../components/ChildhoodPhotoFrame';
import { DialogueLine } from '../components/DialogueLine';

const EASE_CINEMA = [0.22, 1, 0.36, 1];

const VINTAGE_DUST = [
  { id: 1, left: '12%', top: '18%', size: 3, duration: 10, delay: 0 },
  { id: 2, left: '84%', top: '24%', size: 4, duration: 12, delay: 0.8 },
  { id: 3, left: '18%', top: '76%', size: 3, duration: 11, delay: 1.4 },
  { id: 4, left: '86%', top: '72%', size: 4, duration: 13, delay: 0.5 },
];

export function ChildhoodRewindSection({ content, onContinueToStory }) {
  const prefersReducedMotion = useReducedMotion();
  const [stepIndex, setStepIndex] = useState(0); // 0, 1, 2 = photos; 3 = final transition
  const [dialogueDone, setDialogueDone] = useState(false);
  const [replayCount, setReplayCount] = useState(0);
  const [finaleStage, setFinaleStage] = useState(0);

  const totalPhotos = content.photos.length;
  const isFinale = stepIndex >= totalPhotos;
  const currentPhoto = !isFinale ? content.photos[stepIndex] : null;

  useEffect(() => {
    const nextPhoto = content.photos[stepIndex + 1];
    if (!nextPhoto) return undefined;

    const img = new Image();
    img.src = nextPhoto.src;
    return undefined;
  }, [content.photos, stepIndex]);

  useEffect(() => {
    const firstPhoto = content.photos[0];
    if (!firstPhoto) return undefined;
    const img = new Image();
    img.src = firstPhoto.src;
    return undefined;
  }, [content.photos]);

  useEffect(() => {
    if (!isFinale) return undefined;

    if (prefersReducedMotion) {
      const immediateTimer = window.setTimeout(() => setFinaleStage(1), 0);
      return () => window.clearTimeout(immediateTimer);
    }

    const timer = window.setTimeout(() => {
      setFinaleStage(1);
    }, 1250);

    return () => window.clearTimeout(timer);
  }, [isFinale, prefersReducedMotion]);

  const handleDialogueComplete = useCallback(() => {
    setDialogueDone(true);
  }, []);

  const handleContinue = () => {
    setDialogueDone(false);
    setFinaleStage(0);
    setStepIndex((prev) => Math.min(prev + 1, totalPhotos));
  };

  const handleReplay = () => {
    setDialogueDone(false);
    setFinaleStage(0);
    setStepIndex(0);
    setReplayCount((c) => c + 1);
  };

  return (
    <section
      id="little-vidhu"
      className="childhood-section"
      aria-labelledby="little-vidhu-heading"
    >
      <div className="vintage-lighting" aria-hidden="true" />
      <div className="vintage-grain" aria-hidden="true" />

      {!prefersReducedMotion && (
        <div className="light-particles-layer" aria-hidden="true">
          {VINTAGE_DUST.map((mote) => (
            <span
              key={mote.id}
              className="vintage-particle"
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

      <div className="childhood-inner">
        <header className="childhood-header">
          <span className="vintage-eyebrow">{content.eyebrow}</span>
          <h2 id="little-vidhu-heading" className="childhood-title">
            {content.title}
          </h2>

          {!isFinale && (
            <div className="childhood-controls-meta">
              <span
                className="childhood-counter"
                aria-label={`Memory ${stepIndex + 1} of ${totalPhotos}`}
              >
                0{stepIndex + 1} / 0{totalPhotos}
              </span>
              {stepIndex > 0 && (
                <button
                  type="button"
                  className="vintage-link-btn"
                  onClick={handleReplay}
                >
                  <RotateCcw size={12} aria-hidden="true" />
                  <span>{content.replayLabel}</span>
                </button>
              )}
            </div>
          )}
        </header>

        <div className="childhood-stage">
          <AnimatePresence mode="wait">
            {!isFinale && currentPhoto ? (
              <motion.div
                key={`${currentPhoto.id}-${replayCount}`}
                className="childhood-scene"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.45 }}
              >
                <ChildhoodPhotoFrame photo={currentPhoto} stepIndex={stepIndex} />

                <div className="childhood-dialogue-box">
                  <DialogueLine
                    key={`dialogue-${currentPhoto.id}-${replayCount}`}
                    photo={currentPhoto}
                    onComplete={handleDialogueComplete}
                  />
                </div>

                <div className="childhood-action-slot">
                  <AnimatePresence>
                    {dialogueDone && (
                      <motion.button
                        type="button"
                        className="btn-vintage-outline childhood-continue-btn"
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
                        <ArrowRight size={14} aria-hidden="true" />
                      </motion.button>
                    )}
                  </AnimatePresence>
                </div>
              </motion.div>
            ) : (
              <motion.div
                key="childhood-finale"
                className="childhood-finale"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.85, ease: EASE_CINEMA }}
              >
                <motion.p
                  className="finale-ready-text"
                  initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.8, ease: EASE_CINEMA }}
                >
                  {content.finalTransition.promptText}
                </motion.p>

                <div className="finale-reveal-slot">
                  {finaleStage >= 1 && (
                    <motion.div
                      className="finale-reveal-inner"
                      initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 16 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.85, ease: EASE_CINEMA }}
                    >
                      <p className="finale-rewind-text">
                        {content.finalTransition.revealText}
                      </p>

                      <motion.div
                        className="vintage-gold-line"
                        aria-hidden="true"
                        initial={prefersReducedMotion ? { scaleX: 1 } : { scaleX: 0 }}
                        animate={{ scaleX: 1 }}
                        transition={{ duration: 1.35, delay: 0.15, ease: EASE_CINEMA }}
                      />

                      <div className="finale-next-chapter">
                        <span className="vintage-eyebrow">
                          {content.finalTransition.nextChapterEyebrow}
                        </span>
                        <p className="finale-chapter-title">
                          {content.finalTransition.nextChapterTitle}
                        </p>
                      </div>

                      <div className="finale-actions">
                        <button
                          type="button"
                          className="btn-vintage-outline"
                          onClick={onContinueToStory}
                        >
                          <span>{content.finalTransition.nextChapterCta}</span>
                          <ArrowDown size={14} aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          className="vintage-link-btn"
                          onClick={handleReplay}
                        >
                          <RotateCcw size={13} aria-hidden="true" />
                          <span>{content.finalTransition.replayLabel}</span>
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
