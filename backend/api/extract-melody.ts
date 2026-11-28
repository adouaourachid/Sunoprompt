import { execFile } from 'child_process';
import fs from 'fs';
import os from 'os';
import path from 'path';
import { fileURLToPath } from 'url';
import { promisify } from 'util';
import type express from 'express';
import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';
import {
  ALLOWED_MOODS,
  STYLES_11,
  type MelodyNoteEvent,
} from '../../src/types.ts';
import { recordMelodyExtraction } from './admin-stats.ts';

const execFileAsync = promisify(execFile);
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const NOTE_NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
const SAMPLE_RATE = 22050;
const ALLOWED_AUDIO_EXTENSIONS = new Set([
  '.mp3',
  '.wav',
  '.m4a',
  '.ogg',
  '.flac',
  '.webm',
  '.mp4',
  '.aac',
]);
const LIBROSA_PREPROCESS_SCRIPT = path.resolve(
  __dirname,
  '../scripts/preprocess_vocals_librosa.py'
);

function sanitizeAudioExtension(originalName: string): string {
  const ext = path.extname(originalName || '').toLowerCase();
  return ALLOWED_AUDIO_EXTENSIONS.has(ext) ? ext : '.mp3';
}

function resolveConfinedPath(baseDir: string, fileName: string): string {
  const normalizedBase = path.resolve(baseDir);
  const resolved = path.resolve(normalizedBase, fileName);
  if (!resolved.startsWith(normalizedBase + path.sep)) {
    throw new Error('مسار ملف مؤقت غير صالح.');
  }
  return resolved;
}

function resolvePythonBinary(): string {
  const configured = (process.env.PYTHON_BIN || '').trim();
  if (configured && /^[a-zA-Z0-9_./-]+$/.test(configured)) {
    return configured;
  }
  return 'python3';
}

export interface ExtractMelodyDeps {
  ai: GoogleGenAI;
  aiBeta: GoogleGenAI;
  normalizeAudioMimeType: (originalMime: string, filename: string) => string;
  clampStyleLength: (style: string, maxLen?: number) => string;
  parseModelJson: (raw: string) => Record<string, unknown>;
  withRetry: <T>(fn: () => Promise<T>, retries?: number) => Promise<T>;
  withTimeout: <T>(promise: Promise<T>, timeoutMs: number) => Promise<T>;
  shouldFallbackModel: (err: unknown) => boolean;
  getApiErrorMessage: (err: unknown) => {
    status: number;
    message: string;
    retryAfterSeconds?: number;
  };
}

interface RhythmAnalysisResult {
  bpm: number;
  confidence: number;
  isCompoundMeter: boolean;
  rhythmFeel: string;
  meterLabel: string;
}

interface BasicPitchExtractionResult {
  notes: MelodyNoteEvent[];
  microtonalDetected: boolean;
  estimatedTonic: string;
  estimatedMaqamHint: string;
  vocalRangeNote: string;
  syllableEstimate: number;
  windowStartSec: number;
  windowDurationSec: number;
}

interface PreprocessedStreams {
  vocalSamples: Float32Array;
  rhythmSamples: Float32Array;
  vocalClipPath: string;
  preprocessingApplied: string;
}

interface LibrosaPreprocessResult {
  librosaApplied: boolean;
  basicPitchApplied: boolean;
  cleanedSamples: Float32Array | null;
  cleanedWavPath: string | null;
  basicPitchNotes: MelodyNoteEvent[];
  noiseSuppressionDb?: number;
  fallbackReason?: string;
}

function midiToNoteName(midi: number, centsOffset = 0): string {
  const clamped = Math.max(0, Math.min(127, Math.round(midi)));
  const octave = Math.floor(clamped / 12) - 1;
  const base = `${NOTE_NAMES[clamped % 12]}${octave}`;
  if (centsOffset <= -25) return `${base}½♭`;
  if (centsOffset >= 25) return `${base}½♯`;
  return base;
}

function readPcm16MonoWav(filePath: string): Float32Array {
  const buf = fs.readFileSync(filePath);
  if (buf.length <= 44) return new Float32Array(0);

  let offset = 12;
  let dataOffset = 44;
  let dataSize = buf.length - 44;

  while (offset + 8 <= buf.length) {
    const chunkId = buf.toString('ascii', offset, offset + 4);
    const chunkSize = buf.readUInt32LE(offset + 4);
    if (chunkId === 'data') {
      dataOffset = offset + 8;
      dataSize = Math.min(chunkSize, buf.length - dataOffset);
      break;
    }
    offset += 8 + chunkSize + (chunkSize % 2);
  }

  const numSamples = Math.floor(dataSize / 2);
  const samples = new Float32Array(numSamples);
  for (let i = 0; i < numSamples; i++) {
    samples[i] = buf.readInt16LE(dataOffset + i * 2) / 32768;
  }
  return samples;
}

async function preprocessAudioForVocalsAndRhythm(
  inputPath: string,
  workDir: string
): Promise<PreprocessedStreams> {
  const vocalWavPath = path.join(workDir, 'vocal_clean.wav');
  const rhythmWavPath = path.join(workDir, 'rhythm_clean.wav');

  const vocalFilterChain = [
    'pan=mono|c0=0.5*c0+0.5*c1',
    'highpass=f=135:poles=2',
    'lowpass=f=3200:poles=2',
    'equalizer=f=950:width_type=o:width=1.8:g=4',
    'afftdn=nf=-25:tn=1',
    'dynaudnorm=f=150:g=15:p=0.9',
  ].join(',');

  const rhythmFilterChain = [
    'highpass=f=50:poles=2',
    'lowpass=f=6000:poles=2',
    'dynaudnorm=f=100:g=11:p=0.9',
  ].join(',');

  await Promise.all([
    execFileAsync(
      'ffmpeg',
      [
        '-y',
        '-hide_banner',
        '-loglevel',
        'error',
        '-i',
        inputPath,
        '-t',
        '60',
        '-af',
        vocalFilterChain,
        '-ar',
        String(SAMPLE_RATE),
        '-ac',
        '1',
        '-sample_fmt',
        's16',
        vocalWavPath,
      ],
      { timeout: 15000 }
    ),
    execFileAsync(
      'ffmpeg',
      [
        '-y',
        '-hide_banner',
        '-loglevel',
        'error',
        '-i',
        inputPath,
        '-t',
        '60',
        '-af',
        rhythmFilterChain,
        '-ar',
        String(SAMPLE_RATE),
        '-ac',
        '1',
        '-sample_fmt',
        's16',
        rhythmWavPath,
      ],
      { timeout: 15000 }
    ),
  ]);

  const vocalSamples = readPcm16MonoWav(vocalWavPath);
  const rhythmSamples = readPcm16MonoWav(rhythmWavPath);

  return {
    vocalSamples,
    rhythmSamples,
    vocalClipPath: vocalWavPath,
    preprocessingApplied:
      'عزل الغناء (Mid-Channel) + مرشّح صوتي 135–3200Hz + إزالة الضوضاء (FFT Denoise) + موازنة ديناميكية',
  };
}

