import React, { useEffect, useState } from 'react';
import {
  AudioWaveform,
  Check,
  ChevronDown,
  ChevronUp,
  Copy,
  CornerDownLeft,
  Download,
  Globe,
  Heart,
  Loader2,
  Maximize2,
  Music,
  PenLine,
  RotateCcw,
  Shuffle,
  SlidersHorizontal,
  Sparkles,
  Trash2,
} from 'lucide-react';
import {
  ALLOWED_MOODS,
  ALLOWED_VOICES,
  MUSICAL_TAGS,
  SONG_LANGUAGES,
  SONG_LENGTHS,
  STYLES_11,
  SongLanguageId,
  SongLength,
  SongMood,
  SongVoice,
  getSmartMusicalTagsForStyle,
  getStylesForLanguage,
} from '../types.ts';
import {
  RAI_90S_DATA,
  SavedRaiPrompt,
  exportRai90sPromptsTxt,
  generateRandomRai90sPrompt,
  loadSavedRai90sPrompts,
  saveSavedRai90sPrompts,
  toggleRai90sKeyword,
} from '../utils/rai90sData.ts';
import { analyzeVocalRange } from '../utils/vocalRangeAnalysis.ts';
import { useI18n } from '../i18n.tsx';

interface SongControlsProps {
  styleId: string;
  onStyleChange: (id: string) => void;
  songLanguage: SongLanguageId;
  onSongLanguageChange: (lang: SongLanguageId) => void;
  mood: SongMood;
  onMoodChange: (m: SongMood) => void;
  voice: SongVoice;
  onVoiceChange: (v: SongVoice) => void;
  length: SongLength;
  onLengthChange: (l: SongLength) => void;
  useTashkeel: boolean;
  onUseTashkeelChange: (val: boolean) => void;
  bpmOffset: number;
  onBpmOffsetChange: (offset: number) => void;
  baseBpmOverride?: number | null;
  isMelodyApplied?: boolean;
  extractedMelodyKey?: string | null;
  rai90sPrompt: string;
  onRai90sPromptChange: (val: string) => void;
  onOpenExpandedRai90s: () => void;
  selectedTags: string[];
  onSelectedTagsChange: (tags: string[]) => void;
  selectedKey: string;
  onSelectedKeyChange: (key: string) => void;
  keepLyricsOnly: boolean;
  onKeepLyricsOnlyChange: (val: boolean) => void;
  isGenerating: boolean;
  onGenerate: () => void;
}

