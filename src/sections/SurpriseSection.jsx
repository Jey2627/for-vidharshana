import { motion, useReducedMotion } from 'framer-motion';
import { Envelope } from '../components/Envelope';

const EASE_CINEMA = [0.22, 1, 0.36, 1];

export function SurpriseSection({ envelopeContent, onLetsBegin }) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <section
      id="envelope-reveal"
      className="surprise-section"
      aria-labelledby="envelope-section-heading"
    >
      <div className="surprise-lighting" aria-hidden="true" />
      <div className="surprise-inner">
        <motion.span
          className="section-eyebrow"
          initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.8, ease: EASE_CINEMA }}
        >
          {envelopeContent.eyebrow}
        </motion.span>

        <motion.h2
          id="envelope-section-heading"
          className="section-heading"
          initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.85, delay: 0.1, ease: EASE_CINEMA }}
        >
          {envelopeContent.sectionHeading}
        </motion.h2>

        <Envelope content={envelopeContent} onLetsBegin={onLetsBegin} />
      </div>
    </section>
  );
}