async function preprocessVocalsWithLibrosa(
  inputVocalWavPath: string,
  workDir: string
): Promise<LibrosaPreprocessResult> {
  if (!fs.existsSync(LIBROSA_PREPROCESS_SCRIPT) || !fs.existsSync(inputVocalWavPath)) {
    return {
      librosaApplied: false,
      basicPitchApplied: false,
      cleanedSamples: null,
      cleanedWavPath: null,
      basicPitchNotes: [],
      fallbackReason: 'script_or_input_missing',
    };
  }

  const cleanedWavPath = resolveConfinedPath(workDir, 'vocal_librosa_clean.wav');
  const notesJsonPath = resolveConfinedPath(workDir, 'basic_pitch_notes.json');
  const pythonBin = resolvePythonBinary();

  try {
    const { stdout } = await execFileAsync(
      pythonBin,
      [LIBROSA_PREPROCESS_SCRIPT, inputVocalWavPath, cleanedWavPath, notesJsonPath],
      {
        timeout: 25000,
        maxBuffer: 2 * 1024 * 1024,
      }
    );

    const parsed = JSON.parse((stdout || '{}').trim() || '{}') as {
      librosaApplied?: boolean;
      basicPitchApplied?: boolean;
      noiseSuppressionDb?: number;
      reason?: string;
    };

    if (!parsed.librosaApplied || !fs.existsSync(cleanedWavPath)) {
      return {
        librosaApplied: false,
        basicPitchApplied: false,
        cleanedSamples: null,
        cleanedWavPath: null,
        basicPitchNotes: [],
        fallbackReason: parsed.reason || 'librosa_unavailable',
      };
    }

    const cleanedSamples = readPcm16MonoWav(cleanedWavPath);
    if (cleanedSamples.length < SAMPLE_RATE / 2) {
      return {
        librosaApplied: false,
        basicPitchApplied: false,
        cleanedSamples: null,
        cleanedWavPath: null,
        basicPitchNotes: [],
        fallbackReason: 'cleaned_audio_too_short',
      };
    }

    let basicPitchNotes: MelodyNoteEvent[] = [];
    if (parsed.basicPitchApplied && fs.existsSync(notesJsonPath)) {
      try {
        const rawJson = await fs.promises.readFile(notesJsonPath, 'utf-8');
        const arr = JSON.parse(rawJson);
        if (Array.isArray(arr)) {
          basicPitchNotes = arr
            .filter(
              (item): item is Record<string, unknown> =>
                Boolean(item) && typeof item === 'object'
            )
            .slice(0, 64)
            .map((item) => {
              const pitch =
                typeof item.pitch === 'number'
                  ? Math.max(36, Math.min(84, Math.round(item.pitch)))
                  : 60;
              const centsOffset =
                typeof item.centsOffset === 'number'
                  ? Math.max(-50, Math.min(50, Math.round(item.centsOffset)))
                  : 0;
              const startTime =
                typeof item.startTime === 'number' && Number.isFinite(item.startTime)
                  ? Math.max(0, Number(item.startTime.toFixed(2)))
                  : 0;
              const endTimeRaw =
                typeof item.endTime === 'number' && Number.isFinite(item.endTime)
                  ? Number(item.endTime.toFixed(2))
                  : startTime + 0.15;
              const endTime = Math.max(Number((startTime + 0.1).toFixed(2)), endTimeRaw);
              const frequencyHz =
                typeof item.frequencyHz === 'number' && Number.isFinite(item.frequencyHz)
                  ? Number(item.frequencyHz.toFixed(2))
                  : Number((440 * Math.pow(2, (pitch + centsOffset / 100 - 69) / 12)).toFixed(2));
              const velocity =
                typeof item.velocity === 'number'
                  ? Math.max(48, Math.min(118, Math.round(item.velocity)))
                  : 80;
              const noteName =
                typeof item.noteName === 'string' && item.noteName.trim()
                  ? item.noteName.trim()
                  : midiToNoteName(pitch, centsOffset);
              return {
                startTime,
                endTime,
                pitch,
                frequencyHz,
                centsOffset,
                noteName,
                velocity,
              };
            })
            .sort((a, b) => a.startTime - b.startTime);
        }
      } catch {
        basicPitchNotes = [];
      }
    }

    return {
      librosaApplied: true,
      basicPitchApplied: Boolean(parsed.basicPitchApplied && basicPitchNotes.length >= 6),
      cleanedSamples,
      cleanedWavPath,
      basicPitchNotes,
      noiseSuppressionDb:
        typeof parsed.noiseSuppressionDb === 'number' ? parsed.noiseSuppressionDb : undefined,
    };
  } catch (err) {
    const reason =
      err instanceof Error ? err.message.slice(0, 140) : 'librosa_execution_failed';
    return {
      librosaApplied: false,
      basicPitchApplied: false,
      cleanedSamples: null,
      cleanedWavPath: null,
      basicPitchNotes: [],
      fallbackReason: reason,
    };
  }
}

function purifyVocalSamplesFallback(
  samples: Float32Array,
  sampleRate: number
): Float32Array {
  if (samples.length < sampleRate / 2) return samples;

  const out = new Float32Array(samples.length);
  let mean = 0;
  for (let i = 0; i < samples.length; i++) {
    mean += samples[i];
  }
  mean /= samples.length;

  let prev = 0;
  for (let i = 0; i < samples.length; i++) {
    const centered = samples[i] - mean;
    out[i] = centered - 0.65 * prev;
    prev = centered;
  }

  const hop = 256;
  const numFrames = Math.floor(out.length / hop);
  if (numFrames < 8) return out;

  const frameRms = new Float32Array(numFrames);
  const sortedRms: number[] = new Array(numFrames);
  for (let f = 0; f < numFrames; f++) {
    const start = f * hop;
    let sumSq = 0;
    for (let i = 0; i < hop; i++) {
      const v = out[start + i];
      sumSq += v * v;
    }
    const rms = Math.sqrt(sumSq / hop);
    frameRms[f] = rms;
    sortedRms[f] = rms;
  }

  sortedRms.sort((a, b) => a - b);
  const noiseFloor = sortedRms[Math.floor(numFrames * 0.15)] || 0;
  const gateThreshold = Math.max(0.008, noiseFloor * 1.85);

  let smoothedGain = 1.0;
  let peak = 1e-6;
  for (let f = 0; f < numFrames; f++) {
    const rms = frameRms[f];
    const targetGain =
      rms >= gateThreshold
        ? 1.0
        : Math.max(0.12, Math.pow(rms / gateThreshold, 1.6));
    smoothedGain = smoothedGain * 0.72 + targetGain * 0.28;

    const start = f * hop;
    for (let i = 0; i < hop; i++) {
      const val = out[start + i] * smoothedGain;
      out[start + i] = val;
      const absVal = Math.abs(val);
      if (absVal > peak) peak = absVal;
    }
  }

  const scale = peak > 1e-5 ? 0.92 / peak : 1.0;
  for (let i = 0; i < out.length; i++) {
    out[i] *= scale;
  }
  return out;
}

