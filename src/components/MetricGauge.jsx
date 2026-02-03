import React, { useRef, useEffect, useState } from 'react';

/**
 * Animated arc gauge that smoothly tracks a value 0–1.
 */
export default function MetricGauge({
  label,
  valueRef,      // ref whose .current is a number 0–1
  getValue,      // alternative: function that returns 0–1
  color = '#00e5ff',
  sublabel = '',
  size = 120,
  className = '',
}) {
  const canvasRef = useRef(null);
  const animRef = useRef(null);
  const smoothVal = useRef(0);
  const [displayVal, setDisplayVal] = useState(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const cx = size / 2;
    const r = size / 2 - 14;
    const lw = 6;
    const startAngle = 0.75 * Math.PI;
    const endAngle = 2.25 * Math.PI;
    const totalArc = endAngle - startAngle;
    let frame = 0;

    const draw = () => {
      const raw = getValue ? getValue() : (valueRef?.current ?? 0);
      const target = Math.max(0, Math.min(1, raw));
      smoothVal.current += (target - smoothVal.current) * 0.15;
      const val = smoothVal.current;

      // Update display text every 6 frames
      if (frame++ % 6 === 0) setDisplayVal(val);

      ctx.clearRect(0, 0, size, size);

      // Background arc
      ctx.beginPath();
      ctx.arc(cx, cx, r, startAngle, endAngle);
      ctx.strokeStyle = '#1e293b';
      ctx.lineWidth = lw;
      ctx.lineCap = 'round';
      ctx.stroke();

      // Value arc
      if (val > 0.005) {
        ctx.beginPath();
        ctx.arc(cx, cx, r, startAngle, startAngle + totalArc * val);
        ctx.strokeStyle = color;
        ctx.lineWidth = lw;
        ctx.lineCap = 'round';
        ctx.shadowColor = color;
        ctx.shadowBlur = val * 12;
        ctx.stroke();
        ctx.shadowBlur = 0;
      }

      // Tick marks
      for (let i = 0; i <= 10; i++) {
        const angle = startAngle + (totalArc * i) / 10;
        const inner = r - lw / 2 - 3;
        const outer = r - lw / 2 - (i % 5 === 0 ? 8 : 5);
        ctx.beginPath();
        ctx.moveTo(cx + inner * Math.cos(angle), cx + inner * Math.sin(angle));
        ctx.lineTo(cx + outer * Math.cos(angle), cx + outer * Math.sin(angle));
        ctx.strokeStyle = i % 5 === 0 ? '#475569' : '#1e293b';
        ctx.lineWidth = 1;
        ctx.stroke();
      }

      animRef.current = requestAnimationFrame(draw);
    };

    animRef.current = requestAnimationFrame(draw);
    return () => {
      if (animRef.current) cancelAnimationFrame(animRef.current);
    };
  }, [getValue, valueRef, color, size]);

  return (
    <div className={`flex flex-col items-center ${className}`}>
      <div className="relative" style={{ width: size, height: size }}>
        <canvas
          ref={canvasRef}
          width={size}
          height={size}
          style={{ width: size, height: size }}
        />
        {/* Center value */}
        <div
          className="absolute inset-0 flex flex-col items-center justify-center"
          style={{ paddingTop: size * 0.08 }}
        >
          <span
            className="text-lg font-extrabold tabular-nums"
            style={{ color }}
          >
            {(displayVal * 100).toFixed(0)}%
          </span>
        </div>
      </div>
      <span className="mt-1 text-[11px] font-semibold" style={{ color }}>{label}</span>
      {sublabel && <span className="text-[9px] text-slate-500">{sublabel}</span>}
    </div>
  );
}
