import { motion, useReducedMotion } from 'framer-motion';

const EASE_CINEMA = [0.22, 1, 0.36, 1];

export function SoloMemoryFrame({ photo, index }) {
  const prefersReducedMotion = useReducedMotion();
  const mood = photo.mood;

  // Mood-specific transition nuances while preserving exact natural aspect ratio & zero edge clipping
  const isPlayful = mood === 'playful';
  const isRomance = mood === 'romance';
  const isCelebration = mood === 'celebration';

  const frameInitial = prefersReducedMotion
    ? { opacity: 0 }
    : isPlayful
      ? { opacity: 0, y: 18, scale: 0.96 }
      : { opacity: 0, scale: 0.98 };

  const frameAnimate = prefersReducedMotion
    ? { opacity: 1 }
    : { opacity: 1, y: 0, scale: 1 };

  const frameExit = prefersReducedMotion
    ? { opacity: 0 }
    : { opacity: 0, y: -12, scale: 0.98 };

  return (
    <motion.figure
      className={`solo-memory-frame mood-${mood}`}
      initial={frameInitial}
      animate={frameAnimate}
      exit={frameExit}
      transition={{
        duration: isRomance ? 1.25 : isPlayful ? 0.65 : 0.9,
        ease: EASE_CINEMA,
      }}
    >
      <div className={`solo-ambient-glow mood-${mood}`} aria-hidden="true" />

      {isCelebration && !prefersReducedMotion && (
        <div className="solo-celebration-motes" aria-hidden="true">
          <span style={{ left: '12%', top: '18%' }} />
          <span style={{ left: '86%', top: '24%' }} />
          <span style={{ left: '16%', top: '78%' }} />
          <span style={{ left: '88%', top: '72%' }} />
        </div>
      )}

      <div className="solo-image-viewport">
        <motion.img
          src={photo.src}
          alt={photo.alt}
          width={photo.width}
          height={photo.height}
          loading={index === 0 ? 'lazy' : 'eager'}
          decoding="async"
          className="solo-memory-image"
          initial={
            prefersReducedMotion
              ? { opacity: 1, scale: 1 }
              : {
                  opacity: 0.15,
                  scale: isPlayful ? 0.94 : 0.96,
                }
          }
          animate={{ opacity: 1, scale: 1 }}
          transition={{
            opacity: { duration: isRomance ? 1.4 : 1.05, ease: EASE_CINEMA },
            scale: { duration: isRomance ? 4.2 : isPlayful ? 2.4 : 3.5, ease: EASE_CINEMA },
          }}
        />
      </div>

      <figcaption className="sr-only">
        Portrait {index + 1} of 5
      </figcaption>
    </motion.figure>
  );
}
