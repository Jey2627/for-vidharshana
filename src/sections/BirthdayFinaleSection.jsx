import { motion, useReducedMotion } from 'framer-motion';

const EASE_CINEMA = [0.22, 1, 0.36, 1];

const NIGHT_STARS = [
  { id: 1, left: '10%', top: '16%', size: 2.5, duration: 4.2, delay: 0 },
  { id: 2, left: '22%', top: '28%', size: 3, duration: 5.1, delay: 0.7 },
  { id: 3, left: '34%', top: '14%', size: 2, duration: 3.8, delay: 1.4 },
  { id: 4, left: '48%', top: '20%', size: 3.5, duration: 4.8, delay: 0.3 },
  { id: 5, left: '62%', top: '12%', size: 2.5, duration: 5.4, delay: 1.1 },
  { id: 6, left: '76%', top: '24%', size: 3, duration: 4.1, delay: 0.5 },
  { id: 7, left: '88%', top: '18%', size: 2.5, duration: 4.9, delay: 1.7 },
  { id: 8, left: '15%', top: '72%', size: 3, duration: 5.2, delay: 0.9 },
  { id: 9, left: '29%', top: '82%', size: 2, duration: 4.4, delay: 1.6 },
  { id: 10, left: '72%', top: '76%', size: 3, duration: 4.6, delay: 0.4 },
  { id: 11, left: '85%', top: '68%', size: 2.5, duration: 5.0, delay: 1.2 },
  { id: 12, left: '54%', top: '84%', size: 2.5, duration: 4.3, delay: 0.8 },
];

export function BirthdayFinaleSection({ content }) {
  const prefersReducedMotion = useReducedMotion();

  const reveal = (delaySec) => ({
    initial: prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 12 },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true, amount: 0.2 },
    transition: {
      duration: prefersReducedMotion ? 0.15 : 0.85,
      delay: prefersReducedMotion ? 0 : delaySec,
      ease: EASE_CINEMA,
    },
  });

  return (
    <section
      id="birthday-finale"
      className="finale-night-section"
      aria-labelledby="birthday-finale-heading"
    >
      <div className="finale-moon-halo" aria-hidden="true" />
      <div className="finale-night-glow" aria-hidden="true" />

      <motion.div
        className="finale-stars-layer"
        aria-hidden="true"
        initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true, amount: 0.15 }}
        transition={{ duration: prefersReducedMotion ? 0.15 : 1.1, ease: EASE_CINEMA }}
      >
        {NIGHT_STARS.map((star) => (
          <span
            key={star.id}
            className="night-star"
            style={{
              left: star.left,
              top: star.top,
              width: star.size,
              height: star.size,
              '--dur': `${star.duration}s`,
              '--delay': `${star.delay}s`,
            }}
          />
        ))}
      </motion.div>

      <motion.div
        className="finale-night-inner"
        initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 18 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: prefersReducedMotion ? 0.15 : 0.9, ease: EASE_CINEMA }}
      >
        <motion.span className="section-eyebrow" {...reveal(0.15)}>
          {content.eyebrow}
        </motion.span>

        <motion.h2
          id="birthday-finale-heading"
          className="finale-night-heading"
          {...reveal(0.5)}
        >
          {content.heading}
        </motion.h2>

        <motion.div
          className="finale-gold-line"
          aria-hidden="true"
          initial={prefersReducedMotion ? { scaleX: 1, opacity: 1 } : { scaleX: 0, opacity: 0.4 }}
          whileInView={{ scaleX: 1, opacity: 1 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{
            duration: prefersReducedMotion ? 0.15 : 1.15,
            delay: prefersReducedMotion ? 0 : 0.75,
            ease: EASE_CINEMA,
          }}
        />

        <motion.p className="finale-night-message" {...reveal(0.95)}>
          {content.message}
        </motion.p>

        <motion.p className="finale-night-signature" {...reveal(1.35)}>
          {content.signature}
        </motion.p>

        <motion.p className="finale-tamil-signature" lang="ta" {...reveal(1.75)}>
          {content.tamilSignature}
        </motion.p>
      </motion.div>
    </section>
  );
}
