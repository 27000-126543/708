import { useState, useEffect, useRef } from 'react';
import { TrendingUp, TrendingDown, Minus } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

interface StatCardProps {
  title: string;
  value: number;
  unit?: string;
  trend?: number;
  icon: LucideIcon;
  color?: 'teal' | 'green' | 'orange' | 'warning' | 'primary';
  decimals?: number;
  className?: string;
}

export default function StatCard({
  title,
  value,
  unit = '',
  trend = 0,
  icon: Icon,
  color = 'teal',
  decimals = 0,
  className = '',
}: StatCardProps) {
  const [displayValue, setDisplayValue] = useState(0);
  const [isAnimating, setIsAnimating] = useState(false);
  const prevValueRef = useRef(value);

  const colorClasses = {
    teal: {
      bg: 'from-teal-500/10 to-teal-500/5',
      border: 'border-teal-500/20',
      iconBg: 'bg-teal-500/20',
      iconColor: 'text-teal-400',
      value: 'text-teal-400',
      glow: 'glow-teal',
    },
    green: {
      bg: 'from-forest-500/10 to-forest-500/5',
      border: 'border-forest-500/20',
      iconBg: 'bg-forest-500/20',
      iconColor: 'text-forest-400',
      value: 'text-forest-400',
      glow: 'glow-green',
    },
    orange: {
      bg: 'from-warning-500/10 to-warning-500/5',
      border: 'border-warning-500/20',
      iconBg: 'bg-warning-500/20',
      iconColor: 'text-warning-400',
      value: 'text-warning-400',
      glow: 'glow-orange',
    },
    warning: {
      bg: 'from-red-500/10 to-red-500/5',
      border: 'border-red-500/20',
      iconBg: 'bg-red-500/20',
      iconColor: 'text-red-400',
      value: 'text-red-400',
      glow: '',
    },
    primary: {
      bg: 'from-primary-500/10 to-primary-500/5',
      border: 'border-primary-500/20',
      iconBg: 'bg-primary-500/20',
      iconColor: 'text-primary-400',
      value: 'text-primary-400',
      glow: '',
    },
  };

  const colors = colorClasses[color];

  useEffect(() => {
    if (prevValueRef.current !== value) {
      setIsAnimating(true);
      const startValue = prevValueRef.current;
      const diff = value - startValue;
      const duration = 500;
      const startTime = performance.now();

      const animate = (currentTime: number) => {
        const elapsed = currentTime - startTime;
        const progress = Math.min(elapsed / duration, 1);
        const easeProgress = 1 - Math.pow(1 - progress, 3);
        const currentValue = startValue + diff * easeProgress;
        setDisplayValue(currentValue);

        if (progress < 1) {
          requestAnimationFrame(animate);
        } else {
          setDisplayValue(value);
          setIsAnimating(false);
          prevValueRef.current = value;
        }
      };

      requestAnimationFrame(animate);
    } else {
      setDisplayValue(value);
    }
  }, [value]);

  const formatValue = (val: number) => {
    if (val >= 10000) {
      return (val / 10000).toFixed(2) + '万';
    }
    return val.toFixed(decimals);
  };

  return (
    <div
      className={`stat-card bg-gradient-to-br ${colors.bg} border ${colors.border} ${colors.glow} ${className}`}
    >
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <p className="stat-label mb-1">{title}</p>
          <div className="flex items-baseline gap-1">
            <span
              className={`stat-value ${colors.value} ${isAnimating ? 'animate-number-roll' : ''}`}
            >
              {formatValue(displayValue)}
            </span>
            {unit && <span className="text-sm text-dark-muted">{unit}</span>}
          </div>
          <div className="flex items-center gap-1 mt-2">
            {trend > 0 ? (
              <TrendingUp className="w-3.5 h-3.5 text-red-400" />
            ) : trend < 0 ? (
              <TrendingDown className="w-3.5 h-3.5 text-forest-400" />
            ) : (
              <Minus className="w-3.5 h-3.5 text-dark-muted" />
            )}
            <span
              className={`text-xs font-medium ${
                trend > 0 ? 'text-red-400' : trend < 0 ? 'text-forest-400' : 'text-dark-muted'
              }`}
            >
              {Math.abs(trend)}%
            </span>
            <span className="text-xs text-dark-muted">较昨日</span>
          </div>
        </div>
        <div
          className={`w-12 h-12 rounded-xl ${colors.iconBg} flex items-center justify-center ${colors.glow}`}
        >
          <Icon className={`w-6 h-6 ${colors.iconColor}`} />
        </div>
      </div>
    </div>
  );
}
