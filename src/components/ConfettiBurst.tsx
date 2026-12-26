import { useMemo } from 'react';

interface ConfettiBurstProps {
  active: boolean;
  count?: number;
}

const COLORS = ['#0E7C66', '#F59E0B', '#0284C7', '#E11D48', '#10B981', '#D97706'];

/**
 * قصاصات احتفالية خفيفة تعمل بخصائص transform و opacity فقط وتُعطّل تلقائياً عند تقليل الحركة
 */
export function ConfettiBurst({ active, count = 28 }: ConfettiBurstProps) {
  const pieces = useMemo(() => {
    return Array.from({ length: count }).map((_, i) => ({
      id: i,
      left: `${(i * 37) % 100}%`,
      color: COLORS[i % COLORS.length],
      size: 7 + (i % 5) * 2,
      delay: `${((i * 13) % 18) * 0.08}s`,
      duration: `${2.2 + (i % 4) * 0.45}s`,
      isCircle: i % 3 === 0,
    }));
  }, [count]);

  if (!active) return null;

  return (
    <div
      className="fixed inset-0 pointer-events-none z-50 overflow-hidden"
      aria-hidden="true"
    >
      {pieces.map((p) => (
        <span
          key={p.id}
          className="absolute top-0 animate-confetti-fall"
          style={
            {
              left: p.left,
              width: `${p.size}px`,
              height: p.isCircle ? `${p.size}px` : `${p.size * 1.45}px`,
              backgroundColor: p.color,
              borderRadius: p.isCircle ? '9999px' : '2px',
              '--fall-delay': p.delay,
              '--fall-duration': p.duration,
            } as React.CSSProperties
          }
        />
      ))}
    </div>
  );
}
