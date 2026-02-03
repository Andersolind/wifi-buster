import { useState, useEffect, useRef, useCallback } from 'react';

/**
 * Core audio engine for the Live Demo.
 *
 * Implements two sensing modalities — directly mirroring the Wavoice paper:
 *
 *   1. ACOUSTIC SONAR (analogous to mmWave FMCW radar)
 *      - Emits a near-ultrasonic tone (default 19 kHz) through the speakers
 *      - Microphone captures reflections
 *      - Doppler shift in FFT bins around the carrier → motion detection
 *      - This is physically identical to radar: emit carrier, measure reflected frequency shift
 *
 *   2. VOICE ACTIVITY DETECTION (audio modality)
 *      - Spectral energy in the human voice band (85–4000 Hz)
 *      - Spectral entropy distinguishes speech from noise
 *      - Matches the paper's coherent demodulation approach conceptually
 *
 * Returns all analysis data as refs (to avoid 60fps re-renders) plus state for UI.
 */

const DEFAULT_CARRIER = 19000;   // Hz — near-ultrasonic, inaudible to most adults
const FFT_SIZE = 4096;           // ~10.8 Hz resolution at 44.1 kHz
const SMOOTHING = 0.8;
const VOICE_LOW = 85;            // Hz — lower bound of human voice F0
const VOICE_HIGH = 4000;         // Hz — upper formant frequencies
const DOPPLER_HALF_BAND = 20;    // bins on each side of carrier to scan
const CARRIER_EXCLUSION = 2;     // bins immediately around carrier to skip (DC of Doppler)
const MOTION_THRESHOLD = -65;    // dB — empirical threshold for Doppler energy
const VAD_ENERGY_THRESHOLD = -55; // dB — voice energy threshold
const ENTROPY_THRESHOLD = 0.82;  // spectral entropy threshold (from paper: 0.835)

