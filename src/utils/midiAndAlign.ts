import { ExtractedMelody, MelodyAlignmentEntry, MelodyNoteEvent } from '../types.ts';

const NOTE_NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];

export function midiPitchToNoteName(pitch: number): string {
  const clamped = Math.max(0, Math.min(127, Math.round(pitch)));
  const octave = Math.floor(clamped / 12) - 1;
  return `${NOTE_NAMES[clamped % 12]}${octave}`;
}

export function midiPitchToFrequency(pitch: number): number {
  return 440 * Math.pow(2, (pitch - 69) / 12);
}

function writeVarLen(value: number): number[] {
  let v = Math.max(0, Math.floor(value));
  const bytes = [v & 0x7f];
  while ((v >>= 7) > 0) {
    bytes.unshift((v & 0x7f) | 0x80);
  }
  return bytes;
}

export function buildMidiFileBytes(notes: MelodyNoteEvent[], bpm: number): Uint8Array {
  const safeBpm = Math.max(40, Math.min(220, Math.round(bpm || 100)));
  const ticksPerBeat = 480;
  const microsecondsPerBeat = Math.round(60_000_000 / safeBpm);

  interface RawMidiEvent {
    tick: number;
    order: number;
    bytes: number[];
  }

  const events: RawMidiEvent[] = [
    {
      tick: 0,
      order: 0,
      bytes: [
        0xff,
        0x51,
        0x03,
        (microsecondsPerBeat >> 16) & 0xff,
        (microsecondsPerBeat >> 8) & 0xff,
        microsecondsPerBeat & 0xff,
      ],
    },
  ];

  const secondsToTicks = (seconds: number) =>
    Math.max(0, Math.round((seconds * safeBpm * ticksPerBeat) / 60));

  for (const n of notes) {
    const pitch = Math.max(24, Math.min(108, Math.round(n.pitch)));
    const velocity = Math.max(30, Math.min(127, Math.round(n.velocity || 85)));
    const startTick = secondsToTicks(n.startTime);
    const endTick = Math.max(startTick + 60, secondsToTicks(n.endTime));

    const cents = typeof n.centsOffset === 'number' ? Math.max(-50, Math.min(50, n.centsOffset)) : 0;
    if (Math.abs(cents) >= 12) {
      // Standard +/- 2 semitones (+/- 200 cents) MIDI pitch bend range (center = 8192)
      const bendVal = Math.max(0, Math.min(16383, Math.round(8192 + (cents / 200) * 8192)));
      const lsb = bendVal & 0x7f;
      const msb = (bendVal >> 7) & 0x7f;
      events.push({ tick: startTick, order: 1, bytes: [0xe0, lsb, msb] });
      events.push({ tick: endTick, order: 2, bytes: [0xe0, 0x00, 0x40] });
    }

    events.push({ tick: startTick, order: 2, bytes: [0x90, pitch, velocity] });
    events.push({ tick: endTick, order: 1, bytes: [0x80, pitch, 0] });
  }

  events.sort((a, b) => (a.tick !== b.tick ? a.tick - b.tick : a.order - b.order));

  const trackData: number[] = [];
  let prevTick = 0;
  for (const ev of events) {
    const delta = Math.max(0, ev.tick - prevTick);
    prevTick = ev.tick;
    trackData.push(...writeVarLen(delta), ...ev.bytes);
  }
  // End of track meta event
  trackData.push(0x00, 0xff, 0x2f, 0x00);

  const trackLen = trackData.length;
  const header = [
    0x4d, 0x54, 0x68, 0x64, // MThd
    0x00, 0x00, 0x00, 0x06, // header length
    0x00, 0x00, // format 0
    0x00, 0x01, // 1 track
    (ticksPerBeat >> 8) & 0xff,
    ticksPerBeat & 0xff,
    0x4d, 0x54, 0x72, 0x6b, // MTrk
    (trackLen >> 24) & 0xff,
    (trackLen >> 16) & 0xff,
    (trackLen >> 8) & 0xff,
    trackLen & 0xff,
  ];

  return new Uint8Array([...header, ...trackData]);
}

