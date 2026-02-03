import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Play, Square, Volume2, VolumeX, Check, X } from 'lucide-react';
import {
  Card, CardTitle, Tag, Section, FadeIn, WaveformVisualizer,
} from '@/components';
import { SNR_DATA } from '@/data/constants';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine } from 'recharts';

const strengths = {
  mmwave: {
    title: 'mmWave Radar (77 GHz)',
    color: '#ff6b35',
    pros: ['Noise-resistant vocal sensing', 'Penetrates face masks & scarves', 'Remote vibration detection (≤10 m)', 'Non-contact, non-line-of-sight'],
    cons: ['Sensitive to body motion', 'Multipath interference at distance', 'Coarse-grained perception', 'Radar wobble in vehicles'],
  },
  audio: {
    title: 'Microphone Audio',
    color: '#7c4dff',
    pros: ['Rich fine-grained acoustic features', 'Motion-robust capture', 'Omnidirectional coverage', 'Very low cost (~$0.10)'],
    cons: ['Severely degraded by ambient noise', 'Attenuated by face masks', 'Low SNR at long distance', 'Susceptible to cocktail party effect'],
  },
};

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded border border-brand-border bg-brand-card px-3 py-2 text-xs shadow-lg">
      <p className="mb-1 font-semibold text-slate-200">SNR: {label} dB</p>
      <p className="text-accent">CER: {payload[0].value}%</p>
    </div>
  );
};

export default function SignalFusion() {
  const [speaking, setSpeaking] = useState(false);
  const [noiseLevel, setNoiseLevel] = useState(3);

  return (
    <Section className="space-y-5">
      {/* Live waveform */}
      <FadeIn>
        <Card>
          <div className="mb-4 flex items-center justify-between">
            <CardTitle className="mb-0">Live Signal Simulation</CardTitle>
            <motion.button
              whileTap={{ scale: 0.95 }}
              onClick={() => setSpeaking(!speaking)}
              className="flex items-center gap-2 rounded-md border px-4 py-2 text-xs font-semibold transition-colors"
              style={{
                borderColor: speaking ? '#ef4444' : '#00e5ff',
                color: speaking ? '#ef4444' : '#00e5ff',
                background: speaking ? 'rgba(239,68,68,0.1)' : 'rgba(0,229,255,0.1)',
              }}
            >
              {speaking ? <Square size={14} /> : <Play size={14} />}
              {speaking ? 'Stop Speaking' : 'Start Speaking'}
            </motion.button>
          </div>

          <WaveformVisualizer isActive={speaking} noiseLevel={noiseLevel} />

          <div className="mt-5">
            <div className="mb-2 flex items-center justify-between text-[11px] text-slate-400">
              <span className="flex items-center gap-1.5">
                {noiseLevel < 3 ? <Volume2 size={12} /> : <VolumeX size={12} />}
                Noise Level
              </span>
              <span className="font-bold text-accent">{noiseLevel} / 10</span>
            </div>
            <input
              type="range"
              min={0}
              max={10}
              step={1}
              value={noiseLevel}
              onChange={(e) => setNoiseLevel(Number(e.target.value))}
              className="w-full"
            />
            <div className="mt-1 flex justify-between text-[10px] text-slate-500">
              <span>Clean studio</span>
              <span>Busy roadside</span>
              <span>Extreme noise</span>
            </div>
          </div>

          <p className="mt-4 text-xs leading-relaxed text-slate-500">
            Toggle speaking and drag the noise slider to observe how{' '}
            <span className="font-semibold text-mmwave">mmWave</span> stays clean while{' '}
            <span className="font-semibold text-audio">audio</span> degrades. The{' '}
            <span className="font-semibold text-fusion">fused signal</span> retains the best of both.
          </p>
        </Card>
      </FadeIn>

      {/* Modality comparison */}
      <FadeIn className="grid gap-5 lg:grid-cols-2">
        {Object.values(strengths).map((mod) => (
          <Card key={mod.title}>
            <CardTitle className="mb-3" style={{ color: mod.color }}>{mod.title}</CardTitle>
            <div className="space-y-1.5 text-xs leading-relaxed text-slate-400">
              {mod.pros.map((p) => (
                <div key={p} className="flex items-start gap-2">
                  <Check size={13} className="mt-0.5 shrink-0 text-fusion" />
                  <span>{p}</span>
                </div>
              ))}
              {mod.cons.map((c) => (
                <div key={c} className="flex items-start gap-2">
                  <X size={13} className="mt-0.5 shrink-0 text-rose-500" />
                  <span>{c}</span>
                </div>
              ))}
            </div>
          </Card>
        ))}
      </FadeIn>

      {/* SNR vs CER chart */}
      <FadeIn>
        <Card>
          <CardTitle>CER vs. Audio SNR</CardTitle>
          <p className="mb-4 text-xs text-slate-500">
            Wavoice maintains CER below 1% for SNR above −10 dB. Even at −20 dB, it stays under 4%
            as the system gracefully falls back to mmWave-only sensing.
          </p>
          <ResponsiveContainer width="100%" height={260}>
            <LineChart data={SNR_DATA} margin={{ top: 10, right: 20, bottom: 10, left: 10 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
              <XAxis
                dataKey="snr"
                tick={{ fill: '#94a3b8', fontSize: 11, fontFamily: 'JetBrains Mono' }}
                label={{ value: 'SNR (dB)', position: 'insideBottom', offset: -4, fill: '#64748b', fontSize: 11 }}
              />
              <YAxis
                tick={{ fill: '#94a3b8', fontSize: 11, fontFamily: 'JetBrains Mono' }}
                label={{ value: 'CER (%)', angle: -90, position: 'insideLeft', fill: '#64748b', fontSize: 11 }}
              />
              <Tooltip content={<CustomTooltip />} />
              <ReferenceLine y={1} stroke="#00e67644" strokeDasharray="6 3" label={{ value: '1% CER', fill: '#00e676', fontSize: 10 }} />
              <Line
                type="monotone"
                dataKey="cer"
                stroke="#00e5ff"
                strokeWidth={2.5}
                dot={{ fill: '#00e5ff', r: 4, strokeWidth: 0 }}
                activeDot={{ r: 6, fill: '#00e5ff', stroke: '#0a0e17', strokeWidth: 2 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </Card>
      </FadeIn>
    </Section>
  );
}
