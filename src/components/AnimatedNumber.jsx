import React, { useEffect, useRef, useState } from 'react';
import { formatNum } from '../utils/format';

export default function AnimatedNumber({ value, decimals = 1, duration = 700, className = '' }) {
  const [displayed, setDisplayed] = useState(Number(value) || 0);
  const prevRef = useRef(Number(value) || 0);

  useEffect(() => {
    const startVal = prevRef.current;
    const endVal = Number(value) || 0;
    if (Math.abs(endVal - startVal) < 0.0001) {
      setDisplayed(endVal);
      return;
    }

    const startTime = performance.now();
    let rafId = null;

    const tick = (now) => {
      const t = Math.min(1, (now - startTime) / duration);
      // Cubic ease-out
      const ease = 1 - Math.pow(1 - t, 3);
      const current = startVal + (endVal - startVal) * ease;
      setDisplayed(current);
      if (t < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        prevRef.current = endVal;
        setDisplayed(endVal);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      prevRef.current = endVal;
    };
  }, [value, duration]);

  return <span className={className}>{formatNum(displayed, decimals)}</span>;
}
