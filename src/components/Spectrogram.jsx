import React, { useRef, useEffect } from 'react';

/**
 * Scrolling spectrogram — paints a new FFT column on every frame.
 * Newer data appears on the right edge; old data scrolls left.
 *
 * Props:
 *   freqDataRef  – React ref to Float32Array of FFT magnitudes (dB)
 *   analyserRef  – React ref to AnalyserNode
 *   carrierBin   – bin index of the sonar carrier (draws marker)
 *   width/height – canvas dimensions
 *   mode         – 'full' (entire spectrum) or 'doppler' (zoomed around carrier)
 *   className    – CSS class
 */

// Inferno-inspired colormap (dark → orange → yellow → white)
function dbToColor(db) {
  // Map roughly -100 dB → 0.0  …  0 dB → 1.0
  const t = Math.max(0, Math.min(1, (db + 100) / 80));
  if (t < 0.25) {
    const s = t / 0.25;
    return [Math.floor(s * 30), 0, Math.floor(s * 60)];
  } else if (t < 0.5) {
    const s = (t - 0.25) / 0.25;
    return [30 + Math.floor(s * 180), Math.floor(s * 40), 60 - Math.floor(s * 20)];
  } else if (t < 0.75) {
    const s = (t - 0.5) / 0.25;
    return [210 + Math.floor(s * 45), 40 + Math.floor(s * 160), 40 + Math.floor(s * 20)];
  } else {
    const s = (t - 0.75) / 0.25;
    return [255, 200 + Math.floor(s * 55), 60 + Math.floor(s * 195)];
  }
}

export default function Spectrogram({
  freqDataRef,
  analyserRef,
  carrierBin = 0,
  width = 600,
  height = 200,
  mode = 'full',
  className = '',
}) {
  const canvasRef = useRef(null);
  const imgRef = useRef(null);
  const animRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });

    // Pre-create an offscreen ImageData for the new column
    const colData = ctx.createImageData(1, height);

    const draw = () => {
      const freqData = freqDataRef?.current;
      const analyser = analyserRef?.current;
      if (!freqData || !analyser) {
        animRef.current = requestAnimationFrame(draw);
        return;
      }

      // Get latest FFT
      analyser.getFloatFrequencyData(freqData);

      const numBins = freqData.length;

      // Determine visible bin range
      let lowBin, highBin;
      if (mode === 'doppler' && carrierBin > 0) {
        // Zoom to ±40 bins around carrier
        lowBin = Math.max(0, carrierBin - 40);
        highBin = Math.min(numBins - 1, carrierBin + 40);
      } else {
        lowBin = 0;
        highBin = numBins - 1;
      }
      const binRange = highBin - lowBin;

      // Scroll existing content left by 1 pixel
      const existing = ctx.getImageData(1, 0, width - 1, height);
      ctx.putImageData(existing, 0, 0);

      // Paint new column on the right edge
      for (let y = 0; y < height; y++) {
        // Map y (0=top=high freq) to bin index
        const frac = y / height;
        const bin = Math.round(highBin - frac * binRange);
        const db = bin >= 0 && bin < numBins ? freqData[bin] : -100;
        const [r, g, b] = dbToColor(db);
        const idx = y * 4;
        colData.data[idx] = r;
        colData.data[idx + 1] = g;
        colData.data[idx + 2] = b;
        colData.data[idx + 3] = 255;
      }
      ctx.putImageData(colData, width - 1, 0);

      // Draw carrier marker line (in doppler mode)
      if (mode === 'doppler' && carrierBin > 0) {
        const carrierY = height * (1 - (carrierBin - lowBin) / binRange);
        ctx.strokeStyle = 'rgba(0, 229, 255, 0.5)';
        ctx.lineWidth = 1;
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.moveTo(0, carrierY);
        ctx.lineTo(width, carrierY);
        ctx.stroke();
        ctx.setLineDash([]);
      }

      animRef.current = requestAnimationFrame(draw);
    };

    // Clear canvas
    ctx.fillStyle = '#0a0e17';
    ctx.fillRect(0, 0, width, height);

    animRef.current = requestAnimationFrame(draw);
    return () => {
      if (animRef.current) cancelAnimationFrame(animRef.current);
    };
  }, [freqDataRef, analyserRef, carrierBin, width, height, mode]);

  return (
    <div className={`relative ${className}`}>
      <canvas
        ref={canvasRef}
        width={width}
        height={height}
        className="w-full rounded-lg"
        style={{ height, imageRendering: 'pixelated' }}
      />
      {/* Frequency axis labels */}
      <div className="pointer-events-none absolute inset-y-0 right-2 flex flex-col justify-between py-1 text-[9px] font-mono text-slate-500">
        {mode === 'doppler' && carrierBin > 0 ? (
          <>
            <span>+{(40 * (analyserRef?.current ? analyserRef.current.context.sampleRate / analyserRef.current.fftSize : 10.8)).toFixed(0)} Hz</span>
            <span className="text-accent">Carrier</span>
            <span>−{(40 * (analyserRef?.current ? analyserRef.current.context.sampleRate / analyserRef.current.fftSize : 10.8)).toFixed(0)} Hz</span>
          </>
        ) : (
          <>
            <span>24 kHz</span>
            <span>12 kHz</span>
            <span>0 Hz</span>
          </>
        )}
      </div>
    </div>
  );
}
