import React, { useRef, useEffect } from 'react';

/**
 * Real-time oscilloscope showing the raw microphone time-domain waveform.
 */
export default function LiveScope({
  timeDomainRef,
  analyserRef,
  width = 500,
  height = 100,
  color = '#00e5ff',
  className = '',
}) {
  const canvasRef = useRef(null);
  const animRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    const draw = () => {
      const td = timeDomainRef?.current;
      const analyser = analyserRef?.current;
      if (!td || !analyser) {
        animRef.current = requestAnimationFrame(draw);
        return;
      }

      analyser.getByteTimeDomainData(td);
      const len = td.length;

      ctx.fillStyle = '#0a0e17';
      ctx.fillRect(0, 0, width, height);

      // Grid
      ctx.strokeStyle = 'rgba(30, 41, 59, 0.5)';
      ctx.lineWidth = 0.5;
      ctx.setLineDash([2, 4]);
      ctx.beginPath();
      ctx.moveTo(0, height / 2);
      ctx.lineTo(width, height / 2);
      ctx.stroke();
      ctx.setLineDash([]);

      // Waveform
      ctx.beginPath();
      const sliceWidth = width / len;
      let x = 0;
      for (let i = 0; i < len; i++) {
        const v = td[i] / 128.0; // 0–2 centered at 1
        const y = (v * height) / 2;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
        x += sliceWidth;
      }

      ctx.strokeStyle = color;
      ctx.lineWidth = 1.5;
      ctx.shadowColor = color;
      ctx.shadowBlur = 4;
      ctx.stroke();
      ctx.shadowBlur = 0;

      animRef.current = requestAnimationFrame(draw);
    };

    animRef.current = requestAnimationFrame(draw);
    return () => {
      if (animRef.current) cancelAnimationFrame(animRef.current);
    };
  }, [timeDomainRef, analyserRef, width, height, color]);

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
