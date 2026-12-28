import { motion, useReducedMotion } from 'framer-motion';
import { ArrowDown } from 'lucide-react';

const EASE_CINEMA = [0.22, 1, 0.36, 1];

export function Intro({ content, onOpenSurprise }) {
  const prefersReducedMotion = useReducedMotion();

  const reveal = (delay) =>
    prefersReducedMotion
      ? { initial: { opacity: 1 }, animate: { opacity: 1 } }
      : {
          initial: { opacity: 0, y: 18 },
          animate: { opacity: 1, y: 0 },
          transition: { duration: 1.05, delay, ease: EASE_CINEMA },
        };

  return (
    <div className="intro-container">
      <motion.span className="intro-label" {...reveal(0.2)}>
        {content.label}
      </motion.span>

      <motion.div className="intro-rule" aria-hidden="true" {...reveal(0.4)} />

      <motion.h1 className="intro-heading" {...reveal(0.55)}>
        {content.heading}
      </motion.h1>

      <motion.p className="intro-name" {...reveal(0.85)}>
        {content.name}
      </motion.p>

      <motion.p className="intro-supporting" {...reveal(1.1)}>
        {content.supportingText}
      </motion.p>

      <motion.div {...reveal(1.35)}>
        <motion.button
          type="button"
          className="btn-gold-outline"
          onClick={onOpenSurprise}
          whileHover={prefersReducedMotion ? undefined : { y: -2 }}
          whileTap={prefersReducedMotion ? undefined : { scale: 0.98 }}
        >
          <span>{content.ctaLabel}</span>
          <ArrowDown size={14} aria-hidden="true" />
        </motion.button>
      </motion.div>
    </div>
  );
}
