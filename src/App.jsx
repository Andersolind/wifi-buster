import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Radio, Waves, GitBranch, BarChart3, Mic, Github, ExternalLink } from 'lucide-react';
import Overview from '@/pages/Overview';
import SignalFusion from '@/pages/SignalFusion';
import Pipeline from '@/pages/Pipeline';
import Results from '@/pages/Results';
import LiveDemo from '@/pages/LiveDemo';

const tabs = [
  { id: 'overview', label: 'Overview', icon: <Radio size={14} /> },
  { id: 'signals', label: 'Signal Fusion', icon: <Waves size={14} /> },
  { id: 'pipeline', label: 'Pipeline', icon: <GitBranch size={14} /> },
  { id: 'results', label: 'Results', icon: <BarChart3 size={14} /> },
  { id: 'live', label: 'Live Demo', icon: <Mic size={14} /> },
];

const PAGE_MAP = {
  overview: Overview,
  signals: SignalFusion,
  pipeline: Pipeline,
  results: Results,
  live: LiveDemo,
};

export default function App() {
  const [activeTab, setActiveTab] = useState('overview');
  const Page = PAGE_MAP[activeTab];

  return (
    <div className="min-h-screen bg-brand-bg text-slate-200">
      {/* Scanline overlay */}
      <div className="scanline-overlay" />

      {/* Header */}
      <header className="relative border-b border-brand-border">
        <div className="mx-auto max-w-6xl px-6 pt-8">
          {/* Title row */}
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h1 className="gradient-title glow-text font-mono text-3xl font-extrabold tracking-tight sm:text-4xl">
                WAVOICE
              </h1>
              <p className="mt-1.5 text-xs tracking-wide text-slate-500">
                Noise-Resistant Multi-Modal Speech Recognition · mmWave + Audio Fusion ·{' '}
                <span className="text-slate-400">SenSys '21</span>
              </p>
            </div>
            <a
              href="https://github.com/TitaniumLiu/Wavoice"
              target="_blank"
              rel="noopener noreferrer"
              className="mb-2 flex items-center gap-1.5 rounded-md border border-brand-border px-3 py-1.5 text-[11px] text-slate-400 transition-colors hover:border-accent/40 hover:text-accent"
            >
              <Github size={13} />
              Source Code
              <ExternalLink size={10} />
            </a>
          </div>

          {/* Tabs */}
          <nav className="mt-5 flex" role="tablist">
            {tabs.map((tab) => {
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveTab(tab.id)}
                  className="relative flex items-center gap-1.5 border-b-2 px-4 pb-2.5 pt-1 text-xs font-medium tracking-wide transition-colors"
                  style={{
                    borderBottomColor: isActive ? '#00e5ff' : 'transparent',
                    color: isActive ? '#00e5ff' : '#64748b',
                  }}
                >
                  {tab.icon}
                  {tab.label}
                  {tab.id === 'live' && (
                    <span className="relative flex h-1.5 w-1.5">
                      <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-rose-400 opacity-75" />
                      <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-rose-500" />
                    </span>
                  )}
                  {isActive && (
                    <motion.div
                      layoutId="active-tab-underline"
                      className="absolute -bottom-[2px] left-0 right-0 h-[2px] bg-accent"
                      style={{ boxShadow: '0 0 8px rgba(0, 229, 255, 0.5)' }}
                    />
                  )}
                </button>
              );
            })}
          </nav>
        </div>
      </header>

      {/* Page content */}
      <main className="mx-auto max-w-6xl px-6 py-8">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.25 }}
          >
            <Page />
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Footer */}
      <footer className="border-t border-brand-border px-6 py-6 text-center text-[10px] text-slate-600">
        <p>
          Wavoice Explorer — Interactive companion to{' '}
          <em>"Wavoice: A Noise-resistant Multi-modal Speech Recognition System Fusing mmWave and Audio Signals"</em>
          {' '}(SenSys '21, Liu et al.)
        </p>
        <p className="mt-1">
          Built with React · Vite · Tailwind CSS · Framer Motion · Recharts
        </p>
      </footer>
    </div>
  );
}
