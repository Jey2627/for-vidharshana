import { motion, useReducedMotion } from 'framer-motion';

const EASE_CINEMA = [0.22, 1, 0.36, 1];

export function StoryMemoryFrame({ photo, index }) {
  const prefersReducedMotion = useReducedMotion();
  const isLandscape = photo.width > photo.height;
  const isStoryBegins = photo.mood === 'story-begins';
  const isMinimal = photo.mood === 'minimal-intimate';
  const isGrand = photo.mood === 'grand-everything';

  return (
    <motion.figure
      className={`story-memory-frame mood-${photo.mood} ${isLandscape ? 'is-landscape' : 'is-portrait'}`}
      initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.98 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.98 }}
      transition={{ duration: isStoryBegins || isGrand ? 1.1 : 0.85, ease: EASE_CINEMA }}
    >
      {/* Mood-specific subtle golden/warm lighting */}
      {!isMinimal && (
        <motion.div
          className={`story-frame-glow mood-${photo.mood}`}
          aria-hidden="true"
          initial={isStoryBegins && !prefersReducedMotion ? { opacity: 0 } : { opacity: 1 }}
          animate={{ opacity: 1 }}
          transition={{ duration: isStoryBegins ? 1.5 : 0.9, ease: EASE_CINEMA }}
        />
      )}

      {isGrand && !prefersReducedMotion && (
        <div className="solo-celebration-motes" aria-hidden="true">
          <span style={{ left: '10%', top: '16%' }} />
          <span style={{ left: '88%', top: '20%' }} />
          <span style={{ left: '14%', top: '82%' }} />
          <span style={{ left: '86%', top: '78%' }} />
        </div>
      )}

      <div className="story-image-viewport">
        <motion.img
          src={photo.src}
          alt={photo.alt}
          width={photo.width}
          height={photo.height}
          loading={index === 0 ? 'lazy' : 'eager'}
          decoding="async"
          className="story-memory-image"
          initial={
            prefersReducedMotion
              ? { opacity: 1, scale: 1 }
              : {
                  opacity: isStoryBegins || isGrand ? 0.12 : 0.22,
                  scale: 0.96,
                }
          }
          animate={{ opacity: 1, scale: 1 }}
          transition={{
            opacity: { duration: isStoryBegins || isGrand ? 1.35 : 1.0, ease: EASE_CINEMA },
            scale: { duration: isGrand ? 4.0 : 3.4, ease: EASE_CINEMA },
          }}
        />
      </div>

      <figcaption className="sr-only">
        Our Story memory {index + 1} of 5
      </figcaption>
    </motion.figure>
  );
}
