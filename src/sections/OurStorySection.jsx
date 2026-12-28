import { useCallback, useEffect, useState } from 'react';
import { AnimatePresence, motion as Motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, RotateCcw } from 'lucide-react';
import { DialogueLine } from '../components/DialogueLine';
import { StoryMemoryFrame } from '../components/StoryMemoryFrame';

const STORY_GOLDEN_DUST = [
  { id: 1, left: '12%', top: '18%', size: 3, duration: 11, delay: 0 },
  { id: 2, left: '84%', top: '24%', size: 3.5, duration: 12.5, delay: 0.7 },
  { id: 3, left: '18%', top: '76%', size: 3, duration: 10.5, delay: 1.4 },
  { id: 4, left: '82%', top: '72%', size: 3.5, duration: 13, delay: 0.5 },
  { id: 5, left: '50%', top: '14%', size: 3, duration: 9.8, delay: 1.6 },
];

function GrandStoryDialogue({ photo, onComplete }) {
  const prefersReducedMotion = useReducedMotion();
  const firstSentence = photo.firstSentence || '';
  const [typedCount, setTypedCount] = useState(() =>
    prefersReducedMotion ? firstSentence.length : 0
  );
  const [stage, setStage] = useState(() => (prefersReducedMotion ? 4 : 0));

  useEffect(() => {
    if (prefersReducedMotion) {
      const doneTimer = window.setTimeout(() => {
        setTypedCount(firstSentence.length);
        setStage(4);
        onComplete?.();
      }, 0);
      return () => window.clearTimeout(doneTimer);
    }

    const timers = [];
    let intervalId = null;

    const startTimer = window.setTimeout(() => {
      let current = 0;
      intervalId = window.setInterval(() => {
        current += 1;
        setTypedCount(current);
        if (current >= firstSentence.length) {
          window.clearInterval(intervalId);
          intervalId = null;

          const pauseOne = window.setTimeout(() => {
            setStage(1);
            const pauseTwo = window.setTimeout(() => {
              setStage(2);
              const pauseThree = window.setTimeout(() => {
                setStage(3);
                const pauseFour = window.setTimeout(() => {
                  setStage(4);
                  onComplete?.();
                }, 420);
                timers.push(pauseFour);
              }, 850);
              timers.push(pauseThree);
            }, 850);
            timers.push(pauseTwo);
          }, 700);
          timers.push(pauseOne);
        }
      }, 36);
    }, 800);

    timers.push(startTimer);

    return () => {
      timers.forEach((id) => window.clearTimeout(id));
      if (intervalId) {
        window.clearInterval(intervalId);
      }
    };
  }, [firstSentence, onComplete, prefersReducedMotion]);

  const visibleFirst = firstSentence.slice(0, typedCount);
  const isTyping = !prefersReducedMotion && typedCount < firstSentence.length;

  return (
    <div className="story-grand-dialogue" aria-live="polite">
      <p className="story-dialogue story-grand-first">
        {visibleFirst}
        {isTyping && <span className="typing-caret" aria-hidden="true" />}
      </p>

      {stage >= 1 && (
        <Motion.p
          className="story-grand-second"
          initial={{ opacity: 0, y: prefersReducedMotion ? 0 : 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: prefersReducedMotion ? 0.2 : 0.9, ease: [0.22, 1, 0.36, 1] }}
        >
          {photo.secondSentence}
        </Motion.p>
      )}

      {stage >= 2 && (
        <Motion.p
          className="story-grand-husband"
          initial={{ opacity: 0, y: prefersReducedMotion ? 0 : 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: prefersReducedMotion ? 0.2 : 0.95, ease: [0.22, 1, 0.36, 1] }}
        >
          {photo.husbandLine}
        </Motion.p>
      )}

      {stage >= 3 && (
        <Motion.p
          className="story-grand-everything"
          initial={{
            opacity: 0,
            y: prefersReducedMotion ? 0 : 12,
            scale: prefersReducedMotion ? 1 : 0.97,
          }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: prefersReducedMotion ? 0.2 : 1.05, ease: [0.22, 1, 0.36, 1] }}
        >
          {photo.finalLine}
        </Motion.p>
      )}
    </div>
  );
}

