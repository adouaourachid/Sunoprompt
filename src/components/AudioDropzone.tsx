import React, { useEffect, useRef, useState } from 'react';
import {
  Headphones,
  Play,
  Pause,
  Trash2,
  FileAudio,
  AlertCircle,
  CheckCircle2,
  Loader2,
  Languages,
  AudioWaveform,
  Copy,
  Check,
  PenLine,
  Download,
  Square,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { ExtractedMelody } from '../types.ts';
import { downloadMelodyMidi, playExtractedMelodyNotes } from '../utils/midiAndAlign.ts';
import { useI18n } from '../i18n.tsx';

export type TranscribeMode = 'original' | 'translate_ar';

interface AudioDropzoneProps {
  selectedFile: File | null;
  onFileSelect: (file: File | null) => void;
  transcribeMode: TranscribeMode;
  onTranscribeModeChange: (mode: TranscribeMode) => void;
  extractedText: string;
  originalText: string;
  onExtractedTextChange: (text: string) => void;
  isTranscribing: boolean;
  isTranslating: boolean;
  transcribeError: string | null;
  onTranscribe: () => void;
  onTranslateCurrentText: () => void;
  onRestoreOriginalText: () => void;
  extractedMelody: ExtractedMelody | null;
  isExtractingMelody: boolean;
  melodyError: string | null;
  isMelodyApplied: boolean;
  isGenerating: boolean;
  generateError?: string | null;
  onExtractMelody: () => void;
  onToggleApplyMelody: () => void;
  onGenerateForMelody: () => void;
  onClearMelody: () => void;
  embedded?: boolean;
  defaultOpen?: boolean;
  onCollapse?: () => void;
}

const ACCEPTED_EXTENSIONS = ['mp3', 'wav', 'm4a', 'ogg', 'flac', 'webm', 'mp4', 'aac'];

function formatTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return '00:00';
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export const AudioDropzone: React.FC<AudioDropzoneProps> = ({
  selectedFile,
  onFileSelect,
  transcribeMode,
  onTranscribeModeChange,
  extractedText,
  originalText,
  onExtractedTextChange,
  isTranscribing,
  isTranslating,
  transcribeError,
  onTranscribe,
  onTranslateCurrentText,
  onRestoreOriginalText,
  extractedMelody,
  isExtractingMelody,
  melodyError,
  isMelodyApplied,
  isGenerating,
  generateError,
  onExtractMelody,
  onToggleApplyMelody,
  onGenerateForMelody,
  onClearMelody,
  embedded = false,
  defaultOpen = true,
  onCollapse,
}) => {
  const { t } = useI18n();
  const inputRef = useRef<HTMLInputElement | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [duration, setDuration] = useState(0);
  const [currentTime, setCurrentTime] = useState(0);
  const [showOriginalPreview, setShowOriginalPreview] = useState(false);
  const [copiedMelodyStyle, setCopiedMelodyStyle] = useState(false);
  const [isMelodyExpanded, setIsMelodyExpanded] = useState(false);
  const [isPanelOpen, setIsPanelOpen] = useState(defaultOpen);
  const [isPlayingNotes, setIsPlayingNotes] = useState(false);
  const [activeNoteIdx, setActiveNoteIdx] = useState<number | null>(null);
  const [showRefDrawer, setShowRefDrawer] = useState(false);
  const stopNotesRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    return () => {
      stopNotesRef.current?.();
      stopNotesRef.current = null;
    };
  }, []);

  useEffect(() => {
    stopNotesRef.current?.();
    stopNotesRef.current = null;
    setIsPlayingNotes(false);
    setActiveNoteIdx(null);
  }, [extractedMelody]);

  useEffect(() => {
    if (!selectedFile) {
      setAudioUrl(null);
      setIsPlaying(false);
      setDuration(0);
      setCurrentTime(0);
      setShowOriginalPreview(false);
      return;
    }

    const url = URL.createObjectURL(selectedFile);
    setAudioUrl(url);
    setIsPlaying(false);
    setCurrentTime(0);

    return () => {
      URL.revokeObjectURL(url);
    };
  }, [selectedFile]);

  const validateAndSetFile = (file: File) => {
    setLocalError(null);
    const ext = file.name.split('.').pop()?.toLowerCase() || '';
    const isAudioMime = file.type.startsWith('audio/') || file.type === 'video/mp4';
    if (!isAudioMime && !ACCEPTED_EXTENSIONS.includes(ext)) {
      setLocalError('صيغة الملف غير مدعومة. يرجى اختيار ملف صوتي (MP3, WAV, M4A, OGG, FLAC).');
      return;
    }
    if (file.size > 30 * 1024 * 1024) {
      setLocalError('حجم الملف يتجاوز الحد الأقصى المسموح به (30 ميجابايت).');
      return;
    }
    onFileSelect(file);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) validateAndSetFile(file);
  };

  const togglePlay = () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (isPlaying) {
      audio.pause();
    } else {
      audio.play().catch(() => undefined);
    }
  };

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = Number(e.target.value);
    if (audioRef.current) {
      audioRef.current.currentTime = val;
      setCurrentTime(val);
    }
  };

  const copyMelodyStyle = async () => {
    if (!extractedMelody) return;
    try {
      await navigator.clipboard.writeText(extractedMelody.sunoStyle);
      setCopiedMelodyStyle(true);
      setTimeout(() => setCopiedMelodyStyle(false), 1400);
    } catch {
      // Ignore clipboard failures
    }
  };

  const togglePlayMelodyNotes = () => {
    if (!extractedMelody?.noteEvents?.length) return;
    if (isPlayingNotes) {
      stopNotesRef.current?.();
      stopNotesRef.current = null;
      setIsPlayingNotes(false);
      setActiveNoteIdx(null);
      return;
    }
    setIsPlayingNotes(true);
    stopNotesRef.current = playExtractedMelodyNotes(extractedMelody.noteEvents, (idx) => {
      setActiveNoteIdx(idx);
      if (idx === null) {
        setIsPlayingNotes(false);
        stopNotesRef.current = null;
      }
    });
  };

  const hasDistinctOriginal = Boolean(
    originalText.trim() && extractedText.trim() && originalText.trim() !== extractedText.trim()
  );

  const shouldShowRefArea = showRefDrawer || Boolean(selectedFile) || Boolean(extractedText.trim());
  const statusSummary = selectedFile
    ? selectedFile.name
    : isMelodyApplied
    ? 'لحن مفعّل'
    : extractedText.trim()
    ? 'نص مرجعي'
    : null;

  return (
    <div
      className={
        embedded
          ? 'space-y-3'
          : 'bg-[#101318] border border-[#22262E] rounded-2xl p-4 sm:p-5 space-y-3'
      }
    >
      <button
        type="button"
        onClick={() => {
          if (onCollapse && isPanelOpen) {
            onCollapse();
          } else {
            setIsPanelOpen((prev) => !prev);
          }
        }}
        aria-expanded={isPanelOpen}
        className="w-full flex items-center justify-between gap-3 text-start cursor-pointer group"
      >
        <div className="flex items-center gap-2 min-w-0">
          <Headphones className="w-4 h-4 text-[#E89B3C] shrink-0" />
          <div className="flex items-center gap-1.5 min-w-0 text-xs font-semibold text-[#F4F4F5] group-hover:text-[#E89B3C] transition-colors">
            <span className="font-mono text-[#E89B3C] tabular-nums shrink-0" dir="ltr">
              01 /
            </span>
            <span className="truncate">{t.sec01Audio}</span>
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          {statusSummary && (
            <span className="text-[11px] text-[#E89B3C] max-w-[120px] truncate" dir="auto">
              {statusSummary}
            </span>
          )}
          {isPanelOpen ? (
            <ChevronUp className="w-4 h-4 text-[#E89B3C]" />
          ) : (
            <ChevronDown className="w-4 h-4 text-[#9CA3AF] group-hover:text-[#F4F4F5]" />
          )}
        </div>
      </button>

      {isPanelOpen && (
        <div className="space-y-3 pt-2 border-t border-[#22262E]">
          {!selectedFile && !extractedText.trim() && (
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setShowRefDrawer((prev) => !prev)}
                className="inline-flex items-center gap-1 text-[11px] text-[#9CA3AF] hover:text-[#F4F4F5] transition-colors shrink-0 cursor-pointer"
              >
                <span>{t.pasteRefLyricsToggle}</span>
                {showRefDrawer ? (
                  <ChevronUp className="w-3 h-3" />
                ) : (
                  <ChevronDown className="w-3 h-3" />
                )}
              </button>
            </div>
          )}

      {!selectedFile ? (
        <div
          role="button"
          tabIndex={0}
          onClick={() => inputRef.current?.click()}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              inputRef.current?.click();
            }
          }}
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
          className={`border border-dashed rounded-xl px-4 py-3.5 flex items-center justify-center gap-2.5 cursor-pointer transition-colors ${
            isDragging
              ? 'border-[#E89B3C] bg-[#E89B3C]/10'
              : 'border-[#2A303C] bg-[#0C0F14] hover:border-[#E89B3C]/60'
          }`}
        >
          <Headphones className="w-4 h-4 text-[#E89B3C] shrink-0" />
          <span className="text-xs sm:text-sm font-medium text-[#D1D5DB] truncate">
            {t.audioDropPrompt}
          </span>
          <input
            ref={inputRef}
            type="file"
            accept="audio/*,.mp3,.wav,.m4a,.ogg,.flac,.webm"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) validateAndSetFile(file);
              e.target.value = '';
            }}
          />
        </div>
      ) : (
        <div className="bg-[#0C0F14] border border-[#22262E] rounded-xl p-3.5 space-y-3">
          {audioUrl && (
            <audio
              ref={audioRef}
              src={audioUrl}
              onLoadedMetadata={(e) => setDuration(e.currentTarget.duration)}
              onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
              onPlay={() => setIsPlaying(true)}
              onPause={() => setIsPlaying(false)}
              onEnded={() => setIsPlaying(false)}
            />
          )}

          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <FileAudio className="w-4 h-4 text-[#E89B3C] shrink-0" />
              <div className="min-w-0">
                <p className="text-xs sm:text-sm font-medium text-[#F4F4F5] truncate" dir="auto">
                  {selectedFile.name}
                </p>
                <p className="text-[11px] text-[#9CA3AF] tabular-nums">
                  {(selectedFile.size / (1024 * 1024)).toFixed(2)} MB
                  {duration > 0 ? ` · ${formatTime(duration)}` : ''}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => onFileSelect(null)}
              aria-label="حذف الملف الصوتي"
              className="p-1.5 rounded-lg text-[#9CA3AF] hover:text-[#EF4444] hover:bg-[#1A1E26] transition-colors cursor-pointer shrink-0"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>

          {audioUrl && (
            <div className="flex items-center gap-2.5" dir="ltr">
              <button
                type="button"
                onClick={togglePlay}
                aria-label={isPlaying ? 'إيقاف مؤقت' : 'تشغيل'}
                className="w-8 h-8 rounded-lg bg-[#151921] border border-[#242934] flex items-center justify-center text-[#F4F4F5] hover:border-[#E89B3C] transition-colors cursor-pointer shrink-0"
              >
                {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              </button>
              <input
                type="range"
                min={0}
                max={duration || 0}
                step={0.1}
                value={currentTime}
                onChange={handleSeek}
                className="w-full accent-[#E89B3C] cursor-pointer h-1.5 bg-[#22262E] rounded-lg"
              />
              <span className="text-[11px] font-mono text-[#9CA3AF] tabular-nums shrink-0">
                {formatTime(currentTime)} / {formatTime(duration)}
              </span>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <button
              type="button"
              onClick={onTranscribe}
              disabled={isTranscribing || isExtractingMelody}
              className="w-full py-2 px-3 rounded-lg bg-[#1A1E26] border border-[#2A303C] text-xs font-semibold text-[#F4F4F5] hover:border-[#E89B3C] disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer"
            >
              {isTranscribing ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin text-[#E89B3C]" />
                  <span>جاري استخراج الكلمات...</span>
                </>
              ) : (
                <span>
                  {transcribeMode === 'translate_ar'
                    ? 'استخراج الكلمات + ترجمة'
                    : 'استخراج الكلمات'}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={onExtractMelody}
              disabled={isExtractingMelody || isTranscribing}
              className="w-full py-2 px-3 rounded-lg bg-[#1A1E26] border border-[#2A303C] text-xs font-semibold text-[#E89B3C] hover:border-[#E89B3C] disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer"
            >
              {isExtractingMelody ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin text-[#E89B3C]" />
                  <span>جاري تحليل اللحن...</span>
                </>
              ) : (
                <>
                  <AudioWaveform className="w-3.5 h-3.5 shrink-0" />
                  <span>استخراج اللحن لوحده</span>
                </>
              )}
            </button>
          </div>
        </div>
      )}

      {extractedMelody && (
        <div className="pt-3 border-t border-[#22262E] space-y-3">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h3 className="text-xs font-semibold text-[#E89B3C]">
                اللحن المستخرج من الأغنية
              </h3>
              <p className="text-xs text-[#9CA3AF] mt-0.5 tabular-nums">
                <span dir="ltr">{extractedMelody.bpm} BPM</span>
                <span aria-hidden="true"> · </span>
                <span>{extractedMelody.musicalKey}</span>
                <span aria-hidden="true"> · </span>
                <span>{extractedMelody.instruments}</span>
              </p>
            </div>
            <button
              type="button"
              onClick={onClearMelody}
              className="text-xs text-[#9CA3AF] hover:text-[#F4F4F5] cursor-pointer shrink-0"
            >
              إلغاء
            </button>
          </div>

          <div className="space-y-1 text-xs text-[#D1D5DB] leading-relaxed">
            <p>{extractedMelody.rhythmAndMood}</p>
            {extractedMelody.detectedRhythmFeel && (
              <p className="text-[#9CA3AF]">
                الإيقاع المقاس: <span className="text-[#E5E7EB]">{extractedMelody.detectedRhythmFeel}</span>
                {extractedMelody.microtonalDetected ? ' · رُصدت نغمات ربع تون (مقام شرقي)' : ''}
              </p>
            )}
            {extractedMelody.noteEvents && extractedMelody.noteEvents.length > 0 && (
              <p className="text-[#9CA3AF] tabular-nums">
                النغمات المستخرجة: {extractedMelody.noteEvents.length} نغمة
                {activeNoteIdx !== null && extractedMelody.noteEvents[activeNoteIdx] && (
                  <span className="text-[#E89B3C] mx-2 font-mono" dir="ltr">
                    [{extractedMelody.noteEvents[activeNoteIdx].noteName}]
                  </span>
                )}
              </p>
            )}
          </div>

          {extractedMelody.noteEvents && extractedMelody.noteEvents.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <button
                type="button"
                onClick={togglePlayMelodyNotes}
                className="py-2 px-3 rounded-lg bg-[#0C0F14] border border-[#22262E] hover:border-[#E89B3C]/60 text-xs font-medium text-[#F4F4F5] transition-colors flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer"
              >
                {isPlayingNotes ? (
                  <>
                    <Square className="w-3.5 h-3.5 text-[#E89B3C]" />
                    <span>إيقاف النغمات</span>
                  </>
                ) : (
                  <>
                    <Play className="w-3.5 h-3.5 text-[#E89B3C]" />
                    <span>سماع النغمات</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => downloadMelodyMidi(extractedMelody)}
                className="py-2 px-3 rounded-lg bg-[#0C0F14] border border-[#22262E] hover:border-[#E89B3C]/60 text-xs font-medium text-[#D1D5DB] hover:text-[#F4F4F5] transition-colors flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer"
              >
                <Download className="w-3.5 h-3.5 text-[#E89B3C]" />
                <span>تصدير MIDI (.mid)</span>
              </button>
            </div>
          )}

          <div className="bg-[#0C0F14] border border-[#22262E] rounded-lg p-3 space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-[11px] font-semibold text-[#E89B3C]">
                برومبت اللحن لـ Suno
              </span>
              <div className="flex items-center gap-2.5 shrink-0">
                <span className="text-[11px] font-mono text-[#9CA3AF] tabular-nums" dir="ltr">
                  {extractedMelody.sunoStyle.length} / 1000
                </span>
                <button
                  type="button"
                  onClick={() => setIsMelodyExpanded((prev) => !prev)}
                  className="text-[11px] font-medium text-[#D1D5DB] hover:text-[#F4F4F5] whitespace-nowrap cursor-pointer"
                >
                  {isMelodyExpanded ? 'تصغير' : 'عرض كامل'}
                </button>
                <button
                  type="button"
                  onClick={copyMelodyStyle}
                  className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#E89B3C] hover:text-[#F0A84E] whitespace-nowrap cursor-pointer"
                >
                  {copiedMelodyStyle ? (
                    <>
                      <Check className="w-3 h-3 text-[#22C55E]" />
                      <span>تم النسخ</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3 h-3" />
                      <span>نسخ</span>
                    </>
                  )}
                </button>
              </div>
            </div>
            <p
              dir="ltr"
              className={`font-mono text-[11px] text-[#E5E7EB] leading-relaxed whitespace-pre-wrap overflow-y-auto break-words ${
                isMelodyExpanded ? 'max-h-[380px]' : 'max-h-28'
              }`}
            >
              {extractedMelody.sunoStyle}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <button
              type="button"
              onClick={onToggleApplyMelody}
              className={`py-2 px-3 rounded-lg text-xs font-semibold border transition-colors whitespace-nowrap cursor-pointer ${
                isMelodyApplied
                  ? 'bg-[#E89B3C]/15 border-[#E89B3C] text-[#E89B3C]'
                  : 'bg-[#0C0F14] border-[#2D333F] text-[#F4F4F5] hover:border-[#E89B3C]'
              }`}
            >
              {isMelodyApplied ? 'اللحن مطبّق (إلغاء)' : 'تطبيق اللحن'}
            </button>

            <button
              type="button"
              onClick={onGenerateForMelody}
              disabled={isGenerating}
              className="py-2 px-3 rounded-lg bg-[#E89B3C] text-[#0B0D10] text-xs font-bold hover:bg-[#F0A84E] disabled:opacity-50 transition-colors flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer"
            >
              {isGenerating ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>جاري التوليد...</span>
                </>
              ) : (
                <>
                  <PenLine className="w-3.5 h-3.5" />
                  <span>توليد كلمات للحن</span>
                </>
              )}
            </button>
          </div>

          {generateError && (
            <div className="flex items-start gap-2 text-xs text-[#FCA5A5] bg-[#7F1D1D]/25 border border-[#EF4444]/30 rounded-lg p-2.5">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-[#EF4444]" />
              <span>{generateError}</span>
            </div>
          )}
        </div>
      )}

      {(localError || transcribeError || melodyError) && (
        <div className="flex items-start gap-2 text-xs text-[#FCA5A5] bg-[#7F1D1D]/25 border border-[#EF4444]/30 rounded-lg p-2.5">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-[#EF4444]" />
          <span>{localError || transcribeError || melodyError}</span>
        </div>
      )}

      {shouldShowRefArea && (
        <div className="space-y-2.5 pt-1">
          {selectedFile && (
            <div className="grid grid-cols-2 gap-1 bg-[#0C0F14] p-1 rounded-lg border border-[#22262E]">
              <button
                type="button"
                onClick={() => onTranscribeModeChange('original')}
                className={`py-1.5 px-2 rounded-md text-[11px] font-medium transition-colors whitespace-nowrap truncate cursor-pointer ${
                  transcribeMode === 'original'
                    ? 'bg-[#E89B3C]/18 text-[#E89B3C] border border-[#E89B3C]/35 font-semibold'
                    : 'text-[#9CA3AF] hover:text-[#F4F4F5] border border-transparent'
                }`}
              >
                إبقاء اللغة الأصلية
              </button>
              <button
                type="button"
                onClick={() => onTranscribeModeChange('translate_ar')}
                className={`py-1.5 px-2 rounded-md text-[11px] font-medium transition-colors whitespace-nowrap truncate cursor-pointer ${
                  transcribeMode === 'translate_ar'
                    ? 'bg-[#E89B3C]/18 text-[#E89B3C] border border-[#E89B3C]/35 font-semibold'
                    : 'text-[#9CA3AF] hover:text-[#F4F4F5] border border-transparent'
                }`}
              >
                ترجمة النص للعربية
              </button>
            </div>
          )}

          {extractedText && !transcribeError && (
            <div className="flex items-center justify-between gap-2 text-xs text-[#86EFAC]">
              <div className="flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 shrink-0 text-[#22C55E]" />
                <span className="tabular-nums">
                  تم استخراج {extractedText.length} حرفاً
                </span>
              </div>
              {hasDistinctOriginal && (
                <button
                  type="button"
                  onClick={() => setShowOriginalPreview((prev) => !prev)}
                  className="text-xs text-[#E89B3C] hover:underline cursor-pointer whitespace-nowrap"
                >
                  {showOriginalPreview ? 'إخفاء الأصلي' : 'عرض الأصلي'}
                </button>
              )}
            </div>
          )}

          {showOriginalPreview && hasDistinctOriginal && (
            <div className="p-2.5 rounded-lg bg-[#0C0F14] border border-[#22262E] space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-medium text-[#9CA3AF]">
                  الكلمات الأصلية
                </span>
                <button
                  type="button"
                  onClick={() => {
                    onRestoreOriginalText();
                    setShowOriginalPreview(false);
                  }}
                  className="text-[11px] font-medium text-[#E89B3C] hover:underline cursor-pointer"
                >
                  اعتماد الأصلي
                </button>
              </div>
              <p
                dir="auto"
                className="text-xs text-[#D1D5DB] whitespace-pre-wrap max-h-28 overflow-y-auto leading-relaxed"
              >
                {originalText}
              </p>
            </div>
          )}

          <div>
            <div className="flex items-center justify-between gap-2 mb-1">
              <label htmlFor="reference-text" className="text-[11px] font-medium text-[#9CA3AF]">
                النص المستخرج / مرجع الإلهام
              </label>
              {extractedText && (
                <div className="flex items-center gap-2.5 shrink-0">
                  <button
                    type="button"
                    onClick={onTranslateCurrentText}
                    disabled={isTranslating}
                    className="inline-flex items-center gap-1 text-[11px] text-[#E89B3C] hover:text-[#F0A84E] disabled:opacity-50 cursor-pointer whitespace-nowrap"
                  >
                    {isTranslating ? (
                      <Loader2 className="w-3 h-3 animate-spin" />
                    ) : (
                      <Languages className="w-3 h-3" />
                    )}
                    <span>{isTranslating ? 'جاري الترجمة...' : 'ترجمة للعربية'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onExtractedTextChange('')}
                    className="text-[11px] text-[#9CA3AF] hover:text-[#F4F4F5] cursor-pointer"
                  >
                    {t.clear}
                  </button>
                </div>
              )}
            </div>
            <textarea
              id="reference-text"
              rows={2}
              dir="auto"
              value={extractedText}
              onChange={(e) => onExtractedTextChange(e.target.value)}
              placeholder="الصق كلمات مرجعية للاستلهام أو سيظهر النص المستخرج من الصوت هنا..."
              className="w-full rounded-xl bg-[#0C0F14] border border-[#242934] px-3 py-2 text-xs sm:text-sm text-[#F4F4F5] placeholder:text-[#6B7280] focus:outline-none focus:border-[#E89B3C] resize-y"
            />
          </div>
        </div>
      )}
        </div>
      )}
    </div>
  );
};
