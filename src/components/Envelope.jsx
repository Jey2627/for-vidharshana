import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowDown } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

const EASE_CINEMA = [0.22, 1, 0.36, 1];

export function Envelope({ content, onLetsBegin }) {
  const prefersReducedMotion = useReducedMotion();
  const [stage, setStage] = useState('sealed'); // 'sealed' | 'opening' | 'revealed'
  const timerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  const handleOpenEnvelope = () => {
    if (stage !== 'sealed') return;

    if (prefersReducedMotion) {
      setStage('revealed');
      return;
    }

    setStage('opening');
    timerRef.current = window.setTimeout(() => {
      setStage('revealed');
    }, 850);
  };

  return (
    <div className="envelope-stage">
      <AnimatePresence mode="wait">
        {stage !== 'revealed' ? (
          <motion.div
            key="burgundy-envelope"
            className="envelope-wrapper"
            initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.35 }}
            exit={
              prefersReducedMotion
                ? { opacity: 0 }
                : { opacity: 0, y: -16, scale: 0.97, transition: { duration: 0.4 } }
            }
            transition={{ duration: 0.85, ease: EASE_CINEMA }}
          >
            <motion.button
              type="button"
              className="envelope-trigger"
              onClick={handleOpenEnvelope}
              disabled={stage !== 'sealed'}
              whileHover={
                stage === 'sealed' && !prefersReducedMotion ? { y: -4 } : undefined
              }
              whileTap={
                stage === 'sealed' && !prefersReducedMotion ? { scale: 0.99 } : undefined
              }
              aria-label="Tap the V wax seal to open your birthday letter"
            >
              <div className="envelope-pocket-back">
                <div className="envelope-fold-left" aria-hidden="true" />
                <div className="envelope-fold-right" aria-hidden="true" />
                <div className="envelope-fold-bottom" aria-hidden="true" />

                <motion.div
                  className="envelope-flap"
                  aria-hidden="true"
                  animate={
                    stage === 'opening'
                      ? { rotateX: -175 }
                      : { rotateX: 0 }
                  }
                  transition={{ duration: 0.78, ease: EASE_CINEMA }}
                >
                  <div className="envelope-flap-face" />
                </motion.div>

                <motion.div
                  className="wax-seal-crest"
                  aria-hidden="true"
                  animate={
                    stage === 'opening'
                      ? { opacity: 0, scale: 0.82 }
                      : { opacity: 1, scale: 1 }
                  }
                  transition={{ duration: 0.35, ease: 'easeOut' }}
                >
                  <span className="wax-seal-monogram">{content.sealInitial}</span>
                  <span className="wax-seal-heart" aria-hidden="true">♡</span>
                </motion.div>
              </div>
            </motion.button>

            <p className="envelope-prompt">
              {stage === 'opening' ? 'Opening...' : content.instructionText}
            </p>
          </motion.div>
        ) : (
          <motion.article
            key="handwritten-card"
            className="revealed-card"
            initial={
              prefersReducedMotion
                ? { opacity: 1 }
                : { opacity: 0, y: 36, scale: 0.96 }
            }
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.85, ease: EASE_CINEMA }}
          >
            <span className="card-eyebrow">{content.cardEyebrow}</span>

            <h3 className="card-heading">{content.cardHeading}</h3>

            <div className="card-divider" aria-hidden="true" />

            <p className="card-body">{content.cardBody}</p>

            <div className="card-actions">
              <motion.button
                type="button"
                className="btn-wine-outline"
                onClick={onLetsBegin}
                whileHover={prefersReducedMotion ? undefined : { y: -2 }}
                whileTap={prefersReducedMotion ? undefined : { scale: 0.98 }}
              >
                <span>{content.ctaLabel}</span>
                <ArrowDown size={14} aria-hidden="true" />
              </motion.button>
            </div>
          </motion.article>
        )}
      </AnimatePresence>
    </div>
  );
}
