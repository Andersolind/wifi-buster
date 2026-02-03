import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown, Cpu, Target, Combine, BookOpen } from 'lucide-react';
import { Card, CardTitle, Tag, Section, FadeIn } from '@/components';
import { PIPELINE_STEPS } from '@/data/constants';
import { useCycleIndex } from '@/hooks';
import { COLOR_MAP } from '@/lib/utils';

const stepIcons = [
  <Cpu size={18} />,
  <Target size={18} />,
  <Combine size={18} />,
  <BookOpen size={18} />,
];

const archBlocks = [
  { label: 'Log-mel\nCoeffs', colorKey: 'accent' },
  { label: 'ResECA ×3', colorKey: 'mmwave' },
  { label: 'Recalibration\nModule', colorKey: 'audio' },
  { label: 'ResECA ×2', colorKey: 'mmwave' },
  { label: 'Projection\nModule', colorKey: 'fusion' },
  { label: 'LAS\nDecoder', colorKey: 'accent' },
];

export default function Pipeline() {
  const [activeStep, setActiveStep] = useCycleIndex(PIPELINE_STEPS.length, 5000);

  return (
    <Section className="space-y-5">
      {/* Pipeline steps */}
      <FadeIn>
        <Card>
          <div className="mb-4 flex items-center justify-between">
            <CardTitle className="mb-0">Processing Pipeline</CardTitle>
            <span className="text-[10px] text-slate-500">Auto-cycles every 5 s · Click to explore</span>
          </div>

          <div className="space-y-0">
            {PIPELINE_STEPS.map((step, i) => {
              const isActive = activeStep === i;
              const color = COLOR_MAP[step.colorKey].hex;

              return (
                <React.Fragment key={step.id}>
                  <motion.div
                    layout
                    onClick={() => setActiveStep(i)}
                    className="relative cursor-pointer overflow-hidden rounded-lg border p-4 transition-colors"
                    style={{
                      borderColor: isActive ? `${color}66` : '#1e293b',
                      background: isActive ? `${color}0a` : 'transparent',
                    }}
                  >
                    {/* Active indicator bar */}
                    <AnimatePresence>
                      {isActive && (
                        <motion.div
                          layoutId="pipeline-indicator"
                          className="absolute bottom-0 left-0 top-0 w-[3px]"
                          style={{ background: color, boxShadow: `0 0 10px ${color}` }}
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          exit={{ opacity: 0 }}
                        />
                      )}
                    </AnimatePresence>

                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <span
                          className="flex h-8 w-8 items-center justify-center rounded-md"
                          style={{ background: `${color}20`, color }}
                        >
                          {stepIcons[i]}
                        </span>
                        <span
                          className="text-sm font-bold"
                          style={{ color: isActive ? color : '#e2e8f0' }}
                        >
                          {step.title}
                        </span>
                      </div>
                      <Tag color={color}>{step.accuracy}</Tag>
                    </div>

                    <AnimatePresence>
                      {isActive && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.3 }}
                          className="overflow-hidden"
                        >
                          <p className="mt-3 pl-11 text-xs leading-relaxed text-slate-400">
                            {step.description}
                          </p>
                          <p className="mt-2 pl-11 text-[11px] leading-relaxed text-slate-500 italic">
                            {step.detail}
                          </p>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </motion.div>

                  {i < PIPELINE_STEPS.length - 1 && (
                    <div className="flex justify-center py-1 text-slate-600">
                      <ChevronDown size={16} />
                    </div>
                  )}
                </React.Fragment>
              );
            })}
          </div>
        </Card>
      </FadeIn>

      {/* Architecture diagram */}
      <FadeIn>
        <Card>
          <CardTitle>Fusion Network Architecture</CardTitle>
          <p className="mb-5 text-xs text-slate-500">
            Two parallel ResECA branches process mmWave and audio log-mel features. A Recalibration Module
            exchanges cross-modal attention at mid-level, then a Projection Module maps both into a joint space
            for the LAS decoder.
          </p>

          {/* Two-branch visual */}
          <div className="relative mx-auto max-w-2xl">
            {/* mmWave branch */}
            <div className="mb-2 text-center text-[10px] font-bold text-mmwave">mmWave Branch</div>
            <div className="flex items-center justify-center gap-2">
              {archBlocks.map((b, i) => {
                const c = COLOR_MAP[b.colorKey].hex;
                return (
                  <React.Fragment key={`top-${i}`}>
                    <motion.div
                      whileHover={{ scale: 1.08 }}
                      className="whitespace-pre-line rounded-md px-3 py-2.5 text-center text-[10px] font-semibold leading-tight"
                      style={{
                        background: `${c}15`,
                        border: `1px solid ${c}44`,
                        color: c,
                        minWidth: 80,
                      }}
                    >
                      {b.label}
                    </motion.div>
                    {i < archBlocks.length - 1 && (
                      <span className="text-xs text-slate-600">→</span>
                    )}
                  </React.Fragment>
                );
              })}
            </div>

            {/* Merge indicators */}
            <div className="my-3 flex justify-center gap-4">
              <Tag color="#7c4dff">Audio Branch (parallel)</Tag>
              <Tag color="#00e676">Cross-modal ↕</Tag>
            </div>

            {/* Audio branch */}
            <div className="flex items-center justify-center gap-2">
              {archBlocks.map((b, i) => {
                const c = COLOR_MAP[b.colorKey].hex;
                // Swap mmwave color for audio on branch display
                const displayColor = b.colorKey === 'mmwave' ? '#7c4dff' : c;
                return (
                  <React.Fragment key={`bot-${i}`}>
                    <motion.div
                      whileHover={{ scale: 1.08 }}
                      className="whitespace-pre-line rounded-md px-3 py-2.5 text-center text-[10px] font-semibold leading-tight"
                      style={{
                        background: `${displayColor}15`,
                        border: `1px solid ${displayColor}44`,
                        color: displayColor,
                        minWidth: 80,
                      }}
                    >
                      {b.label}
                    </motion.div>
                    {i < archBlocks.length - 1 && (
                      <span className="text-xs text-slate-600">→</span>
                    )}
                  </React.Fragment>
                );
              })}
            </div>
            <div className="mt-2 text-center text-[10px] font-bold text-audio">Audio Branch</div>
          </div>
        </Card>
      </FadeIn>

      {/* Module descriptions */}
      <FadeIn className="grid gap-4 lg:grid-cols-3">
        {[
          {
            title: 'ResECA Block',
            color: '#ff6b35',
            desc: 'Residual block + Efficient Channel Attention. GAP aggregates global context; 1D convolution generates channel attention weights; residual shortcut preserves gradient flow.',
          },
          {
            title: 'Recalibration Module',
            color: '#7c4dff',
            desc: 'Cross-modal attention exchange. Each branch\'s channel attention recalibrates the other via element-wise multiplication + residual addition: X̃_W = Y_S ⊙ X_W + X_W.',
          },
          {
            title: 'Projection Module',
            color: '#00e676',
            desc: 'Co-attention similarity matrix S = M^T W V maps each modality into the other\'s space. Sigmoid-gated Hadamard product selectively fuses the most informative elements.',
          },
        ].map((m) => (
          <Card key={m.title}>
            <CardTitle style={{ color: m.color }}>{m.title}</CardTitle>
            <p className="text-xs leading-relaxed text-slate-400">{m.desc}</p>
          </Card>
        ))}
      </FadeIn>
    </Section>
  );
}
