import { useReducedMotion } from 'framer-motion';

const PETALS = Array.from({ length: 64 }, (_, index) => ({
  id: index,
  left: `${(index * 47 + 11) % 100}%`,
  delay: `${-((index * 13) % 145) / 10}s`,
  duration: `${7 + ((index * 7) % 65) / 10}s`,
  size: 13 + ((index * 11) % 17),
  drift: `${((index * 19) % 150) - 75}px`,
  spin: `${(index % 2 ? 1 : -1) * (260 + (index * 31) % 440)}deg`,
  depth: index % 4,
}));

export function RosePetalFall({ className = '' }) {
  const reduceMotion = useReducedMotion();
  if (reduceMotion) return null;

  return (
    <div className={`rose-petal-layer ${className}`} aria-hidden="true">
      {PETALS.map((petal) => (
        <span
          key={petal.id}
          className={`rose-petal rose-petal-depth-${petal.depth}`}
          style={{
            left: petal.left,
            width: petal.size,
            height: petal.size * 1.58,
            animationDelay: petal.delay,
            animationDuration: petal.duration,
            '--petal-drift': petal.drift,
            '--petal-spin': petal.spin,
          }}
        />
      ))}
    </div>
  );
}
