import React, { useRef } from 'react';
import { useCanvasAnimation } from '@/hooks';

export default function WaveformVisualizer({ isActive, noiseLevel = 0, className = '' }) {
  const t = useRef(0);

  const canvasRef = useCanvasAnimation((ctx, canvas, dt) => {
    const w = canvas.width;
    const h = canvas.height;
    t.current += dt * 3;

    ctx.fillStyle = '#0a0e17';
    ctx.fillRect(0, 0, w, h);

    // Horizontal dividers
    [0.333, 0.666].forEach((frac) => {
      ctx.beginPath();
      ctx.moveTo(0, h * frac);
      ctx.lineTo(w, h * frac);
      ctx.strokeStyle = 'rgba(30, 41, 59, 0.4)';
      ctx.lineWidth = 0.5;
      ctx.setLineDash([4, 4]);
      ctx.stroke();
      ctx.setLineDash([]);
    });

    const drawSignal = (yCenter, color, genFn) => {
      ctx.beginPath();
      for (let x = 0; x < w; x++) {
        const y = yCenter + genFn(x);
        x === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
      }
      ctx.strokeStyle = color;
      ctx.lineWidth = 1.8;
      ctx.shadowColor = color;
      ctx.shadowBlur = 4;
      ctx.stroke();
      ctx.shadowBlur = 0;
    };

    // mmWave signal: clean even with noise
    drawSignal(h * 0.167, '#ff6b35', (x) => {
      const base = isActive ? Math.sin(x * 0.04 + t.current * 2) * 16 + Math.sin(x * 0.09 + t.current * 4) * 5 : 0;
      const noise = (Math.random() - 0.5) * noiseLevel * 3;
      return base + noise;
    });

    // Audio signal: heavily affected by noise
    drawSignal(h * 0.5, '#7c4dff', (x) => {
      const base = isActive
        ? Math.sin(x * 0.025 + t.current * 1.5) * 20 +
          Math.sin(x * 0.06 + t.current * 3.5) * 8 +
          Math.sin(x * 0.11 + t.current * 6) * 3
        : 0;
      const noise = (Math.random() - 0.5) * noiseLevel * 14;
      return base + noise;
    });

    // Fused signal: noise-resistant
    drawSignal(h * 0.833, '#00e676', (x) => {
      const mmw = isActive ? Math.sin(x * 0.04 + t.current * 2) * 16 : 0;
      const aud = isActive ? Math.sin(x * 0.025 + t.current * 1.5) * 20 + Math.sin(x * 0.06 + t.current * 3.5) * 8 : 0;
      const fused = (mmw * 0.6 + aud * 0.4);
      const noise = (Math.random() - 0.5) * noiseLevel * 1.5;
      return fused + noise;
    });

    // Labels
    ctx.font = '600 11px "JetBrains Mono", monospace';
    const labels = [
      { y: h * 0.167, text: 'mmWave Δφ', color: '#ff6b35' },
      { y: h * 0.5, text: 'Audio v(t)', color: '#7c4dff' },
      { y: h * 0.833, text: 'Fused Z', color: '#00e676' },
    ];
    labels.forEach(({ y, text, color }) => {
      ctx.fillStyle = 'rgba(10, 14, 23, 0.7)';
      ctx.fillRect(6, y - 28, ctx.measureText(text).width + 8, 16);
      ctx.fillStyle = color;
      ctx.fillText(text, 10, y - 16);
    });
  });

  return (
    <canvas
      ref={canvasRef}
      width={600}
      height={240}
      className={`w-full rounded-lg ${className}`}
      style={{ height: 240 }}
    />
  );
}
