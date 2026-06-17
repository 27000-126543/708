import { useEffect, useState, useRef } from 'react';

interface GaugeChartProps {
  value: number;
  max?: number;
  label?: string;
  unit?: string;
  size?: number;
  strokeWidth?: number;
  colorStart?: string;
  colorEnd?: string;
  className?: string;
}

export default function GaugeChart({
  value,
  max = 100,
  label,
  unit = '%',
  size = 180,
  strokeWidth = 16,
  colorStart = '#4ECDC4',
  colorEnd = '#228B22',
  className = '',
}: GaugeChartProps) {
  const [displayValue, setDisplayValue] = useState(0);
  const prevValueRef = useRef(value);
  const radius = (size - strokeWidth) / 2;
  const circumference = Math.PI * radius;
  const progress = Math.min(value / max, 1);
  const offset = circumference - progress * circumference;

  useEffect(() => {
    const startValue = prevValueRef.current;
    const diff = value - startValue;
    const duration = 800;
    const startTime = performance.now();

    const animate = (currentTime: number) => {
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const easeProgress = 1 - Math.pow(1 - progress, 3);
      setDisplayValue(startValue + diff * easeProgress);

      if (progress < 1) {
        requestAnimationFrame(animate);
      } else {
        setDisplayValue(value);
        prevValueRef.current = value;
      }
    };

    requestAnimationFrame(animate);
  }, [value]);

  const gradientId = `gauge-gradient-${Math.random().toString(36).substr(2, 9)}`;

  return (
    <div className={`relative flex items-center justify-center ${className}`}>
      <svg width={size} height={size / 2 + 20} className="transform -rotate-90">
        <defs>
          <linearGradient id={gradientId} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor={colorStart} />
            <stop offset="100%" stopColor={colorEnd} />
          </linearGradient>
        </defs>

        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="rgba(226, 232, 240, 0.1)"
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset="0"
          strokeLinecap="round"
        />

        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={`url(#${gradientId})`}
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          className="transition-all duration-1000 ease-out"
          style={{
            filter: `drop-shadow(0 0 8px ${progress > 0.8 ? colorEnd : colorStart}40)`,
          }}
        />
      </svg>

      <div className="absolute inset-0 flex flex-col items-center justify-end pb-2">
        <span className="font-display text-3xl font-bold text-white">
          {Math.round(displayValue)}
          <span className="text-lg text-dark-muted ml-0.5">{unit}</span>
        </span>
        {label && <span className="text-xs text-dark-muted mt-1">{label}</span>}
      </div>
    </div>
  );
}
