# Wavoice Explorer

Interactive visualization of **Wavoice** — a noise-resistant multi-modal speech recognition system fusing mmWave radar and audio signals — with a **live acoustic sensing demo** that implements the paper's core concepts using your computer's microphone and speakers.

Based on the [ACM SenSys '21](https://doi.org/10.1145/3485730.3485945) paper by Liu et al.

![React](https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-6-646CFF?logo=vite&logoColor=white)
![Tailwind](https://img.shields.io/badge/Tailwind-3.4-06B6D4?logo=tailwindcss&logoColor=white)
![Web Audio API](https://img.shields.io/badge/Web_Audio_API-Doppler-ff6b35)
![License](https://img.shields.io/badge/License-MIT-green)

---

## What is Wavoice?

Wavoice is the first multi-modal ASR system that combines:

| Modality | Sensor | Strength | Weakness |
|---|---|---|---|
| **mmWave** | 77 GHz FMCW radar | Noise-resistant, penetrates masks | Sensitive to body motion |
| **Audio** | Low-cost microphone | Rich acoustic features, motion-robust | Degraded by noise and masks |

By fusing these complementary signals through attention-based neural networks, Wavoice achieves **< 1% character error rate at 7 meters** — even through face masks in noisy environments.

---

## Quick Start

```bash
git clone https://github.com/your-username/wavoice-explorer.git
cd wavoice-explorer
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). No backend needed — everything runs in the browser.

### Production Build

```bash
npm run build
npm run preview    # preview locally
```

Deploy `dist/` to any static host (Vercel, Netlify, GitHub Pages).

---

## Features — Five Interactive Tabs

### 1. Overview
- Animated radar pulse visualization (canvas-based)
- Key performance stats with scroll-triggered animated counters
- Live sine-wave demonstration of frequency-dependent correlation
- Hardware configuration table (IWR1642BOOST radar)

### 2. Signal Fusion
- **Real-time waveform simulator** — toggle speaking on/off and drag a noise slider to see how each modality degrades differently
- Side-by-side modality strengths/weaknesses comparison
- Interactive CER vs. SNR chart (Recharts)

### 3. Pipeline
- **Auto-cycling walkthrough** of four processing stages (VAD → User Targeting → Fusion Network → Semantic Extraction)
- Dual-branch architecture diagram with color-coded modules
- Deep-dives for ResECA, Recalibration Module, and Projection Module

### 4. Results
- Switchable bar charts — noise/mask × CER/WER
- Ablation study with animated progress bars
- Radar chart for environmental robustness across five real-world scenes
- Body motion robustness data

### 5. Live Demo 🔴

**Uses your actual microphone and speakers to implement the Wavoice paper's two sensing modalities in real-time.**

#### Acoustic Sonar (analogous to mmWave Radar)

Emits a near-ultrasonic tone (default 19 kHz, configurable 16–22 kHz) through your speakers. The microphone captures reflections off nearby objects and people. When something moves, the reflected sound experiences a **Doppler frequency shift** — exactly the same physical principle as FMCW radar. The FFT bins surrounding the carrier frequency reveal motion energy.

```
Doppler shift: f_d = 2·v·f_carrier / c_sound
Example: hand wave at 1 m/s → f_d ≈ 110 Hz (detectable at ~10 Hz bin resolution)
```

- Detects hand waves, body motion, approach/recession direction at ~2–3 m range
- Carrier frequency tunable from 16 kHz (audible) to 22 kHz (inaudible)
- Volume slider from whisper to maximum sensitivity

#### Voice Activity Detection

Simultaneous spectral analysis of the 85–4000 Hz voice band using:
- **Spectral energy** — average dB in the voice band (threshold: −55 dB)
- **Spectral entropy** — distinguishes speech from noise (threshold: 0.82, paper uses 0.835)

#### Coherent Demodulation (Fusion)

The motion signal is multiplied with the voice signal to produce a coherent product — directly mirroring the paper's cross-modal correlation. This peaks when both modalities detect correlated speech activity.

#### Visualizations

| Visualization | Description |
|---|---|
| **Doppler Radar** | Circular display with motion blips, direction arrows, state indicator |
| **Full Spectrogram** | Scrolling FFT waterfall (0–24 kHz) showing sonar carrier and voice |
| **Doppler Zoom** | Spectrogram centered on carrier (±430 Hz) to see Doppler shifts |
| **Oscilloscope** | Raw time-domain microphone waveform |
| **Arc Gauges** | Three gauges for motion, voice, and fusion metrics |
| **Signal Timeline** | Three-channel strip chart: motion, voice, coherent product over ~8 s |

#### WiFi Sensing Explainer

The Live Demo page includes an educational section on WiFi CSI-based sensing — explaining how WiFi signals at 5 GHz detect sub-centimeter body displacements, why browsers can't access CSI (firmware-level access required), and how acoustic sonar provides the same Doppler principle accessibly.

> **Privacy**: All audio is processed locally via the Web Audio API. No audio data is ever transmitted.

---

## Tech Stack

| Library | Version | Purpose |
|---|---|---|
| [React](https://react.dev) | 18.3 | UI framework |
| [Vite](https://vitejs.dev) | 6.0 | Build tool & dev server |
| [Tailwind CSS](https://tailwindcss.com) | 3.4 | Utility-first styling |
| [Framer Motion](https://www.framer.com/motion/) | 11.x | Animations & transitions |
| [Recharts](https://recharts.org) | 2.14 | Charts (bar, line, radar) |
| [Lucide React](https://lucide.dev) | 0.460 | Icons |
| **Web Audio API** | native | Microphone, oscillator, FFT analysis |

---

## Project Structure

```
wavoice-app/
├── index.html
├── package.json
├── vite.config.js              # @ path alias
├── tailwind.config.js          # Custom theme tokens
├── postcss.config.js
├── public/
│   └── favicon.svg
└── src/
    ├── main.jsx
    ├── App.jsx                 # Tab navigation + page transitions
    ├── index.css               # Tailwind + scanlines + custom scrollbar
    │
    ├── components/
    │   ├── index.js            # Barrel export
    │   ├── RadarPulse.jsx      # Canvas radar sweep animation
    │   ├── WaveformVisualizer.jsx  # Simulated 3-channel waveform
    │   ├── SineWave.jsx        # SVG animated sine wave
    │   ├── AnimatedCounter.jsx # Scroll-triggered counter
    │   ├── ui.jsx              # Card, Tag, StatBox, FadeIn, Section
    │   ├── Spectrogram.jsx     # ★ Real-time scrolling FFT spectrogram
    │   ├── DopplerRadar.jsx    # ★ Motion radar with blips + direction
    │   ├── LiveScope.jsx       # ★ Oscilloscope waveform display
    │   ├── MetricGauge.jsx     # ★ Animated arc gauge
    │   └── MotionTimeline.jsx  # ★ 3-channel strip chart recorder
    │
    ├── pages/
    │   ├── Overview.jsx
    │   ├── SignalFusion.jsx
    │   ├── Pipeline.jsx
    │   ├── Results.jsx
    │   └── LiveDemo.jsx        # ★ Full acoustic sensing demo
    │
    ├── hooks/
    │   ├── index.js            # useTick, useCanvasAnimation, useInView, useCycleIndex
    │   └── useAudioEngine.js   # ★ Core audio engine (mic + sonar + FFT + VAD)
    │
    ├── data/
    │   └── constants.js        # Paper data (noise/mask results, ablation, environments)
    │
    └── lib/
        └── utils.js            # cn() helper + COLOR_MAP
```

Files marked ★ are the live sensing components.

---

## Audio Engine Architecture

```
┌───────────────┐                      ┌──────────────────┐
│ OscillatorNode│──── GainNode ──────►│ AudioDestination │ (speakers)
│  (19 kHz)     │                      │                  │
└───────────────┘                      └──────────────────┘

┌──────────────┐     ┌────────────────┐     ┌─────────────────┐
│ getUserMedia │────►│ MediaStream    │────►│ AnalyserNode    │ FFT 4096
│ (mic input)  │     │ Source         │     │ (full spectrum) │──► Doppler
└──────────────┘     └───────┬────────┘     └─────────────────┘
                             │
                             └────────►┌─────────────────┐
                                       │ AnalyserNode    │ FFT 2048
                                       │ (voice band)    │──► VAD
                                       └─────────────────┘
```

Key design decisions:

- **Echo cancellation disabled** — essential for sonar to detect its own reflections
- **Two AnalyserNodes** — full-spectrum (4096 FFT, ~10.8 Hz resolution) for Doppler, voice-band (2048 FFT) for fast VAD
- **Refs over state** — analysis data in refs avoids 60fps re-renders; React state at ~15fps for text only
- **Carrier exclusion zone** — 4 bins around carrier excluded from Doppler (carrier itself, not motion)

---

## How the Paper Maps to the Demo

| Wavoice Paper | Live Demo | Shared Principle |
|---|---|---|
| 77 GHz FMCW Radar | 19 kHz acoustic tone | Emit carrier → detect Doppler shift from reflections |
| Radar phase Δφ(t) | FFT bin energy around carrier | Frequency shift proportional to velocity |
| Microphone v(t) | Same microphone v(t) | Voice-band spectral analysis |
| Coherent demodulation | Motion × Voice product | Cross-modal correlation → speech indicator |
| Spectral entropy VAD (0.835) | Spectral entropy VAD (0.82) | Identical algorithm |
| 10 m range, 120° FOV | ~2–3 m range, omnidirectional | Sound attenuates faster than RF |

---

## Customization

### Adjusting detection thresholds

Edit constants in `src/hooks/useAudioEngine.js`:

```js
const MOTION_THRESHOLD = -65;     // dB — lower = more sensitive
const VAD_ENERGY_THRESHOLD = -55; // dB — lower = more sensitive
const ENTROPY_THRESHOLD = 0.82;   // 0–1 — higher = more permissive
const DOPPLER_HALF_BAND = 20;     // bins — wider = detects slower motion
```

### Changing the color palette

Edit `tailwind.config.js` — semantic tokens: `accent` (cyan), `mmwave` (orange), `audio` (purple), `fusion` (green).

### Deploying

```bash
npx vercel                            # Vercel
npx netlify deploy --prod --dir=dist  # Netlify
npm run build && npx gh-pages -d dist # GitHub Pages
```

---

## References

> Tiantian Liu et al. 2021. **Wavoice: A Noise-resistant Multi-modal Speech Recognition System Fusing mmWave and Audio Signals.** *ACM SenSys '21*, Coimbra, Portugal.
> DOI: [10.1145/3485730.3485945](https://doi.org/10.1145/3485730.3485945)

---

## License

MIT
