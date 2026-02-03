import React from 'react';
import { useTick } from '@/hooks';

export default function SineWave({
  color = '#00e5ff',
  amplitude = 18,
  frequency = 3,
  speed = 0.1,
  width = 240,
  height = 56,
  strokeWidth = 2,
  className = '',
}) {
  const tick = useTick(50);
  const phase = tick * speed;

  const points = [];
  for (let x = 0; x <= width; x += 2) {
    const y = height / 2 + amplitude * Math.sin((x / width) * Math.PI * 2 * frequency + phase);
    points.push(`${x},${y.toFixed(1)}`);
  }

  return (
    <svg width={width} height={height} className={className} style={{ display: 'block' }}>
      <polyline
        points={points.join(' ')}
        fill="none"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        style={{ filter: `drop-shadow(0 0 4px ${color}66)` }}
      />
    </svg>
  );
}
