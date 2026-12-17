import React, { useEffect, useRef, useState } from 'react';
import { formatINR } from '../utils/currency';

interface AnimatedCountProps {
  value: number;
  durationMs?: number;
}

function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function useCountUp(target: number, durationMs = 280): number {
  const [display, setDisplay] = useState<number>(() =>
    prefersReducedMotion() ? target : 0
  );
  const currentRef = useRef<number>(prefersReducedMotion() ? target : 0);

  useEffect(() => {
    if (prefersReducedMotion()) {
      currentRef.current = target;
      setDisplay(target);
      return;
    }

    const from = currentRef.current;
    const diff = target - from;
    if (Math.abs(diff) < 0.001) {
      currentRef.current = target;
      setDisplay(target);
      return;
    }

    let frameId = 0;
    const startTime = performance.now();

    const step = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(1, elapsed / durationMs);
      // Ease-out cubic for fast, crisp settling
      const eased = 1 - Math.pow(1 - progress, 3);
      const next = from + diff * eased;

      currentRef.current = next;
      setDisplay(next);

      if (progress < 1) {
        frameId = window.requestAnimationFrame(step);
      } else {
        currentRef.current = target;
        setDisplay(target);
      }
    };

    frameId = window.requestAnimationFrame(step);
    return () => window.cancelAnimationFrame(frameId);
  }, [target, durationMs]);

  return display;
}

export const AnimatedCurrency: React.FC<AnimatedCountProps> = ({
  value,
  durationMs = 280,
}) => {
  const animated = useCountUp(value, durationMs);
  const finalValue = Math.abs(animated - value) < 0.01 ? value : Math.round(animated);
  return <>{formatINR(finalValue)}</>;
};

export const AnimatedInteger: React.FC<AnimatedCountProps> = ({
  value,
  durationMs = 240,
}) => {
  const animated = useCountUp(value, durationMs);
  return <>{Math.round(animated)}</>;
};