function StoryFinalReveal({ finalPhoto, finalTransition, onContinueToLetter, onReplay }) {
  const prefersReducedMotion = useReducedMotion();
  const [revealLine, setRevealLine] = useState(Boolean(prefersReducedMotion));

  useEffect(() => {
    if (prefersReducedMotion) {
      const immediateTimer = window.setTimeout(() => {
        setRevealLine(true);
      }, 0);
      return () => window.clearTimeout(immediateTimer);
    }

    const timer = window.setTimeout(() => {
      setRevealLine(true);
    }, 1050);

    return () => window.clearTimeout(timer);
  }, [prefersReducedMotion]);

  return (
    <Motion.div
      className="story-final-stage"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: prefersReducedMotion ? 0.25 : 0.95, ease: [0.22, 1, 0.36, 1] }}
    >
      <div className="story-stage-frame">
        <StoryMemoryFrame photo={finalPhoto} index={4} />
      </div>

      <div className="story-final-transition">
        <Motion.p
          className="story-final-lead"
          initial={{ opacity: 0, y: prefersReducedMotion ? 0 : 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: prefersReducedMotion ? 0.2 : 0.9, ease: [0.22, 1, 0.36, 1] }}
        >
          {finalTransition.leadText}
        </Motion.p>

        {revealLine && (
          <>
            <Motion.p
              className="story-final-reveal"
              initial={{ opacity: 0, y: prefersReducedMotion ? 0 : 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: prefersReducedMotion ? 0.2 : 1.05, ease: [0.22, 1, 0.36, 1] }}
            >
              {finalTransition.revealText}
            </Motion.p>

            <Motion.div
              className="story-final-line"
              initial={{ scaleX: prefersReducedMotion ? 1 : 0, opacity: prefersReducedMotion ? 1 : 0.3 }}
              animate={{ scaleX: 1, opacity: 1 }}
              transition={{
                duration: prefersReducedMotion ? 0.2 : 1.35,
                delay: prefersReducedMotion ? 0 : 0.2,
                ease: [0.22, 1, 0.36, 1],
              }}
              aria-hidden="true"
            />

            {finalTransition.nextChapterEyebrow && (
              <div className="finale-next-chapter">
                <span className="story-eyebrow">{finalTransition.nextChapterEyebrow}</span>
                <p className="finale-chapter-title">{finalTransition.nextChapterTitle}</p>
              </div>
            )}

            <Motion.div
              className="story-final-actions"
              initial={{ opacity: 0, y: prefersReducedMotion ? 0 : 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: prefersReducedMotion ? 0.2 : 0.75,
                delay: prefersReducedMotion ? 0 : 0.45,
                ease: [0.22, 1, 0.36, 1],
              }}
            >
              <button
                type="button"
                className="btn-gold-outline story-chapter-btn"
                onClick={onContinueToLetter}
              >
                <span>{finalTransition.ctaLabel}</span>
                <ArrowRight size={15} strokeWidth={1.5} aria-hidden="true" />
              </button>

              <button
                type="button"
                className="story-replay-link"
                onClick={onReplay}
              >
                <RotateCcw size={13} strokeWidth={1.5} aria-hidden="true" />
                <span>{finalTransition.replayLabel}</span>
              </button>
            </Motion.div>
          </>
        )}
      </div>
    </Motion.div>
  );
}

