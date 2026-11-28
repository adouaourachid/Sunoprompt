/**
 * Client-side audio preparation for melody extraction.
 * Preserves original stereo files up to 10 MB so the server's FFmpeg vocal-isolation
 * preprocessing (Mid-Channel extraction + 22050 Hz DSP) receives full stereo fidelity.
 * Only trims very large files (> 10 MB) to a clean 45s stereo 22050 Hz WAV around the
 * most energetic musical section.
 */

function writeAscii(view: DataView, offset: number, text: string) {
  for (let i = 0; i < text.length; i++) {
    view.setUint8(offset + i, text.charCodeAt(i));
  }
}

function encodeStereoWav(left: Float32Array, right: Float32Array, sampleRate: number): Blob {
  const numSamples = left.length;
  const numChannels = 2;
  const dataSize = numSamples * numChannels * 2;
  const buffer = new ArrayBuffer(44 + dataSize);
  const view = new DataView(buffer);

  writeAscii(view, 0, 'RIFF');
  view.setUint32(4, 36 + dataSize, true);
  writeAscii(view, 8, 'WAVE');
  writeAscii(view, 12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true); // PCM
  view.setUint16(22, numChannels, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * numChannels * 2, true);
  view.setUint16(32, numChannels * 2, true);
  view.setUint16(34, 16, true);
  writeAscii(view, 36, 'data');
  view.setUint32(40, dataSize, true);

  let offset = 44;
  for (let i = 0; i < numSamples; i++) {
    const l = Math.max(-1, Math.min(1, left[i]));
    const r = Math.max(-1, Math.min(1, right[i]));
    view.setInt16(offset, l < 0 ? l * 0x8000 : l * 0x7fff, true);
    offset += 2;
    view.setInt16(offset, r < 0 ? r * 0x8000 : r * 0x7fff, true);
    offset += 2;
  }

  return new Blob([buffer], { type: 'audio/wav' });
}

function findEnergeticStartSec(decoded: AudioBuffer, clipDuration: number): number {
  const totalSec = Math.floor(decoded.duration);
  const winSec = Math.floor(clipDuration);
  if (totalSec <= winSec + 2) return 0;

  const ch0 = decoded.getChannelData(0);
  const sr = decoded.sampleRate;
  const secRms = new Float32Array(totalSec);

  for (let s = 0; s < totalSec; s++) {
    const start = s * sr;
    const end = Math.min(ch0.length, start + sr);
    let sumSq = 0;
    for (let i = start; i < end; i += 8) {
      const v = ch0[i];
      sumSq += v * v;
    }
    secRms[s] = Math.sqrt(sumSq / Math.max(1, (end - start) / 8));
  }

  let bestStart = 0;
  let bestScore = -1;
  for (let start = 0; start <= totalSec - winSec; start++) {
    let sum = 0;
    for (let j = 0; j < winSec; j++) {
      sum += secRms[start + j];
    }
    const score = sum / winSec;
    if (score > bestScore) {
      bestScore = score;
      bestStart = start;
    }
  }
  return bestStart;
}

export async function prepareAudioForMelodyExtraction(file: File): Promise<File> {
  // Keep original stereo files <= 10 MB intact so server-side FFmpeg vocal isolation
  // and Arabic rhythm analysis receive full stereo & harmonic detail.
  if (file.size <= 10 * 1024 * 1024) {
    return file;
  }

  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx || typeof OfflineAudioContext === 'undefined') {
    return file;
  }

  const ctx = new AudioCtx();
  try {
    const arrayBuffer = await file.arrayBuffer();
    const decoded = await ctx.decodeAudioData(arrayBuffer.slice(0));

    const targetRate = 22050;
    const maxSeconds = 45;
    const clipDuration = Math.min(decoded.duration, maxSeconds);
    const startOffset = findEnergeticStartSec(decoded, clipDuration);
    const frameCount = Math.max(1, Math.floor(clipDuration * targetRate));
    const channels = Math.min(2, Math.max(1, decoded.numberOfChannels));

    const offline = new OfflineAudioContext(channels, frameCount, targetRate);
    const source = offline.createBufferSource();
    source.buffer = decoded;
    source.connect(offline.destination);
    source.start(0, startOffset, clipDuration);

    const rendered = await offline.startRendering();
    const left = rendered.getChannelData(0);
    const right = rendered.numberOfChannels > 1 ? rendered.getChannelData(1) : left;
    const wavBlob = encodeStereoWav(left, right, targetRate);

    if (wavBlob.size < file.size) {
      const baseName = file.name.replace(/\.[^.]+$/, '') || 'melody';
      return new File([wavBlob], `${baseName}_clip.wav`, { type: 'audio/wav' });
    }
    return file;
  } catch {
    return file;
  } finally {
    ctx.close().catch(() => undefined);
  }
}
