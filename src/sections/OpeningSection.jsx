import { useReducedMotion } from 'framer-motion';
import { Intro } from '../components/Intro';
import '../styles/romantic-reveal.css';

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

const PETALS = Array.from({ length: 18 }, (_, index) => ({
  id: index,
  left: `${(index * 37 + 7) % 100}%`,
  delay: `${(index % 9) * -0.72}s`,
  duration: `${8 + (index % 5) * 1.1}s`,
  size: 7 + (index % 4) * 2,
  rotate: `${index * 41}deg`,
}));

function ForeverHands() {
  return (
    <div className="forever-hands" aria-hidden="true">
      <svg viewBox="0 0 520 230" role="presentation">
        <defs>
          <linearGradient id="handGold" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#FFF4E7" />
            <stop offset=".48" stopColor="#D4AF85" />
            <stop offset="1" stopColor="#A94F70" />
          </linearGradient>
          <filter id="handGlow" x="-40%" y="-50%" width="180%" height="200%">
            <feGaussianBlur stdDeviation="3" result="blur" />
            <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
          </filter>
        </defs>
        <g fill="none" stroke="url(#handGold)" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" filter="url(#handGlow)">
          <path className="hand-left" d="M8 174 C45 164 78 149 111 131 L165 91 C176 83 188 85 194 95 C199 104 193 113 184 121 L155 145 L205 119 C217 113 229 119 230 130 C231 138 224 144 215 150 L174 176 C147 194 116 207 81 216 L8 230" />
          <path className="hand-left" d="M153 145 L207 111 C218 104 231 109 232 120 C233 128 226 134 218 140 L180 166" />
          <path className="hand-right" d="M512 174 C475 164 442 149 409 131 L355 91 C344 83 332 85 326 95 C321 104 327 113 336 121 L365 145 L315 119 C303 113 291 119 290 130 C289 138 296 144 305 150 L346 176 C373 194 404 207 439 216 L512 230" />
          <path className="hand-right" d="M367 145 L313 111 C302 104 289 109 288 120 C287 128 294 134 302 140 L340 166" />
          <path d="M230 130 C239 125 247 122 260 122 C273 122 281 125 290 130" />
        </g>
        <path className="hand-heart" d="M260 111 C247 96 225 109 237 126 L260 148 L283 126 C295 109 273 96 260 111Z" />
      </svg>
      <span className="promise-glow" />
    </div>
  );
}

export function OpeningSection({ content, onOpenSurprise }) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <section
      id="opening"
      className={`opening-section romantic-opening${prefersReducedMotion ? ' reduced-reveal-motion' : ''}`}
      aria-label="Cinematic introduction"
    >
      <div className="cinema-lighting" aria-hidden="true" />

      {!prefersReducedMotion && (
        <>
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
          <div className="rose-petal-layer" aria-hidden="true">
            {PETALS.map((petal) => (
              <span
                key={petal.id}
                className="rose-petal"
                style={{
                  left: petal.left,
                  width: petal.size,
                  height: petal.size * 1.55,
                  animationDelay: petal.delay,
                  animationDuration: petal.duration,
                  '--petal-rotation': petal.rotate,
                }}
              />
            ))}
          </div>
          <ForeverHands />
        </>
      )}

      <Intro content={content} onOpenSurprise={onOpenSurprise} />
    </section>
  );
}
