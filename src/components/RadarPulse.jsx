import React, { useRef } from 'react';
import { useCanvasAnimation } from '@/hooks';

const BLIPS = [
  { angle: 0.8, dist: 0.6 },
  { angle: 2.1, dist: 0.35 },
  { angle: 4.5, dist: 0.75 },
  { angle: 5.8, dist: 0.5 },
];

export default function RadarPulse({ size = 200, className = '' }) {
  const sweepAngle = useRef(0);

  const canvasRef = useCanvasAnimation((ctx, canvas, dt) => {
    const s = canvas.width;
    const cx = s / 2;
    const r = s / 2 - 12;

    ctx.clearRect(0, 0, s, s);

    // Grid rings
    for (let i = 1; i <= 4; i++) {
      ctx.beginPath();
      ctx.arc(cx, cx, (r * i) / 4, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(30, 41, 59, 0.8)';
      ctx.lineWidth = 0.5;
      ctx.stroke();
    }

    // Cross-hairs
    ctx.beginPath();
    ctx.moveTo(cx, 12);
    ctx.lineTo(cx, s - 12);
    ctx.moveTo(12, cx);
    ctx.lineTo(s - 12, cx);
    ctx.strokeStyle = 'rgba(30, 41, 59, 0.6)';
    ctx.lineWidth = 0.5;
    ctx.stroke();

    // Sweep trail
    ctx.beginPath();
    ctx.moveTo(cx, cx);
    ctx.arc(cx, cx, r, sweepAngle.current - 0.6, sweepAngle.current, false);
    ctx.closePath();
    const grad = ctx.createRadialGradient(cx, cx, 0, cx, cx, r);
    grad.addColorStop(0, 'rgba(0, 229, 255, 0.35)');
    grad.addColorStop(1, 'transparent');
    ctx.fillStyle = grad;
    ctx.fill();

    // Sweep line
    ctx.beginPath();
    ctx.moveTo(cx, cx);
    ctx.lineTo(cx + r * Math.cos(sweepAngle.current), cx + r * Math.sin(sweepAngle.current));
    ctx.strokeStyle = '#00e5ff';
    ctx.lineWidth = 2;
    ctx.shadowColor = '#00e5ff';
    ctx.shadowBlur = 6;
    ctx.stroke();
    ctx.shadowBlur = 0;

    // Blips
    BLIPS.forEach(({ angle, dist }) => {
      const diff = ((sweepAngle.current - angle) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2);
      if (diff < 1.8) {
        const alpha = 1 - diff / 1.8;
        ctx.beginPath();
        ctx.arc(cx + r * dist * Math.cos(angle), cx + r * dist * Math.sin(angle), 4, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(0, 229, 255, ${alpha})`;
        ctx.shadowColor = '#00e5ff';
        ctx.shadowBlur = alpha * 10;
        ctx.fill();
        ctx.shadowBlur = 0;
      }
    });

    // Center dot
    ctx.beginPath();
    ctx.arc(cx, cx, 3, 0, Math.PI * 2);
    ctx.fillStyle = '#00e5ff';
    ctx.fill();

    sweepAngle.current += dt * 1.2;
  });

  return (
    <canvas
      ref={canvasRef}
      width={size}
      height={size}
      className={className}
      style={{ width: size, height: size }}
    />
  );
}
