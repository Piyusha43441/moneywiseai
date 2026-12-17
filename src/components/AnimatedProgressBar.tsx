import React from 'react';
import { motion } from 'motion/react';

interface AnimatedProgressBarProps {
  percentage: number;
  barClassName: string;
  trackClassName?: string;
  heightClassName?: string;
  ariaLabel?: string;
}

export const AnimatedProgressBar: React.FC<AnimatedProgressBarProps> = ({
  percentage,
  barClassName,
  trackClassName = 'bg-slate-100 dark:bg-slate-800',
  heightClassName = 'h-2.5',
  ariaLabel,
}) => {
  const clamped = Math.min(100, Math.max(0, percentage));

  return (
    <div
      className={`${heightClassName} w-full overflow-hidden rounded-full ${trackClassName}`}
      role="progressbar"
      aria-label={ariaLabel}
      aria-valuenow={clamped}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <motion.div
        className={`h-full w-full rounded-full ${barClassName}`}
        style={{ transformOrigin: 'left center' }}
        initial={{ scaleX: 0 }}
        animate={{ scaleX: clamped / 100 }}
        transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
      />
    </div>
  );
};