export function downloadMelodyMidi(melody: ExtractedMelody, filenameBase = 'qafiya_melody'): void {
  const notes = melody.noteEvents;
  if (!notes || notes.length === 0) return;
  const bytes = buildMidiFileBytes(notes, melody.bpm);
  const copy = new Uint8Array(bytes.length);
  copy.set(bytes);
  const blob = new Blob([copy.buffer], { type: 'audio/midi' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `${filenameBase}.mid`;
  link.click();
  URL.revokeObjectURL(url);
}

export function alignLyricsWithMelody(
  noteEvents: MelodyNoteEvent[] | undefined,
  lyrics: string
): MelodyAlignmentEntry[] {
  if (!noteEvents || noteEvents.length === 0 || !lyrics.trim()) return [];

  const sungWords: string[] = [];
  for (const rawLine of lyrics.split('\n')) {
    const trimmed = rawLine.trim();
    if (!trimmed || /^\[[^\]]+\]$/.test(trimmed)) continue;
    const withoutCues = trimmed.replace(/\[[^\]]+\]/g, ' ').trim();
    if (!withoutCues) continue;
    for (const token of withoutCues.split(/\s+/)) {
      if (token) sungWords.push(token);
    }
  }

  if (sungWords.length === 0) return [];

  const numNotes = noteEvents.length;
  const totalWords = sungWords.length;
  const aligned: MelodyAlignmentEntry[] = [];

  for (let i = 0; i < totalWords; i++) {
    const startIdx = Math.min(numNotes - 1, Math.floor((i * numNotes) / totalWords));
    const endIdx = Math.max(
      startIdx,
      Math.min(numNotes - 1, Math.floor(((i + 1) * numNotes) / totalWords) - 1)
    );
    const startNote = noteEvents[startIdx];
    const endNote = noteEvents[endIdx];
    aligned.push({
      word: sungWords[i],
      startNote: startIdx + 1,
      endNote: endIdx + 1,
      startTime: startNote.startTime,
      endTime: endNote.endTime,
      noteName: startNote.noteName || midiPitchToNoteName(startNote.pitch),
    });
  }

  return aligned;
}

export function playExtractedMelodyNotes(
  noteEvents: MelodyNoteEvent[],
  onActiveChange?: (index: number | null) => void
): () => void {
  if (!noteEvents.length || typeof window === 'undefined') {
    onActiveChange?.(null);
    return () => undefined;
  }

  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) {
    onActiveChange?.(null);
    return () => undefined;
  }

  const ctx = new AudioCtx();
  const baseStart = noteEvents[0].startTime;
  const now = ctx.currentTime + 0.05;
  const timers: number[] = [];
  let stopped = false;

  const stop = () => {
    if (stopped) return;
    stopped = true;
    timers.forEach((id) => window.clearTimeout(id));
    onActiveChange?.(null);
    ctx.close().catch(() => undefined);
  };

  // Master warm vocal/ney-like filter bus so the extracted melody sounds musical and clear
  const masterFilter = ctx.createBiquadFilter();
  masterFilter.type = 'lowpass';
  masterFilter.frequency.setValueAtTime(1650, now);
  masterFilter.Q.setValueAtTime(1.1, now);

  const masterGain = ctx.createGain();
  masterGain.gain.setValueAtTime(0.85, now);
  masterFilter.connect(masterGain);
  masterGain.connect(ctx.destination);

  noteEvents.forEach((note, idx) => {
    const relStart = Math.max(0, note.startTime - baseStart);
    const duration = Math.max(0.11, Math.min(1.8, note.endTime - note.startTime));
    const freqHz =
      typeof note.frequencyHz === 'number' && note.frequencyHz >= 70 && note.frequencyHz <= 1400
        ? note.frequencyHz
        : midiPitchToFrequency(note.pitch + (note.centsOffset ?? 0) / 100);

    const oscMain = ctx.createOscillator();
    const oscWarm = ctx.createOscillator();
    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    const gain = ctx.createGain();

    oscMain.type = 'triangle';
    oscWarm.type = 'sawtooth';
    oscMain.frequency.setValueAtTime(freqHz, now + relStart);
    oscWarm.frequency.setValueAtTime(freqHz, now + relStart);

    // Subtle vocal vibrato on sustained notes (> 220ms)
    lfo.type = 'sine';
    lfo.frequency.setValueAtTime(5.2, now + relStart);
    lfoGain.gain.setValueAtTime(duration > 0.22 ? freqHz * 0.006 : 0, now + relStart);
    lfo.connect(lfoGain);
    lfoGain.connect(oscMain.frequency);
    lfoGain.connect(oscWarm.frequency);

    const warmMix = ctx.createGain();
    warmMix.gain.setValueAtTime(0.22, now + relStart);

    const peakGain = Math.max(0.07, Math.min(0.26, (note.velocity / 127) * 0.24));
    const attack = Math.min(0.035, duration * 0.22);
    const sustainEnd = Math.max(attack + 0.02, duration * 0.78);

    gain.gain.setValueAtTime(0.0001, now + relStart);
    gain.gain.linearRampToValueAtTime(peakGain, now + relStart + attack);
    gain.gain.setValueAtTime(peakGain * 0.85, now + relStart + sustainEnd);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + relStart + duration + 0.04);

    oscMain.connect(gain);
    oscWarm.connect(warmMix);
    warmMix.connect(gain);
    gain.connect(masterFilter);

    oscMain.start(now + relStart);
    oscWarm.start(now + relStart);
    lfo.start(now + relStart);
    oscMain.stop(now + relStart + duration + 0.06);
    oscWarm.stop(now + relStart + duration + 0.06);
    lfo.stop(now + relStart + duration + 0.06);

    timers.push(
      window.setTimeout(() => {
        if (!stopped) onActiveChange?.(idx);
      }, Math.round(relStart * 1000))
    );
  });

  const last = noteEvents[noteEvents.length - 1];
  const totalMs = Math.max(400, Math.round((last.endTime - baseStart + 0.3) * 1000));
  timers.push(window.setTimeout(stop, totalMs));

  return stop;
}