function selectBestMelodicWindow(
  samples: Float32Array,
  sampleRate: number,
  maxWindowSec = 22
): { startSample: number; endSample: number; startSec: number; durationSec: number } {
  const totalSec = samples.length / sampleRate;
  if (totalSec <= maxWindowSec + 2) {
    return {
      startSample: 0,
      endSample: samples.length,
      startSec: 0,
      durationSec: Number(totalSec.toFixed(2)),
    };
  }

  const secCount = Math.floor(totalSec);
  const secRms = new Float32Array(secCount);
  for (let s = 0; s < secCount; s++) {
    let sumSq = 0;
    const start = s * sampleRate;
    const end = Math.min(samples.length, start + sampleRate);
    for (let i = start; i < end; i++) {
      const v = samples[i];
      sumSq += v * v;
    }
    secRms[s] = Math.sqrt(sumSq / Math.max(1, end - start));
  }

  const winSecs = Math.min(maxWindowSec, secCount);
  let bestStartSec = 0;
  let bestScore = -1;

  for (let start = 0; start <= secCount - winSecs; start++) {
    let sum = 0;
    for (let j = 0; j < winSecs; j++) {
      sum += secRms[start + j];
    }
    const introBias = start >= 4 && totalSec > 35 ? 1.06 : 1.0;
    const score = (sum / winSecs) * introBias;
    if (score > bestScore) {
      bestScore = score;
      bestStartSec = start;
    }
  }

  const startSample = bestStartSec * sampleRate;
  const endSample = Math.min(samples.length, (bestStartSec + winSecs) * sampleRate);
  return {
    startSample,
    endSample,
    startSec: bestStartSec,
    durationSec: Number(((endSample - startSample) / sampleRate).toFixed(2)),
  };
}

function analyzeArabicRhythm(
  rhythmSamples: Float32Array,
  sampleRate: number
): RhythmAnalysisResult {
  if (rhythmSamples.length < sampleRate * 2) {
    return {
      bpm: 100,
      confidence: 0,
      isCompoundMeter: false,
      rhythmFeel: '4/4 إيقاع عربي متوسط',
      meterLabel: '4/4',
    };
  }

  const hopSize = 256;
  const frameRate = sampleRate / hopSize;
  const numFrames = Math.floor(rhythmSamples.length / hopSize);

  const rc = 1 / (2 * Math.PI * 320);
  const dt = 1 / sampleRate;
  const alpha = dt / (rc + dt);

  const lowEnv = new Float32Array(numFrames);
  const highEnv = new Float32Array(numFrames);
  let lpState = 0;

  for (let f = 0; f < numFrames; f++) {
    const start = f * hopSize;
    let lowSum = 0;
    let highSum = 0;
    for (let i = 0; i < hopSize; i++) {
      const x = rhythmSamples[start + i];
      lpState = lpState + alpha * (x - lpState);
      const hp = x - lpState;
      lowSum += lpState * lpState;
      highSum += hp * hp;
    }
    lowEnv[f] = Math.sqrt(lowSum / hopSize);
    highEnv[f] = Math.sqrt(highSum / hopSize);
  }

  const onset = new Float32Array(numFrames);
  let onsetMean = 0;
  for (let f = 1; f < numFrames; f++) {
    const dLow = Math.max(0, lowEnv[f] - lowEnv[f - 1]);
    const dHigh = Math.max(0, highEnv[f] - highEnv[f - 1]);
    const val = 0.62 * dLow + 0.38 * dHigh;
    onset[f] = val;
    onsetMean += val;
  }
  onsetMean /= Math.max(1, numFrames);

  let onsetVar = 0;
  for (let f = 0; f < numFrames; f++) {
    onset[f] = Math.max(0, onset[f] - onsetMean * 0.4);
    onsetVar += onset[f] * onset[f];
  }
  if (onsetVar < 1e-8) {
    return {
      bpm: 96,
      confidence: 0,
      isCompoundMeter: false,
      rhythmFeel: '4/4 إيقاع هادئ',
      meterLabel: '4/4',
    };
  }

  const minBpm = 58;
  const maxBpm = 176;
  const maxLag = Math.min(Math.floor((frameRate * 60) / minBpm), Math.floor(numFrames / 2));
  const minLag = Math.max(4, Math.floor((frameRate * 60) / maxBpm));

  const corrByLag = new Float32Array(maxLag + 1);
  let maxRawCorr = 0;

  for (let lag = minLag; lag <= maxLag; lag++) {
    let sum = 0;
    const limit = numFrames - lag;
    for (let i = 0; i < limit; i++) {
      sum += onset[i] * onset[i + lag];
    }
    const norm = sum / Math.max(1, limit);
    corrByLag[lag] = norm;
    if (norm > maxRawCorr) maxRawCorr = norm;
  }

  if (maxRawCorr <= 0) {
    return {
      bpm: 100,
      confidence: 0,
      isCompoundMeter: false,
      rhythmFeel: '4/4 إيقاع عربي متوسط',
      meterLabel: '4/4',
    };
  }

  let bestLag = minLag;
  let bestScore = -1;

  for (let lag = minLag; lag <= maxLag; lag++) {
    const bpm = (frameRate * 60) / lag;
    const logDist = Math.log2(bpm / 98);
    const arabicPrior = Math.exp(-0.5 * (logDist / 0.58) * (logDist / 0.58));

    const c1 = corrByLag[lag] / maxRawCorr;
    const lag2 = lag * 2 <= maxLag ? corrByLag[lag * 2] / maxRawCorr : c1 * 0.5;
    const lagHalf = Math.round(lag / 2);
    const cHalf = lagHalf >= minLag ? corrByLag[lagHalf] / maxRawCorr : 0;

    const score = (c1 * 0.62 + lag2 * 0.25 + cHalf * 0.13) * (0.55 + 0.45 * arabicPrior);
    if (score > bestScore) {
      bestScore = score;
      bestLag = lag;
    }
  }

  let refinedLag = bestLag;
  if (bestLag > minLag && bestLag < maxLag) {
    const y0 = corrByLag[bestLag - 1];
    const y1 = corrByLag[bestLag];
    const y2 = corrByLag[bestLag + 1];
    const denom = y0 - 2 * y1 + y2;
    if (Math.abs(denom) > 1e-12) {
      refinedLag = bestLag + 0.5 * ((y0 - y2) / denom);
    }
  }

  let detectedBpm = Math.round((frameRate * 60) / refinedLag);

  if (detectedBpm < 64 && detectedBpm * 2 <= 145) {
    detectedBpm = detectedBpm * 2;
  } else if (detectedBpm > 158 && detectedBpm / 2 >= 72) {
    detectedBpm = Math.round(detectedBpm / 2);
  }
  detectedBpm = Math.max(55, Math.min(180, detectedBpm));

  const lagSub3 = Math.round(refinedLag / 3);
  const lagSub2 = Math.round(refinedLag / 2);
  const lagBar2 = Math.round(refinedLag * 2);
  const lagBar3 = Math.round(refinedLag * 3);
  const lagBar4 = Math.round(refinedLag * 4);

  const sub3Corr = lagSub3 >= minLag && lagSub3 <= maxLag ? corrByLag[lagSub3] / maxRawCorr : 0;
  const sub2Corr = lagSub2 >= minLag && lagSub2 <= maxLag ? corrByLag[lagSub2] / maxRawCorr : 0;
  const bar2Corr = lagBar2 <= maxLag ? corrByLag[lagBar2] / maxRawCorr : 0;
  const bar3Corr = lagBar3 <= maxLag ? corrByLag[lagBar3] / maxRawCorr : 0;
  const bar4Corr = lagBar4 <= maxLag ? corrByLag[lagBar4] / maxRawCorr : bar2Corr;

  const dupleStrength = Math.max(sub2Corr, (bar2Corr + bar4Corr) * 0.5);
  const tripleStrength = sub3Corr * 0.6 + bar3Corr * 0.4;
  const isCompoundMeter =
    tripleStrength > dupleStrength * 1.18 &&
    bar3Corr > bar2Corr * 1.1 &&
    detectedBpm >= 78 &&
    detectedBpm <= 135;

  const meterLabel = isCompoundMeter ? '6/8' : '4/4';
  let rhythmFeel = '4/4 إيقاع مقسوم / بوب عربي متوازن';
  if (isCompoundMeter) {
    rhythmFeel = '6/8 إيقاع ثلاثي مركّب (راي مغاربي / خليجي)';
  } else if (detectedBpm < 84) {
    rhythmFeel = '4/4 إيقاع طربي بطيء وهادئ';
  } else if (detectedBpm <= 116) {
    rhythmFeel = '4/4 إيقاع مقسوم / بلدي / راي متوسط';
  } else if (detectedBpm <= 136) {
    rhythmFeel = '4/4 إيقاع شعبي / راي حماسي سريع';
  } else {
    rhythmFeel = '4/4 إيقاع سريع (مهرجانات / تراب حديث)';
  }

  const confidence = Number(Math.max(0, Math.min(1, bestScore)).toFixed(2));
  return {
    bpm: detectedBpm,
    confidence,
    isCompoundMeter,
    rhythmFeel,
    meterLabel,
  };
}