export const SongControls: React.FC<SongControlsProps> = ({
  styleId,
  onStyleChange,
  songLanguage,
  onSongLanguageChange,
  mood,
  onMoodChange,
  voice,
  onVoiceChange,
  length,
  onLengthChange,
  useTashkeel,
  onUseTashkeelChange,
  bpmOffset,
  onBpmOffsetChange,
  baseBpmOverride,
  isMelodyApplied = false,
  extractedMelodyKey = null,
  rai90sPrompt,
  onRai90sPromptChange,
  onOpenExpandedRai90s,
  selectedTags,
  onSelectedTagsChange,
  selectedKey,
  onSelectedKeyChange,
  keepLyricsOnly,
  onKeepLyricsOnlyChange,
  isGenerating,
  onGenerate,
}) => {
  const {
    lang: uiLang,
    t,
    getMoodLabel,
    getVoiceLabel,
    getLengthMeta,
    getStyleLabel,
    getStyleLangLabel,
    getTagCategoryLabel,
    getSongLanguageLabel,
  } = useI18n();
  const [copiedRaiField, setCopiedRaiField] = useState<string | null>(null);
  const [showRaiExtras, setShowRaiExtras] = useState(false);
  const [showAllTags, setShowAllTags] = useState(false);
  const [savedRaiPrompts, setSavedRaiPrompts] = useState<SavedRaiPrompt[]>(loadSavedRai90sPrompts);
  const [isPanelOpen, setIsPanelOpen] = useState(true);
  const [openSections, setOpenSections] = useState<{
    style: boolean;
    songLanguage: boolean;
    mood: boolean;
    length: boolean;
    voice: boolean;
    vocalRange: boolean;
    bpm: boolean;
    tags: boolean;
    options: boolean;
  }>({
    style: true,
    songLanguage: true,
    mood: true,
    length: false,
    voice: false,
    vocalRange: false,
    bpm: false,
    tags: true,
    options: false,
  });

  const toggleSection = (key: keyof typeof openSections) => {
    setOpenSections((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const anySectionOpen = Object.values(openSections).some(Boolean);
  const toggleAllSections = () => {
    const next = !anySectionOpen;
    setOpenSections({
      style: next,
      songLanguage: next,
      mood: next,
      length: next,
      voice: next,
      vocalRange: next,
      bpm: next,
      tags: next,
      options: next,
    });
  };

  useEffect(() => {
    saveSavedRai90sPrompts(savedRaiPrompts);
  }, [savedRaiPrompts]);

  const availableStyles = getStylesForLanguage(songLanguage);
  const activeStyle =
    availableStyles.find((s) => s.id === styleId) ||
    STYLES_11.find((s) => s.id === styleId) ||
    availableStyles[0] ||
    STYLES_11[0];
  const activeSongLangDef =
    SONG_LANGUAGES.find((item) => item.id === songLanguage) || SONG_LANGUAGES[0];
  const isNonArabicOutput =
    activeSongLangDef.id === 'auto'
      ? activeStyle.isLatin || !activeStyle.languages.includes('ar')
      : !activeSongLangDef.isRtl;
  const baseBpm = typeof baseBpmOverride === 'number' ? baseBpmOverride : activeStyle.defaultBpm;
  const effectiveBpm = Math.max(55, Math.min(180, Math.round(baseBpm + bpmOffset)));

  const voiceEnglish =
    voice === 'صوت رجالي'
      ? 'male vocal'
      : voice === 'صوت نسائي'
      ? 'female vocal'
      : voice === 'دويتو'
      ? 'male and female duet vocal'
      : 'expressive vocal';

  const vocalAnalysis = analyzeVocalRange(styleId, voice, mood);
  const smartMusicalTags = getSmartMusicalTagsForStyle(activeStyle.id);
  const topRecommendedIds = smartMusicalTags.recommended.slice(0, 3).map((tag) => tag.id);
  const areTopRecommendedSelected =
    topRecommendedIds.length > 0 &&
    topRecommendedIds.every((id) => selectedTags.includes(id));

  const selectedTagDefs = selectedTags
    .map((id) => MUSICAL_TAGS.find((tItem) => tItem.id === id))
    .filter((tItem): tItem is (typeof MUSICAL_TAGS)[number] => Boolean(tItem));

  const toggleMusicalTag = (tagId: string) => {
    if (selectedTags.includes(tagId)) {
      onSelectedTagsChange(selectedTags.filter((id) => id !== tagId));
    } else {
      onSelectedTagsChange([...selectedTags, tagId]);
    }
  };

  const handleToggleTopRecommended = () => {
    if (topRecommendedIds.length === 0) return;
    if (areTopRecommendedSelected) {
      onSelectedTagsChange(selectedTags.filter((id) => !topRecommendedIds.includes(id)));
    } else {
      const merged = Array.from(new Set([...selectedTags, ...topRecommendedIds]));
      onSelectedTagsChange(merged);
    }
  };

  const dynamicSunoPreview = (() => {
    let hint =
      styleId === 'rai_90s' && rai90sPrompt.trim()
        ? rai90sPrompt.trim()
        : activeStyle.sunoHint;
    if (/\b\d{2,3}\s*BPM\b/i.test(hint)) {
      hint = hint.replace(/\b\d{2,3}\s*BPM\b/gi, `${effectiveBpm} BPM`);
    } else {
      hint = `${hint}, ${effectiveBpm} BPM`;
    }
    if (/\b(confident male flow|male and female duet vocal|male vocal|female vocal)\b/i.test(hint)) {
      hint = hint.replace(
        /\b(confident male flow|male and female duet vocal|male vocal|female vocal)\b/gi,
        voiceEnglish
      );
    }
    if (activeSongLangDef.sunoTag) {
      const escapedLang = activeSongLangDef.sunoTag.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      if (!new RegExp(`\\b${escapedLang}\\b`, 'i').test(hint)) {
        hint = `${hint}, ${activeSongLangDef.sunoTag}`;
      }
    }
    if (selectedKey.trim()) {
      const escapedKey = selectedKey.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      if (!new RegExp(`\\b${escapedKey}\\b`, 'i').test(hint)) {
        hint = `${hint}, ${selectedKey.trim()}`;
      }
    }
    const extraTags = selectedTagDefs
      .map((tItem) => tItem.sunoTag)
      .filter((tag) => {
        const escaped = tag.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        return !new RegExp(`\\b${escaped}\\b`, 'i').test(hint);
      });
    if (extraTags.length > 0) {
      hint = `${hint}, ${extraTags.join(', ')}`;
    }
    return hint;
  })();

  const topLevelStyles = availableStyles.filter((s) => !s.parentId);
  const raiActiveTokens = new Set(
    rai90sPrompt
      .split(',')
      .map((p) => p.trim().toLowerCase())
      .filter(Boolean)
  );
  const isCurrentRaiSaved = savedRaiPrompts.some(
    (item) => item.text.trim().toLowerCase() === rai90sPrompt.trim().toLowerCase()
  );

  const handleCopyRai = async (text: string, key: string) => {
    if (!text.trim()) return;
    try {
      await navigator.clipboard.writeText(text);
      setCopiedRaiField(key);
      setTimeout(() => setCopiedRaiField(null), 1500);
    } catch {
      // Ignore clipboard failures
    }
  };

  const handleToggleSaveRai = () => {
    const clean = rai90sPrompt.trim();
    if (!clean) return;
    if (isCurrentRaiSaved) {
      setSavedRaiPrompts((prev) =>
        prev.filter((item) => item.text.trim().toLowerCase() !== clean.toLowerCase())
      );
    } else {
      setSavedRaiPrompts((prev) => [
        {
          id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          text: clean,
          createdAt: Date.now(),
        },
        ...prev,
      ]);
    }
  };

  const activeLengthDef = SONG_LENGTHS.find((l) => l.id === length) || SONG_LENGTHS[1];
  const activeLengthLabel = getLengthMeta(activeLengthDef.id, {
    label: activeLengthDef.label,
    detail: activeLengthDef.detail,
  }).label;
  const optionsSummary = keepLyricsOnly
    ? uiLang === 'ar'
      ? 'لحن فقط'
      : 'Melody only'
    : useTashkeel && !isNonArabicOutput
    ? uiLang === 'ar'
      ? 'مع تشكيل'
      : 'Tashkeel'
    : t.autoLabel;

  return (
    <section className="bg-[#13161B] border border-[#22262E] rounded-2xl p-4 sm:p-5 space-y-3">
      <button
        type="button"
        onClick={() => setIsPanelOpen((prev) => !prev)}
        aria-expanded={isPanelOpen}
        className="w-full flex items-center justify-between gap-3 text-start cursor-pointer group"
      >
        <div className="flex items-center gap-2 min-w-0">
          <SlidersHorizontal className="w-4 h-4 text-[#E89B3C] shrink-0" />
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 min-w-0 text-xs sm:text-sm font-semibold text-[#F4F4F5] group-hover:text-[#E89B3C] transition-colors">
              <span className="font-mono text-[#E89B3C] tabular-nums shrink-0" dir="ltr">
                02 /
              </span>
              <span className="truncate">{t.controlsTitle(availableStyles.length)}</span>
            </div>
            <p className="text-[11px] text-[#9CA3AF] truncate mt-0.5 tabular-nums">
              {getSongLanguageLabel(songLanguage)} · {getStyleLabel(activeStyle.id, activeStyle.label)} · {getMoodLabel(mood)} · {effectiveBpm} BPM
            </p>
          </div>
        </div>
        {isPanelOpen ? (
          <ChevronUp className="w-4 h-4 text-[#E89B3C] shrink-0" />
        ) : (
          <ChevronDown className="w-4 h-4 text-[#9CA3AF] group-hover:text-[#F4F4F5] shrink-0" />
        )}
      </button>

      {isPanelOpen && (
        <div className="space-y-2.5 pt-2.5 border-t border-[#22262E]">
          <div className="flex items-center justify-end">
            <button
              type="button"
              onClick={toggleAllSections}
              className="text-[11px] font-medium text-[#E89B3C] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
            >
              {anySectionOpen
                ? uiLang === 'ar'
                  ? 'إخفاء الكل'
                  : 'Collapse all'
                : uiLang === 'ar'
                ? 'فتح الكل'
                : 'Expand all'}
            </button>
          </div>

          <div className="bg-[#0F1216] border border-[#22262E] rounded-lg overflow-hidden">
            <button
              type="button"
              onClick={() => toggleSection('songLanguage')}
              aria-expanded={openSections.songLanguage}
              className="w-full px-3.5 py-2.5 flex items-center justify-between gap-2 text-start hover:bg-[#151921] transition-colors cursor-pointer"
            >
              <div className="flex items-center gap-2 min-w-0">
                <Globe className="w-3.5 h-3.5 text-[#E89B3C] shrink-0" />
                <span className="text-xs font-semibold text-[#F4F4F5] truncate">
                  {t.songLangSectionLabel}
                </span>
              </div>
              <span className="inline-flex items-center gap-2 shrink-0">
                <span
                  className={`text-[11px] max-w-[130px] truncate ${
                    songLanguage !== 'auto' ? 'text-[#E89B3C] font-medium' : 'text-[#9CA3AF]'
                  }`}
                >
                  {getSongLanguageLabel(songLanguage)}
                </span>
                {openSections.songLanguage ? (
                  <ChevronUp className="w-4 h-4 text-[#E89B3C]" />
                ) : (
                  <ChevronDown className="w-4 h-4 text-[#9CA3AF]" />
                )}
              </span>
            </button>
            {openSections.songLanguage && (
              <div className="px-3 pb-3 pt-2 border-t border-[#1D222B] space-y-2.5">
                <p className="text-[11px] text-[#9CA3AF] leading-relaxed">
                  {t.songLangSectionDesc}
                </p>
                <div className="grid grid-cols-3 gap-1.5">
                  {SONG_LANGUAGES.map((item) => {
                    const active = songLanguage === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        aria-pressed={active}
                        onClick={() => onSongLanguageChange(item.id)}
                        className={`py-2 px-2 rounded-lg text-xs font-medium border transition-colors truncate cursor-pointer ${
                          active
                            ? 'bg-[#E89B3C] text-[#0B0D10] border-[#E89B3C] font-semibold'
                            : 'bg-[#13161B] text-[#D1D5DB] border-[#22262E] hover:border-[#374151]'
                        }`}
                      >
                        {item.id === 'auto'
                          ? uiLang === 'ar'
                            ? 'الكل'
                            : t.autoLabel
                          : uiLang === 'ar'
                          ? item.labelAr
                          : item.nativeName}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          <div className="bg-[#0F1216] border border-[#22262E] rounded-lg overflow-hidden">
            <button
              type="button"
              onClick={() => toggleSection('style')}
              aria-expanded={openSections.style}
              className="w-full px-3.5 py-2.5 flex items-center justify-between gap-2 text-start hover:bg-[#151921] transition-colors cursor-pointer"
            >
              <span className="text-xs font-semibold text-[#F4F4F5] truncate">
                {t.styleSectionLabel}
                <span className="text-[11px] font-normal text-[#9CA3AF] mx-1.5 tabular-nums">
                  ({availableStyles.length})
                </span>
              </span>
              <span className="inline-flex items-center gap-2 shrink-0">
                <span className="text-[11px] text-[#E89B3C] font-medium max-w-[140px] truncate">
                  {getStyleLabel(activeStyle.id, activeStyle.label)}
                </span>
                {openSections.style ? (
                  <ChevronUp className="w-4 h-4 text-[#E89B3C]" />
                ) : (
                  <ChevronDown className="w-4 h-4 text-[#9CA3AF]" />
                )}
              </span>
            </button>
            {openSections.style && (
              <div className="px-3 pb-3 pt-2 border-t border-[#1D222B]">
                {songLanguage !== 'auto' && (
                  <div className="flex items-center justify-between gap-2 mb-2 text-[11px] text-[#9CA3AF]">
                    <span className="truncate">
                      {uiLang === 'ar'
                        ? `الأنماط المخصّصة للغة ${getSongLanguageLabel(songLanguage)}`
                        : `${getSongLanguageLabel(songLanguage)} styles`}
                    </span>
                    <button
                      type="button"
                      onClick={() => onSongLanguageChange('auto')}
                      className="text-[#E89B3C] hover:underline shrink-0 cursor-pointer"
                    >
                      {uiLang === 'ar' ? `عرض الكل (${STYLES_11.length})` : `All (${STYLES_11.length})`}
                    </button>
                  </div>
                )}
                <div className="grid grid-cols-2 gap-2">
                  {topLevelStyles.map((style, idx) => {
                    const childStyles = availableStyles.filter((c) => c.parentId === style.id);
                    const active = style.id === styleId;
                    const hasActiveChild = childStyles.some((c) => c.id === styleId);

                    if (childStyles.length > 0) {
                      return (
                        <div
                          key={style.id}
                          className={`col-span-2 rounded-lg border p-2.5 space-y-2 transition-colors ${
                            active || hasActiveChild
                              ? 'bg-[#11151C] border-[#E89B3C]/50'
                              : 'bg-[#0F1216] border-[#22262E]'
                          }`}
                        >
                          <button
                            type="button"
                            onClick={() => {
                              onStyleChange(style.id);
                              onBpmOffsetChange(0);
                            }}
                            className={`w-full text-start p-2 rounded-md border transition-colors cursor-pointer ${
                              active
                                ? 'bg-[#E89B3C]/12 border-[#E89B3C] text-[#F4F4F5]'
                                : 'bg-[#0B0D10]/60 border-[#22262E] text-[#D1D5DB] hover:border-[#374151]'
                            }`}
                          >
                            <div className="flex items-start justify-between gap-2">
                              <span className="text-xs font-semibold leading-snug">
                                {getStyleLabel(style.id, style.label)}
                              </span>
                              <span
                                className="text-[11px] font-mono text-[#9CA3AF] tabular-nums shrink-0 pt-0.5"
                                dir="ltr"
                              >
                                {style.defaultBpm} BPM
                              </span>
                            </div>
                            <p className="text-[11px] text-[#9CA3AF] mt-0.5 truncate">
                              {getStyleLangLabel(style.id, style.languageLabel)}
                            </p>
                          </button>

                          <div
                            className={`mr-2 pr-3 border-r-2 space-y-2 transition-colors ${
                              hasActiveChild ? 'border-[#E89B3C]/70' : 'border-[#2A303C]'
                            }`}
                          >
                            {childStyles.map((child) => {
                              const childActive = styleId === child.id;
                              return (
                                <div key={child.id} className="space-y-2.5">
                                  <button
                                    type="button"
                                    onClick={() => {
                                      onStyleChange(child.id);
                                      onBpmOffsetChange(0);
                                    }}
                                    className={`w-full text-start p-2 rounded-md border transition-colors cursor-pointer ${
                                      childActive
                                        ? 'bg-[#E89B3C]/12 border-[#E89B3C] text-[#F4F4F5]'
                                        : 'bg-[#0B0D10]/50 border-[#22262E] text-[#D1D5DB] hover:border-[#374151]'
                                    }`}
                                  >
                                    <div className="flex items-start justify-between gap-2">
                                      <span className="inline-flex items-center gap-1.5 text-xs font-semibold leading-snug">
                                        <CornerDownLeft className="w-3.5 h-3.5 text-[#E89B3C] shrink-0" />
                                        <span>{getStyleLabel(child.id, child.label)}</span>
                                      </span>
                                      <span
                                        className="text-[11px] font-mono text-[#9CA3AF] tabular-nums shrink-0 pt-0.5"
                                        dir="ltr"
                                      >
                                        {child.defaultBpm} BPM
                                      </span>
                                    </div>
                                    <p className="text-[11px] text-[#9CA3AF] mt-0.5 truncate">
                                      {getStyleLangLabel(child.id, child.languageLabel)}
                                    </p>
                                  </button>

                                  {child.id === 'rai_90s' && childActive && (
                                    <div className="bg-[#0B0D10] border border-[#22262E] rounded-lg p-3 space-y-3">
                                      <div className="flex items-center justify-between gap-2">
                                        <span className="text-[11px] font-semibold text-[#F4F4F5]">
                                          مولّد برومبت راي التسعينيات
                                        </span>
                                        <button
                                          type="button"
                                          onClick={onOpenExpandedRai90s}
                                          className="inline-flex items-center gap-1 text-[11px] text-[#E89B3C] hover:underline whitespace-nowrap cursor-pointer"
                                        >
                                          <Maximize2 className="w-3 h-3" />
                                          <span>عرض موسّع</span>
                                        </button>
                                      </div>

                                      <div className="flex flex-wrap items-center gap-1.5">
                                        <button
                                          type="button"
                                          onClick={() => onRai90sPromptChange(generateRandomRai90sPrompt())}
                                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md bg-[#E89B3C] text-[#0B0D10] text-[11px] font-bold hover:bg-[#F0A84E] transition-colors whitespace-nowrap cursor-pointer"
                                        >
                                          <Shuffle className="w-3 h-3" />
                                          <span>توليد عشوائي</span>
                                        </button>
                                        <button
                                          type="button"
                                          onClick={() => handleCopyRai(rai90sPrompt, 'inline')}
                                          className="inline-flex items-center gap-1 px-2 py-1.5 rounded-md bg-[#13161B] border border-[#22262E] text-[11px] text-[#D1D5DB] hover:border-[#E89B3C]/60 whitespace-nowrap cursor-pointer"
                                        >
                                          {copiedRaiField === 'inline' ? (
                                            <>
                                              <Check className="w-3 h-3 text-[#22C55E]" />
                                              <span>تم</span>
                                            </>
                                          ) : (
                                            <>
                                              <Copy className="w-3 h-3" />
                                              <span>نسخ</span>
                                            </>
                                          )}
                                        </button>
                                        <button
                                          type="button"
                                          onClick={handleToggleSaveRai}
                                          aria-pressed={isCurrentRaiSaved}
                                          className={`inline-flex items-center gap-1 px-2 py-1.5 rounded-md border text-[11px] whitespace-nowrap cursor-pointer ${
                                            isCurrentRaiSaved
                                              ? 'bg-[#E89B3C]/15 border-[#E89B3C] text-[#E89B3C]'
                                              : 'bg-[#13161B] border-[#22262E] text-[#D1D5DB] hover:border-[#E89B3C]/60'
                                          }`}
                                        >
                                          <Heart className={`w-3 h-3 ${isCurrentRaiSaved ? 'fill-current' : ''}`} />
                                          <span>{isCurrentRaiSaved ? 'محفوظ' : 'حفظ'}</span>
                                        </button>
                                        <button
                                          type="button"
                                          onClick={() => onRai90sPromptChange(RAI_90S_DATA.base)}
                                          title="إعادة للأساس"
                                          className="inline-flex items-center gap-1 px-2 py-1.5 rounded-md bg-[#13161B] border border-[#22262E] text-[11px] text-[#9CA3AF] hover:text-[#F4F4F5] whitespace-nowrap cursor-pointer"
                                        >
                                          <RotateCcw className="w-3 h-3" />
                                        </button>
                                        <button
                                          type="button"
                                          onClick={() => exportRai90sPromptsTxt(rai90sPrompt, savedRaiPrompts)}
                                          title="تصدير .txt"
                                          className="inline-flex items-center gap-1 px-2 py-1.5 rounded-md bg-[#13161B] border border-[#22262E] text-[11px] text-[#9CA3AF] hover:text-[#F4F4F5] whitespace-nowrap cursor-pointer"
                                        >
                                          <Download className="w-3 h-3" />
                                          <span>.txt</span>
                                        </button>
                                      </div>

                                      <textarea
                                        dir="ltr"
                                        rows={2}
                                        maxLength={1000}
                                        value={rai90sPrompt}
                                        onChange={(e) => onRai90sPromptChange(e.target.value.slice(0, 1000))}
                                        placeholder="90s Raï, Algerian folk pop..."
                                        className="w-full rounded-md bg-[#13161B] border border-[#22262E] px-2.5 py-2 font-mono text-[11px] text-[#F4F4F5] placeholder:text-[#6B7280] focus:outline-none focus:border-[#E89B3C] leading-relaxed resize-y"
                                      />

                                      <div className="space-y-2">
                                        {RAI_90S_DATA.categories.map((cat) => (
                                          <div key={cat.id} className="space-y-1">
                                            <span className="block text-[10px] font-medium text-[#9CA3AF]">
                                              {cat.label}
                                            </span>
                                            <div className="flex flex-wrap gap-1" dir="ltr">
                                              {cat.items.map((kw) => {
                                                const kwActive = raiActiveTokens.has(kw.toLowerCase());
                                                return (
                                                  <button
                                                    key={kw}
                                                    type="button"
                                                    onClick={() =>
                                                      onRai90sPromptChange(toggleRai90sKeyword(rai90sPrompt, kw))
                                                    }
                                                    className={`px-2 py-0.5 rounded text-[10px] font-mono border transition-colors whitespace-nowrap cursor-pointer ${
                                                      kwActive
                                                        ? 'bg-[#E89B3C] text-[#0B0D10] border-[#E89B3C] font-semibold'
                                                        : 'bg-[#13161B] text-[#D1D5DB] border-[#22262E] hover:border-[#E89B3C]/60'
                                                    }`}
                                                  >
                                                    {kw}
                                                  </button>
                                                );
                                              })}
                                            </div>
                                          </div>
                                        ))}
                                      </div>

                                      <div className="pt-2 border-t border-[#1D222B]">
                                        <button
                                          type="button"
                                          onClick={() => setShowRaiExtras((v) => !v)}
                                          className="w-full flex items-center justify-between text-[11px] text-[#9CA3AF] hover:text-[#F4F4F5] cursor-pointer tabular-nums"
                                        >
                                          <span>القالب الأساسي والمفضلة المحفوظة ({savedRaiPrompts.length})</span>
                                          {showRaiExtras ? (
                                            <ChevronUp className="w-3.5 h-3.5" />
                                          ) : (
                                            <ChevronDown className="w-3.5 h-3.5" />
                                          )}
                                        </button>

                                        {showRaiExtras && (
                                          <div className="mt-2.5 space-y-2.5">
                                            <div className="bg-[#13161B] border border-[#22262E] rounded-md p-2 space-y-1">
                                              <div className="flex items-center justify-between">
                                                <span className="text-[10px] text-[#9CA3AF]">القالب الأساسي</span>
                                                <button
                                                  type="button"
                                                  onClick={() => handleCopyRai(RAI_90S_DATA.template, 'tpl')}
                                                  className="text-[10px] text-[#E89B3C] hover:underline cursor-pointer"
                                                >
                                                  {copiedRaiField === 'tpl' ? 'تم النسخ' : 'نسخ القالب'}
                                                </button>
                                              </div>
                                              <p dir="ltr" className="font-mono text-[10px] text-[#D1D5DB] leading-relaxed">
                                                {RAI_90S_DATA.template}
                                              </p>
                                            </div>

                                            {savedRaiPrompts.length > 0 ? (
                                              <div className="space-y-1.5 max-h-36 overflow-y-auto">
                                                {savedRaiPrompts.map((item) => (
                                                  <div
                                                    key={item.id}
                                                    className="flex items-start justify-between gap-2 bg-[#13161B] border border-[#22262E] rounded-md p-2"
                                                  >
                                                    <button
                                                      type="button"
                                                      onClick={() => onRai90sPromptChange(item.text)}
                                                      dir="ltr"
                                                      className="text-left font-mono text-[10px] text-[#E5E7EB] hover:text-[#E89B3C] leading-snug break-words flex-1 cursor-pointer"
                                                    >
                                                      {item.text}
                                                    </button>
                                                    <button
                                                      type="button"
                                                      onClick={() =>
                                                        setSavedRaiPrompts((prev) =>
                                                          prev.filter((p) => p.id !== item.id)
                                                        )
                                                      }
                                                      aria-label="حذف البرومبت"
                                                      className="text-[#9CA3AF] hover:text-[#EF4444] shrink-0 cursor-pointer"
                                                    >
                                                      <Trash2 className="w-3 h-3" />
                                                    </button>
                                                  </div>
                                                ))}
                                              </div>
                                            ) : (
                                              <p className="text-[10px] text-[#6B7280] text-center py-1">
                                                لا توجد برومبتات محفوظة بعد.
                                              </p>
                                            )}
                                          </div>
                                        )}
                                      </div>
                                    </div>
                                  )}
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      );
                    }

                    const lastParentIdx = topLevelStyles.reduce(
                      (acc, item, i) =>
                        availableStyles.some((c) => c.parentId === item.id) ? i : acc,
                      -1
                    );
                    const trailingRegularCount = topLevelStyles.length - 1 - lastParentIdx;
                    const isOddLast =
                      idx === topLevelStyles.length - 1 && trailingRegularCount % 2 === 1;
                    return (
                      <button
                        key={style.id}
                        type="button"
                        onClick={() => {
                          onStyleChange(style.id);
                          onBpmOffsetChange(0);
                        }}
                        className={`text-start p-2.5 rounded-lg border transition-colors cursor-pointer ${
                          isOddLast ? 'col-span-2' : ''
                        } ${
                          active
                            ? 'bg-[#E89B3C]/12 border-[#E89B3C] text-[#F4F4F5]'
                            : 'bg-[#0F1216] border-[#22262E] text-[#D1D5DB] hover:border-[#374151]'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <span className="text-xs font-semibold leading-snug">
                            {getStyleLabel(style.id, style.label)}
                          </span>
                          <span
                            className="text-[11px] font-mono text-[#9CA3AF] tabular-nums shrink-0 pt-0.5"
                            dir="ltr"
                          >
                            {style.defaultBpm} BPM
                          </span>
                        </div>
                        <p className="text-[11px] text-[#9CA3AF] mt-0.5 truncate">
                          {getStyleLangLabel(style.id, style.languageLabel)}
                        </p>
                      </button>
                    );
                  })}
                </div>
                {uiLang === 'ar' && (
                  <p className="text-[11px] text-[#9CA3AF] mt-2 leading-relaxed">
                    {activeStyle.description}
                  </p>
                )}
              </div>
            )}
          </div>

          <div className="bg-[#0F1216] border border-[#22262E] rounded-lg overflow-hidden">
            <button
              type="button"
              onClick={() => toggleSection('mood')}
              aria-expanded={openSections.mood}
              className="w-full px-3.5 py-2.5 flex items-center justify-between gap-2 text-start hover:bg-[#151921] transition-colors cursor-pointer"
            >
              <span className="text-xs font-semibold text-[#F4F4F5]">{t.moodSectionLabel}</span>
              <span className="inline-flex items-center gap-2 shrink-0">
                <span className="text-[11px] text-[#E89B3C] font-medium">{getMoodLabel(mood)}</span>
                {openSections.mood ? (
                  <ChevronUp className="w-4 h-4 text-[#E89B3C]" />
                ) : (
                  <ChevronDown className="w-4 h-4 text-[#9CA3AF]" />
                )}
              </span>
            </button>
            {openSections.mood && (
              <div className="px-3 pb-3 pt-2 border-t border-[#1D222B]">
                <div className="grid grid-cols-4 gap-1.5">
                  {ALLOWED_MOODS.map((m) => {
                    const active = mood === m;
                    return (
                      <button
                        key={m}
                        type="button"
                        onClick={() => onMoodChange(m)}
                        className={`py-2 px-2 rounded-lg text-xs font-medium border transition-colors whitespace-nowrap truncate cursor-pointer ${
                          active
                            ? 'bg-[#E89B3C] text-[#0B0D10] border-[#E89B3C] font-semibold'
                            : 'bg-[#13161B] text-[#D1D5DB] border-[#22262E] hover:border-[#374151]'
                        }`}
                      >
                        {getMoodLabel(m)}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          <div className="bg-[#0F1216] border border-[#22262E] rounded-lg overflow-hidden">
            <button
              type="button"
              onClick={() => toggleSection('length')}
              aria-expanded={openSections.length}
              className="w-full px-3.5 py-2.5 flex items-center justify-between gap-2 text-start hover:bg-[#151921] transition-colors cursor-pointer"
            >
              <span className="text-xs font-semibold text-[#F4F4F5]">{t.lengthSectionLabel}</span>
              <span className="inline-flex items-center gap-2 shrink-0">
                <span className="text-[11px] text-[#E89B3C] font-medium">{activeLengthLabel}</span>
                {openSections.length ? (
                  <ChevronUp className="w-4 h-4 text-[#E89B3C]" />
                ) : (
                  <ChevronDown className="w-4 h-4 text-[#9CA3AF]" />
                )}
              </span>
            </button>
            {openSections.length && (
              <div className="px-3 pb-3 pt-2 border-t border-[#1D222B]">
                <div className="grid grid-cols-3 gap-2">
                  {SONG_LENGTHS.map((item) => {
                    const active = length === item.id;
                    const localized = getLengthMeta(item.id, {
                      label: item.label,
                      detail: item.detail,
                    });
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => onLengthChange(item.id)}
                        className={`text-start p-2.5 rounded-lg border transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#E89B3C]/12 border-[#E89B3C] text-[#F4F4F5]'
                            : 'bg-[#13161B] border-[#22262E] text-[#D1D5DB] hover:border-[#374151]'
                        }`}
                      >
                        <span className="block text-xs font-semibold">{localized.label}</span>
                        <span className="block text-[10px] text-[#9CA3AF] mt-0.5 truncate">
                          {localized.detail}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          <div className="bg-[#0F1216] border border-[#22262E] rounded-lg overflow-hidden">
            <button
              type="button"
              onClick={() => toggleSection('voice')}
              aria-expanded={openSections.voice}
              className="w-full px-3.5 py-2.5 flex items-center justify-between gap-2 text-start hover:bg-[#151921] transition-colors cursor-pointer"
            >
              <span className="text-xs font-semibold text-[#F4F4F5]">{t.voiceSectionLabel}</span>
              <span className="inline-flex items-center gap-2 shrink-0">
                <span className="text-[11px] text-[#E89B3C] font-medium">{getVoiceLabel(voice)}</span>
                {openSections.voice ? (
                  <ChevronUp className="w-4 h-4 text-[#E89B3C]" />
                ) : (
                  <ChevronDown className="w-4 h-4 text-[#9CA3AF]" />
                )}
              </span>
            </button>
            {openSections.voice && (
              <div className="px-3 pb-3 pt-2 border-t border-[#1D222B]">
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 bg-[#13161B] p-1 rounded-lg border border-[#22262E]">
                  {ALLOWED_VOICES.map((v) => {
                    const active = voice === v;
                    return (
                      <button
                        key={v}
                        type="button"
                        onClick={() => onVoiceChange(v)}
                        className={`py-1.5 px-2 rounded-md text-xs font-medium transition-colors whitespace-nowrap truncate cursor-pointer ${
                          active
                            ? 'bg-[#1F242D] text-[#F4F4F5]'
                            : 'text-[#9CA3AF] hover:text-[#F4F4F5]'
                        }`}
                      >
                        {getVoiceLabel(v)}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          <div className="bg-[#0F1216] rounded-lg border border-[#22262E] overflow-hidden">
            <button
              type="button"
              onClick={() => toggleSection('vocalRange')}
              aria-expanded={openSections.vocalRange}
              className="w-full px-3.5 py-2.5 flex items-center justify-between gap-2 text-start hover:bg-[#151921] transition-colors cursor-pointer"
            >
              <div className="flex items-center gap-2 min-w-0">
                <AudioWaveform className="w-4 h-4 text-[#E89B3C] shrink-0" />
                <span className="text-xs font-semibold text-[#F4F4F5] truncate">
                  {t.vocalRangeTitle}
                </span>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <span
                  dir="ltr"
                  className={`text-[11px] font-mono tabular-nums ${
                    selectedKey ? 'font-semibold text-[#E89B3C]' : 'text-[#9CA3AF]'
                  }`}
                >
                  {selectedKey || t.autoLabel}
                </span>
                {openSections.vocalRange ? (
                  <ChevronUp className="w-4 h-4 text-[#E89B3C]" />
                ) : (
                  <ChevronDown className="w-4 h-4 text-[#9CA3AF]" />
                )}
              </div>
            </button>
            {openSections.vocalRange && (
              <div className="px-3.5 pb-3.5 pt-2.5 border-t border-[#1D222B] space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] text-[#9CA3AF]">{t.vocalRangeDesc}</span>
                  {selectedKey && (
                    <button
                      type="button"
                      onClick={() => onSelectedKeyChange('')}
                      className="text-[11px] text-[#9CA3AF] hover:text-[#F4F4F5] underline shrink-0 cursor-pointer"
                    >
                      {t.autoLabel}
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <div className="rounded-md bg-[#13161B] border border-[#22262E] p-2.5 space-y-0.5">
                    <span className="block text-[10px] text-[#9CA3AF]">{t.comfortableRangeLabel}</span>
                    <span className="block text-xs font-semibold text-[#F4F4F5]">
                      {uiLang === 'ar' ? vocalAnalysis.registerLabelAr : vocalAnalysis.registerLabelEn}
                    </span>
                    <span
                      dir="ltr"
                      className="block text-[11px] font-mono text-[#9CA3AF] tabular-nums"
                    >
                      {vocalAnalysis.comfortableRange} · {vocalAnalysis.frequencyWindow}
                    </span>
                  </div>

                  <div className="rounded-md bg-[#13161B] border border-[#E89B3C]/35 p-2.5 flex flex-col justify-between gap-1.5">
                    <div>
                      <span className="block text-[10px] text-[#E89B3C]">{t.recommendedKeyLabel}</span>
                      <div className="flex items-center justify-between gap-2 mt-0.5">
                        <span className="text-xs font-semibold text-[#F4F4F5] truncate">
                          {uiLang === 'ar'
                            ? vocalAnalysis.recommended.labelAr
                            : vocalAnalysis.recommended.sunoKey}
                        </span>
                        <span
                          dir="ltr"
                          className="text-[11px] font-mono font-semibold text-[#E89B3C] shrink-0"
                        >
                          {vocalAnalysis.recommended.sunoKey}
                        </span>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        onSelectedKeyChange(
                          selectedKey === vocalAnalysis.recommended.sunoKey
                            ? ''
                            : vocalAnalysis.recommended.sunoKey
                        )
                      }
                      className={`w-full py-1 px-2 rounded text-[11px] font-semibold transition-colors cursor-pointer ${
                        selectedKey === vocalAnalysis.recommended.sunoKey
                          ? 'bg-[#E89B3C] text-[#0B0D10]'
                          : 'bg-[#1A1E26] border border-[#2D333F] text-[#F4F4F5] hover:border-[#E89B3C]'
                      }`}
                    >
                      {selectedKey === vocalAnalysis.recommended.sunoKey
                        ? t.appliedKeyBtn
                        : t.applyKeyBtn}
                    </button>
                  </div>
                </div>

                {uiLang === 'ar' && (
                  <p className="text-[11px] text-[#9CA3AF] leading-relaxed">
                    {vocalAnalysis.recommended.reasonAr}
                  </p>
                )}

                <div className="space-y-1.5">
                  <span className="block text-[10px] font-medium text-[#9CA3AF]">
                    {t.altKeysLabel(getStyleLabel(activeStyle.id, activeStyle.label))}
                  </span>
                  <div className="grid grid-cols-2 gap-1.5">
                    {vocalAnalysis.allOptions.map((opt) => {
                      const active = selectedKey === opt.sunoKey;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          aria-pressed={active}
                          onClick={() => onSelectedKeyChange(active ? '' : opt.sunoKey)}
                          className={`text-start px-2.5 py-2 rounded-md border transition-colors cursor-pointer ${
                            active
                              ? 'bg-[#E89B3C] text-[#0B0D10] border-[#E89B3C] font-semibold'
                              : 'bg-[#13161B] text-[#D1D5DB] border-[#22262E] hover:border-[#E89B3C]/60 hover:text-[#F4F4F5]'
                          }`}
                        >
                          <span className="block text-[11px] font-semibold truncate">
                            {uiLang === 'ar' ? opt.labelAr : opt.sunoKey}
                          </span>
                          <span
                            dir="ltr"
                            className={`block text-[10px] font-mono truncate ${
                              active ? 'text-[#0B0D10]/80' : 'text-[#6B7280]'
                            }`}
                          >
                            {opt.sunoKey}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {isMelodyApplied && extractedMelodyKey && (
                  <div className="pt-2 border-t border-[#1D222B] flex items-center justify-between gap-2 text-[11px]">
                    <span className="text-[#9CA3AF]">
                      {t.extractedMelodyKeyLabel}{' '}
                      <strong dir="ltr" className="font-mono text-[#E89B3C]">
                        {extractedMelodyKey}
                      </strong>
                    </span>
                    {selectedKey !== extractedMelodyKey && (
                      <button
                        type="button"
                        onClick={() => onSelectedKeyChange(extractedMelodyKey)}
                        className="text-[#E89B3C] hover:underline whitespace-nowrap cursor-pointer"
                      >
                        {t.useMelodyKeyBtn}
                      </button>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>

          <div className="bg-[#0F1216] rounded-lg border border-[#22262E] overflow-hidden">
            <button
              type="button"
              onClick={() => toggleSection('bpm')}
              aria-expanded={openSections.bpm}
              className="w-full px-3.5 py-2.5 flex items-center justify-between gap-2 text-start hover:bg-[#151921] transition-colors cursor-pointer"
            >
              <span className="text-xs font-semibold text-[#F4F4F5]">{t.bpmLabel}</span>
              <span className="inline-flex items-center gap-2 shrink-0">
                <span className="text-[11px] font-mono font-semibold text-[#E89B3C] tabular-nums" dir="ltr">
                  {effectiveBpm} BPM
                </span>
                {openSections.bpm ? (
                  <ChevronUp className="w-4 h-4 text-[#E89B3C]" />
                ) : (
                  <ChevronDown className="w-4 h-4 text-[#9CA3AF]" />
                )}
              </span>
            </button>

            {openSections.bpm && (
              <div className="px-3.5 pb-3.5 pt-2.5 border-t border-[#1D222B] space-y-3">
                {bpmOffset !== 0 && (
                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={() => onBpmOffsetChange(0)}
                      className="text-[11px] text-[#E89B3C] hover:underline cursor-pointer"
                    >
                      {t.resetBpm(baseBpm)}
                    </button>
                  </div>
                )}

                <div className="flex items-center gap-2.5" dir="ltr">
                  <button
                    type="button"
                    onClick={() => onBpmOffsetChange(Math.max(55, effectiveBpm - 5) - baseBpm)}
                    aria-label="-5 BPM"
                    className="px-2 py-1 rounded bg-[#161A21] border border-[#22262E] text-[11px] font-mono text-[#D1D5DB] hover:border-[#E89B3C]/60 cursor-pointer shrink-0"
                  >
                    -5
                  </button>
                  <input
                    id="bpm-slider"
                    type="range"
                    min={55}
                    max={180}
                    step={1}
                    value={effectiveBpm}
                    onChange={(e) => onBpmOffsetChange(Number(e.target.value) - baseBpm)}
                    className="w-full h-1.5 bg-[#22262E] rounded-lg accent-[#E89B3C] cursor-pointer"
                  />
                  <button
                    type="button"
                    onClick={() => onBpmOffsetChange(Math.min(180, effectiveBpm + 5) - baseBpm)}
                    aria-label="+5 BPM"
                    className="px-2 py-1 rounded bg-[#161A21] border border-[#22262E] text-[11px] font-mono text-[#D1D5DB] hover:border-[#E89B3C]/60 cursor-pointer shrink-0"
                  >
                    +5
                  </button>
                </div>

                <div className="flex items-center justify-between text-[10px] font-mono text-[#6B7280] tabular-nums" dir="ltr">
                  <span>{t.bpmSlow}</span>
                  <span>{t.bpmMid}</span>
                  <span>{t.bpmFast}</span>
                </div>

                {isMelodyApplied && typeof baseBpmOverride === 'number' && (
                  <span className="block text-[11px] text-[#E89B3C]">
                    {t.bpmFromMelody(baseBpmOverride)}
                  </span>
                )}

                <div className="pt-2 border-t border-[#1D222B] space-y-1">
                  <span className="block text-[11px] text-[#9CA3AF]">
                    {t.sunoPreviewLabel}
                  </span>
                  <p
                    dir="ltr"
                    className="font-mono text-[11px] text-[#E5E7EB] leading-relaxed break-words"
                  >
                    {dynamicSunoPreview}
                  </p>
                </div>
              </div>
            )}
          </div>

          <div className="bg-[#0F1216] rounded-lg border border-[#22262E] overflow-hidden">
            <button
              type="button"
              onClick={() => toggleSection('tags')}
              aria-expanded={openSections.tags}
              className="w-full px-3.5 py-2.5 flex items-center justify-between gap-2 text-start hover:bg-[#151921] transition-colors cursor-pointer"
            >
              <span className="text-xs font-semibold text-[#F4F4F5] truncate">{t.tagsTitle}</span>
              <span className="inline-flex items-center gap-2 shrink-0">
                <span
                  className={`text-[11px] font-mono tabular-nums ${
                    selectedTags.length > 0 ? 'text-[#E89B3C] font-semibold' : 'text-[#9CA3AF]'
                  }`}
                >
                  {selectedTags.length > 0 ? t.tagsSelected(selectedTags.length) : t.autoLabel}
                </span>
                {openSections.tags ? (
                  <ChevronUp className="w-4 h-4 text-[#E89B3C]" />
                ) : (
                  <ChevronDown className="w-4 h-4 text-[#9CA3AF]" />
                )}
              </span>
            </button>

            {openSections.tags && (
              <div className="px-3.5 pb-3.5 pt-2.5 border-t border-[#1D222B] space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] text-[#9CA3AF]">{t.tagsDesc}</span>
                  {selectedTags.length > 0 && (
                    <button
                      type="button"
                      onClick={() => onSelectedTagsChange([])}
                      className="text-[11px] text-[#9CA3AF] hover:text-[#F4F4F5] underline shrink-0 cursor-pointer"
                    >
                      {t.clear}
                    </button>
                  )}
                </div>

                {smartMusicalTags.recommended.length > 0 && (
                  <div className="rounded-lg bg-[#13161B] border border-[#E89B3C]/35 p-2.5 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#E89B3C] min-w-0">
                        <Sparkles className="w-3.5 h-3.5 shrink-0" />
                        <span className="truncate">
                          {t.tagsRecommendedFor(getStyleLabel(activeStyle.id, activeStyle.label))}
                        </span>
                      </span>
                      <button
                        type="button"
                        onClick={handleToggleTopRecommended}
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md border text-[10px] font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                          areTopRecommendedSelected
                            ? 'bg-[#E89B3C]/18 border-[#E89B3C] text-[#E89B3C]'
                            : 'bg-[#0F1216] border-[#2A303C] text-[#D1D5DB] hover:border-[#E89B3C]/70 hover:text-[#F4F4F5]'
                        }`}
                      >
                        {areTopRecommendedSelected && <Check className="w-3 h-3" />}
                        <span>
                          {areTopRecommendedSelected
                            ? t.tagsRecommendedApplied
                            : t.tagsApplyRecommended}
                        </span>
                      </button>
                    </div>

                    <div className="flex flex-wrap gap-1.5">
                      {smartMusicalTags.recommended.map((tag) => {
                        const active = selectedTags.includes(tag.id);
                        return (
                          <button
                            key={tag.id}
                            type="button"
                            aria-pressed={active}
                            onClick={() => toggleMusicalTag(tag.id)}
                            className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs border transition-colors whitespace-nowrap cursor-pointer ${
                              active
                                ? 'bg-[#E89B3C] text-[#0B0D10] border-[#E89B3C] font-semibold'
                                : 'bg-[#0F1216] text-[#F4F4F5] border-[#E89B3C]/30 hover:border-[#E89B3C]/80'
                            }`}
                          >
                            {uiLang === 'ar' ? (
                              <>
                                <span>{tag.labelAr}</span>
                                <span
                                  dir="ltr"
                                  className={`text-[10px] font-mono ${
                                    active ? 'text-[#0B0D10]/75' : 'text-[#9CA3AF]'
                                  }`}
                                >
                                  {tag.sunoTag}
                                </span>
                              </>
                            ) : (
                              <span dir="ltr" className="font-mono text-[11px]">
                                {tag.sunoTag}
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                <div className="space-y-2.5">
                  {smartMusicalTags.remainingByCategory
                    .slice(0, showAllTags ? smartMusicalTags.remainingByCategory.length : 1)
                    .map(({ category, items }) => (
                      <div key={category.id} className="space-y-1.5">
                        <span className="block text-[10px] font-medium text-[#9CA3AF]">
                          {getTagCategoryLabel(category.id, category.label)}
                        </span>
                        <div className="flex flex-wrap gap-1.5">
                          {items.map((tag) => {
                            const active = selectedTags.includes(tag.id);
                            return (
                              <button
                                key={tag.id}
                                type="button"
                                aria-pressed={active}
                                onClick={() => toggleMusicalTag(tag.id)}
                                className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs border transition-colors whitespace-nowrap cursor-pointer ${
                                  active
                                    ? 'bg-[#E89B3C] text-[#0B0D10] border-[#E89B3C] font-semibold'
                                    : 'bg-[#13161B] text-[#D1D5DB] border-[#22262E] hover:border-[#E89B3C]/60 hover:text-[#F4F4F5]'
                                }`}
                              >
                                {uiLang === 'ar' ? (
                                  <>
                                    <span>{tag.labelAr}</span>
                                    <span
                                      dir="ltr"
                                      className={`text-[10px] font-mono ${
                                        active ? 'text-[#0B0D10]/75' : 'text-[#6B7280]'
                                      }`}
                                    >
                                      {tag.sunoTag}
                                    </span>
                                  </>
                                ) : (
                                  <span dir="ltr" className="font-mono text-[11px]">
                                    {tag.sunoTag}
                                  </span>
                                )}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    ))}
                </div>

                {smartMusicalTags.remainingByCategory.length > 1 && (
                  <button
                    type="button"
                    onClick={() => setShowAllTags((prev) => !prev)}
                    className="w-full pt-2 border-t border-[#1D222B] flex items-center justify-between text-[11px] text-[#9CA3AF] hover:text-[#F4F4F5] cursor-pointer"
                  >
                    <span>{showAllTags ? t.tagsShowLess : t.tagsShowMore}</span>
                    {showAllTags ? (
                      <ChevronUp className="w-3.5 h-3.5 text-[#E89B3C]" />
                    ) : (
                      <ChevronDown className="w-3.5 h-3.5 text-[#E89B3C]" />
                    )}
                  </button>
                )}
              </div>
            )}
          </div>

          <div className="bg-[#0F1216] rounded-lg border border-[#22262E] overflow-hidden">
            <button
              type="button"
              onClick={() => toggleSection('options')}
              aria-expanded={openSections.options}
              className="w-full px-3.5 py-2.5 flex items-center justify-between gap-2 text-start hover:bg-[#151921] transition-colors cursor-pointer"
            >
              <span className="text-xs font-semibold text-[#F4F4F5]">
                {uiLang === 'ar' ? 'خيارات الكلمات والتشكيل' : 'Lyrics & Pronunciation Options'}
              </span>
              <span className="inline-flex items-center gap-2 shrink-0">
                <span
                  className={`text-[11px] ${
                    keepLyricsOnly || useTashkeel ? 'text-[#E89B3C] font-medium' : 'text-[#9CA3AF]'
                  }`}
                >
                  {optionsSummary}
                </span>
                {openSections.options ? (
                  <ChevronUp className="w-4 h-4 text-[#E89B3C]" />
                ) : (
                  <ChevronDown className="w-4 h-4 text-[#9CA3AF]" />
                )}
              </span>
            </button>

            {openSections.options && (
              <div className="px-3 pb-3 pt-2.5 border-t border-[#1D222B] space-y-2.5">
                <label
                  className={`flex items-center justify-between gap-3 py-2.5 px-3 rounded-lg border cursor-pointer transition-colors ${
                    keepLyricsOnly
                      ? 'bg-[#E89B3C]/12 border-[#E89B3C]/70'
                      : 'bg-[#13161B] border-[#22262E] hover:border-[#374151]'
                  }`}
                >
                  <div>
                    <span className="block text-xs font-semibold text-[#F4F4F5]">
                      {t.keepLyricsLabel}
                    </span>
                    <span className="block text-[11px] text-[#9CA3AF] mt-0.5">
                      {t.keepLyricsDesc}
                    </span>
                  </div>
                  <input
                    type="checkbox"
                    checked={keepLyricsOnly}
                    onChange={(e) => onKeepLyricsOnlyChange(e.target.checked)}
                    className="w-4 h-4 accent-[#E89B3C] rounded cursor-pointer shrink-0"
                  />
                </label>

                {!keepLyricsOnly &&
                  (!isNonArabicOutput ? (
                    <label className="flex items-center justify-between gap-3 py-2 px-3 rounded-lg bg-[#13161B] border border-[#22262E] cursor-pointer">
                      <div>
                        <span className="block text-xs font-semibold text-[#F4F4F5]">
                          {t.tashkeelTitle}
                        </span>
                        <span className="block text-[11px] text-[#9CA3AF]">
                          {t.tashkeelDesc}
                        </span>
                      </div>
                      <input
                        type="checkbox"
                        checked={useTashkeel}
                        onChange={(e) => onUseTashkeelChange(e.target.checked)}
                        className="w-4 h-4 accent-[#E89B3C] rounded cursor-pointer shrink-0"
                      />
                    </label>
                  ) : (
                    <div className="py-2 px-3 rounded-lg bg-[#13161B] border border-[#22262E] text-xs text-[#9CA3AF]">
                      {t.nonArabicScriptNote(
                        songLanguage !== 'auto'
                          ? getSongLanguageLabel(songLanguage)
                          : getStyleLangLabel(activeStyle.id, activeStyle.languageLabel)
                      )}
                    </div>
                  ))}
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={onGenerate}
            disabled={isGenerating}
            className="w-full py-3 px-5 rounded-lg bg-[#E89B3C] text-[#0B0D10] font-bold text-sm hover:bg-[#F0A84E] disabled:opacity-60 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2 cursor-pointer"
          >
            {isGenerating ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>
                  {keepLyricsOnly ? t.generatingMainMelody : t.generatingMain}
                </span>
              </>
            ) : keepLyricsOnly ? (
              <>
                <Music className="w-4 h-4" />
                <span>{t.generateMainMelodyBtn}</span>
              </>
            ) : (
              <>
                <PenLine className="w-4 h-4" />
                <span>{t.generateMainBtn}</span>
              </>
            )}
          </button>
        </div>
      )}
    </section>
  );
};
