import { motion, useReducedMotion } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';

const EASE_CINEMA = [0.22, 1, 0.36, 1];

export function DialogueLine({ photo, onComplete, className = 'childhood-dialogue' }) {
  const prefersReducedMotion = useReducedMotion();
  const isPlayfulMode = photo.dialogueMode === 'playful-pause';
  const typingSpeedMs = photo.typingSpeedMs ?? 36;
  const startDelayMs = photo.startDelayMs ?? 520;
  const fullText = isPlayfulMode
    ? `${photo.dialogueLead} ${photo.dialogueFollowup}`
    : photo.dialogue;

  const [typedCount, setTypedCount] = useState(prefersReducedMotion ? fullText.length : 0);
  const [leadTypedCount, setLeadTypedCount] = useState(
    prefersReducedMotion && isPlayfulMode ? photo.dialogueLead.length : 0,
  );
  const [showFollowup, setShowFollowup] = useState(Boolean(prefersReducedMotion));
  const completedRef = useRef(false);
  const onCompleteRef = useRef(onComplete);

  useEffect(() => {
    onCompleteRef.current = onComplete;
  }, [onComplete]);

  // Notify parent when reduced motion skips animation immediately
  useEffect(() => {
    if (prefersReducedMotion && !completedRef.current) {
      completedRef.current = true;
      onCompleteRef.current?.();
    }
  }, [prefersReducedMotion]);

  // Mode 1: Natural character-by-character typewriter
  useEffect(() => {
    if (prefersReducedMotion || isPlayfulMode) return undefined;

    let count = 0;
    const startDelayId = window.setTimeout(() => {
      const intervalId = window.setInterval(() => {
        count += 1;
        setTypedCount(count);
        if (count >= fullText.length) {
          window.clearInterval(intervalId);
          if (!completedRef.current) {
            completedRef.current = true;
            onCompleteRef.current?.();
          }
        }
      }, typingSpeedMs);
      timerRefs.interval = intervalId;
    }, startDelayMs);

    const timerRefs = { interval: null };
    return () => {
      window.clearTimeout(startDelayId);
      if (timerRefs.interval !== null) {
        window.clearInterval(timerRefs.interval);
      }
    };
  }, [fullText, isPlayfulMode, prefersReducedMotion, startDelayMs, typingSpeedMs]);

  // Mode 2: Playful presentation with a deliberate beat before the second half
  useEffect(() => {
    if (prefersReducedMotion || !isPlayfulMode) return undefined;

    const lead = photo.dialogueLead;
    let count = 0;
    let pauseTimer = null;
    let finishTimer = null;
    let intervalId = null;

    const startDelayId = window.setTimeout(() => {
      intervalId = window.setInterval(() => {
        count += 1;
        setLeadTypedCount(count);
        if (count >= lead.length) {
          window.clearInterval(intervalId);
          pauseTimer = window.setTimeout(() => {
            setShowFollowup(true);
            finishTimer = window.setTimeout(() => {
              if (!completedRef.current) {
                completedRef.current = true;
                onCompleteRef.current?.();
              }
            }, 480);
          }, 720);
        }
      }, 38);
    }, 450);

    return () => {
      window.clearTimeout(startDelayId);
      if (intervalId !== null) window.clearInterval(intervalId);
      if (pauseTimer !== null) window.clearTimeout(pauseTimer);
      if (finishTimer !== null) window.clearTimeout(finishTimer);
    };
  }, [isPlayfulMode, photo.dialogueLead, prefersReducedMotion]);

  if (isPlayfulMode) {
    const leadDone = leadTypedCount >= photo.dialogueLead.length;
    return (
      <p className="childhood-dialogue" aria-live="polite">
        <span>{photo.dialogueLead.slice(0, leadTypedCount)}</span>
        {!leadDone && <span className="dialogue-caret" aria-hidden="true" />}
        {showFollowup && (
          <>
            {' '}
            <motion.span
              className="dialogue-playful-punchline"
              initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 8, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.55, ease: EASE_CINEMA }}
            >
              {photo.dialogueFollowup}
            </motion.span>
          </>
        )}
      </p>
    );
  }

  const isTyping = typedCount < fullText.length;

  return (
    <p className={className} aria-live="polite">
      <span>{fullText.slice(0, typedCount)}</span>
      {isTyping && <span className="dialogue-caret" aria-hidden="true" />}
    </p>
  );
}