export function useAudioEngine() {
  const [status, setStatus] = useState('idle'); // idle | requesting | active | error
  const [errorMsg, setErrorMsg] = useState('');
  const [sonarEnabled, setSonarEnabled] = useState(false);
  const [carrierFreq, setCarrierFreq] = useState(DEFAULT_CARRIER);
  const [sonarGain, setSonarGain] = useState(0.03); // very quiet

  // Refs for audio nodes (never cause re-renders)
  const ctxRef = useRef(null);
  const streamRef = useRef(null);
  const oscRef = useRef(null);
  const gainNodeRef = useRef(null);
  const analyserRef = useRef(null);
  const analyserVoiceRef = useRef(null); // separate analyser for voice band

  // Analysis output refs — consumers read these in rAF loops
  const freqDataRef = useRef(null);     // Float32Array — full FFT magnitude spectrum
  const timeDomainRef = useRef(null);   // Uint8Array — waveform
  const voiceFreqRef = useRef(null);    // Float32Array — voice band FFT

  // Derived metrics (updated each analysis frame)
  const metricsRef = useRef({
    dopplerLeft: 0,       // energy in bins below carrier (approaching)
    dopplerRight: 0,      // energy in bins above carrier (receding)
    dopplerTotal: 0,      // combined motion energy
    motionDetected: false,
    motionDirection: 0,   // -1 approaching, 0 none, +1 receding
    voiceEnergy: 0,       // average dB in voice band
    voiceEntropy: 0,      // spectral entropy 0–1
    vadActive: false,     // voice activity detected
    carrierBin: 0,
    sampleRate: 44100,
    binHz: 0,
    // Coherent demodulation product (conceptual)
    coherentProduct: 0,   // motion × voice correlation
  });

  // ---------- Start ----------
  const start = useCallback(async () => {
    if (status === 'active') return;
    setStatus('requesting');
    setErrorMsg('');

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: false,  // CRITICAL: we need the echo of our sonar tone
          noiseSuppression: false,
          autoGainControl: false,
          channelCount: 1,
          sampleRate: 48000,
        },
      });
      streamRef.current = stream;

      const ctx = new (window.AudioContext || window.webkitAudioContext)({
        sampleRate: 48000,
      });
      ctxRef.current = ctx;

      const sampleRate = ctx.sampleRate;
      const binHz = sampleRate / FFT_SIZE;

      // -- Microphone source
      const micSource = ctx.createMediaStreamSource(stream);

      // -- Main analyser (full spectrum for spectrogram + Doppler)
      const analyser = ctx.createAnalyser();
      analyser.fftSize = FFT_SIZE;
      analyser.smoothingTimeConstant = SMOOTHING;
      micSource.connect(analyser);
      analyserRef.current = analyser;

      // -- Voice-band analyser (smaller FFT, faster, for VAD)
      const analyserVoice = ctx.createAnalyser();
      analyserVoice.fftSize = 2048;
      analyserVoice.smoothingTimeConstant = 0.85;
      micSource.connect(analyserVoice);
      analyserVoiceRef.current = analyserVoice;

      // -- Allocate buffers
      freqDataRef.current = new Float32Array(analyser.frequencyBinCount);
      timeDomainRef.current = new Uint8Array(analyser.fftSize);
      voiceFreqRef.current = new Float32Array(analyserVoice.frequencyBinCount);

      // -- Sonar oscillator (created but not connected until enabled)
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.value = carrierFreq;
      const gainNode = ctx.createGain();
      gainNode.gain.value = 0; // start silent
      osc.connect(gainNode);
      gainNode.connect(ctx.destination);
      osc.start();
      oscRef.current = osc;
      gainNodeRef.current = gainNode;

      // Store derived constants
      metricsRef.current.sampleRate = sampleRate;
      metricsRef.current.binHz = binHz;
      metricsRef.current.carrierBin = Math.round(carrierFreq / binHz);

      setStatus('active');
    } catch (err) {
      console.error('Audio engine error:', err);
      setErrorMsg(err.message || 'Microphone access denied');
      setStatus('error');
    }
  }, [status, carrierFreq]);

  // ---------- Stop ----------
  const stop = useCallback(() => {
    if (oscRef.current) {
      try { oscRef.current.stop(); } catch (e) { /* already stopped */ }
      oscRef.current = null;
    }
    if (ctxRef.current) {
      ctxRef.current.close();
      ctxRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    analyserRef.current = null;
    analyserVoiceRef.current = null;
    freqDataRef.current = null;
    timeDomainRef.current = null;
    voiceFreqRef.current = null;
    setSonarEnabled(false);
    setStatus('idle');
  }, []);

  // Cleanup on unmount
  useEffect(() => stop, []);

  // ---------- Toggle sonar ----------
  const toggleSonar = useCallback(() => {
    if (!gainNodeRef.current) return;
    const next = !sonarEnabled;
    gainNodeRef.current.gain.setTargetAtTime(next ? sonarGain : 0, ctxRef.current.currentTime, 0.05);
    setSonarEnabled(next);
  }, [sonarEnabled, sonarGain]);

  // Update sonar gain when slider changes
  useEffect(() => {
    if (gainNodeRef.current && sonarEnabled && ctxRef.current) {
      gainNodeRef.current.gain.setTargetAtTime(sonarGain, ctxRef.current.currentTime, 0.05);
    }
  }, [sonarGain, sonarEnabled]);

  // Update carrier frequency
  useEffect(() => {
    if (oscRef.current && ctxRef.current) {
      oscRef.current.frequency.setTargetAtTime(carrierFreq, ctxRef.current.currentTime, 0.02);
      const binHz = metricsRef.current.binHz;
      if (binHz > 0) {
        metricsRef.current.carrierBin = Math.round(carrierFreq / binHz);
      }
    }
  }, [carrierFreq]);

  // ---------- Analysis (call this in rAF loop) ----------
  const analyse = useCallback(() => {
    const analyser = analyserRef.current;
    const analyserVoice = analyserVoiceRef.current;
    if (!analyser || !analyserVoice) return metricsRef.current;

    const freq = freqDataRef.current;
    const td = timeDomainRef.current;
    const voiceFreq = voiceFreqRef.current;

    analyser.getFloatFrequencyData(freq);
    analyser.getByteTimeDomainData(td);
    analyserVoice.getFloatFrequencyData(voiceFreq);

    const m = metricsRef.current;
    const binHz = m.binHz;
    const cBin = m.carrierBin;
    const numBins = freq.length;

    // ---- Doppler motion detection ----
    let leftEnergy = 0;
    let rightEnergy = 0;
    let leftCount = 0;
    let rightCount = 0;

    for (let offset = CARRIER_EXCLUSION + 1; offset <= DOPPLER_HALF_BAND; offset++) {
      // Left of carrier (approaching motion → higher frequency)
      const lBin = cBin + offset;
      if (lBin < numBins) {
        const val = freq[lBin];
        if (val > -120) { // ignore noise floor
          leftEnergy += Math.pow(10, val / 20);
          leftCount++;
        }
      }
      // Right of carrier (receding motion → lower frequency)
      const rBin = cBin - offset;
      if (rBin >= 0) {
        const val = freq[rBin];
        if (val > -120) {
          rightEnergy += Math.pow(10, val / 20);
          rightCount++;
        }
      }
    }

    // Convert back to dB-ish metric
    m.dopplerLeft = leftCount > 0 ? 20 * Math.log10(leftEnergy / leftCount + 1e-10) : -100;
    m.dopplerRight = rightCount > 0 ? 20 * Math.log10(rightEnergy / rightCount + 1e-10) : -100;
    m.dopplerTotal = Math.max(m.dopplerLeft, m.dopplerRight);
    m.motionDetected = m.dopplerTotal > MOTION_THRESHOLD;
    m.motionDirection = m.dopplerLeft > m.dopplerRight + 3 ? 1 : m.dopplerRight > m.dopplerLeft + 3 ? -1 : 0;

    // ---- Voice Activity Detection ----
    const vBinHz = m.sampleRate / 2048;
    const voiceLowBin = Math.round(VOICE_LOW / vBinHz);
    const voiceHighBin = Math.round(VOICE_HIGH / vBinHz);
    let voiceSum = 0;
    let voiceCount = 0;
    let linearSum = 0;
    const linearVals = [];

    for (let i = voiceLowBin; i <= voiceHighBin && i < voiceFreq.length; i++) {
      voiceSum += voiceFreq[i];
      voiceCount++;
      const lin = Math.pow(10, voiceFreq[i] / 20);
      linearSum += lin;
      linearVals.push(lin);
    }

    m.voiceEnergy = voiceCount > 0 ? voiceSum / voiceCount : -100;

    // Spectral entropy
    if (linearSum > 0 && linearVals.length > 0) {
      let entropy = 0;
      const logN = Math.log(linearVals.length);
      for (const v of linearVals) {
        const p = v / linearSum;
        if (p > 1e-10) entropy -= p * Math.log(p);
      }
      m.voiceEntropy = logN > 0 ? entropy / logN : 0; // normalized 0–1
    } else {
      m.voiceEntropy = 1;
    }

    m.vadActive = m.voiceEnergy > VAD_ENERGY_THRESHOLD && m.voiceEntropy < ENTROPY_THRESHOLD;

    // ---- Coherent demodulation product ----
    // Conceptual: motion signal × voice signal → low-freq indicator
    const motionNorm = Math.max(0, (m.dopplerTotal + 100) / 50); // 0–1
    const voiceNorm = Math.max(0, (m.voiceEnergy + 80) / 40);    // 0–1
    m.coherentProduct = motionNorm * voiceNorm;

    return m;
  }, []);

  return {
    status,
    errorMsg,
    sonarEnabled,
    carrierFreq,
    sonarGain,
    start,
    stop,
    toggleSonar,
    setCarrierFreq,
    setSonarGain,
    analyse,
    freqDataRef,
    timeDomainRef,
    voiceFreqRef,
    metricsRef,
    analyserRef,
  };
}
