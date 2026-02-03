import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { BarChart3, ArrowRightLeft } from 'lucide-react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend,
  ResponsiveContainer, RadarChart, PolarGrid, PolarAngleAxis,
  PolarRadiusAxis, Radar,
} from 'recharts';
import { Card, CardTitle, Tag, Section, FadeIn } from '@/components';
import {
  NOISE_TYPES, MASKS, NOISE_RESULTS, MASK_RESULTS,
  ABLATION_DATA, ENVIRONMENT_DATA, BODY_MOTION_DATA,
} from '@/data/constants';
import { COLOR_MAP } from '@/lib/utils';

const ChartTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-md border border-brand-border bg-brand-card/95 px-3 py-2 text-xs shadow-xl backdrop-blur">
      <p className="mb-1 font-semibold text-slate-200">{label}</p>
      {payload.map((p) => (
        <p key={p.name} style={{ color: p.color }}>
          {p.name}: {p.value}%
        </p>
      ))}
    </div>
  );
};

export default function Results() {
  const [metric, setMetric] = useState('wer'); // 'cer' | 'wer'
  const [testType, setTestType] = useState('noise'); // 'noise' | 'mask'

  const labels = testType === 'noise' ? NOISE_TYPES : MASKS.map((m) => m.name);
  const ds2Data = testType === 'noise' ? NOISE_RESULTS.ds2 : MASK_RESULTS.ds2;
  const wavData = testType === 'noise' ? NOISE_RESULTS.wavoice : MASK_RESULTS.wavoice;

  const chartData = labels.map((label, i) => ({
    name: label,
    DeepSpeech2: ds2Data[metric][i],
    Wavoice: wavData[metric][i],
  }));

  // Environment radar chart
  const envRadarData = ENVIRONMENT_DATA.map((e) => ({
    scene: e.scene,
    CER: e.cer,
    WER: e.wer,
  }));

  // Ablation horizontal bar data
  const ablationKey = testType === 'noise' ? `noise${metric.toUpperCase()}` : `mask${metric.toUpperCase()}`;

  return (
    <Section className="space-y-5">
      {/* Comparison chart */}
      <FadeIn>
        <Card>
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <BarChart3 size={16} className="text-accent" />
              <CardTitle className="mb-0">
                {testType === 'noise' ? 'Noise Resistance' : 'Mask Penetration'} ({metric.toUpperCase()})
              </CardTitle>
            </div>
            <div className="flex gap-2">
              <motion.button
                whileTap={{ scale: 0.95 }}
                onClick={() => setTestType(testType === 'noise' ? 'mask' : 'noise')}
                className="flex items-center gap-1.5 rounded-md border border-brand-border bg-brand-card px-3 py-1.5 text-[11px] font-medium text-slate-300 transition-colors hover:border-accent/40 hover:text-accent"
              >
                <ArrowRightLeft size={12} />
                {testType === 'noise' ? 'Show Masks' : 'Show Noise'}
              </motion.button>
              {['cer', 'wer'].map((m) => (
                <button
                  key={m}
                  onClick={() => setMetric(m)}
                  className="rounded-md border px-3 py-1.5 text-[11px] font-bold tracking-wider transition-colors"
                  style={{
                    borderColor: metric === m ? '#00e5ff' : '#1e293b',
                    color: metric === m ? '#00e5ff' : '#94a3b8',
                    background: metric === m ? 'rgba(0,229,255,0.08)' : 'transparent',
                  }}
                >
                  {m.toUpperCase()}
                </button>
              ))}
            </div>
          </div>

          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={chartData} barGap={4}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
              <XAxis
                dataKey="name"
                tick={{ fill: '#94a3b8', fontSize: 11, fontFamily: 'JetBrains Mono' }}
                axisLine={{ stroke: '#1e293b' }}
              />
              <YAxis
                tick={{ fill: '#94a3b8', fontSize: 11, fontFamily: 'JetBrains Mono' }}
                axisLine={{ stroke: '#1e293b' }}
                label={{ value: `${metric.toUpperCase()} (%)`, angle: -90, position: 'insideLeft', fill: '#64748b', fontSize: 11 }}
              />
              <Tooltip content={<ChartTooltip />} cursor={{ fill: 'rgba(255,255,255,0.03)' }} />
              <Legend
                wrapperStyle={{ fontSize: 11, fontFamily: 'JetBrains Mono' }}
                iconType="square"
              />
              <Bar dataKey="DeepSpeech2" fill="#ef4444" radius={[4, 4, 0, 0]} maxBarSize={40} />
              <Bar dataKey="Wavoice" fill="#00e5ff" radius={[4, 4, 0, 0]} maxBarSize={40} />
            </BarChart>
          </ResponsiveContainer>

          <p className="mt-3 text-center text-[11px] italic text-slate-500">
            Wavoice consistently outperforms DeepSpeech2 by an order of magnitude across all conditions.
          </p>
        </Card>
      </FadeIn>

      <FadeIn className="grid gap-5 lg:grid-cols-2">
        {/* Ablation study */}
        <Card>
          <CardTitle>Ablation Study — {testType === 'noise' ? 'Noise' : 'Mask'} {metric.toUpperCase()}</CardTitle>
          <div className="space-y-2.5">
            {ABLATION_DATA.map((row) => {
              const val = row[ablationKey];
              const maxVal = ABLATION_DATA[ABLATION_DATA.length - 1][ablationKey];
              const pct = Math.min((val / maxVal) * 100, 100);
              const hex = COLOR_MAP[row.color]?.hex ?? '#94a3b8';

              return (
                <div key={row.method}>
                  <div className="mb-1 flex items-center justify-between text-[11px]">
                    <span className="text-slate-400">{row.method}</span>
                    <span className="font-bold" style={{ color: hex }}>{val}%</span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-brand-border">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${pct}%` }}
                      transition={{ duration: 0.8, ease: 'easeOut' }}
                      className="h-full rounded-full"
                      style={{ background: hex }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </Card>

        {/* Environment radar */}
        <Card>
          <CardTitle>Environmental Robustness</CardTitle>
          <ResponsiveContainer width="100%" height={260}>
            <RadarChart data={envRadarData} outerRadius="70%">
              <PolarGrid stroke="#1e293b" />
              <PolarAngleAxis
                dataKey="scene"
                tick={{ fill: '#94a3b8', fontSize: 10, fontFamily: 'JetBrains Mono' }}
              />
              <PolarRadiusAxis tick={{ fill: '#475569', fontSize: 9 }} axisLine={false} />
              <Radar name="CER" dataKey="CER" stroke="#00e5ff" fill="#00e5ff" fillOpacity={0.15} strokeWidth={2} />
              <Radar name="WER" dataKey="WER" stroke="#7c4dff" fill="#7c4dff" fillOpacity={0.1} strokeWidth={2} />
              <Legend wrapperStyle={{ fontSize: 11, fontFamily: 'JetBrains Mono' }} />
            </RadarChart>
          </ResponsiveContainer>
          <p className="mt-1 text-center text-[10px] text-slate-500">
            All scenes stay below 2% CER and 4% WER.
          </p>
        </Card>
      </FadeIn>

      {/* Body motion + environment list */}
      <FadeIn className="grid gap-5 lg:grid-cols-2">
        <Card>
          <CardTitle>Body Motion Robustness</CardTitle>
          <div className="space-y-3">
            {BODY_MOTION_DATA.map((bm) => (
              <div
                key={bm.motion}
                className="flex items-center justify-between rounded-md border border-brand-border px-4 py-3 transition-colors hover:border-accent/20"
              >
                <span className="text-xs font-semibold text-slate-200">{bm.motion}</span>
                <div className="flex gap-4">
                  <span className="text-[11px]">
                    <span className="text-slate-500">CER </span>
                    <span className="font-bold text-accent">{bm.cer}%</span>
                  </span>
                  <span className="text-[11px]">
                    <span className="text-slate-500">WER </span>
                    <span className="font-bold text-audio">{bm.wer}%</span>
                  </span>
                </div>
              </div>
            ))}
          </div>
          <p className="mt-3 text-[10px] text-slate-500 italic">
            Audio signals compensate for mmWave motion interference through the cross-modal recalibration module.
          </p>
        </Card>

        <Card>
          <CardTitle>Real-World Environments</CardTitle>
          <div className="space-y-2">
            {ENVIRONMENT_DATA.map((env) => (
              <div
                key={env.scene}
                className="flex items-center gap-3 rounded-md border border-brand-border px-4 py-3 transition-colors hover:border-accent/20"
              >
                <span className="text-xl">{env.icon}</span>
                <div className="flex-1">
                  <div className="text-xs font-bold text-slate-100">{env.scene}</div>
                  <div className="text-[10px] text-slate-500">{env.description}</div>
                </div>
                <div className="text-right">
                  <div className="text-xs font-bold text-accent">{env.cer}%</div>
                  <div className="text-[10px] text-slate-500">CER</div>
                </div>
              </div>
            ))}
          </div>
          <div className="mt-3 rounded-md border border-fusion/30 bg-fusion/5 px-3 py-2">
            <span className="text-[11px] font-semibold text-fusion">
              ✓ In-vehicle achieves 0.32% CER during 20-min drives with music playing
            </span>
          </div>
        </Card>
      </FadeIn>
    </Section>
  );
}
