import { useReducedMotion } from 'framer-motion';
import { Intro } from '../components/Intro';

const LIGHT_PARTICLES = [
  { id: 1, left: '14%', top: '24%', size: 4, duration: 9, delay: 0 },
  { id: 2, left: '26%', top: '68%', size: 3, duration: 11, delay: 1.2 },
  { id: 3, left: '38%', top: '18%', size: 5, duration: 13, delay: 0.6 },
  { id: 4, left: '54%', top: '76%', size: 3, duration: 10, delay: 2.1 },
  { id: 5, left: '68%', top: '28%', size: 4, duration: 12, delay: 0.9 },
  { id: 6, left: '79%', top: '64%', size: 5, duration: 14, delay: 1.8 },
  { id: 7, left: '87%', top: '22%', size: 3, duration: 10, delay: 0.4 },
  { id: 8, left: '11%', top: '55%', size: 3, duration: 12, delay: 2.5 },
];

export function OpeningSection({ content, onOpenSurprise }) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <section
      id="opening"
      className="opening-section"
      aria-label="Cinematic introduction"
    >
      <div className="cinema-lighting" aria-hidden="true" />

      {!prefersReducedMotion && (
        <div className="light-particles-layer" aria-hidden="true">
          {LIGHT_PARTICLES.map((particle) => (
            <span
              key={particle.id}
              className="light-particle"
              style={{
                left: particle.left,
                top: particle.top,
                width: particle.size,
                height: particle.size,
                '--dur': `${particle.duration}s`,
                '--delay': `${particle.delay}s`,
              }}
            />
          ))}
        </div>
      )}

      <Intro content={content} onOpenSurprise={onOpenSurprise} />
    </section>
  );
}
