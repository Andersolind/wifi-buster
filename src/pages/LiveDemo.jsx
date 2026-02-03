import React, { useRef, useEffect, useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Mic, MicOff, Radio, Volume2, VolumeX, Eye,
  AlertTriangle, ChevronRight, Info, Wifi,
  Activity, Zap, ShieldCheck,
} from 'lucide-react';
import { Card, CardTitle, Tag, Section, FadeIn } from '@/components';
import DopplerRadar from '@/components/DopplerRadar';
import Spectrogram from '@/components/Spectrogram';
import LiveScope from '@/components/LiveScope';
import MetricGauge from '@/components/MetricGauge';
import MotionTimeline from '@/components/MotionTimeline';
import { useAudioEngine } from '@/hooks/useAudioEngine';

// Status badge component
function StatusBadge({ active, label, color }) {
  return (
    <div className="flex items-center gap-2">
      <div
        className="h-2 w-2 rounded-full transition-all duration-300"
        style={{
          background: active ? color : '#334155',
          boxShadow: active ? `0 0 8px ${color}` : 'none',
        }}
      />
      <span
        className="text-[11px] font-semibold transition-colors duration-300"
        style={{ color: active ? color : '#64748b' }}
      >
        {label}
      </span>
    </div>
  );
}

export default function LiveDemo() {
  const engine = useAudioEngine();
  const {
    status, errorMsg, sonarEnabled, carrierFreq, sonarGain,
    start, stop, toggleSonar, setCarrierFreq, setSonarGain,
    analyse, freqDataRef, timeDomainRef, analyserRef, metricsRef,
  } = engine;

  const isActive = status === 'active';
  const [showAdvanced, setShowAdvanced] = useState(false);

  // Run analysis loop
  const analysisRef = useRef(null);
  const [liveMetrics, setLiveMetrics] = useState({
    motionDetected: false,
    vadActive: false,
    dopplerTotal: -100,
    voiceEnergy: -100,
    voiceEntropy: 1,
    coherentProduct: 0,
    motionDirection: 0,
  });

  useEffect(() => {
    if (!isActive) return;
    let count = 0;
    const loop = () => {
      const m = analyse();
      // Update React state at ~15fps for text displays
      if (count++ % 4 === 0) {
        setLiveMetrics({
          motionDetected: m.motionDetected,
          vadActive: m.vadActive,
          dopplerTotal: m.dopplerTotal,
          voiceEnergy: m.voiceEnergy,
          voiceEntropy: m.voiceEntropy,
          coherentProduct: m.coherentProduct,
          motionDirection: m.motionDirection,
        });
      }
      analysisRef.current = requestAnimationFrame(loop);
    };
    analysisRef.current = requestAnimationFrame(loop);
    return () => {
      if (analysisRef.current) cancelAnimationFrame(analysisRef.current);
    };
  }, [isActive, analyse]);

  // Metric getter functions for gauges (read from ref, no re-render)
  const getMotion = useCallback(() => {
    const m = metricsRef.current;
    return Math.max(0, Math.min(1, (m.dopplerTotal + 80) / 30));
  }, [metricsRef]);
  const getVoice = useCallback(() => {
    const m = metricsRef.current;
    return Math.max(0, Math.min(1, (m.voiceEnergy + 70) / 30));
  }, [metricsRef]);
  const getCoherent = useCallback(() => {
    return Math.max(0, Math.min(1, metricsRef.current.coherentProduct));
  }, [metricsRef]);

  // ----- IDLE / REQUEST STATE -----
  if (!isActive) {
    return (
      <Section className="space-y-5">
        <FadeIn>
          <Card className="mx-auto max-w-2xl text-center">
            <div className="mb-4 flex justify-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-full border border-accent/30 bg-accent/10">
                <Mic size={28} className="text-accent" />
              </div>
            </div>
            <h2 className="gradient-title mb-3 text-xl font-bold">
              Live Acoustic Sensing Demo
            </h2>
            <p className="mx-auto mb-5 max-w-lg text-xs leading-relaxed text-slate-400">
              This demo uses your computer's <strong className="text-mmwave">microphone as an acoustic radar</strong> and{' '}
              <strong className="text-audio">voice detector</strong> — directly mirroring the Wavoice paper's
              two sensing modalities. An ultrasonic tone emitted through your speakers detects motion via Doppler
              shift, while audio analysis identifies voice activity.
            </p>

            <div className="mb-6 grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div className="rounded-lg border border-mmwave/20 bg-mmwave/5 px-3 py-3">
                <Radio size={16} className="mx-auto mb-1 text-mmwave" />
                <div className="text-[11px] font-bold text-mmwave">Acoustic Sonar</div>
                <div className="text-[10px] text-slate-500">19 kHz tone → Doppler detection</div>
                <div className="mt-1 text-[9px] text-slate-600">Analogous to mmWave radar</div>
              </div>
              <div className="rounded-lg border border-audio/20 bg-audio/5 px-3 py-3">
                <Mic size={16} className="mx-auto mb-1 text-audio" />
                <div className="text-[11px] font-bold text-audio">Voice Detection</div>
                <div className="text-[10px] text-slate-500">Spectral energy + entropy</div>
                <div className="mt-1 text-[9px] text-slate-600">Paper's VAD pipeline</div>
              </div>
              <div className="rounded-lg border border-fusion/20 bg-fusion/5 px-3 py-3">
                <Zap size={16} className="mx-auto mb-1 text-fusion" />
                <div className="text-[11px] font-bold text-fusion">Signal Fusion</div>
                <div className="text-[10px] text-slate-500">Coherent demodulation</div>
                <div className="mt-1 text-[9px] text-slate-600">Motion × Voice product</div>
              </div>
            </div>

            {status === 'error' && (
              <div className="mb-4 flex items-center justify-center gap-2 rounded-md border border-rose-500/30 bg-rose-500/10 px-4 py-2 text-xs text-rose-400">
                <AlertTriangle size={14} />
                {errorMsg || 'Microphone access denied. Please enable microphone permissions.'}
              </div>
            )}

            <motion.button
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              onClick={start}
              disabled={status === 'requesting'}
              className="inline-flex items-center gap-2 rounded-lg border border-accent px-8 py-3 text-sm font-bold text-accent transition-colors hover:bg-accent/10 disabled:opacity-50"
            >
              {status === 'requesting' ? (
                <>
                  <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1, ease: 'linear' }}>
                    <Activity size={16} />
                  </motion.div>
                  Requesting Microphone...
                </>
              ) : (
                <>
                  <Mic size={16} />
                  Enable Microphone & Start
                </>
              )}
            </motion.button>

            <p className="mt-4 text-[10px] text-slate-600">
              Requires microphone permission · Audio is processed locally, never transmitted ·{' '}
              Echo cancellation is disabled for sonar to function
            </p>
          </Card>
        </FadeIn>

        {/* Concept explanation */}
        <FadeIn>
          <Card>
            <CardTitle>How It Works: Acoustic Sonar = Software-Defined Radar</CardTitle>
            <div className="grid gap-5 lg:grid-cols-2">
              <div>
                <h4 className="mb-2 text-xs font-bold text-mmwave">Doppler Motion Detection</h4>
                <p className="text-[11px] leading-relaxed text-slate-400">
                  A continuous tone at ~19 kHz is emitted through your speakers (just above most adults'
                  hearing range). The microphone captures reflections off nearby objects. When objects move,
                  the reflected frequency shifts — exactly like FMCW radar. We detect this via FFT analysis
                  of bins surrounding the carrier frequency. Energy in neighboring bins = Doppler shift = motion.
                </p>
                <div className="mt-3 rounded-md border border-brand-border px-3 py-2 text-[10px] text-slate-500">
                  <strong className="text-mmwave">Doppler shift:</strong>{' '}
                  f<sub>d</sub> = 2vf<sub>c</sub>/c ≈ 110 Hz for hand wave at 1 m/s with 19 kHz carrier
                </div>
              </div>
              <div>
                <h4 className="mb-2 text-xs font-bold text-audio">Voice Activity Detection</h4>
                <p className="text-[11px] leading-relaxed text-slate-400">
                  Simultaneously, we analyze the microphone's 85–4000 Hz voice band. Spectral energy
                  (average dB in the voice range) and spectral entropy (uniformity of the frequency
                  distribution) distinguish speech from ambient noise — matching the paper's 0.835
                  entropy threshold for coherent demodulation.
                </p>
                <div className="mt-3 rounded-md border border-brand-border px-3 py-2 text-[10px] text-slate-500">
                  <strong className="text-audio">VAD rule:</strong>{' '}
                  energy {'>'} −55 dB AND entropy {'<'} 0.82 → speech detected
                </div>
              </div>
            </div>
          </Card>
        </FadeIn>

        {/* WiFi sensing concept */}
        <FadeIn>
          <Card>
            <div className="flex items-center gap-2 mb-3">
              <Wifi size={16} className="text-accent" />
              <CardTitle className="mb-0">WiFi Sensing: The Concept</CardTitle>
            </div>
            <p className="text-[11px] leading-relaxed text-slate-400 mb-3">
              WiFi Channel State Information (CSI) is another powerful modality for contactless sensing.
              Like mmWave radar, WiFi signals reflect off the human body and encode movement in their
              amplitude and phase fluctuations. Research systems like{' '}
              <strong className="text-accent">WiSpeech</strong>,{' '}
              <strong className="text-accent">WiHear</strong>, and{' '}
              <strong className="text-accent">WiFi-based gesture recognition</strong>{' '}
              extract vocal-fold vibrations from CSI subcarrier patterns.
            </p>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 text-[11px]">
              <div className="rounded border border-brand-border p-3">
                <div className="font-bold text-accent mb-1">Why it works</div>
                <div className="text-slate-500">WiFi at 5 GHz has ~6 cm wavelength — sensitive to sub-centimeter body displacements from speech</div>
              </div>
              <div className="rounded border border-brand-border p-3">
                <div className="font-bold text-accent mb-1">Browser limitation</div>
                <div className="text-slate-500">CSI extraction requires firmware-level access (Intel 5300/Atheros NIC). No browser API exists yet</div>
              </div>
              <div className="rounded border border-brand-border p-3">
                <div className="font-bold text-accent mb-1">Our approach</div>
                <div className="text-slate-500">Acoustic sonar at 19 kHz provides an identical Doppler sensing principle using just speakers + mic</div>
              </div>
            </div>
          </Card>
        </FadeIn>
      </Section>
    );
  }

  // ----- ACTIVE STATE -----
  return (
    <Section className="space-y-5">
      {/* Control bar */}
      <FadeIn>
        <Card className="!p-4">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <StatusBadge active={true} label="MIC LIVE" color="#00e5ff" />
              <StatusBadge active={sonarEnabled} label="SONAR" color="#ff6b35" />
              <StatusBadge active={liveMetrics.motionDetected} label="MOTION" color="#ff6b35" />
              <StatusBadge active={liveMetrics.vadActive} label="VOICE" color="#7c4dff" />
              <StatusBadge
                active={liveMetrics.motionDetected && liveMetrics.vadActive}
                label="FUSED"
                color="#00e676"
              />
            </div>
            <div className="flex items-center gap-2">
              <motion.button
                whileTap={{ scale: 0.95 }}
                onClick={toggleSonar}
                className="flex items-center gap-1.5 rounded-md border px-3 py-1.5 text-[11px] font-semibold transition-colors"
                style={{
                  borderColor: sonarEnabled ? '#ff6b35' : '#1e293b',
                  color: sonarEnabled ? '#ff6b35' : '#64748b',
                  background: sonarEnabled ? 'rgba(255,107,53,0.1)' : 'transparent',
                }}
              >
                {sonarEnabled ? <Volume2 size={12} /> : <VolumeX size={12} />}
                {sonarEnabled ? 'Sonar ON' : 'Sonar OFF'}
              </motion.button>
              <motion.button
                whileTap={{ scale: 0.95 }}
                onClick={stop}
                className="flex items-center gap-1.5 rounded-md border border-rose-500/30 px-3 py-1.5 text-[11px] font-semibold text-rose-400 transition-colors hover:bg-rose-500/10"
              >
                <MicOff size={12} />
                Stop
              </motion.button>
            </div>
          </div>
        </Card>
      </FadeIn>

      {/* Main visualization grid */}
      <FadeIn className="grid gap-5 lg:grid-cols-3">
        {/* Doppler radar */}
        <Card className="flex flex-col items-center justify-center">
          <CardTitle>Doppler Radar</CardTitle>
          <DopplerRadar metricsRef={metricsRef} size={210} />
          <div className="mt-3 flex gap-4 text-[10px]">
            <span>
              <span className="text-slate-500">Energy: </span>
              <span className="font-bold text-mmwave">
                {liveMetrics.dopplerTotal.toFixed(1)} dB
              </span>
            </span>
            <span>
              <span className="text-slate-500">Dir: </span>
              <span className="font-bold text-accent">
                {liveMetrics.motionDirection > 0 ? '→ Approach' : liveMetrics.motionDirection < 0 ? '← Recede' : '— None'}
              </span>
            </span>
          </div>
        </Card>

        {/* Gauges */}
        <Card>
          <CardTitle>Sensor Metrics</CardTitle>
          <div className="flex flex-wrap items-start justify-around gap-2">
            <MetricGauge
              label="Motion"
              getValue={getMotion}
              color="#ff6b35"
              sublabel="Doppler energy"
              size={110}
            />
            <MetricGauge
              label="Voice"
              getValue={getVoice}
              color="#7c4dff"
              sublabel="Spectral energy"
              size={110}
            />
            <MetricGauge
              label="Fusion"
              getValue={getCoherent}
              color="#00e676"
              sublabel="Coherent product"
              size={110}
            />
          </div>
          <div className="mt-3 grid grid-cols-2 gap-x-4 gap-y-1 text-[10px]">
            <div className="flex justify-between">
              <span className="text-slate-500">Voice Energy</span>
              <span className="font-bold text-audio">{liveMetrics.voiceEnergy.toFixed(1)} dB</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Entropy</span>
              <span className="font-bold text-accent">{liveMetrics.voiceEntropy.toFixed(3)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Doppler dB</span>
              <span className="font-bold text-mmwave">{liveMetrics.dopplerTotal.toFixed(1)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Coherent Σ</span>
              <span className="font-bold text-fusion">{liveMetrics.coherentProduct.toFixed(3)}</span>
            </div>
          </div>
        </Card>

        {/* Quick guide */}
        <Card>
          <CardTitle>Try These</CardTitle>
          <div className="space-y-3 text-[11px]">
            <div className="rounded-md border border-mmwave/20 bg-mmwave/5 px-3 py-2">
              <div className="mb-1 font-bold text-mmwave">1. Enable Sonar → Wave your hand</div>
              <div className="text-slate-500">
                Turn on sonar, then move your hand in front of the laptop. Watch the Doppler radar
                light up and the motion channel spike.
              </div>
            </div>
            <div className="rounded-md border border-audio/20 bg-audio/5 px-3 py-2">
              <div className="mb-1 font-bold text-audio">2. Speak into the mic</div>
              <div className="text-slate-500">
                Say a sentence — the voice channel should spike while entropy drops below threshold.
                This is real VAD using the paper's spectral entropy approach.
              </div>
            </div>
            <div className="rounded-md border border-fusion/20 bg-fusion/5 px-3 py-2">
              <div className="mb-1 font-bold text-fusion">3. Speak + move → Fusion</div>
              <div className="text-slate-500">
                With sonar on, speak while moving your face closer/farther. The fusion channel
                peaks when both signals correlate — coherent demodulation in action.
              </div>
            </div>
            <div className="rounded-md border border-brand-border px-3 py-2">
              <div className="mb-1 font-bold text-accent">4. Range test</div>
              <div className="text-slate-500">
                Walk across the room while moving — the acoustic sonar detects motion up to ~2–3 m
                (vs. Wavoice's 10 m with mmWave). Try different carrier frequencies below.
              </div>
            </div>
          </div>
        </Card>
      </FadeIn>

      {/* Waveform + spectrogram */}
      <FadeIn>
        <Card>
          <div className="mb-3 flex items-center justify-between">
            <CardTitle className="mb-0">Microphone Waveform</CardTitle>
            <Tag color="#00e5ff">TIME DOMAIN</Tag>
          </div>
          <LiveScope
            timeDomainRef={timeDomainRef}
            analyserRef={analyserRef}
            height={80}
            color="#00e5ff"
          />
        </Card>
      </FadeIn>

      <FadeIn className="grid gap-5 lg:grid-cols-2">
        <Card>
          <div className="mb-3 flex items-center justify-between">
            <CardTitle className="mb-0">Full Spectrogram</CardTitle>
            <Tag color="#ff6b35">0 – 24 kHz</Tag>
          </div>
          <Spectrogram
            freqDataRef={freqDataRef}
            analyserRef={analyserRef}
            carrierBin={metricsRef.current.carrierBin}
            width={500}
            height={180}
            mode="full"
          />
          <p className="mt-2 text-[10px] text-slate-500">
            {sonarEnabled
              ? 'Bright horizontal line near top = sonar carrier. Doppler shifts appear as energy spread around it.'
              : 'Enable sonar to see the carrier tone as a bright line near the top of the spectrum.'}
          </p>
        </Card>

        <Card>
          <div className="mb-3 flex items-center justify-between">
            <CardTitle className="mb-0">Doppler Zoom</CardTitle>
            <Tag color="#ff6b35">±{sonarEnabled ? '430' : '—'} Hz around carrier</Tag>
          </div>
          <Spectrogram
            freqDataRef={freqDataRef}
            analyserRef={analyserRef}
            carrierBin={metricsRef.current.carrierBin}
            width={500}
            height={180}
            mode="doppler"
          />
          <p className="mt-2 text-[10px] text-slate-500">
            {sonarEnabled
              ? 'Zoomed view centered on carrier. Motion appears as bright streaks above and below the center line. Approaching motion → above, receding → below.'
              : 'Enable sonar to see Doppler shifts around the carrier frequency.'}
          </p>
        </Card>
      </FadeIn>

      {/* Timeline */}
      <FadeIn>
        <Card>
          <div className="mb-3 flex items-center justify-between">
            <CardTitle className="mb-0">Signal Timeline</CardTitle>
            <div className="flex gap-3">
              <Tag color="#ff6b35">MOTION</Tag>
              <Tag color="#7c4dff">VOICE</Tag>
              <Tag color="#00e676">FUSED</Tag>
            </div>
          </div>
          <MotionTimeline metricsRef={metricsRef} height={150} />
          <p className="mt-2 text-[10px] text-slate-500">
            Three-channel strip chart: motion (Doppler), voice (spectral energy), and their
            coherent demodulation product. Shaded regions indicate threshold crossings.
          </p>
        </Card>
      </FadeIn>

      {/* Advanced controls */}
      <FadeIn>
        <Card>
          <button
            onClick={() => setShowAdvanced(!showAdvanced)}
            className="flex w-full items-center justify-between text-left"
          >
            <CardTitle className="mb-0">Advanced Controls</CardTitle>
            <motion.div animate={{ rotate: showAdvanced ? 90 : 0 }}>
              <ChevronRight size={16} className="text-slate-500" />
            </motion.div>
          </button>

          <AnimatePresence>
            {showAdvanced && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                className="overflow-hidden"
              >
                <div className="mt-4 grid gap-5 lg:grid-cols-2">
                  {/* Carrier frequency */}
                  <div>
                    <div className="mb-2 flex items-center justify-between text-[11px]">
                      <span className="text-slate-400">Carrier Frequency</span>
                      <span className="font-bold text-mmwave">{carrierFreq.toLocaleString()} Hz</span>
                    </div>
                    <input
                      type="range"
                      min={16000}
                      max={22000}
                      step={100}
                      value={carrierFreq}
                      onChange={(e) => setCarrierFreq(Number(e.target.value))}
                      className="w-full"
                    />
                    <div className="mt-1 flex justify-between text-[9px] text-slate-600">
                      <span>16 kHz (audible)</span>
                      <span>19 kHz (default)</span>
                      <span>22 kHz (silent)</span>
                    </div>
                    <p className="mt-2 text-[10px] text-slate-500">
                      Higher frequencies are less audible but have shorter range. Lower frequencies
                      have better range but may be annoyingly audible. 18–20 kHz is the sweet spot.
                    </p>
                  </div>

                  {/* Sonar volume */}
                  <div>
                    <div className="mb-2 flex items-center justify-between text-[11px]">
                      <span className="text-slate-400">Sonar Volume</span>
                      <span className="font-bold text-mmwave">{(sonarGain * 100).toFixed(0)}%</span>
                    </div>
                    <input
                      type="range"
                      min={0.005}
                      max={0.15}
                      step={0.005}
                      value={sonarGain}
                      onChange={(e) => setSonarGain(Number(e.target.value))}
                      className="w-full"
                    />
                    <div className="mt-1 flex justify-between text-[9px] text-slate-600">
                      <span>Whisper</span>
                      <span>Default (3%)</span>
                      <span>Loud (15%)</span>
                    </div>
                    <p className="mt-2 text-[10px] text-slate-500">
                      Higher volume = stronger reflections = better detection range, but may be
                      faintly audible. Keep low in quiet environments.
                    </p>
                  </div>
                </div>

                {/* Technical readout */}
                <div className="mt-4 rounded-md border border-brand-border bg-brand-bg p-3">
                  <h4 className="mb-2 text-[11px] font-bold text-slate-300">Technical Readout</h4>
                  <div className="grid grid-cols-2 gap-x-6 gap-y-1 text-[10px] sm:grid-cols-3">
                    <div className="flex justify-between">
                      <span className="text-slate-500">Sample Rate</span>
                      <span className="font-mono text-accent">{metricsRef.current.sampleRate} Hz</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500">FFT Size</span>
                      <span className="font-mono text-accent">4096</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500">Bin Resolution</span>
                      <span className="font-mono text-accent">{metricsRef.current.binHz.toFixed(1)} Hz</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500">Carrier Bin</span>
                      <span className="font-mono text-accent">#{metricsRef.current.carrierBin}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500">Doppler Band</span>
                      <span className="font-mono text-accent">±20 bins</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500">Max Doppler</span>
                      <span className="font-mono text-accent">
                        ±{(20 * metricsRef.current.binHz).toFixed(0)} Hz
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500">Voice Band</span>
                      <span className="font-mono text-accent">85 – 4000 Hz</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500">Entropy Thresh</span>
                      <span className="font-mono text-accent">0.82</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500">Motion Thresh</span>
                      <span className="font-mono text-accent">−65 dB</span>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </Card>
      </FadeIn>

      {/* Paper connection */}
      <FadeIn>
        <Card>
          <CardTitle>
            <ShieldCheck size={14} className="mr-1.5 inline text-fusion" />
            How This Maps to the Wavoice Paper
          </CardTitle>
          <div className="overflow-x-auto">
            <table className="w-full text-[11px]">
              <thead>
                <tr className="border-b border-brand-border text-left text-slate-500">
                  <th className="py-2 pr-4 font-semibold">Paper (mmWave + Audio)</th>
                  <th className="py-2 pr-4 font-semibold">This Demo (Acoustic Sonar + Audio)</th>
                  <th className="py-2 font-semibold">Principle</th>
                </tr>
              </thead>
              <tbody className="text-slate-400">
                <tr className="border-b border-brand-border/50">
                  <td className="py-2 pr-4">77 GHz FMCW Radar</td>
                  <td className="py-2 pr-4 text-mmwave">19 kHz acoustic tone</td>
                  <td className="py-2">Emit carrier → detect Doppler from reflections</td>
                </tr>
                <tr className="border-b border-brand-border/50">
                  <td className="py-2 pr-4">Phase difference Δφ(t)</td>
                  <td className="py-2 pr-4 text-mmwave">FFT bin energy around carrier</td>
                  <td className="py-2">Frequency shift encodes velocity</td>
                </tr>
                <tr className="border-b border-brand-border/50">
                  <td className="py-2 pr-4">Microphone v(t)</td>
                  <td className="py-2 pr-4 text-audio">Same microphone v(t)</td>
                  <td className="py-2">Voice-band spectral analysis</td>
                </tr>
                <tr className="border-b border-brand-border/50">
                  <td className="py-2 pr-4">Coherent demodulation</td>
                  <td className="py-2 pr-4 text-fusion">Motion × Voice product</td>
                  <td className="py-2">Cross-modal correlation → speech indicator</td>
                </tr>
                <tr className="border-b border-brand-border/50">
                  <td className="py-2 pr-4">Spectral entropy VAD</td>
                  <td className="py-2 pr-4 text-audio">Spectral entropy VAD</td>
                  <td className="py-2">Identical algorithm (threshold 0.82–0.835)</td>
                </tr>
                <tr>
                  <td className="py-2 pr-4">10 m range</td>
                  <td className="py-2 pr-4 text-slate-500">~2–3 m range</td>
                  <td className="py-2">Sound attenuates faster than RF</td>
                </tr>
              </tbody>
            </table>
          </div>
        </Card>
      </FadeIn>
    </Section>
  );
}
