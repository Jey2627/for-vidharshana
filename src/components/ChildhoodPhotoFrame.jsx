import { motion, useReducedMotion } from 'framer-motion';

const EASE_CINEMA = [0.22, 1, 0.36, 1];

export function ChildhoodPhotoFrame({ photo, stepIndex }) {
  const prefersReducedMotion = useReducedMotion();
  const isFilmReel = photo.transitionType === 'film-reel';
  const isSpotlight = photo.transitionType === 'spotlight-zoom';

  const frameVariants = prefersReducedMotion
    ? {
        initial: { opacity: 0 },
        animate: { opacity: 1 },
        exit: { opacity: 0 },
      }
    : isFilmReel
      ? {
          initial: { opacity: 0, x: 72 },
          animate: { opacity: 1, x: 0 },
          exit: { opacity: 0, x: -72 },
        }
      : {
          initial: { opacity: 0, scale: 0.97 },
          animate: { opacity: 1, scale: 1 },
          exit: { opacity: 0, scale: 0.98 },
        };

  return (
    <motion.figure
      className={`childhood-frame ${isFilmReel ? 'is-film-reel' : ''} ${
        isSpotlight ? 'is-spotlight' : ''
      }`}
      variants={frameVariants}
      initial="initial"
      animate="animate"
      exit="exit"
      transition={{ duration: 0.85, ease: EASE_CINEMA }}
    >
      {/* Subtle golden light / warm spotlight aura behind photograph */}
      <div
        className={`childhood-light-aura ${isSpotlight ? 'is-warm-spotlight' : ''}`}
        aria-hidden="true"
      />

      {/* Film-reel sprocket border detail on Photo 02 */}
      {isFilmReel && (
        <div className="film-sprockets-top" aria-hidden="true" />
      )}

      <div className="childhood-image-viewport">
        <motion.img
          src={photo.src}
          alt={photo.alt}
          width={photo.width}
          height={photo.height}
          loading={stepIndex === 0 ? 'lazy' : 'eager'}
          decoding="async"
          className="childhood-image"
          initial={
            prefersReducedMotion
              ? { opacity: 1, scale: 1 }
              : {
                  opacity: 0.2,
                  scale: photo.transitionType === 'film-reel' ? 0.97 : 0.95,
                }
          }
          animate={
            prefersReducedMotion
              ? { opacity: 1, scale: 1 }
              : {
                  opacity: 1,
                  scale: 1,
                }
          }
          transition={{
            opacity: { duration: 1.15, ease: EASE_CINEMA },
            scale: { duration: 3.8, ease: EASE_CINEMA },
          }}
        />
      </div>

      {isFilmReel && (
        <div className="film-sprockets-bottom" aria-hidden="true" />
      )}

      <figcaption className="sr-only">
        Childhood memory {stepIndex + 1} of 3
      </figcaption>
    </motion.figure>
  );
}
