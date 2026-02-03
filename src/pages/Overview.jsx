import React from 'react';
import { motion } from 'framer-motion';
import { Radar, Mic, ShieldCheck, Zap } from 'lucide-react';
import {
  Card, CardTitle, Tag, StatBox, Section, FadeIn,
  RadarPulse, SineWave, AnimatedCounter,
} from '@/components';
import { RADAR_CONFIG } from '@/data/constants';

const features = [
  {
    icon: <Radar size={20} />,
    title: 'mmWave Sensing',
    desc: 'Detects vocal fold vibrations via 77 GHz FMCW radar — works through face masks and resists ambient noise.',
    color: '#ff6b35',
  },
  {
    icon: <Mic size={20} />,
    title: 'Audio Capture',
    desc: 'Single low-cost microphone provides rich acoustic features and compensates for radar motion interference.',
    color: '#7c4dff',
  },
  {
    icon: <ShieldCheck size={20} />,
    title: 'Multi-Modal Fusion',
    desc: 'Attention-based network with cross-modal recalibration and projection modules fuses complementary signals.',
    color: '#00e676',
  },
  {
    icon: <Zap size={20} />,
    title: 'Real-Time VAD',
    desc: 'Coherent demodulation enables 97% accurate voice detection in under 50 ms, even in extreme noise.',
    color: '#00e5ff',
  },
];

export default function Overview() {
  return (
    <Section className="space-y-5">
      {/* Hero row */}
      <FadeIn className="grid gap-5 lg:grid-cols-5">
        <Card className="lg:col-span-3">
          <CardTitle>System Concept</CardTitle>
          <p className="text-[13px] leading-relaxed text-slate-400">
            <strong className="text-mmwave">Wavoice</strong> is the first multi-modal speech recognition
            system that fuses{' '}
            <span className="font-semibold text-mmwave">millimeter-wave radar</span> and{' '}
            <span className="font-semibold text-audio">microphone audio</span> for noise-resistant ASR.
            The mmWave radar senses vocal fold vibrations remotely — even through masks — while audio
            compensates for motion interference. Together they achieve character error rates below 1% at 7 m.
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            <Tag color="#00e5ff">SenSys '21</Tag>
            <Tag color="#ff6b35">77 GHz FMCW</Tag>
            <Tag color="#7c4dff">Attention Fusion</Tag>
            <Tag color="#00e676">CER {'<'} 1%</Tag>
          </div>
        </Card>

        <Card className="flex items-center justify-center lg:col-span-2">
          <RadarPulse size={190} />
        </Card>
      </FadeIn>

      {/* Key stats */}
      <FadeIn className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <StatBox label="Char Error Rate" sublabel="at 7 m range" color="#00e5ff">
          <AnimatedCounter target={1} prefix="<" suffix="%" />
        </StatBox>
        <StatBox label="VAD Accuracy" sublabel="voice activity detection" color="#ff6b35">
          <AnimatedCounter target={97.12} suffix="%" />
        </StatBox>
        <StatBox label="Sensing Range" sublabel="120° field of view" color="#00e676">
          <AnimatedCounter target={10} suffix=" m" decimals={0} />
        </StatBox>
        <StatBox label="User Targeting" sublabel="multi-person EER" color="#7c4dff">
          <AnimatedCounter target={0.99} suffix="%" />
        </StatBox>
      </FadeIn>

      {/* Feature cards */}
      <FadeIn className="grid gap-4 sm:grid-cols-2">
        {features.map((f) => (
          <Card key={f.title} hover>
            <div className="mb-2 flex items-center gap-2">
              <span style={{ color: f.color }}>{f.icon}</span>
              <span className="text-sm font-bold" style={{ color: f.color }}>{f.title}</span>
            </div>
            <p className="text-xs leading-relaxed text-slate-400">{f.desc}</p>
          </Card>
        ))}
      </FadeIn>

      {/* Correlation visualisation */}
      <FadeIn>
        <Card>
          <CardTitle>Key Innovation: Frequency-Dependent Correlation</CardTitle>
          <p className="mb-5 text-xs leading-relaxed text-slate-400">
            Both audio signals <code className="text-audio">v(t)</code> and mmWave phase differences{' '}
            <code className="text-mmwave">Δφ(t)</code> originate from vocal fold displacement{' '}
            <code className="text-accent">x(t)</code>. Their shared frequency components enable coherent
            demodulation — multiplying the two signals produces a low-frequency peak that persists even
            when individual signals are corrupted by noise.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-4">
            <div className="text-center">
              <div className="mb-1 text-[11px] font-semibold text-audio">Audio v(t)</div>
              <SineWave color="#7c4dff" amplitude={18} frequency={3} speed={0.1} width={200} height={48} />
            </div>
            <span className="text-xl text-slate-500">×</span>
            <div className="text-center">
              <div className="mb-1 text-[11px] font-semibold text-mmwave">mmWave Δφ</div>
              <SineWave color="#ff6b35" amplitude={14} frequency={3} speed={0.12} width={200} height={48} />
            </div>
            <span className="text-xl text-slate-500">→</span>
            <div className="text-center">
              <div className="mb-1 text-[11px] font-semibold text-fusion">Low-Freq ℱ</div>
              <SineWave color="#00e676" amplitude={22} frequency={0.5} speed={0.025} width={200} height={48} />
            </div>
          </div>
        </Card>
      </FadeIn>

      {/* Radar configuration */}
      <FadeIn>
        <Card>
          <CardTitle>Hardware Configuration (IWR1642BOOST)</CardTitle>
          <div className="grid grid-cols-2 gap-x-8 gap-y-2 sm:grid-cols-3 lg:grid-cols-4">
            {Object.entries(RADAR_CONFIG).map(([key, val]) => (
              <div key={key} className="flex justify-between border-b border-brand-border py-1.5 text-xs">
                <span className="text-slate-500">
                  {key.replace(/([A-Z])/g, ' $1').replace(/^./, (s) => s.toUpperCase())}
                </span>
                <span className="font-semibold text-accent">{val}</span>
              </div>
            ))}
          </div>
        </Card>
      </FadeIn>
    </Section>
  );
}
