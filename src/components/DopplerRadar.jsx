import React, { useRef, useEffect } from 'react';

/**
 * Circular Doppler radar display.
 * Shows motion intensity as concentric rings and direction as angular sweep.
 * Directly analogous to the radar-pulse display but driven by REAL Doppler data.
 */
export default function DopplerRadar({
  metricsRef,
  size = 200,
  className = '',
}) {
  const canvasRef = useRef(null);
  const animRef = useRef(null);
  const historyRef = useRef([]); // rolling motion energy history for trail

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const cx = size / 2;
    const r = size / 2 - 16;

    const draw = () => {
      const m = metricsRef.current;
      const motionLevel = Math.max(0, Math.min(1, (m.dopplerTotal + 80) / 30));
      const vadLevel = Math.max(0, Math.min(1, (m.voiceEnergy + 70) / 30));
      const direction = m.motionDirection; // -1, 0, +1

      // Update history
      const hist = historyRef.current;
      hist.push({ motion: motionLevel, vad: vadLevel, dir: direction, t: Date.now() });
      if (hist.length > 120) hist.shift();

      ctx.clearRect(0, 0, size, size);

      // Background grid rings
      for (let i = 1; i <= 4; i++) {
        ctx.beginPath();
        ctx.arc(cx, cx, (r * i) / 4, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(30, 41, 59, ${0.3 + i * 0.1})`;
        ctx.lineWidth = 0.5;
        ctx.stroke();
      }

      // Crosshairs
      ctx.beginPath();
      ctx.moveTo(cx, 16); ctx.lineTo(cx, size - 16);
      ctx.moveTo(16, cx); ctx.lineTo(size - 16, cx);
      ctx.strokeStyle = 'rgba(30, 41, 59, 0.4)';
      ctx.lineWidth = 0.5;
      ctx.stroke();

      // Motion energy ring (pulsing)
      if (motionLevel > 0.05) {
        const ringR = r * 0.3 + r * 0.6 * motionLevel;
        const alpha = 0.1 + motionLevel * 0.5;
        ctx.beginPath();
        ctx.arc(cx, cx, ringR, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(255, 107, 53, ${alpha})`;
        ctx.lineWidth = 2 + motionLevel * 4;
        ctx.shadowColor = '#ff6b35';
        ctx.shadowBlur = motionLevel * 20;
        ctx.stroke();
        ctx.shadowBlur = 0;
      }

      // Voice energy inner glow
      if (vadLevel > 0.05) {
        const grad = ctx.createRadialGradient(cx, cx, 0, cx, cx, r * 0.4 * vadLevel);
        grad.addColorStop(0, `rgba(124, 77, 255, ${vadLevel * 0.4})`);
        grad.addColorStop(1, 'transparent');
        ctx.beginPath();
        ctx.arc(cx, cx, r * 0.4 * vadLevel, 0, Math.PI * 2);
        ctx.fillStyle = grad;
        ctx.fill();
      }

      // Direction indicator arrows
      if (m.motionDetected) {
        const arrowLen = 20 + motionLevel * 30;
        ctx.save();
        ctx.translate(cx, cx);

        if (direction > 0) {
          // Approaching — arrow pointing inward from right
          drawArrow(ctx, r * 0.6, 0, r * 0.6 - arrowLen, 0, '#ff6b35', motionLevel);
        } else if (direction < 0) {
          // Receding — arrow pointing outward to right
          drawArrow(ctx, r * 0.3, 0, r * 0.3 + arrowLen, 0, '#ff6b35', motionLevel);
        } else {
          // Ambiguous — pulsing ring only
        }
        ctx.restore();
      }

      // Blips from recent motion history (last 60 frames)
      const now = Date.now();
      for (let i = hist.length - 1; i >= Math.max(0, hist.length - 60); i--) {
        const h = hist[i];
        if (h.motion < 0.15) continue;
        const age = (now - h.t) / 2000; // 0–1 over 2 seconds
        if (age > 1) continue;
        const alpha = (1 - age) * h.motion * 0.6;
        const angle = (i / 8) + h.dir * 0.3;
        const dist = 0.3 + h.motion * 0.5 + age * 0.2;
        const bx = cx + r * dist * Math.cos(angle);
        const by = cx + r * dist * Math.sin(angle);
        ctx.beginPath();
        ctx.arc(bx, by, 2 + h.motion * 3, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255, 107, 53, ${alpha})`;
        ctx.fill();
      }

      // Center dot — color indicates state
      const centerColor = m.motionDetected && m.vadActive
        ? '#00e676'   // fusion — both active
        : m.motionDetected
        ? '#ff6b35'   // motion only
        : m.vadActive
        ? '#7c4dff'   // voice only
        : '#1e293b';  // idle

      ctx.beginPath();
      ctx.arc(cx, cx, 5, 0, Math.PI * 2);
      ctx.fillStyle = centerColor;
      ctx.shadowColor = centerColor;
      ctx.shadowBlur = 8;
      ctx.fill();
      ctx.shadowBlur = 0;

      // State label
      ctx.font = '600 9px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillStyle = centerColor;
      ctx.fillText(
        m.motionDetected && m.vadActive ? 'FUSED' : m.motionDetected ? 'MOTION' : m.vadActive ? 'VOICE' : 'IDLE',
        cx,
        size - 6
      );

      animRef.current = requestAnimationFrame(draw);
    };

    animRef.current = requestAnimationFrame(draw);
    return () => {
      if (animRef.current) cancelAnimationFrame(animRef.current);
    };
  }, [metricsRef, size]);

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

function drawArrow(ctx, x1, y1, x2, y2, color, intensity) {
  const headLen = 8;
  const angle = Math.atan2(y2 - y1, x2 - x1);
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.lineTo(x2 - headLen * Math.cos(angle - 0.4), y2 - headLen * Math.sin(angle - 0.4));
  ctx.moveTo(x2, y2);
  ctx.lineTo(x2 - headLen * Math.cos(angle + 0.4), y2 - headLen * Math.sin(angle + 0.4));
  ctx.strokeStyle = color;
  ctx.lineWidth = 1.5 + intensity * 2;
  ctx.shadowColor = color;
  ctx.shadowBlur = intensity * 10;
  ctx.stroke();
  ctx.shadowBlur = 0;
}
