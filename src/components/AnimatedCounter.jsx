import React, { useState, useEffect } from 'react';
import { useInView } from '@/hooks';

export default function AnimatedCounter({
  target,
  duration = 1500,
  suffix = '%',
  prefix = '',
  decimals = null,
  className = '',
}) {
  const [ref, isVisible] = useInView({ threshold: 0.3 });
  const [value, setValue] = useState(0);

  const dp = decimals ?? (target % 1 !== 0 ? 2 : 0);

  useEffect(() => {
    if (!isVisible) return;
    const start = performance.now();
    const animate = (now) => {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3); // ease-out cubic
      setValue(eased * target);
      if (progress < 1) requestAnimationFrame(animate);
    };
    requestAnimationFrame(animate);
  }, [isVisible, target, duration]);

  return (
    <span ref={ref} className={className}>
      {prefix}
      {value.toFixed(dp)}
      {suffix}
    </span>
  );
}
