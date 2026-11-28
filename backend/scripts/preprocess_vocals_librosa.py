#!/usr/bin/env python3
"""
Librosa vocal purification & noise-reduction preprocessor for Basic-Pitch melody extraction.

Pipeline:
1. Load mono 22050 Hz audio and trim leading/trailing silence.
2. Harmonic-Percussive Source Separation (HPSS) to discard drums/percussion transients.
3. Nearest-Neighbor vocal/accompaniment separation (librosa.decompose.nn_filter + softmask)
   to isolate foreground lead vocals from repeating background instruments.
4. Spectral noise-floor subtraction + vocal bandpass masking (115 Hz - 3600 Hz) to strip hiss,
   rumble, and room noise while preserving Arabic vocal fundamentals & microtonal ornaments.
5. Peak normalization and 16-bit PCM WAV export.
6. Optional direct `basic-pitch` inference if the `basic_pitch` package is installed.
"""

import json
import math
import os
import sys
import wave


NOTE_NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B']
TARGET_SR = 22050


def midi_to_note_name(midi_val: float) -> tuple[int, int, str]:
    nearest = max(36, min(84, int(round(midi_val))))
    cents = max(-50, min(50, int(round((midi_val - nearest) * 100))))
    octave = (nearest // 12) - 1
    base = f"{NOTE_NAMES[nearest % 12]}{octave}"
    if cents <= -25:
        name = f"{base}½♭"
    elif cents >= 25:
        name = f"{base}½♯"
    else:
        name = base
    return nearest, cents, name


def write_pcm16_wav(path: str, samples, sr: int) -> None:
    import numpy as np

    clipped = np.clip(samples, -1.0, 1.0)
    pcm16 = (clipped * 32767.0).astype(np.int16)
    with wave.open(path, 'wb') as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2)
        wf.setframerate(sr)
        wf.writeframes(pcm16.tobytes())


def preprocess_vocals_with_librosa(input_path: str, output_path: str) -> dict:
    import librosa
    import numpy as np

    y, sr = librosa.load(input_path, sr=TARGET_SR, mono=True, duration=60.0)
    if y.size < sr // 2:
        raise ValueError("Audio clip too short for librosa preprocessing")

    y_trimmed, _ = librosa.effects.trim(y, top_db=30)
    if y_trimmed.size >= sr // 2:
        y = y_trimmed

    raw_rms = float(np.sqrt(np.mean(np.square(y)) + 1e-12))

    y_harmonic, _ = librosa.effects.hpss(y, margin=(3.0, 1.5))

    n_fft = 2048
    hop_length = 256
    S_full, phase = librosa.magphase(
        librosa.stft(y_harmonic, n_fft=n_fft, hop_length=hop_length)
    )

    width_frames = max(3, int(librosa.time_to_frames(2.0, sr=sr, hop_length=hop_length)))
    S_filter = librosa.decompose.nn_filter(
        S_full,
        aggregate=np.median,
        metric='cosine',
        width=width_frames,
    )
    S_filter = np.minimum(S_full, S_filter)

    margin_v = 2.5
    mask_v = librosa.util.softmask(
        S_full - S_filter,
        margin_v * S_filter,
        power=2.0,
    )
    S_vocal = mask_v * S_full

    noise_profile = np.percentile(S_vocal, 15, axis=1, keepdims=True)
    S_denoised = np.maximum(S_vocal - 1.35 * noise_profile, 0.08 * S_vocal)

    freqs = librosa.fft_frequencies(sr=sr, n_fft=n_fft)
    band_mask = np.ones_like(freqs, dtype=np.float32)
    low_roll = freqs < 115.0
    band_mask[low_roll] = np.clip((freqs[low_roll] / 115.0) ** 2, 0.02, 1.0)
    high_roll = freqs > 3600.0
    band_mask[high_roll] = np.clip(np.exp(-(freqs[high_roll] - 3600.0) / 900.0), 0.02, 1.0)
    S_denoised = S_denoised * band_mask[:, np.newaxis]

    y_clean = librosa.istft(
        S_denoised * phase,
        hop_length=hop_length,
        length=len(y_harmonic),
    )
    y_clean = librosa.util.normalize(y_clean) * 0.92
    write_pcm16_wav(output_path, y_clean, sr)

    bg_energy = float(np.mean(np.square(S_filter)) + 1e-12)
    fg_energy = float(np.mean(np.square(S_denoised)) + 1e-12)
    suppression_db = round(10.0 * math.log10((fg_energy + bg_energy) / max(fg_energy, 1e-12)), 2)

    return {
        "librosaApplied": True,
        "sampleRate": sr,
        "durationSec": round(float(len(y_clean)) / sr, 2),
        "rawRms": round(raw_rms, 5),
        "noiseSuppressionDb": suppression_db,
    }


