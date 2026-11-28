import React, { useState } from 'react';
import {
  Copy,
  Check,
  Download,
  RefreshCw,
  AlertCircle,
  Music,
  Edit3,
  Eye,
  ChevronDown,
  ChevronUp,
  Heart,
  AlignRight,
  AudioWaveform,
  Repeat2,
  Undo2,
  Loader2,
} from 'lucide-react';
import { GeneratedSong, STYLES_11, SongMood } from '../types.ts';
import { useI18n } from '../i18n.tsx';

function formatOrganizedLyrics(rawLyrics: string): string {
  const rawLines = rawLyrics.replace(/\r\n/g, '\n').split('\n');
  const result: string[] = [];
  let stanzaLineCount = 0;

  for (const rawLine of rawLines) {
    const cleaned = rawLine.trim().replace(/[ \t]{2,}/g, ' ');

    if (!cleaned) {
      if (result.length > 0 && result[result.length - 1] !== '') {
        result.push('');
      }
      stanzaLineCount = 0;
      continue;
    }

    const isSectionTag = /^\[[^\]]+\]$/.test(cleaned);
    if (isSectionTag) {
      if (result.length > 0 && result[result.length - 1] !== '') {
        result.push('');
      }
      result.push(cleaned);
      stanzaLineCount = 0;
      continue;
    }

    // Break long uninterrupted lyric blocks into readable 4-line poetic stanzas
    if (stanzaLineCount > 0 && stanzaLineCount % 4 === 0) {
      if (result[result.length - 1] !== '') {
        result.push('');
      }
    }

    result.push(`  ${cleaned}`);
    stanzaLineCount += 1;
  }

  while (result.length > 0 && result[result.length - 1] === '') {
    result.pop();
  }

  return result.join('\n');
}

interface LyricsOutputProps {
  song: GeneratedSong | null;
  isGenerating: boolean;
  error: string | null;
  retryAfterSeconds?: number;
  onUpdateSong: (updated: GeneratedSong) => void;
  onToggleFavorite?: (id: string) => void;
  onRegenerate: () => void;
  onRegenerateMelodyOnly?: () => void;
  isRewritingLyrics?: boolean;
  rewriteError?: string | null;
  rewriteSummary?: string | null;
  canUndoRewrite?: boolean;
  onRewriteSameMeter?: () => void;
  onUndoRewrite?: () => void;
  onQuickPreset: (preset: {
    styleId: string;
    mood: SongMood;
    topic: string;
  }) => void;
}

const QUICK_PRESETS: {
  label: string;
  styleId: string;
  mood: SongMood;
  topic: string;
}[] = [
  {
    label: 'راب مغربي بالدارجة',
    styleId: 'moroccan_rap',
    mood: 'اجتماعي',
    topic: 'ضغوط الحياة والطموح في شوارع الدار البيضاء',
  },
  {
    label: 'مصري حديث (نيو مصري)',
    styleId: 'egyptian_modern',
    mood: 'رومانسي',
    topic: 'حكاية حب وبداية جديدة في شوارع القاهرة',
  },
  {
    label: 'راي جزائري (وهراني)',
    styleId: 'rai',
    mood: 'حزين',
    topic: 'شوق الغربة والعودة لوهران بعد طول غياب',
  },
  {
    label: 'راب فرنسي (French Rap)',
    styleId: 'french_rap',
    mood: 'فخر وتحدي',
    topic: 'Les rêves, la rue et la réussite malgré les obstacles',
  },
  {
    label: 'راب انفجاري (Eminem Style)',
    styleId: 'explosive_rap',
    mood: 'فخر وتحدي',
    topic: 'مواجهة الضغوط وتحويل الغضب إلى طاقة صعود لا تتوقف',
  },
  {
    label: 'طرب شرقي كلاسيكي',
    styleId: 'classic_tarab',
    mood: 'نوستالجيا',
    topic: 'حنين إلى لقاء طال انتظاره في سكون الليل',
  },
];

