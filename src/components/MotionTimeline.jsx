import React, { useRef, useEffect } from 'react';

/**
 * Scrolling timeline showing motion energy, voice energy, and coherent product
 * over the last ~8 seconds. Directly mirrors a multi-channel strip chart recorder.
 */
export default function MotionTimeline({
  metricsRef,
  width = 600,
  height = 140,
  className = '',
}) {
  const canvasRef = useRef(null);
  const animRef = useRef(null);
  const bufferRef = useRef([]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const buf = bufferRef.current;
    let frameSkip = 0;

    const draw = () => {
      const m = metricsRef.current;

      // Sample every 2 frames (~30 Hz)
      if (frameSkip++ % 2 === 0) {
        const motionNorm = Math.max(0, Math.min(1, (m.dopplerTotal + 80) / 30));
        const voiceNorm = Math.max(0, Math.min(1, (m.voiceEnergy + 70) / 30));
        buf.push({
          motion: motionNorm,
          voice: voiceNorm,
          coherent: m.coherentProduct,
          motionDetected: m.motionDetected,
          vadActive: m.vadActive,
        });
        if (buf.length > width) buf.shift();
      }

      // Clear
      ctx.fillStyle = '#0a0e17';
      ctx.fillRect(0, 0, width, height);

      // Grid lines
      ctx.strokeStyle = 'rgba(30, 41, 59, 0.4)';
      ctx.lineWidth = 0.5;
      ctx.setLineDash([3, 3]);
      for (let frac of [0.25, 0.5, 0.75]) {
        ctx.beginPath();
        ctx.moveTo(0, height * frac);
        ctx.lineTo(width, height * frac);
        ctx.stroke();
      }
      ctx.setLineDash([]);

      if (buf.length < 2) {
        animRef.current = requestAnimationFrame(draw);
        return;
      }

      const h3 = height / 3;

      // -- Channel 1: Motion (top third) --
      drawChannel(ctx, buf, 'motion', 0, h3, width, '#ff6b35', 'motionDetected');
      // -- Channel 2: Voice (middle third) --
      drawChannel(ctx, buf, 'voice', h3, h3, width, '#7c4dff', 'vadActive');
      // -- Channel 3: Coherent product (bottom third) --
      drawChannel(ctx, buf, 'coherent', h3 * 2, h3, width, '#00e676', null);

      // Channel separators
      ctx.strokeStyle = 'rgba(30, 41, 59, 0.8)';
      ctx.lineWidth = 0.5;
      [h3, h3 * 2].forEach((y) => {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();
      });

      // Labels
      ctx.font = '600 9px "JetBrains Mono", monospace';
      const labels = [
        { y: 11, text: 'MOTION', color: '#ff6b35' },
        { y: h3 + 11, text: 'VOICE', color: '#7c4dff' },
        { y: h3 * 2 + 11, text: 'FUSED', color: '#00e676' },
      ];
      labels.forEach(({ y, text, color }) => {
        ctx.fillStyle = 'rgba(10, 14, 23, 0.7)';
        const tw = ctx.measureText(text).width;
        ctx.fillRect(4, y - 9, tw + 6, 12);
        ctx.fillStyle = color;
        ctx.fillText(text, 7, y);
      });

      animRef.current = requestAnimationFrame(draw);
    };

    animRef.current = requestAnimationFrame(draw);
    return () => {
      if (animRef.current) cancelAnimationFrame(animRef.current);
    };
  }, [metricsRef, width, height]);

  return (
    <canvas
      ref={canvasRef}
      width={width}
      height={height}
      className={`w-full rounded-lg ${className}`}
      style={{ height }}
    />
  );
}

function drawChannel(ctx, buf, key, yOffset, chanHeight, canvasWidth, color, thresholdKey) {
  const len = buf.length;
  const startX = canvasWidth - len;

  // Fill area
  ctx.beginPath();
  ctx.moveTo(startX, yOffset + chanHeight);
  for (let i = 0; i < len; i++) {
    const x = startX + i;
    const v = buf[i][key];
    const y = yOffset + chanHeight - v * chanHeight * 0.9;
    ctx.lineTo(x, y);
  }
  ctx.lineTo(startX + len - 1, yOffset + chanHeight);
  ctx.closePath();
  ctx.fillStyle = color.replace(')', ', 0.08)').replace('rgb', 'rgba');
  ctx.fill();

  // Line
  ctx.beginPath();
  for (let i = 0; i < len; i++) {
    const x = startX + i;
    const v = buf[i][key];
    const y = yOffset + chanHeight - v * chanHeight * 0.9;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.strokeStyle = color;
  ctx.lineWidth = 1.5;
  ctx.shadowColor = color;
  ctx.shadowBlur = 3;
  ctx.stroke();
  ctx.shadowBlur = 0;

  // Threshold detection markers
  if (thresholdKey) {
    for (let i = 0; i < len; i++) {
      if (buf[i][thresholdKey]) {
        const x = startX + i;
        ctx.fillStyle = `${color}15`;
        ctx.fillRect(x, yOffset, 1, chanHeight);
      }
    }
  }
}