function yinDetectPitch(
  frame: Float32Array,
  sampleRate: number,
  minFreqHz = 120,
  maxFreqHz = 880,
  threshold = 0.18
): { freqHz: number; confidence: number } | null {
  const halfLen = Math.floor(frame.length / 2);
  const minTau = Math.max(2, Math.floor(sampleRate / maxFreqHz));
  const maxTau = Math.min(halfLen - 1, Math.floor(sampleRate / minFreqHz));
  if (maxTau <= minTau) return null;

  const diff = new Float32Array(maxTau + 1);
  for (let tau = 1; tau <= maxTau; tau++) {
    let sum = 0;
    for (let i = 0; i < halfLen; i++) {
      const delta = frame[i] - frame[i + tau];
      sum += delta * delta;
    }
    diff[tau] = sum;
  }

  const cmndf = new Float32Array(maxTau + 1);
  cmndf[0] = 1;
  let runningSum = 0;
  for (let tau = 1; tau <= maxTau; tau++) {
    runningSum += diff[tau];
    cmndf[tau] = runningSum > 0 ? (diff[tau] * tau) / runningSum : 1;
  }

  let bestTau = -1;
  for (let tau = minTau; tau < maxTau; tau++) {
    if (cmndf[tau] < threshold) {
      while (tau + 1 < maxTau && cmndf[tau + 1] < cmndf[tau]) {
        tau++;
      }
      bestTau = tau;
      break;
    }
  }

  if (bestTau === -1) {
    let minVal = 1;
    for (let tau = minTau; tau <= maxTau; tau++) {
      if (cmndf[tau] < minVal) {
        minVal = cmndf[tau];
        bestTau = tau;
      }
    }
    if (minVal > 0.28 || bestTau === -1) return null;
  }

  let refinedTau = bestTau;
  if (bestTau > 1 && bestTau < maxTau) {
    const s0 = cmndf[bestTau - 1];
    const s1 = cmndf[bestTau];
    const s2 = cmndf[bestTau + 1];
    const denom = 2 * (2 * s1 - s2 - s0);
    if (Math.abs(denom) > 1e-12) {
      refinedTau = bestTau + (s2 - s0) / denom;
    }
  }

  const freqHz = sampleRate / refinedTau;
  if (!Number.isFinite(freqHz) || freqHz < minFreqHz || freqHz > maxFreqHz) {
    return null;
  }

  const confidence = Math.max(0, Math.min(1, 1 - cmndf[bestTau]));
  return { freqHz, confidence };
}

function medianOf(values: number[]): number {
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 === 0
    ? (sorted[mid - 1] + sorted[mid]) / 2
    : sorted[mid];
}