def run_basic_pitch_inference(clean_wav_path: str, notes_json_path: str) -> dict:
    from basic_pitch.inference import predict

    _, _, note_events = predict(
        clean_wav_path,
        onset_threshold=0.52,
        frame_threshold=0.35,
        minimum_note_length=95.0,
        minimum_frequency=120.0,
        maximum_frequency=880.0,
        melodia_trick=True,
    )

    formatted = []
    for event in sorted(note_events, key=lambda e: float(e[0])):
        start_time = max(0.0, round(float(event[0]), 2))
        end_time = max(round(start_time + 0.1, 2), round(float(event[1]), 2))
        raw_pitch = float(event[2])
        amplitude = float(event[3]) if len(event) > 3 else 0.75
        pitch_bends = event[4] if len(event) > 4 else None

        bend_semitones = 0.0
        if pitch_bends is not None and len(pitch_bends) > 0:
            sorted_bends = sorted(float(b) for b in pitch_bends)
            mid_bend = sorted_bends[len(sorted_bends) // 2]
            bend_semitones = max(-0.5, min(0.5, mid_bend / 3.0))

        effective_midi = raw_pitch + bend_semitones
        nearest_midi, cents_offset, note_name = midi_to_note_name(effective_midi)
        freq_hz = round(440.0 * (2.0 ** ((effective_midi - 69.0) / 12.0)), 2)
        velocity = max(48, min(118, int(round(48 + max(0.0, min(1.0, amplitude)) * 70))))

        formatted.append({
            "startTime": start_time,
            "endTime": end_time,
            "pitch": nearest_midi,
            "frequencyHz": freq_hz,
            "centsOffset": cents_offset,
            "noteName": note_name,
            "velocity": velocity,
        })

    formatted = formatted[:64]
    with open(notes_json_path, 'w', encoding='utf-8') as f:
        json.dump(formatted, f, ensure_ascii=False)

    return {
        "basicPitchApplied": True,
        "notesCount": len(formatted),
    }


def main() -> int:
    if len(sys.argv) < 3:
        print(json.dumps({"error": "Usage: preprocess_vocals_librosa.py <input_wav> <output_wav> [notes_json]"}))
        return 2

    input_path = sys.argv[1]
    output_path = sys.argv[2]
    notes_json_path = sys.argv[3] if len(sys.argv) >= 4 else None

    if not os.path.isfile(input_path):
        print(json.dumps({"error": "Input audio file not found"}))
        return 1

    try:
        result = preprocess_vocals_with_librosa(input_path, output_path)
    except ImportError as exc:
        print(json.dumps({"librosaApplied": False, "basicPitchApplied": False, "reason": f"missing_dependency: {exc}"}))
        return 3
    except Exception as exc:
        print(json.dumps({"librosaApplied": False, "basicPitchApplied": False, "reason": str(exc)}))
        return 1

    if notes_json_path:
        try:
            bp_meta = run_basic_pitch_inference(output_path, notes_json_path)
            result.update(bp_meta)
        except ImportError:
            result["basicPitchApplied"] = False
            result["basicPitchReason"] = "basic_pitch_not_installed"
        except Exception as exc:
            result["basicPitchApplied"] = False
            result["basicPitchReason"] = str(exc)
    else:
        result["basicPitchApplied"] = False

    print(json.dumps(result, ensure_ascii=False))
    return 0


if __name__ == "__main__":
    sys.exit(main())