export const LyricsOutput: React.FC<LyricsOutputProps> = ({
  song,
  isGenerating,
  error,
  retryAfterSeconds = 0,
  onUpdateSong,
  onToggleFavorite,
  onRegenerate,
  onRegenerateMelodyOnly,
  isRewritingLyrics = false,
  rewriteError = null,
  rewriteSummary = null,
  canUndoRewrite = false,
  onRewriteSameMeter,
  onUndoRewrite,
  onQuickPreset,
}) => {
  const { t, getStyleLabel } = useI18n();
  const [copiedField, setCopiedField] = useState<'style' | 'lyrics' | null>(null);
  const [formattedLyricsDone, setFormattedLyricsDone] = useState(false);
  const [isEditingLyrics, setIsEditingLyrics] = useState(false);
  const [showAlignment, setShowAlignment] = useState(false);
  const [isEmptyOpen, setIsEmptyOpen] = useState(true);
  const [isPresetsOpen, setIsPresetsOpen] = useState(true);
  const [isStyleOpen, setIsStyleOpen] = useState(true);
  const [isLyricsOpen, setIsLyricsOpen] = useState(true);
  const [isNotesOpen, setIsNotesOpen] = useState(false);

  const handleFormatLyrics = () => {
    if (!song || !song.lyrics.trim()) return;
    const organized = formatOrganizedLyrics(song.lyrics);
    onUpdateSong({ ...song, lyrics: organized });
    setFormattedLyricsDone(true);
    setTimeout(() => setFormattedLyricsDone(false), 1600);
  };

  const handleCopy = async (text: string, field: 'style' | 'lyrics') => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedField(field);
      setTimeout(() => setCopiedField(null), 1600);
    } catch {
      // Clipboard fallback ignored if blocked
    }
  };

  const handleDownload = () => {
    if (!song) return;
    const content = `TITLE: ${song.title}\nSTYLE KEY: ${song.styleLabel}\n\nSTYLE:\n${song.styleLine}\n\nLYRICS:\n${song.lyrics}`;
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `suno_${song.styleId}_${song.createdAt}.txt`;
    link.click();
    URL.revokeObjectURL(url);
  };

  if (error) {
    return (
      <section className="bg-[#13161B] border border-[#22262E] rounded-xl p-6 min-h-[520px] flex flex-col justify-center">
        <div className="max-w-md mx-auto text-center space-y-3">
          <div className="w-11 h-11 rounded-xl bg-[#7F1D1D]/30 border border-[#EF4444]/40 flex items-center justify-center mx-auto">
            <AlertCircle className="w-5 h-5 text-[#EF4444]" />
          </div>
          <h3 className="text-base font-semibold text-[#F4F4F5]">{t.outputErrorTitle}</h3>
          <p className="text-sm text-[#FCA5A5] leading-relaxed">{error}</p>
          <button
            type="button"
            onClick={onRegenerate}
            disabled={retryAfterSeconds > 0}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#1A1E26] border border-[#2D333F] text-sm font-medium text-[#F4F4F5] hover:border-[#E89B3C] disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer tabular-nums"
          >
            <RefreshCw className="w-4 h-4" />
            <span>
              {retryAfterSeconds > 0 ? t.retryAfter(retryAfterSeconds) : t.retryBtn}
            </span>
          </button>
        </div>
      </section>
    );
  }

  if (isGenerating) {
    return (
      <section className="bg-[#13161B] border border-[#22262E] rounded-xl p-6 space-y-6 min-h-[520px]">
        <div className="space-y-2 animate-pulse">
          <div className="h-6 w-48 bg-[#1F242D] rounded" />
          <div className="h-4 w-64 bg-[#1A1E26] rounded" />
        </div>
        <div className="space-y-2 animate-pulse">
          <div className="h-4 w-36 bg-[#1F242D] rounded" />
          <div className="h-16 w-full bg-[#0F1216] border border-[#22262E] rounded-lg" />
        </div>
        <div className="space-y-3 animate-pulse">
          <div className="h-4 w-28 bg-[#1F242D] rounded" />
          <div className="h-64 w-full bg-[#0F1216] border border-[#22262E] rounded-lg" />
        </div>
      </section>
    );
  }

  if (!song) {
    return (
      <section className="bg-[#101318] border border-[#22262E] rounded-2xl p-4 sm:p-5 space-y-3">
        <button
          type="button"
          onClick={() => setIsEmptyOpen((prev) => !prev)}
          aria-expanded={isEmptyOpen}
          className="w-full flex items-center justify-between gap-3 text-start cursor-pointer group"
        >
          <div className="flex items-center gap-2 min-w-0">
            <AudioWaveform className="w-4 h-4 text-[#E89B3C] shrink-0" />
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 min-w-0 text-xs sm:text-sm font-semibold text-[#F4F4F5] group-hover:text-[#E89B3C] transition-colors">
                <span className="font-mono text-[#E89B3C] tabular-nums shrink-0" dir="ltr">
                  03 /
                </span>
                <span className="truncate">{t.sec03Lyrics}</span>
              </div>
              <p className="text-[11px] text-[#9CA3AF] truncate mt-0.5">
                {t.emptyLyricsHeadline}
              </p>
            </div>
          </div>
          {isEmptyOpen ? (
            <ChevronUp className="w-4 h-4 text-[#E89B3C] shrink-0" />
          ) : (
            <ChevronDown className="w-4 h-4 text-[#9CA3AF] group-hover:text-[#F4F4F5] shrink-0" />
          )}
        </button>

        {isEmptyOpen && (
          <div className="pt-3 border-t border-[#22262E] space-y-4">
            <div className="border border-dashed border-[#242934] rounded-xl bg-[#0C0F14]/70 py-7 px-4 text-center space-y-2.5">
              <AudioWaveform className="w-8 h-8 text-[#E89B3C] mx-auto" />
              <p className="text-xs sm:text-sm text-[#9CA3AF] leading-relaxed max-w-md mx-auto">
                {t.emptyStageDesc(STYLES_11.length)}
              </p>
            </div>

            <div className="bg-[#0C0F14] border border-[#22262E] rounded-xl overflow-hidden">
              <button
                type="button"
                onClick={() => setIsPresetsOpen((prev) => !prev)}
                aria-expanded={isPresetsOpen}
                className="w-full px-3.5 py-2.5 flex items-center justify-between gap-2 text-start hover:bg-[#151921] transition-colors cursor-pointer"
              >
                <span className="text-xs font-medium text-[#D1D5DB]">
                  {t.quickPresetsTitle(STYLES_11.length)}
                </span>
                {isPresetsOpen ? (
                  <ChevronUp className="w-4 h-4 text-[#E89B3C] shrink-0" />
                ) : (
                  <ChevronDown className="w-4 h-4 text-[#9CA3AF] shrink-0" />
                )}
              </button>

              {isPresetsOpen && (
                <div className="px-3 pb-3 pt-2 border-t border-[#1D222B] grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {QUICK_PRESETS.slice(0, 4).map((preset) => (
                    <button
                      key={preset.label}
                      type="button"
                      onClick={() => onQuickPreset(preset)}
                      className="text-start px-3 py-2.5 rounded-xl bg-[#101318] border border-[#22262E] hover:border-[#E89B3C]/60 transition-colors cursor-pointer"
                    >
                      <span className="block text-xs font-semibold text-[#F4F4F5] truncate">
                        {getStyleLabel(preset.styleId, preset.label)}
                      </span>
                      <span className="block text-[11px] text-[#9CA3AF] mt-0.5 truncate" dir="auto">
                        {preset.topic}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </section>
    );
  }

  const lyricLines = song.lyrics.split('\n');

  return (
    <section className="bg-[#101318] border border-[#22262E] rounded-2xl p-4 sm:p-6 space-y-5 min-w-0 overflow-hidden">
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-1.5 shrink-0 text-xs font-medium text-[#E89B3C]">
          <span className="font-mono tabular-nums" dir="ltr">03 /</span>
          <span>{t.sec03Lyrics}</span>
        </div>
        <div className="h-px flex-1 bg-[#22262E]" />
      </div>

      <div className="space-y-3.5 pb-4 border-b border-[#22262E]">
        <div className="min-w-0">
          <h2 className="text-xl font-bold text-[#F4F4F5] truncate" dir="auto">
            {song.title}
          </h2>
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#9CA3AF] mt-1 tabular-nums">
            <span>{song.styleLabel}</span>
            <span aria-hidden="true">·</span>
            <span>{song.languageLabel}</span>
            <span aria-hidden="true">·</span>
            <span>{song.mood}</span>
            <span aria-hidden="true">·</span>
            <span>{song.length}</span>
            <span aria-hidden="true">·</span>
            <span dir="ltr">{song.bpm} BPM</span>
            {song.musicalKey && (
              <>
                <span aria-hidden="true">·</span>
                <span dir="ltr" className="text-[#E5E7EB] font-mono">
                  {song.musicalKey}
                </span>
              </>
            )}
            {song.usedExtractedMelody && (
              <>
                <span aria-hidden="true">·</span>
                <span className="text-[#E89B3C]">{t.onExtractedMelody}</span>
              </>
            )}
            {song.keptOriginalLyrics && (
              <>
                <span aria-hidden="true">·</span>
                <span className="text-[#E89B3C]">{t.keptLyricsTag}</span>
              </>
            )}
          </div>
        </div>

        <div className="space-y-2 min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            {onToggleFavorite && (
              <button
                type="button"
                onClick={() => onToggleFavorite(song.id)}
                aria-label={song.isFavorite ? t.favorited : t.favorite}
                aria-pressed={Boolean(song.isFavorite)}
                className={`inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-2 rounded-lg border text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                  song.isFavorite
                    ? 'bg-[#E89B3C]/15 border-[#E89B3C] text-[#E89B3C]'
                    : 'bg-[#0F1216] border-[#22262E] text-[#D1D5DB] hover:border-[#E89B3C]/60 hover:text-[#F4F4F5]'
                }`}
              >
                <Heart className={`w-3.5 h-3.5 ${song.isFavorite ? 'fill-current' : ''}`} />
                <span>{song.isFavorite ? t.favorited : t.favorite}</span>
              </button>
            )}
            <button
              type="button"
              onClick={handleDownload}
              className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-2 rounded-lg bg-[#0F1216] border border-[#22262E] text-xs font-medium text-[#D1D5DB] hover:border-[#E89B3C]/60 hover:text-[#F4F4F5] transition-colors whitespace-nowrap cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>{t.downloadTxt}</span>
            </button>
            {onRegenerateMelodyOnly && (
              <button
                type="button"
                onClick={onRegenerateMelodyOnly}
                disabled={isRewritingLyrics}
                title={t.changeMelodyOnlyTitle}
                className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-2 rounded-lg bg-[#E89B3C]/12 border border-[#E89B3C]/60 text-xs font-semibold text-[#E89B3C] hover:bg-[#E89B3C]/20 disabled:opacity-50 disabled:cursor-not-allowed transition-colors whitespace-nowrap cursor-pointer"
              >
                <Music className="w-3.5 h-3.5" />
                <span>{t.changeMelodyOnly}</span>
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {onRewriteSameMeter && (
              <button
                type="button"
                onClick={onRewriteSameMeter}
                disabled={isRewritingLyrics}
                title={t.rewriteSameMeterTitle}
                className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-2 rounded-lg bg-[#0F1216] border border-[#E89B3C]/60 text-xs font-semibold text-[#F4F4F5] hover:bg-[#E89B3C] hover:text-[#0B0D10] disabled:opacity-60 disabled:cursor-not-allowed transition-colors whitespace-nowrap cursor-pointer"
              >
                {isRewritingLyrics ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin text-[#E89B3C]" />
                    <span>{t.rewritingSameMeter}</span>
                  </>
                ) : (
                  <>
                    <Repeat2 className="w-3.5 h-3.5 text-[#E89B3C]" />
                    <span>{t.rewriteSameMeter}</span>
                  </>
                )}
              </button>
            )}
            <button
              type="button"
              onClick={onRegenerate}
              disabled={isRewritingLyrics}
              className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-2 rounded-lg bg-[#0F1216] border border-[#22262E] text-xs font-medium text-[#D1D5DB] hover:border-[#E89B3C]/60 hover:text-[#F4F4F5] disabled:opacity-50 disabled:cursor-not-allowed transition-colors whitespace-nowrap cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>{t.regenerate}</span>
            </button>
          </div>
        </div>
      </div>

      <div className="bg-[#0F1216] border border-[#22262E] rounded-xl overflow-hidden">
        <div className="px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2.5">
          <button
            type="button"
            onClick={() => setIsStyleOpen((prev) => !prev)}
            aria-expanded={isStyleOpen}
            className="flex items-center justify-between sm:justify-start gap-2 min-w-[200px] flex-1 text-start cursor-pointer group"
          >
            <div className="min-w-0">
              <span className="text-sm font-semibold text-[#F4F4F5] group-hover:text-[#E89B3C] transition-colors">
                {t.styleOfMusicTitle}
              </span>
              <span className="text-xs text-[#9CA3AF] mx-2 hidden sm:inline">
                {t.styleOfMusicDesc}
              </span>
            </div>
            {isStyleOpen ? (
              <ChevronUp className="w-4 h-4 text-[#E89B3C] shrink-0" />
            ) : (
              <ChevronDown className="w-4 h-4 text-[#9CA3AF] group-hover:text-[#F4F4F5] shrink-0" />
            )}
          </button>
          <div className="flex items-center justify-between sm:justify-end gap-3 w-full sm:w-auto shrink-0">
            <span className="text-xs font-mono text-[#9CA3AF] tabular-nums" dir="ltr">
              {song.styleLine.length} / 1000
            </span>
            <button
              type="button"
              onClick={() => handleCopy(song.styleLine, 'style')}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#E89B3C] text-[#0B0D10] text-xs font-semibold hover:bg-[#F0A84E] transition-colors whitespace-nowrap cursor-pointer"
            >
              {copiedField === 'style' ? (
                <>
                  <Check className="w-3.5 h-3.5" />
                  <span>{t.copied}</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>{t.copyStyle}</span>
                </>
              )}
            </button>
          </div>
        </div>

        {isStyleOpen && (
          <div className="px-3.5 pb-3.5 pt-2.5 border-t border-[#1D222B]">
            <textarea
              dir="ltr"
              rows={5}
              maxLength={1000}
              value={song.styleLine}
              onChange={(e) =>
                onUpdateSong({ ...song, styleLine: e.target.value.slice(0, 1000) })
              }
              className="w-full rounded-lg bg-[#0B0D10] border border-[#22262E] px-4 py-3 font-mono text-xs sm:text-sm text-[#F4F4F5] focus:outline-none focus:border-[#E89B3C] resize-y leading-relaxed"
            />
          </div>
        )}
      </div>

      <div className="space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <button
            type="button"
            onClick={() => setIsLyricsOpen((prev) => !prev)}
            aria-expanded={isLyricsOpen}
            className="flex items-center gap-2 text-start cursor-pointer group"
          >
            <div>
              <span className="text-sm font-semibold text-[#F4F4F5] group-hover:text-[#E89B3C] transition-colors">
                {t.lyricsTitle}
              </span>
              <span className="text-xs text-[#9CA3AF] mx-2 hidden sm:inline">
                {t.lyricsBracketsHint}
              </span>
            </div>
            {isLyricsOpen ? (
              <ChevronUp className="w-4 h-4 text-[#E89B3C] shrink-0" />
            ) : (
              <ChevronDown className="w-4 h-4 text-[#9CA3AF] group-hover:text-[#F4F4F5] shrink-0" />
            )}
          </button>
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {isLyricsOpen && (
              <>
                <button
                  type="button"
                  onClick={handleFormatLyrics}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0F1216] border border-[#22262E] text-xs font-medium text-[#E89B3C] hover:border-[#E89B3C]/60 transition-colors whitespace-nowrap cursor-pointer"
                >
                  {formattedLyricsDone ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-[#22C55E]" />
                      <span>{t.formatted}</span>
                    </>
                  ) : (
                    <>
                      <AlignRight className="w-3.5 h-3.5" />
                      <span>{t.formatText}</span>
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => setIsEditingLyrics((prev) => !prev)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0F1216] border border-[#22262E] text-xs font-medium text-[#D1D5DB] hover:border-[#374151] whitespace-nowrap cursor-pointer"
                >
                  {isEditingLyrics ? (
                    <>
                      <Eye className="w-3.5 h-3.5" />
                      <span>{t.formattedView}</span>
                    </>
                  ) : (
                    <>
                      <Edit3 className="w-3.5 h-3.5" />
                      <span>{t.edit}</span>
                    </>
                  )}
                </button>
              </>
            )}
            <button
              type="button"
              onClick={() => handleCopy(song.lyrics, 'lyrics')}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#1A1E26] border border-[#2D333F] text-xs font-semibold text-[#F4F4F5] hover:border-[#E89B3C] transition-colors whitespace-nowrap cursor-pointer"
            >
              {copiedField === 'lyrics' ? (
                <>
                  <Check className="w-3.5 h-3.5 text-[#22C55E]" />
                  <span>{t.copied}</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>{t.copyLyrics}</span>
                </>
              )}
            </button>
          </div>
        </div>

        {isLyricsOpen && rewriteError && (
          <div className="flex items-start gap-2 rounded-lg bg-[#7F1D1D]/25 border border-[#EF4444]/40 px-3.5 py-2.5 text-xs text-[#FCA5A5]">
            <AlertCircle className="w-4 h-4 text-[#EF4444] shrink-0 mt-0.5" />
            <span className="leading-relaxed">{rewriteError}</span>
          </div>
        )}

        {isLyricsOpen && !isRewritingLyrics && (canUndoRewrite || rewriteSummary) && (
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-[#E89B3C]/10 border border-[#E89B3C]/35 px-3.5 py-2 text-xs">
            <span className="text-[#F4F4F5] leading-relaxed">
              {rewriteSummary || t.rewriteSuccessBadge}
            </span>
            {canUndoRewrite && onUndoRewrite && (
              <button
                type="button"
                onClick={onUndoRewrite}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#0F1216] border border-[#2A303C] text-[11px] font-semibold text-[#E89B3C] hover:border-[#E89B3C] transition-colors whitespace-nowrap cursor-pointer shrink-0"
              >
                <Undo2 className="w-3.5 h-3.5" />
                <span>{t.undoRewrite}</span>
              </button>
            )}
          </div>
        )}

        {isLyricsOpen && isRewritingLyrics && (
          <div className="flex items-center gap-2 rounded-lg bg-[#0F1216] border border-[#E89B3C]/40 px-3.5 py-2.5 text-xs text-[#E89B3C]">
            <Loader2 className="w-4 h-4 animate-spin shrink-0" />
            <span>{t.rewritingSameMeter}</span>
          </div>
        )}

        {isLyricsOpen && (isEditingLyrics ? (
          <textarea
            dir={song.isLatin ? 'ltr' : 'rtl'}
            rows={16}
            value={song.lyrics}
            onChange={(e) => onUpdateSong({ ...song, lyrics: e.target.value })}
            className={`w-full rounded-lg bg-[#0F1216] border border-[#22262E] p-4 text-base text-[#F4F4F5] focus:outline-none focus:border-[#E89B3C] leading-[2] resize-y whitespace-pre-wrap ${
              song.isLatin ? 'text-left' : 'text-right'
            }`}
          />
        ) : (
          <div
            dir={song.isLatin ? 'ltr' : 'rtl'}
            className={`rounded-lg bg-[#0F1216] border border-[#22262E] p-5 max-h-[520px] overflow-y-auto space-y-1 ${
              song.isLatin ? 'text-left' : 'text-right'
            }`}
          >
            {lyricLines.map((line, index) => {
              const trimmed = line.trim();
              const isSectionTag = /^\[[^\]]+\]$/.test(trimmed);
              const isIndented = !isSectionTag && /^\s{2,}/.test(line);
              if (!trimmed) {
                return <div key={index} className="h-3.5" />;
              }
              if (isSectionTag) {
                return (
                  <div key={index} className="pt-2.5 pb-1" dir="auto">
                    <span className="font-mono text-xs font-semibold tracking-wide text-[#E89B3C]">
                      {trimmed}
                    </span>
                  </div>
                );
              }
              return (
                <p
                  key={index}
                  className={`text-base text-[#F4F4F5] leading-[2] ${
                    isIndented
                      ? song.isLatin
                        ? 'pl-4 border-l-2 border-[#E89B3C]/25'
                        : 'pr-4 border-r-2 border-[#E89B3C]/25'
                      : ''
                  }`}
                >
                  {trimmed}
                </p>
              );
            })}
          </div>
        ))}
      </div>

      {song.melodyAlignment && song.melodyAlignment.length > 0 && (
        <div className="pt-3 border-t border-[#22262E] space-y-2.5">
          <button
            type="button"
            onClick={() => setShowAlignment((prev) => !prev)}
            className="w-full flex items-center justify-between gap-2 text-xs font-medium text-[#D1D5DB] hover:text-[#F4F4F5] cursor-pointer"
          >
            <span className="tabular-nums">
              {t.melodyAlignmentLabel(
                song.melodyAlignment.length,
                song.melodyNotesCount || song.melodyAlignment[song.melodyAlignment.length - 1].endNote
              )}
            </span>
            {showAlignment ? (
              <ChevronUp className="w-4 h-4 text-[#E89B3C]" />
            ) : (
              <ChevronDown className="w-4 h-4 text-[#E89B3C]" />
            )}
          </button>

          {showAlignment && (
            <div className="rounded-lg bg-[#0F1216] border border-[#22262E] p-3 max-h-56 overflow-y-auto divide-y divide-[#1E232B]">
              {song.melodyAlignment.slice(0, 60).map((entry, idx) => (
                <div
                  key={`${entry.word}-${idx}`}
                  className="py-1.5 flex items-center justify-between gap-3 text-xs"
                >
                  <span className="text-[#F4F4F5] font-medium truncate" dir="auto">
                    {entry.word}
                  </span>
                  <span className="font-mono text-[11px] text-[#9CA3AF] tabular-nums shrink-0" dir="ltr">
                    notes {entry.startNote === entry.endNote ? entry.startNote : `${entry.startNote}-${entry.endNote}`} · {entry.noteName} · {entry.startTime.toFixed(1)}s
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {song.sunoNotes && (
        <div className="pt-3 border-t border-[#22262E] space-y-2">
          <button
            type="button"
            onClick={() => setIsNotesOpen((prev) => !prev)}
            aria-expanded={isNotesOpen}
            className="w-full flex items-center justify-between gap-2 text-xs font-medium text-[#9CA3AF] hover:text-[#F4F4F5] cursor-pointer"
          >
            <span>{t.sunoNotePrefix}</span>
            {isNotesOpen ? (
              <ChevronUp className="w-4 h-4 text-[#E89B3C]" />
            ) : (
              <ChevronDown className="w-4 h-4 text-[#9CA3AF]" />
            )}
          </button>
          {isNotesOpen && (
            <p className="text-xs text-[#9CA3AF] leading-relaxed">
              {song.sunoNotes}
            </p>
          )}
        </div>
      )}
    </section>
  );
};
