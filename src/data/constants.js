// ---------- Experimental data from the Wavoice paper (SenSys '21) ----------

export const NOISE_TYPES = ['Chatting', 'Traffic', 'Music', 'Waterflow'];

export const MASKS = [
  { id: 1, name: 'Medical Mask', type: 'Disposable medical mask' },
  { id: 2, name: 'Scarf', type: 'Scarf' },
  { id: 3, name: 'N95 Respirator', type: 'N95 respirator mask' },
  { id: 4, name: 'Scarf + N95', type: 'Scarf + N95 mask' },
  { id: 5, name: 'Gas Mask', type: 'Gas mask' },
  { id: 6, name: 'Anti-dust', type: 'Anti-dust mask' },
];

export const NOISE_RESULTS = {
  ds2: {
    cer: [20.8, 26.1, 22.4, 18.9],
    wer: [42.6, 72.1, 48.3, 55.2],
  },
  wavoice: {
    cer: [0.6, 1.4, 0.7, 0.5],
    wer: [2.1, 3.0, 2.8, 2.2],
  },
};

export const MASK_RESULTS = {
  ds2: {
    cer: [4.2, 3.8, 5.6, 6.1, 8.9, 7.2],
    wer: [12.3, 10.5, 18.7, 22.1, 35.4, 28.6],
  },
  wavoice: {
    cer: [0.7, 0.6, 0.8, 0.9, 1.1, 0.8],
    wer: [1.5, 1.3, 1.8, 2.0, 2.4, 1.7],
  },
};

export const ABLATION_DATA = [
  { method: 'Wavoice (Full)', noiseCER: 0.69, noiseWER: 1.72, maskCER: 0.76, maskWER: 1.65, color: 'accent' },
  { method: 'W/O ResECA', noiseCER: 2.43, noiseWER: 4.41, maskCER: 1.78, maskWER: 3.35, color: 'mmwave' },
  { method: 'W/O PM', noiseCER: 4.08, noiseWER: 7.65, maskCER: 3.16, maskWER: 5.88, color: 'audio' },
  { method: 'W/O RM', noiseCER: 4.53, noiseWER: 8.82, maskCER: 4.21, maskWER: 9.24, color: 'audio' },
  { method: 'mmWave-only', noiseCER: 10.25, noiseWER: 40.76, maskCER: 9.46, maskWER: 33.40, color: 'slate' },
  { method: 'Voting', noiseCER: 10.78, noiseWER: 48.20, maskCER: 5.37, maskWER: 20.21, color: 'slate' },
  { method: 'Wav2Letter', noiseCER: 22.17, noiseWER: 46.28, maskCER: 4.72, maskWER: 12.23, color: 'rose' },
  { method: 'DS2', noiseCER: 41.12, noiseWER: 72.70, maskCER: 7.13, maskWER: 30.32, color: 'rose' },
  { method: 'Speech-only', noiseCER: 45.18, noiseWER: 73.24, maskCER: 8.12, maskWER: 29.66, color: 'rose' },
];

export const ENVIRONMENT_DATA = [
  { scene: 'In-vehicle', cer: 0.32, wer: 0.85, description: 'Driving with music playing', icon: '🚗' },
  { scene: 'Office', cer: 0.49, wer: 1.12, description: 'Typical indoor workspace', icon: '🏢' },
  { scene: 'Café', cer: 1.02, wer: 2.38, description: 'Background chatter & music', icon: '☕' },
  { scene: 'Subway', cer: 1.64, wer: 3.21, description: 'Transit noise & announcements', icon: '🚇' },
  { scene: 'Roadside', cer: 1.77, wer: 3.68, description: 'Traffic, wind & crowd noise', icon: '🛣️' },
];

export const BODY_MOTION_DATA = [
  { motion: 'Phone Call', cer: 0.33, wer: 0.8 },
  { motion: 'Typing Phone', cer: 0.37, wer: 1.0 },
  { motion: 'Shaking Arms', cer: 0.72, wer: 1.8 },
  { motion: 'March in Place', cer: 0.91, wer: 2.3 },
];

export const SNR_DATA = [
  { snr: -20, cer: 3.8 },
  { snr: -17.5, cer: 3.6 },
  { snr: -15, cer: 3.4 },
  { snr: -12.5, cer: 2.1 },
  { snr: -10, cer: 0.9 },
  { snr: -7.5, cer: 0.7 },
  { snr: -5, cer: 0.5 },
  { snr: -2.5, cer: 0.4 },
  { snr: 0, cer: 0.35 },
  { snr: 2.5, cer: 0.3 },
  { snr: 5, cer: 0.28 },
];

export const PIPELINE_STEPS = [
  {
    id: 'vad',
    title: 'Voice Activity Detection',
    shortTitle: 'VAD',
    accuracy: '97.12%',
    description:
      'Coherent demodulation multiplies mmWave phase differences with audio signals. The resulting low-frequency component sharply distinguishes speech from noise, achieving 97.12% detection accuracy even in adverse SNR conditions.',
    detail: 'The cut-off frequency of the low-pass filter is 300 Hz and the spectral entropy threshold is 0.835. The entire process completes within 50 ms for real-time detection.',
    colorKey: 'accent',
  },
  {
    id: 'targeting',
    title: 'User Targeting',
    shortTitle: 'Target',
    accuracy: 'EER 0.99%',
    description:
      'A one-class SVM classifier identifies the wake-up word from Linear Predictive Coding (LPC) features extracted from the coherent demodulation output, accurately targeting the intended user.',
    detail: 'Achieves >98.8% true positive rate and <1.1% false positive rate in multi-person scenes with five concurrent speakers.',
    colorKey: 'mmwave',
  },
  {
    id: 'fusion',
    title: 'Fusion Network',
    shortTitle: 'Fusion',
    accuracy: 'CER < 1%',
    description:
      'ResECA blocks extract channel-attended features. A Recalibration Module (RM) exchanges cross-modal attention between branches. A Projection Module (PM) maps both modalities into a joint feature space with adaptive weighting.',
    detail: 'Input: 40-dimensional log-mel filterbank coefficients. Architecture: 3 ResECAs → RM → 2 ResECAs → PM. Each module contributes 2–4% CER improvement.',
    colorKey: 'audio',
  },
  {
    id: 'semantic',
    title: 'Semantic Extraction',
    shortTitle: 'LAS',
    accuracy: 'WER ~2.5%',
    description:
      'Listen, Attend and Spell (LAS) converts fused features into character sequences. A pyramidal BLSTM encoder with multi-head attention decoder maximizes the logarithmic posterior probability of correct characters.',
    detail: '2 pBLSTM encoder layers + 2 LSTM decoder layers with softmax output. Trained on 25,600 samples from 20 participants speaking 40 commands.',
    colorKey: 'fusion',
  },
];

export const RADAR_CONFIG = {
  frequency: '77–81 GHz',
  bandwidth: '4 GHz',
  chirpDuration: '260 μs',
  rangeResolution: '3.75 cm',
  displacementResolution: '~300 μm',
  azimuthFOV: '120°',
  azimuthResolution: '15°',
  elevationFOV: '30°',
  txAntennas: 2,
  rxAntennas: 4,
  adcSampleRate: '5000 ksps',
  samplesPerChirp: 1024,
};