function runBasicPitchArabicExtractor(
  vocalSamples: Float32Array,
  sampleRate: number,
  rhythm: RhythmAnalysisResult
): BasicPitchExtractionResult {
  const windowInfo = selectBestMelodicWindow(vocalSamples, sampleRate, 22);
  const segment = vocalSamples.subarray(windowInfo.startSample, windowInfo.endSample);

  const frameSize = 1024;
  const hopSize = 256;
  const numFrames = Math.max(0, Math.floor((segment.length - frameSize) / hopSize));

  if (numFrames < 10) {
    return {
      notes: [],
      microtonalDetected: false,
      estimatedTonic: 'C',
      estimatedMaqamHint: 'غير محدد',
      vocalRangeNote: 'غير محدد',
      syllableEstimate: 8,
      windowStartSec: windowInfo.startSec,
      windowDurationSec: windowInfo.durationSec,
    };
  }

  const rawMidi = new Array<number | null>(numFrames).fill(null);
  const frameRms = new Float32Array(numFrames);
  const frameConf = new Float32Array(numFrames);
  const frameBuf = new Float32Array(frameSize);

  let maxRms = 0;
  for (let f = 0; f < numFrames; f++) {
    const start = f * hopSize;
    let sumSq = 0;
    for (let i = 0; i < frameSize; i++) {
      const v = segment[start + i];
      frameBuf[i] = v;
      sumSq += v * v;
    }
    const rms = Math.sqrt(sumSq / frameSize);
    frameRms[f] = rms;
    if (rms > maxRms) maxRms = rms;
  }

  const energyGate = Math.max(0.015, maxRms * 0.14);

  for (let f = 0; f < numFrames; f++) {
    if (frameRms[f] < energyGate) continue;
    const start = f * hopSize;
    for (let i = 0; i < frameSize; i++) {
      frameBuf[i] = segment[start + i];
    }
    const det = yinDetectPitch(frameBuf, sampleRate, 125, 860, 0.18);
    if (det && det.confidence >= 0.72) {
      rawMidi[f] = 69 + 12 * Math.log2(det.freqHz / 440);
      frameConf[f] = det.confidence;
    }
  }

  const smoothMidi = new Array<number | null>(numFrames).fill(null);
  for (let f = 0; f < numFrames; f++) {
    if (rawMidi[f] === null) continue;
    const neighbors: number[] = [];
    for (let k = Math.max(0, f - 2); k <= Math.min(numFrames - 1, f + 2); k++) {
      if (rawMidi[k] !== null) neighbors.push(rawMidi[k] as number);
    }
    if (neighbors.length >= 2) {
      smoothMidi[f] = medianOf(neighbors);
    }
  }

  const frameDurSec = hopSize / sampleRate;
  const minNoteFrames = Math.max(4, Math.round(0.095 / frameDurSec));
  const maxGapFrames = Math.max(2, Math.round(0.045 / frameDurSec));
  const pitchBreakSemitones = 0.72;

  interface RawNoteSegment {
    startFrame: number;
    endFrame: number;
    midiValues: number[];
    rmsValues: number[];
  }

  const segments: RawNoteSegment[] = [];
  let active: RawNoteSegment | null = null;
  let gapCount = 0;

  const finalizeActive = () => {
    if (active && active.endFrame - active.startFrame + 1 >= minNoteFrames) {
      segments.push(active);
    }
    active = null;
    gapCount = 0;
  };

  for (let f = 0; f < numFrames; f++) {
    const m = smoothMidi[f];
    if (m === null) {
      if (active) {
        gapCount++;
        if (gapCount > maxGapFrames) {
          finalizeActive();
        }
      }
      continue;
    }

    gapCount = 0;
    if (!active) {
      active = {
        startFrame: f,
        endFrame: f,
        midiValues: [m],
        rmsValues: [frameRms[f]],
      };
      continue;
    }

    const recentMedian = medianOf(active.midiValues.slice(-6));
    const energyJump =
      f > 0 && frameRms[f - 1] > 0 && frameRms[f] / frameRms[f - 1] > 1.85 && active.midiValues.length >= minNoteFrames;

    if (Math.abs(m - recentMedian) > pitchBreakSemitones || energyJump) {
      finalizeActive();
      active = {
        startFrame: f,
        endFrame: f,
        midiValues: [m],
        rmsValues: [frameRms[f]],
      };
    } else {
      active.endFrame = f;
      active.midiValues.push(m);
      active.rmsValues.push(frameRms[f]);
    }
  }
  finalizeActive();

  const beatSec = 60 / Math.max(55, rhythm.bpm);
  const gridSec = rhythm.isCompoundMeter ? beatSec / 3 : beatSec / 4;
  const quantizeSoft = (t: number) => {
    const nearest = Math.round(t / gridSec) * gridSec;
    return Number((t + (nearest - t) * 0.35).toFixed(2));
  };

  const extractedNotes: MelodyNoteEvent[] = [];
  const pitchClassWeights = new Float32Array(12);
  let microtonalNotesCount = 0;
  let minMidiSeen = 127;
  let maxMidiSeen = 0;

  for (const seg of segments) {
    const medMidi = medianOf(seg.midiValues);
    const nearestMidi = Math.max(36, Math.min(84, Math.round(medMidi)));
    const centsOffset = Math.max(-50, Math.min(50, Math.round((medMidi - nearestMidi) * 100)));
    const frequencyHz = Number((440 * Math.pow(2, (medMidi - 69) / 12)).toFixed(2));

    const rawStart = seg.startFrame * frameDurSec;
    const rawEnd = (seg.endFrame + 1) * frameDurSec;
    const startTime = Math.max(0, quantizeSoft(rawStart));
    const endTime = Math.max(Number((startTime + 0.1).toFixed(2)), quantizeSoft(rawEnd));

    const avgRms =
      seg.rmsValues.reduce((acc, v) => acc + v, 0) / Math.max(1, seg.rmsValues.length);
    const velocity = Math.max(
      48,
      Math.min(118, Math.round(48 + (avgRms / Math.max(0.05, maxRms)) * 70))
    );

    const dur = endTime - startTime;
    pitchClassWeights[nearestMidi % 12] += dur;
    if (Math.abs(centsOffset) >= 24) {
      microtonalNotesCount++;
    }
    if (nearestMidi < minMidiSeen) minMidiSeen = nearestMidi;
    if (nearestMidi > maxMidiSeen) maxMidiSeen = nearestMidi;

    extractedNotes.push({
      startTime,
      endTime,
      pitch: nearestMidi,
      frequencyHz,
      centsOffset,
      noteName: midiToNoteName(nearestMidi, centsOffset),
      velocity,
    });
  }

  const finalNotes = extractedNotes.slice(0, 64);

  return summarizeNoteEventsForArabicMelody(
    finalNotes,
    rhythm,
    windowInfo.startSec,
    windowInfo.durationSec
  );
}

function summarizeNoteEventsForArabicMelody(
  notes: MelodyNoteEvent[],
  rhythm: RhythmAnalysisResult,
  windowStartSec: number,
  windowDurationSec: number
): BasicPitchExtractionResult {
  const finalNotes = notes.slice(0, 64);
  const pitchClassWeights = new Float32Array(12);
  let microtonalNotesCount = 0;
  let minMidiSeen = 127;
  let maxMidiSeen = 0;

  for (const note of finalNotes) {
    const dur = Math.max(0.05, note.endTime - note.startTime);
    const midi = Math.max(36, Math.min(84, Math.round(note.pitch)));
    pitchClassWeights[midi % 12] += dur;
    if (Math.abs(note.centsOffset || 0) >= 24) {
      microtonalNotesCount++;
    }
    if (midi < minMidiSeen) minMidiSeen = midi;
    if (midi > maxMidiSeen) maxMidiSeen = midi;
  }

  let tonicIdx = 0;
  let maxWeight = -1;
  for (let pc = 0; pc < 12; pc++) {
    if (pitchClassWeights[pc] > maxWeight) {
      maxWeight = pitchClassWeights[pc];
      tonicIdx = pc;
    }
  }
  const estimatedTonic = NOTE_NAMES[tonicIdx];
  const microtonalRatio = finalNotes.length > 0 ? microtonalNotesCount / finalNotes.length : 0;
  const microtonalDetected = microtonalNotesCount >= 2 && microtonalRatio >= 0.12;

  const relWeight = (semitones: number) => pitchClassWeights[(tonicIdx + semitones) % 12];
  let estimatedMaqamHint = `${estimatedTonic} Minor / Nahawand`;
  if (microtonalDetected) {
    if (relWeight(3) >= relWeight(4)) {
      estimatedMaqamHint = `مقام شرقي بربع تون (بياتي / صبا على ${estimatedTonic})`;
    } else {
      estimatedMaqamHint = `مقام شرقي بربع تون (راست / سيكاه على ${estimatedTonic})`;
    }
  } else if (relWeight(1) > relWeight(2) * 1.15 && relWeight(4) > relWeight(3)) {
    estimatedMaqamHint = `مقام حجاز (Hijaz على ${estimatedTonic})`;
  } else if (relWeight(1) > relWeight(2) * 1.15 && relWeight(3) >= relWeight(4)) {
    estimatedMaqamHint = `مقام كرد (Kurd على ${estimatedTonic})`;
  } else if (relWeight(4) > relWeight(3) * 1.2) {
    estimatedMaqamHint = `مقام عجم / Major على ${estimatedTonic}`;
  } else {
    estimatedMaqamHint = `مقام نهاوند / Minor على ${estimatedTonic}`;
  }

  const vocalRangeNote =
    finalNotes.length > 0
      ? `${midiToNoteName(minMidiSeen)} – ${midiToNoteName(maxMidiSeen)}`
      : 'غير محدد';

  const barSec = (60 / Math.max(55, rhythm.bpm)) * (rhythm.isCompoundMeter ? 3 : 4);
  const activeSpan =
    finalNotes.length >= 2
      ? Math.max(1, finalNotes[finalNotes.length - 1].endTime - finalNotes[0].startTime)
      : windowDurationSec;
  const notesPerBar = (finalNotes.length / Math.max(1, activeSpan)) * barSec;
  const syllableEstimate = Math.max(5, Math.min(14, Math.round(notesPerBar * 1.15)));

  return {
    notes: finalNotes,
    microtonalDetected,
    estimatedTonic,
    estimatedMaqamHint,
    vocalRangeNote,
    syllableEstimate,
    windowStartSec,
    windowDurationSec,
  };
}