export function OurStorySection({ content, onContinueToLetter }) {
  const prefersReducedMotion = useReducedMotion();
  const photos = content.photos;
  const [stepIndex, setStepIndex] = useState(0);
  const [dialogueDone, setDialogueDone] = useState(false);

  const isTransitionStage = stepIndex >= photos.length;
  const activePhoto = !isTransitionStage ? photos[stepIndex] : null;
  const nextPhoto = !isTransitionStage ? photos[stepIndex + 1] : null;
  const finalPhoto = photos[photos.length - 1];

  useEffect(() => {
    const firstSrc = photos[0]?.src;
    if (firstSrc) {
      const preloadFirst = new Image();
      preloadFirst.src = firstSrc;
    }
  }, [photos]);

  useEffect(() => {
    if (!nextPhoto) {
      return;
    }
    const preloadNext = new Image();
    preloadNext.src = nextPhoto.src;
  }, [nextPhoto]);

  const handleDialogueComplete = useCallback(() => {
    setDialogueDone(true);
  }, []);

  const handleContinue = () => {
    setDialogueDone(false);
    setStepIndex((prev) => Math.min(prev + 1, photos.length));
  };

  const handleReplay = () => {
    setDialogueDone(false);
    setStepIndex(0);
  };

  const isMinimalScene = activePhoto?.mood === 'minimal-intimate';
  const isGrandScene = activePhoto?.mood === 'grand-everything' || isTransitionStage;

  return (
    <section
      id="our-story"
      className={`our-story-section ${isMinimalScene ? 'is-minimal-scene' : ''} ${isGrandScene ? 'is-grand-scene' : ''}`}
      aria-labelledby="our-story-title"
    >
      <div className="story-backdrop" aria-hidden="true" />
      {!prefersReducedMotion && (
        <div className="light-particles-layer" aria-hidden="true">
          {STORY_GOLDEN_DUST.map((mote) => (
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

      <div className="story-shell">
        <header className="story-header">
          <div className="story-header-main">
            <span className="story-eyebrow">{content.eyebrow}</span>
            <h2 id="our-story-title" className="story-title">
              {content.heading}
            </h2>
            <p className="story-subtitle">{content.subtitle}</p>
          </div>

          <div className="story-header-meta">
            {!isTransitionStage && (
              <span className="story-counter" aria-label={`Memory ${stepIndex + 1} of ${photos.length}`}>
                0{stepIndex + 1} / 0{photos.length}
              </span>
            )}
            {stepIndex > 0 && !isTransitionStage && (
              <button
                type="button"
                className="story-replay-btn"
                onClick={handleReplay}
                aria-label="Replay Our Story from the beginning"
              >
                <RotateCcw size={13} strokeWidth={1.6} aria-hidden="true" />
                <span>{content.replayLabel}</span>
              </button>
            )}
          </div>
        </header>

        <div className="story-stage">
          {!isTransitionStage && activePhoto ? (
            <AnimatePresence mode="wait">
              <Motion.div
                key={activePhoto.id}
                className="story-scene"
                initial={{ opacity: 0, y: prefersReducedMotion ? 0 : 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: prefersReducedMotion ? 0 : -12 }}
                transition={{
                  duration: prefersReducedMotion ? 0.2 : activePhoto.mood === 'story-begins' ? 0.85 : 0.7,
                  ease: [0.22, 1, 0.36, 1],
                }}
              >
                <div className="story-stage-frame">
                  <StoryMemoryFrame photo={activePhoto} index={stepIndex} />
                </div>

                <div className="story-dialogue-box">
                  {activePhoto.mood === 'grand-everything' ? (
                    <GrandStoryDialogue
                      key={activePhoto.id}
                      photo={activePhoto}
                      onComplete={handleDialogueComplete}
                    />
                  ) : (
                    <DialogueLine
                      key={activePhoto.id}
                      photo={activePhoto}
                      onComplete={handleDialogueComplete}
                      className="story-dialogue"
                    />
                  )}

                  <div className="story-continue-slot">
                    {dialogueDone && (
                      <Motion.button
                        type="button"
                        className="story-continue-btn"
                        onClick={handleContinue}
                        initial={{ opacity: 0, y: prefersReducedMotion ? 0 : 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: prefersReducedMotion ? 0.15 : 0.45 }}
                      >
                        <span>{content.continueLabel}</span>
                      </Motion.button>
                    )}
                  </div>
                </div>
              </Motion.div>
            </AnimatePresence>
          ) : (
            <StoryFinalReveal
              finalPhoto={finalPhoto}
              finalTransition={content.finalTransition}
              onContinueToLetter={onContinueToLetter}
              onReplay={handleReplay}
            />
          )}
        </div>
      </div>
    </section>
  );
}