export function createExtractMelodyHandler(deps: ExtractMelodyDeps) {
  return async function extractMelody(req: express.Request, res: express.Response) {
    if (!req.file) {
      res.status(400).json({ error: 'لم يتم رفع ملف صوتي.' });
      return;
    }

    if (!process.env.GEMINI_API_KEY) {
      res.status(500).json({ error: 'مفتاح GEMINI_API_KEY غير مضبوط على الخادم.' });
      return;
    }

    const mimeType = deps.normalizeAudioMimeType(req.file.mimetype, req.file.originalname);
    const workDir = await fs.promises.mkdtemp(path.join(os.tmpdir(), 'qafiya-melody-'));
    const ext = sanitizeAudioExtension(req.file.originalname);
    const rawInputPath = resolveConfinedPath(workDir, `input${ext}`);
    let uploadedFileName: string | null = null;

    try {
      await fs.promises.writeFile(rawInputPath, req.file.buffer);

      let rhythmResult: RhythmAnalysisResult | null = null;
      let pitchResult: BasicPitchExtractionResult | null = null;
      let preprocessingApplied = '';
      let usedLibrosaPreprocess = false;
      let usedPythonBasicPitch = false;
      let geminiAudioBuffer: Buffer = req.file.buffer;
      let geminiAudioMime = mimeType;

      try {
        const streams = await preprocessAudioForVocalsAndRhythm(rawInputPath, workDir);
        rhythmResult = analyzeArabicRhythm(streams.rhythmSamples, SAMPLE_RATE);

        const librosaRes = await preprocessVocalsWithLibrosa(streams.vocalClipPath, workDir);
        let purifiedVocalSamples = streams.vocalSamples;

        if (librosaRes.librosaApplied && librosaRes.cleanedSamples) {
          usedLibrosaPreprocess = true;
          purifiedVocalSamples = librosaRes.cleanedSamples;
          const snrNote =
            typeof librosaRes.noiseSuppressionDb === 'number' && librosaRes.noiseSuppressionDb > 0
              ? ` (−${librosaRes.noiseSuppressionDb} dB ضجيج)`
              : '';
          preprocessingApplied = `تنقية صوت المغني عبر librosa (HPSS + عزل NN-Filter + تقليل الضجيج الطيفي 115–3600Hz${snrNote}) + ${streams.preprocessingApplied}`;
        } else {
          purifiedVocalSamples = purifyVocalSamplesFallback(streams.vocalSamples, SAMPLE_RATE);
          preprocessingApplied = `${streams.preprocessingApplied} + بوابة ضجيج صوتية تكيفية (Adaptive Vocal Noise Gate)`;
        }

        if (librosaRes.basicPitchApplied && librosaRes.basicPitchNotes.length >= 6) {
          usedPythonBasicPitch = true;
          const windowInfo = selectBestMelodicWindow(purifiedVocalSamples, SAMPLE_RATE, 22);
          pitchResult = summarizeNoteEventsForArabicMelody(
            librosaRes.basicPitchNotes,
            rhythmResult,
            windowInfo.startSec,
            windowInfo.durationSec
          );
        } else {
          pitchResult = runBasicPitchArabicExtractor(
            purifiedVocalSamples,
            SAMPLE_RATE,
            rhythmResult
          );
        }

        const geminiClipPath = resolveConfinedPath(workDir, 'gemini_hook.mp3');
        const clipStart = Math.max(0, pitchResult.windowStartSec);
        await execFileAsync(
          'ffmpeg',
          [
            '-y',
            '-hide_banner',
            '-loglevel',
            'error',
            '-ss',
            String(clipStart),
            '-i',
            rawInputPath,
            '-t',
            '30',
            '-ar',
            '24000',
            '-ac',
            '1',
            '-b:a',
            '96k',
            geminiClipPath,
          ],
          { timeout: 12000 }
        );
        if (fs.existsSync(geminiClipPath)) {
          geminiAudioBuffer = await fs.promises.readFile(geminiClipPath);
          geminiAudioMime = 'audio/mp3';
        }
      } catch (dspErr) {
        console.warn('[extractMelody DSP/FFmpeg/librosa preprocessing warning]', dspErr);
      }

      const inlineThresholdBytes = 15 * 1024 * 1024;
      let audioPart:
        | { inlineData: { mimeType: string; data: string } }
        | { fileData: { mimeType: string; fileUri: string } };

      if (geminiAudioBuffer.length <= inlineThresholdBytes) {
        audioPart = {
          inlineData: {
            mimeType: geminiAudioMime,
            data: geminiAudioBuffer.toString('base64'),
          },
        };
      } else {
        const uploaded = await deps.aiBeta.files.upload({
          file: rawInputPath,
          config: { mimeType },
        });
        uploadedFileName = uploaded.name ?? null;
        if (!uploaded.uri) {
          throw new Error('تعذر رفع الملف الصوتي لتحليل اللحن.');
        }
        audioPart = {
          fileData: {
            mimeType: uploaded.mimeType || mimeType,
            fileUri: uploaded.uri,
          },
        };
      }

      const styleIds = STYLES_11.map((s) => s.id).join(', ');
      const moodList = ALLOWED_MOODS.join(', ');

      const dspAnchorBlock =
        rhythmResult && pitchResult
          ? `
قياسات صوتية حقيقية مستخرجة مسبقاً بعد عزل صوت المغني (اعتمد عليها كمرجع دقيق ولا تخالفها إلا عند الضرورة القصوى):
- السرعة الإيقاعية المقاسة حسابياً: ${rhythmResult.bpm} BPM (ثقة ${Math.round(rhythmResult.confidence * 100)}%، الوزن الإيقاعي: ${rhythmResult.meterLabel} — ${rhythmResult.rhythmFeel}).
- المقام/السلم المقاس من الترددات: ${pitchResult.estimatedMaqamHint}${pitchResult.microtonalDetected ? ' (تم رصد أرباع تون شرقية حقيقية)' : ''}.
- المدى الصوتي المقاس للمغني: ${pitchResult.vocalRangeNote}.
- عدد النغمات اللحنية المستخرجة من الصوت المعزول: ${pitchResult.notes.length} نغمة (المقطع الأنسب يبدأ عند الثانية ${pitchResult.windowStartSec}).
- متوسط المقاطع الصوتية التقديري للشطر: ${pitchResult.syllableEstimate}.`
          : '';

      const melodyPrompt = `حلّل المقطع الصوتي المرفق وافصل خط اللحن الرئيسي عن الخلفية الموسيقية (بدون نسخ أي كلمات مغناة)، وأعد JSON دقيقاً يحتوي على برومبت لحن وتوزيع موسيقي شامل ومكثف جاهز لمنصة Suno (مجموع الأقسام الإنجليزية الستة بين 750 و960 حرفاً، ولا يتجاوز 1000 حرف إطلاقاً):${dspAnchorBlock}
1. sunoOverview (بالإنجليزية فقط، 110 إلى 150 حرف): النوع الموسيقي الدقيق والطابع الإقليمي والمزاج والسرعة الدقيقة BPM والوزن الإيقاعي والـ groove.
2. sunoHarmonyAndMelody (بالإنجليزية فقط، 120 إلى 160 حرف): المقام أو السلم الموسيقي وتدرج الكوردات وحركة الباس ورسم الخط اللحني الرئيسي والزخارف.
3. sunoInstrumentation (بالإنجليزية فقط، 130 إلى 170 حرف): الآلات الموسيقية بدقة بصيغة المفرد فقط بالإنجليزية (مثل oud, violin, qanun, darbuka, bendir, accordion, bass, synth) ودور كل منها.
4. sunoSectionArrangement (بالإنجليزية فقط، 150 إلى 190 حرف): تطور التوزيع لـ Suno عبر الأقسام (Intro, Verse, Pre-Chorus, Chorus, Solo/Break, Bridge, Outro) والديناميكيات.
5. sunoVocalDirection (بالإنجليزية فقط، 110 إلى 150 حرف): خامة الصوت والطبقة والفيبراتو والتقطيع الغنائي والهارموني الخلفي الملائم للحن.
6. sunoMixAndMastering (بالإنجليزية فقط، 100 إلى 140 حرف): هندسة المزج والصدى وتوزيع الستيريو والملمس الصوتي العام.
- تنبيه صارم لـ Suno: ممنوع ذكر أسماء فنانين حقيقيين أو عبارات دعاية في جميع الحقول الإنجليزية، واستخدم صيغة المفرد للآلات فقط، وحافظ على الإيجاز المكثف بحيث لا يتعدى المجموع 1000 حرف.
7. bpm: سرعة الإيقاع كرقم صحيح بين 55 و180.
8. musicalKey: المقام أو السلم الموسيقي التقديري بدقة.
9. instruments: أبرز الآلات المسموعة بالعربية مفصولة بفواصل.
10. rhythmAndMood: وصف عربي مفصل (جملتان إلى ثلاث جمل) لطبيعة اللحن والإيقاع العربي وتصاعد الجمل اللحنية عبر الأقسام.
11. vocalPattern: وصف عربي مفصل للتقطيع الغنائي والمدّات والوقفات والعُرَب الصوتية المطلوبة لتنسجم مع اللحن.
12. vocalSeparationSummary: وصف عربي مفصل لمسار وطبقة خط الغناء/اللحن الرئيسي المعزول.
13. accompanimentSummary: وصف عربي مفصل للخلفية الموسيقية والآلات الإيقاعية والوترية المعزولة.
14. syllableTargetPerPhrase: متوسط المقاطع الصوتية لكل شطر (رقم صحيح بين 4 و16).
15. noteEvents: 16 إلى 24 نغمة احتياطية تمثل الجملة اللحنية (startTime, endTime تصاعدياً بالثواني من 0.0، pitch بين 40 و84، noteName مثل C4، velocity بين 60 و110).
16. suggestedStyleId: من [${styleIds}].
17. suggestedMood: من [${moodList}].`;

      const melodyConfig = {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            sunoOverview: {
              type: Type.STRING,
              description:
                'Concise, dense English Suno style overview (110-150 chars): genre, sub-genre, regional feel, mood, exact BPM, time signature & groove. No real artist names.',
            },
            sunoHarmonyAndMelody: {
              type: Type.STRING,
              description:
                'Concise English harmony & melody summary (120-160 chars): key/maqam, chord loop, bassline movement, and main melodic contour/ornamentation.',
            },
            sunoInstrumentation: {
              type: Type.STRING,
              description:
                'Concise English instrumentation (130-170 chars) using singular English instrument names only (e.g. oud, violin, qanun, darbuka, bass, synth) and their roles.',
            },
            sunoSectionArrangement: {
              type: Type.STRING,
              description:
                'Concise English Suno arrangement progression (150-190 chars): Intro, Verse, Pre-Chorus, Chorus, Solo/Break, Bridge, Outro energy and layering.',
            },
            sunoVocalDirection: {
              type: Type.STRING,
              description:
                'Concise English vocal blueprint for Suno (110-150 chars): vocal timbre, register, vibrato, phrasing cadence, and backing harmony.',
            },
            sunoMixAndMastering: {
              type: Type.STRING,
              description:
                'Concise English mix & sonic texture (100-140 chars): reverb depth, stereo width, tonal warmth, and studio texture.',
            },
            bpm: { type: Type.INTEGER },
            musicalKey: { type: Type.STRING },
            instruments: { type: Type.STRING },
            rhythmAndMood: { type: Type.STRING },
            vocalPattern: { type: Type.STRING },
            vocalSeparationSummary: { type: Type.STRING },
            accompanimentSummary: { type: Type.STRING },
            syllableTargetPerPhrase: { type: Type.INTEGER },
            noteEvents: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  startTime: { type: Type.NUMBER },
                  endTime: { type: Type.NUMBER },
                  pitch: { type: Type.INTEGER },
                  noteName: { type: Type.STRING },
                  velocity: { type: Type.INTEGER },
                },
                required: ['startTime', 'endTime', 'pitch', 'noteName', 'velocity'],
              },
            },
            suggestedStyleId: { type: Type.STRING },
            suggestedMood: { type: Type.STRING },
          },
          required: [
            'sunoOverview',
            'sunoHarmonyAndMelody',
            'sunoInstrumentation',
            'sunoSectionArrangement',
            'sunoVocalDirection',
            'sunoMixAndMastering',
            'bpm',
            'musicalKey',
            'instruments',
            'rhythmAndMood',
            'vocalPattern',
            'vocalSeparationSummary',
            'accompanimentSummary',
            'syllableTargetPerPhrase',
            'noteEvents',
            'suggestedStyleId',
            'suggestedMood',
          ],
        },
      };

      const clientToUse = 'fileData' in audioPart ? deps.aiBeta : deps.ai;
      let response;
      try {
        response = await deps.withRetry(() =>
          deps.withTimeout(
            clientToUse.models.generateContent({
              model: 'gemini-4-hydrogen',
              contents: { parts: [audioPart, { text: melodyPrompt }] },
              config: {
                ...melodyConfig,
                thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
              },
            }),
            60000
          )
        );
      } catch (primaryErr) {
        if (deps.shouldFallbackModel(primaryErr)) {
          response = await deps.withRetry(() =>
            deps.withTimeout(
              clientToUse.models.generateContent({
                model: 'gemini-3.1-flash-lite',
                contents: { parts: [audioPart, { text: melodyPrompt }] },
                config: melodyConfig,
              }),
              45000
            )
          );
        } else {
          throw primaryErr;
        }
      }

      const parsed = deps.parseModelJson(response.text || '') as {
        sunoOverview?: string;
        sunoHarmonyAndMelody?: string;
        sunoInstrumentation?: string;
        sunoSectionArrangement?: string;
        sunoVocalDirection?: string;
        sunoMixAndMastering?: string;
        sunoStyle?: string;
        bpm?: number;
        musicalKey?: string;
        instruments?: string;
        rhythmAndMood?: string;
        vocalPattern?: string;
        vocalSeparationSummary?: string;
        accompanimentSummary?: string;
        syllableTargetPerPhrase?: number;
        noteEvents?: Record<string, unknown>[];
        suggestedStyleId?: string;
        suggestedMood?: string;
      };

      const validStyleId = STYLES_11.some((s) => s.id === parsed.suggestedStyleId)
        ? (parsed.suggestedStyleId as string)
        : 'shaabi';
      const validMood = (ALLOWED_MOODS as readonly string[]).includes(parsed.suggestedMood || '')
        ? (parsed.suggestedMood as string)
        : 'رومانسي';

      const useRealDspNotes = Boolean(pitchResult && pitchResult.notes.length >= 6);
      let finalNotes: MelodyNoteEvent[];

      if (useRealDspNotes && pitchResult) {
        finalNotes = pitchResult.notes;
      } else {
        const rawNotes = Array.isArray(parsed.noteEvents) ? parsed.noteEvents : [];
        finalNotes = rawNotes
          .slice(0, 48)
          .map((item: Record<string, unknown>, idx: number) => {
            const pitch =
              typeof item.pitch === 'number'
                ? Math.max(36, Math.min(84, Math.round(item.pitch)))
                : 60;
            const startTime =
              typeof item.startTime === 'number' && Number.isFinite(item.startTime)
                ? Math.max(0, Number(item.startTime.toFixed(2)))
                : Number((idx * 0.35).toFixed(2));
            const endTimeRaw =
              typeof item.endTime === 'number' && Number.isFinite(item.endTime)
                ? Number(item.endTime.toFixed(2))
                : startTime + 0.3;
            const endTime = Math.max(Number((startTime + 0.1).toFixed(2)), endTimeRaw);
            const velocity =
              typeof item.velocity === 'number'
                ? Math.max(40, Math.min(120, Math.round(item.velocity)))
                : 85;
            const noteName =
              typeof item.noteName === 'string' && item.noteName.trim()
                ? item.noteName.trim()
                : midiToNoteName(pitch);
            return {
              startTime,
              endTime,
              pitch,
              frequencyHz: Number((440 * Math.pow(2, (pitch - 69) / 12)).toFixed(2)),
              centsOffset: 0,
              noteName,
              velocity,
            };
          })
          .sort((a, b) => a.startTime - b.startTime);
      }

      const modelBpm =
        typeof parsed.bpm === 'number' ? Math.max(55, Math.min(180, Math.round(parsed.bpm))) : 100;
      const safeBpm =
        rhythmResult && rhythmResult.confidence >= 0.22 ? rhythmResult.bpm : modelBpm;

      const syllableTargetPerPhrase =
        useRealDspNotes && pitchResult
          ? pitchResult.syllableEstimate
          : typeof parsed.syllableTargetPerPhrase === 'number'
          ? Math.max(4, Math.min(16, Math.round(parsed.syllableTargetPerPhrase)))
          : 8;

      const assembledSunoParts = [
        parsed.sunoOverview?.trim(),
        parsed.sunoHarmonyAndMelody?.trim(),
        parsed.sunoInstrumentation?.trim(),
        parsed.sunoSectionArrangement?.trim(),
        parsed.sunoVocalDirection?.trim(),
        parsed.sunoMixAndMastering?.trim(),
      ].filter(Boolean) as string[];

      const combinedSunoStyle =
        assembledSunoParts.length > 0
          ? assembledSunoParts.join(' ')
          : (parsed.sunoStyle || '').trim();

      const sunoWithBpm = /\b\d{2,3}\s*BPM\b/i.test(combinedSunoStyle)
        ? combinedSunoStyle.replace(/\b\d{2,3}\s*BPM\b/i, `${safeBpm} BPM`)
        : `${combinedSunoStyle}, ${safeBpm} BPM`;

      const musicalKey =
        parsed.musicalKey && parsed.musicalKey.trim() && parsed.musicalKey !== 'غير محدد'
          ? parsed.musicalKey.trim()
          : pitchResult?.estimatedMaqamHint || 'غير محدد';

      recordMelodyExtraction();
      res.json({
        success: true,
        melody: {
          sunoStyle: deps.clampStyleLength(sunoWithBpm, 1000),
          bpm: safeBpm,
          musicalKey,
          instruments: parsed.instruments || 'إيقاع وآلات وترية',
          rhythmAndMood: parsed.rhythmAndMood || '',
          vocalPattern: parsed.vocalPattern || '',
          vocalSeparationSummary: parsed.vocalSeparationSummary || '',
          accompanimentSummary: parsed.accompanimentSummary || '',
          syllableTargetPerPhrase,
          noteEvents: finalNotes,
          suggestedStyleId: validStyleId,
          suggestedMood: validMood,
          detectedRhythmFeel: rhythmResult?.rhythmFeel,
          microtonalDetected: Boolean(pitchResult?.microtonalDetected),
          preprocessingApplied: preprocessingApplied || undefined,
          pitchExtractionEngine: usedPythonBasicPitch
            ? 'basic-pitch (بعد تنقية librosa وتقليل الضجيج)'
            : useRealDspNotes
            ? usedLibrosaPreprocess
              ? 'Basic-Pitch Arabic DSP (بعد تنقية librosa)'
              : 'Basic-Pitch Arabic DSP (YIN + عزل غنائي وبوابة ضجيج)'
            : 'تحليل صوتي متعدد الوسائط',
        },
      });
    } catch (err) {
      const parsed = deps.getApiErrorMessage(err);
      if (parsed.status === 429 && parsed.retryAfterSeconds) {
        console.warn(`[/api/extract-melody 429] Rate-limited; retry after ${parsed.retryAfterSeconds}s`);
        res.setHeader('Retry-After', String(parsed.retryAfterSeconds));
      } else {
        console.error('[/api/extract-melody error]', err);
      }
      res.status(parsed.status).json({
        error: parsed.message,
        ...(parsed.retryAfterSeconds ? { retryAfterSeconds: parsed.retryAfterSeconds } : {}),
      });
    } finally {
      fs.promises.rm(workDir, { recursive: true, force: true }).catch(() => undefined);
      if (uploadedFileName) {
        deps.aiBeta.files.delete({ name: uploadedFileName }).catch(() => undefined);
      }
    }
  };
}
