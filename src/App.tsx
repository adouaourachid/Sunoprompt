/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  ChevronDown,
  ChevronUp,
  Loader2,
  Music,
  PenLine,
  Repeat2,
  Undo2,
  X,
} from 'lucide-react';
import { Header, ActiveTab } from './components/Header.tsx';
import { AudioDropzone, TranscribeMode } from './components/AudioDropzone.tsx';
import { SongControls } from './components/SongControls.tsx';
import { LyricsOutput } from './components/LyricsOutput.tsx';
import { StyleTipsSidebar } from './components/StyleTipsSidebar.tsx';
import { HistoryView } from './components/HistoryView.tsx';
import { SunoGuideView } from './components/SunoGuideView.tsx';
import { Rai90sGeneratorView } from './components/Rai90sGeneratorView.tsx';
import { AdSenseGuidelinesView } from './components/AdSenseGuidelinesView.tsx';
import { AdminCounterView } from './components/AdminCounterView.tsx';
import {
  ALLOWED_MOODS,
  ALLOWED_VOICES,
  CustomTag,
  CustomTagColorId,
  ExtractedMelody,
  GeneratedSong,
  MUSICAL_TAGS,
  SONG_LANGUAGES,
  STYLES_11,
  SongLanguageId,
  SongLength,
  SongMood,
  SongVoice,
  getDefaultStyleForLanguage,
  getStylesForLanguage,
} from './types.ts';
import { alignLyricsWithMelody } from './utils/midiAndAlign.ts';
import { prepareAudioForMelodyExtraction } from './utils/audioPrep.ts';
import { DEFAULT_RAI_90S_PROMPT } from './utils/rai90sData.ts';
import { useI18n } from './i18n.tsx';

const HISTORY_STORAGE_KEY = 'qafiya_suno_history_v3';
const CUSTOM_TAGS_STORAGE_KEY = 'qafiya_custom_tags_v1';
const VALID_CUSTOM_TAG_COLORS: CustomTagColorId[] = [
  'amber',
  'emerald',
  'sky',
  'rose',
  'violet',
  'slate',
];

function loadSavedHistory(): GeneratedSong[] {
  try {
    const raw = localStorage.getItem(HISTORY_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function loadSavedCustomTags(): CustomTag[] {
  try {
    const raw = localStorage.getItem(CUSTOM_TAGS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(
        (item): item is CustomTag =>
          Boolean(item) &&
          typeof item === 'object' &&
          typeof item.id === 'string' &&
          typeof item.name === 'string' &&
          item.name.trim().length > 0
      )
      .map((item) => ({
        id: item.id,
        name: item.name.trim().slice(0, 28),
        color: VALID_CUSTOM_TAG_COLORS.includes(item.color) ? item.color : 'amber',
        createdAt: typeof item.createdAt === 'number' ? item.createdAt : Date.now(),
      }));
  } catch {
    return [];
  }
}

async function parseApiJson<T extends Record<string, unknown>>(
  response: Response,
  fallbackError: string
): Promise<T & { error?: string }> {
  const contentType = (response.headers.get('content-type') || '').toLowerCase();
  const rawText = await response.text();
  const trimmed = rawText.trim();

  if (!trimmed) {
    throw new Error(
      response.ok ? fallbackError : `${fallbackError} (HTTP ${response.status})`
    );
  }

  const looksLikeHtml =
    trimmed.startsWith('<') ||
    trimmed.toLowerCase().startsWith('<!doctype') ||
    contentType.includes('text/html');

  if (looksLikeHtml) {
    if (response.status === 413) {
      throw new Error(
        'حجم الملف الصوتي كبير جداً على الخادم. يرجى اختيار ملف أصغر من 30 ميجابايت.'
      );
    }
    if (response.status === 502 || response.status === 503 || response.status === 504) {
      throw new Error(
        'الخادم مشغول أو يعيد التشغيل حالياً. يرجى المحاولة مرة أخرى بعد لحظات.'
      );
    }
    if (response.status === 404) {
      throw new Error(
        'نقطة النهاية المطلوبة غير متاحة على الخادم. يرجى تحديث الصفحة والمحاولة مجدداً.'
      );
    }
    throw new Error(
      'أعاد الخادم صفحة HTML بدلاً من استجابة JSON. يرجى تحديث الصفحة والمحاولة مجدداً.'
    );
  }

  try {
    const parsed = JSON.parse(trimmed);
    if (!parsed || typeof parsed !== 'object') {
      throw new Error(fallbackError);
    }
    return parsed as T & { error?: string };
  } catch {
    throw new Error(
      response.ok ? fallbackError : `${fallbackError} (HTTP ${response.status})`
    );
  }
}

export default function App() {
  const { lang: uiLang, t, getSongLanguageLabel } = useI18n();
  const [activeTab, setActiveTab] = useState<ActiveTab>('studio');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [transcribeMode, setTranscribeMode] = useState<TranscribeMode>('original');
  const [extractedText, setExtractedText] = useState('');
  const [originalText, setOriginalText] = useState('');
  const [translatedText, setTranslatedText] = useState('');
  const [isTranscribing, setIsTranscribing] = useState(false);
  const [isTranslating, setIsTranslating] = useState(false);
  const [transcribeError, setTranscribeError] = useState<string | null>(null);

  const [extractedMelody, setExtractedMelody] = useState<ExtractedMelody | null>(null);
  const [isExtractingMelody, setIsExtractingMelody] = useState(false);
  const [melodyError, setMelodyError] = useState<string | null>(null);
  const [isMelodyApplied, setIsMelodyApplied] = useState(false);

  const [songLanguage, setSongLanguage] = useState<SongLanguageId>(() => uiLang);
  const [styleId, setStyleId] = useState<string>(() => getDefaultStyleForLanguage(uiLang).id);
  const [mood, setMood] = useState<SongMood>('رومانسي');
  const [voice, setVoice] = useState<SongVoice>('صوت رجالي');
  const [length, setLength] = useState<SongLength>('متوسطة');
  const [topic, setTopic] = useState('');
  const [useTashkeel, setUseTashkeel] = useState(false);
  const [bpmOffset, setBpmOffset] = useState(0);
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [selectedKey, setSelectedKey] = useState<string>('');
  const [keepLyricsOnly, setKeepLyricsOnly] = useState(false);
  const [isTopicOpen, setIsTopicOpen] = useState(true);
  const [rai90sPrompt, setRai90sPrompt] = useState(DEFAULT_RAI_90S_PROMPT);

  const [isGenerating, setIsGenerating] = useState(false);
  const [generateError, setGenerateError] = useState<string | null>(null);
  const [generateRetryAfterSec, setGenerateRetryAfterSec] = useState(0);
  const [isRewritingLyrics, setIsRewritingLyrics] = useState(false);
  const [rewriteError, setRewriteError] = useState<string | null>(null);
  const [rewriteSummary, setRewriteSummary] = useState<string | null>(null);
  const [previousLyricsSnapshot, setPreviousLyricsSnapshot] = useState<{
    songId: string;
    lyrics: string;
  } | null>(null);
  const [isRewritingTopic, setIsRewritingTopic] = useState(false);
  const [topicRewriteError, setTopicRewriteError] = useState<string | null>(null);
  const [previousTopicSnapshot, setPreviousTopicSnapshot] = useState<string | null>(null);
  const [currentSong, setCurrentSong] = useState<GeneratedSong | null>(null);
  const [history, setHistory] = useState<GeneratedSong[]>(loadSavedHistory);
  const [customTags, setCustomTags] = useState<CustomTag[]>(loadSavedCustomTags);
  const lyricsOutputRef = useRef<HTMLDivElement | null>(null);
  const prevUiLangRef = useRef(uiLang);

  const handleSongLanguageChange = (nextLang: SongLanguageId) => {
    setSongLanguage(nextLang);
    const allowedStyles = getStylesForLanguage(nextLang);
    setStyleId((prevStyleId) => {
      if (allowedStyles.some((s) => s.id === prevStyleId)) {
        return prevStyleId;
      }
      setBpmOffset(0);
      setSelectedKey('');
      return getDefaultStyleForLanguage(nextLang).id;
    });
  };

  useEffect(() => {
    if (prevUiLangRef.current !== uiLang) {
      prevUiLangRef.current = uiLang;
      handleSongLanguageChange(uiLang);
    }
  }, [uiLang]);

  useEffect(() => {
    if (generateRetryAfterSec <= 0) return;
    const timer = window.setInterval(() => {
      setGenerateRetryAfterSec((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [generateRetryAfterSec]);

  useEffect(() => {
    try {
      localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(history));
    } catch {
      // Ignore storage quota errors
    }
  }, [history]);

  useEffect(() => {
    try {
      localStorage.setItem(CUSTOM_TAGS_STORAGE_KEY, JSON.stringify(customTags));
    } catch {
      // Ignore storage quota errors
    }
  }, [customTags]);

  useEffect(() => {
    try {
      const visitFlagKey = 'qafiya_visit_recorded_session_v1';
      if (sessionStorage.getItem(visitFlagKey)) return;
      sessionStorage.setItem(visitFlagKey, '1');

      const visitorIdKey = 'qafiya_visitor_id_v1';
      let visitorId = localStorage.getItem(visitorIdKey);
      if (!visitorId) {
        visitorId = `v_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
        localStorage.setItem(visitorIdKey, visitorId);
      }
      fetch('/api/stats/visit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sessionId: visitorId }),
      }).catch(() => undefined);
    } catch {
      // Ignore storage/network errors on passive visit ping
    }
  }, []);

  const handleFileSelect = (file: File | null) => {
    setSelectedFile(file);
    setTranscribeError(null);
    setMelodyError(null);
    if (!file) {
      setExtractedText('');
      setOriginalText('');
      setTranslatedText('');
      setExtractedMelody(null);
      setIsMelodyApplied(false);
    }
  };

  const handleTranscribe = async (modeOverride?: TranscribeMode) => {
    if (!selectedFile) return;
    const activeMode = modeOverride ?? transcribeMode;
    setIsTranscribing(true);
    setTranscribeError(null);

    try {
      const formData = new FormData();
      formData.append('audio', selectedFile);
      formData.append('mode', activeMode);

      const response = await fetch('/api/transcribe', {
        method: 'POST',
        headers: { Accept: 'application/json' },
        body: formData,
      });
      const data = await parseApiJson<{
        originalText?: string;
        translatedText?: string;
        text?: string;
      }>(response, 'تعذر استخراج النص من الملف الصوتي.');
      if (!response.ok || data.error) {
        throw new Error(data.error || 'تعذر استخراج النص من الملف الصوتي.');
      }

      const nextOriginal = data.originalText || data.text || '';
      const nextTranslated = activeMode === 'translate_ar' ? (data.translatedText || data.text || '') : '';
      setOriginalText(nextOriginal);
      setTranslatedText(nextTranslated);
      setExtractedText(data.text || '');
    } catch (err) {
      setTranscribeError(
        err instanceof Error ? err.message : 'حدث خطأ أثناء تحويل الصوت إلى نص.'
      );
    } finally {
      setIsTranscribing(false);
    }
  };

  const handleTranslateCurrentText = async () => {
    const source = (originalText || extractedText).trim();
    if (!source) return;
    setIsTranslating(true);
    setTranscribeError(null);

    try {
      if (!originalText) {
        setOriginalText(source);
      }
      const response = await fetch('/api/translate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({ text: source }),
      });
      const data = await parseApiJson<{ translatedText?: string }>(
        response,
        'تعذر ترجمة النص إلى العربية.'
      );
      if (!response.ok || data.error) {
        throw new Error(data.error || 'تعذر ترجمة النص إلى العربية.');
      }
      const translated = data.translatedText || source;
      setTranslatedText(translated);
      setExtractedText(translated);
      setTranscribeMode('translate_ar');
    } catch (err) {
      setTranscribeError(
        err instanceof Error ? err.message : 'حدث خطأ أثناء ترجمة النص.'
      );
    } finally {
      setIsTranslating(false);
    }
  };

  const handleTranscribeModeChange = async (nextMode: TranscribeMode) => {
    setTranscribeMode(nextMode);
    if (nextMode === 'original' && originalText) {
      setExtractedText(originalText);
      return;
    }
    if (nextMode === 'translate_ar' && extractedText.trim()) {
      if (translatedText) {
        setExtractedText(translatedText);
      } else {
        await handleTranslateCurrentText();
      }
    }
  };

  const applyMelodyToStudio = (melody: ExtractedMelody) => {
    setIsMelodyApplied(true);
    if (STYLES_11.some((s) => s.id === melody.suggestedStyleId)) {
      setStyleId(melody.suggestedStyleId);
    }
    if ((ALLOWED_MOODS as readonly string[]).includes(melody.suggestedMood)) {
      setMood(melody.suggestedMood as SongMood);
    }
    setBpmOffset(0);
    if (currentSong) {
      const updated: GeneratedSong = {
        ...currentSong,
        styleLine: melody.sunoStyle,
        bpm: melody.bpm,
      };
      setCurrentSong(updated);
      setHistory((prev) => prev.map((item) => (item.id === updated.id ? updated : item)));
    }
  };

  const handleExtractMelody = async () => {
    if (!selectedFile) return;
    setIsExtractingMelody(true);
    setMelodyError(null);

    try {
      const preparedAudio = await prepareAudioForMelodyExtraction(selectedFile);
      const formData = new FormData();
      formData.append('audio', preparedAudio);

      const response = await fetch('/api/extract-melody', {
        method: 'POST',
        headers: { Accept: 'application/json' },
        body: formData,
      });
      const data = await parseApiJson<{ melody?: ExtractedMelody }>(
        response,
        'تعذر استخراج اللحن من الملف الصوتي.'
      );
      if (!response.ok || data.error || !data.melody) {
        throw new Error(data.error || 'تعذر استخراج اللحن من الملف الصوتي.');
      }

      setExtractedMelody(data.melody);
      setIsMelodyApplied(false);
    } catch (err) {
      setMelodyError(
        err instanceof Error ? err.message : 'حدث خطأ أثناء تحليل اللحن.'
      );
    } finally {
      setIsExtractingMelody(false);
    }
  };

  const handleToggleApplyMelody = () => {
    if (!extractedMelody) return;
    if (isMelodyApplied) {
      setIsMelodyApplied(false);
    } else {
      applyMelodyToStudio(extractedMelody);
    }
  };

  const handleGenerateForMelody = () => {
    if (!extractedMelody) return;
    applyMelodyToStudio(extractedMelody);
    const safeStyleId = STYLES_11.some((s) => s.id === extractedMelody.suggestedStyleId)
      ? extractedMelody.suggestedStyleId
      : styleId;
    const safeMood = (ALLOWED_MOODS as readonly string[]).includes(extractedMelody.suggestedMood)
      ? (extractedMelody.suggestedMood as SongMood)
      : mood;
    lyricsOutputRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    void handleGenerate({
      styleId: safeStyleId,
      mood: safeMood,
      forceApplyMelody: true,
    });
  };

  const handleGenerate = async (overrides?: {
    styleId?: string;
    songLanguage?: SongLanguageId;
    mood?: SongMood;
    topic?: string;
    forceApplyMelody?: boolean;
    customSunoHint?: string;
    maxChars?: number;
    systemInstruction?: string;
    keepLyricsOnly?: boolean;
    existingLyrics?: string;
  }) => {
    if (isGenerating) return;
    const activeStyleId = overrides?.styleId ?? styleId;
    const activeSongLanguage = overrides?.songLanguage ?? songLanguage;
    const activeMood = overrides?.mood ?? mood;
    const activeTopic = overrides?.topic ?? topic;
    const activeKeepLyricsOnly = overrides?.keepLyricsOnly ?? keepLyricsOnly;
    const lockedLyrics = activeKeepLyricsOnly
      ? (
          overrides?.existingLyrics ??
          (activeTopic.trim() || currentSong?.lyrics?.trim() || extractedText.trim())
        ).trim()
      : '';
    const useMelodyNow = Boolean((overrides?.forceApplyMelody ?? isMelodyApplied) && extractedMelody);
    const maxChars = Math.max(500, Math.min(5000, overrides?.maxChars ?? 5000));

    if (activeKeepLyricsOnly && !lockedLyrics) {
      setGenerateError(t.errMissingLyricsForMelody);
      return;
    }

    setIsGenerating(true);
    setGenerateError(null);
    setRewriteError(null);
    setRewriteSummary(null);
    setPreviousLyricsSnapshot(null);
    setGenerateRetryAfterSec(0);

    try {
      const activeStyleDef = STYLES_11.find((s) => s.id === activeStyleId) || STYLES_11[0];
      const activeBaseBpm =
        useMelodyNow && extractedMelody?.bpm ? extractedMelody.bpm : activeStyleDef.defaultBpm;
      const effectiveOffset = overrides?.styleId || overrides?.forceApplyMelody ? 0 : bpmOffset;
      const targetBpm = Math.max(55, Math.min(180, Math.round(activeBaseBpm + effectiveOffset)));

      const maxStyleChars = 1000;
      const lengthSystemInstruction =
        overrides?.systemInstruction ||
        [
          `You are a professional songwriter and Suno AI music production architect.`,
          `Strict limits: styleLine (the English musical/melodic style prompt) MUST be comprehensive yet concise and MUST NOT exceed ${maxStyleChars} characters (target 700-950 chars); lyricsLines (complete song lyrics) may be up to ${maxChars} characters.`,
          `Cover genre, regional feel, ${targetBpm} BPM tempo, rhythmic groove, musical key/maqam, singular English instrumentation, section progression (Intro through Outro), vocal direction, and mix texture inside styleLine without real artist names and strictly within ${maxStyleChars} characters.`,
          `Write complete, expressive lyrics matching the requested structure (${length}) with every non-sung musical cue or section header strictly wrapped in English square brackets [...], staying within ${maxChars} characters.`,
        ].join(' ');

      const resolvedMusicalTags = selectedTags
        .map((id) => MUSICAL_TAGS.find((tItem) => tItem.id === id)?.sunoTag)
        .filter((tag): tag is string => Boolean(tag));

      const response = await fetch('/api/generate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          style: activeStyleId,
          songLanguage: activeSongLanguage,
          uiLanguage: uiLang,
          mood: activeMood,
          voice,
          length,
          topic: activeKeepLyricsOnly ? '' : activeTopic.trim(),
          keepLyricsOnly: activeKeepLyricsOnly,
          existingLyrics: lockedLyrics,
          ref: extractedText.trim(),
          tashkeel: useTashkeel,
          bpmOffset: effectiveOffset,
          targetBpm,
          maxChars,
          musicalTags: resolvedMusicalTags,
          musicalKey: selectedKey.trim(),
          systemInstruction: lengthSystemInstruction,
          customSunoHint:
            overrides?.customSunoHint ??
            (activeStyleId === 'rai_90s' ? rai90sPrompt.trim() : ''),
          melody: useMelodyNow ? extractedMelody : null,
          applyExtractedMelody: useMelodyNow,
        }),
      });

      const data = await parseApiJson<{
        title?: string;
        styleId?: string;
        styleLabel?: string;
        languageLabel?: string;
        isLatin?: boolean;
        mood?: string;
        voice?: string;
        length?: string;
        styleLine?: string;
        style?: string;
        bpm?: number;
        lyrics?: string;
        keptOriginalLyrics?: boolean;
        sunoNotes?: string;
        retryAfterSeconds?: number;
      }>(response, 'تعذر توليد الكلمات حالياً.');
      if (!response.ok || data.error) {
        const headerRetry = Number(response.headers.get('Retry-After'));
        const retrySec =
          typeof data.retryAfterSeconds === 'number' && data.retryAfterSeconds > 0
            ? Math.ceil(data.retryAfterSeconds)
            : response.status === 429 && Number.isFinite(headerRetry) && headerRetry > 0
            ? Math.ceil(headerRetry)
            : response.status === 429
            ? 45
            : 0;
        if (retrySec > 0) {
          setGenerateRetryAfterSec(retrySec);
        }
        throw new Error(data.error || 'تعذر توليد الكلمات حالياً.');
      }

      const styleDef = STYLES_11.find((s) => s.id === activeStyleId) || STYLES_11[0];
      const songLangDef = SONG_LANGUAGES.find((l) => l.id === activeSongLanguage) || SONG_LANGUAGES[0];
      const isNonArabic =
        activeSongLanguage === 'auto' ? styleDef.isLatin : !songLangDef.isRtl;
      const safeLyrics = activeKeepLyricsOnly
        ? lockedLyrics.slice(0, 5000)
        : (data.lyrics || '').slice(0, maxChars);
      const safeStyleLine = (data.styleLine || data.style || '').slice(0, maxStyleChars);
      const computedAlignment =
        useMelodyNow && extractedMelody?.noteEvents?.length
          ? alignLyricsWithMelody(extractedMelody.noteEvents, safeLyrics)
          : undefined;
      const song: GeneratedSong = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        createdAt: Date.now(),
        title:
          activeKeepLyricsOnly && overrides?.existingLyrics && currentSong?.title
            ? currentSong.title
            : data.title || t.newSong,
        styleId: data.styleId || styleDef.id,
        styleLabel: data.styleLabel || styleDef.label,
        languageLabel:
          activeSongLanguage !== 'auto'
            ? getSongLanguageLabel(activeSongLanguage)
            : data.languageLabel || styleDef.languageLabel,
        songLanguage: activeSongLanguage,
        isLatin: activeKeepLyricsOnly
          ? !/[\u0600-\u06FF]/.test(safeLyrics)
          : Boolean(data.isLatin ?? isNonArabic),
        mood: data.mood || activeMood,
        voice: data.voice || voice,
        length: data.length || length,
        topic: activeKeepLyricsOnly ? t.keptLyricsTag : activeTopic.trim() || 'حر',
        styleLine: safeStyleLine,
        bpm: typeof data.bpm === 'number' ? data.bpm : styleDef.defaultBpm,
        lyrics: safeLyrics,
        sunoNotes: data.sunoNotes || '',
        usedReference: Boolean(extractedText.trim() || useMelodyNow),
        usedExtractedMelody: useMelodyNow,
        melodyNotesCount: useMelodyNow ? extractedMelody?.noteEvents?.length : undefined,
        melodyAlignment: computedAlignment,
        musicalTags: selectedTags.length > 0 ? [...selectedTags] : undefined,
        musicalKey: selectedKey.trim() || undefined,
        keptOriginalLyrics: Boolean(activeKeepLyricsOnly || data.keptOriginalLyrics),
        tashkeel: useTashkeel && !isNonArabic,
      };

      setCurrentSong(song);
      setHistory((prev) => {
        const next = [song, ...prev];
        if (next.length <= 30) return next;
        const favorites = next.filter((item) => Boolean(item.isFavorite));
        const regular = next.filter((item) => !item.isFavorite);
        const regularCap = Math.max(10, 30 - favorites.length);
        const keptIds = new Set([
          ...favorites.map((item) => item.id),
          ...regular.slice(0, regularCap).map((item) => item.id),
        ]);
        return next.filter((item) => keptIds.has(item.id));
      });
    } catch (err) {
      setGenerateError(
        err instanceof Error ? err.message : 'حدث خطأ غير متوقع أثناء التوليد.'
      );
    } finally {
      setIsGenerating(false);
    }
  };

  const handleQuickPreset = (preset: {
    styleId: string;
    mood: SongMood;
    topic: string;
  }) => {
    setStyleId(preset.styleId);
    const presetStyleDef = STYLES_11.find((s) => s.id === preset.styleId);
    const presetLang: SongLanguageId = presetStyleDef?.languages[0] || 'auto';
    setSongLanguage(presetLang);
    setMood(preset.mood);
    setTopic(preset.topic);
    setKeepLyricsOnly(false);
    setBpmOffset(0);
    handleGenerate({ ...preset, songLanguage: presetLang, keepLyricsOnly: false });
  };

  const handleUpdateCurrentSong = (updated: GeneratedSong) => {
    const nextSong =
      updated.usedExtractedMelody && extractedMelody?.noteEvents?.length
        ? {
            ...updated,
            melodyNotesCount: extractedMelody.noteEvents.length,
            melodyAlignment: alignLyricsWithMelody(extractedMelody.noteEvents, updated.lyrics),
          }
        : updated;
    setCurrentSong(nextSong);
    setHistory((prev) => prev.map((item) => (item.id === nextSong.id ? nextSong : item)));
  };

  const handleToggleFavorite = (id: string) => {
    setHistory((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, isFavorite: !item.isFavorite } : item
      )
    );
    setCurrentSong((prev) =>
      prev && prev.id === id ? { ...prev, isFavorite: !prev.isFavorite } : prev
    );
  };

  const handleClearFavorites = () => {
    setHistory((prev) => prev.map((item) => ({ ...item, isFavorite: false })));
    setCurrentSong((prev) => (prev ? { ...prev, isFavorite: false } : prev));
  };

  const handleCreateCustomTag = (
    rawName: string,
    color: CustomTagColorId = 'amber'
  ): CustomTag | null => {
    const cleanName = rawName.trim().replace(/\s+/g, ' ').slice(0, 28);
    if (!cleanName) return null;
    const normalized = cleanName.toLowerCase();
    const existing = customTags.find((tag) => tag.name.toLowerCase() === normalized);
    if (existing) return existing;
    const newTag: CustomTag = {
      id: `tag-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      name: cleanName,
      color,
      createdAt: Date.now(),
    };
    setCustomTags((prev) => [...prev, newTag]);
    return newTag;
  };

  const handleDeleteCustomTag = (tagId: string) => {
    setCustomTags((prev) => prev.filter((tag) => tag.id !== tagId));
    setHistory((prev) =>
      prev.map((song) =>
        Array.isArray(song.customTags) && song.customTags.includes(tagId)
          ? { ...song, customTags: song.customTags.filter((id) => id !== tagId) }
          : song
      )
    );
    setCurrentSong((prev) =>
      prev && Array.isArray(prev.customTags) && prev.customTags.includes(tagId)
        ? { ...prev, customTags: prev.customTags.filter((id) => id !== tagId) }
        : prev
    );
  };

  const handleToggleSongCustomTag = (songId: string, tagId: string) => {
    const updateTags = (tags?: string[]) => {
      const current = Array.isArray(tags) ? tags : [];
      return current.includes(tagId)
        ? current.filter((id) => id !== tagId)
        : [...current, tagId];
    };
    setHistory((prev) =>
      prev.map((song) =>
        song.id === songId ? { ...song, customTags: updateTags(song.customTags) } : song
      )
    );
    setCurrentSong((prev) =>
      prev && prev.id === songId
        ? { ...prev, customTags: updateTags(prev.customTags) }
        : prev
    );
  };

  const handleRewriteSongSameMeter = async () => {
    if (!currentSong || !currentSong.lyrics.trim() || isRewritingLyrics || isGenerating) return;
    const targetSong = currentSong;
    setIsRewritingLyrics(true);
    setRewriteError(null);

    try {
      const response = await fetch('/api/rewrite-lyrics', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          lyrics: targetSong.lyrics,
          styleId: targetSong.styleId,
          songLanguage: targetSong.songLanguage || songLanguage,
          useTashkeel: targetSong.tashkeel,
          bpm: targetSong.bpm,
          mood: targetSong.mood,
          uiLang,
        }),
      });
      const data = await parseApiJson<{
        lyrics?: string;
        rewriteSummary?: string;
      }>(response, 'تعذر إعادة صياغة الكلمات بنفس الوزن.');

      if (!response.ok || !data.lyrics) {
        throw new Error(data.error || 'تعذر إعادة صياغة الكلمات بنفس الوزن.');
      }

      setPreviousLyricsSnapshot({
        songId: targetSong.id,
        lyrics: targetSong.lyrics,
      });
      setRewriteSummary(data.rewriteSummary || null);
      handleUpdateCurrentSong({
        ...targetSong,
        lyrics: data.lyrics,
      });
    } catch (err) {
      setRewriteError(
        err instanceof Error ? err.message : 'تعذر إعادة صياغة الكلمات بنفس الوزن.'
      );
    } finally {
      setIsRewritingLyrics(false);
    }
  };

  const handleUndoSongRewrite = () => {
    if (!currentSong || !previousLyricsSnapshot) return;
    if (previousLyricsSnapshot.songId !== currentSong.id) return;
    handleUpdateCurrentSong({
      ...currentSong,
      lyrics: previousLyricsSnapshot.lyrics,
    });
    setPreviousLyricsSnapshot(null);
    setRewriteSummary(null);
    setRewriteError(null);
  };

  const handleRewriteTopicSameMeter = async () => {
    const sourceText = topic.trim();
    if (sourceText.length < 4 || isRewritingTopic || isGenerating) return;
    const activeStyle = STYLES_11.find((s) => s.id === styleId) || STYLES_11[0];
    const baseBpm =
      isMelodyApplied && extractedMelody ? extractedMelody.bpm : activeStyle.defaultBpm;
    const targetBpm = Math.max(55, Math.min(180, Math.round(baseBpm + bpmOffset)));

    setIsRewritingTopic(true);
    setTopicRewriteError(null);

    try {
      const response = await fetch('/api/rewrite-lyrics', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          lyrics: sourceText,
          styleId,
          songLanguage,
          useTashkeel,
          bpm: targetBpm,
          mood,
          uiLang,
        }),
      });
      const data = await parseApiJson<{
        lyrics?: string;
        rewriteSummary?: string;
      }>(response, 'تعذر إعادة صياغة الكلمات بنفس الوزن.');

      if (!response.ok || !data.lyrics) {
        throw new Error(data.error || 'تعذر إعادة صياغة الكلمات بنفس الوزن.');
      }

      setPreviousTopicSnapshot(topic);
      setTopic(data.lyrics);
    } catch (err) {
      setTopicRewriteError(
        err instanceof Error ? err.message : 'تعذر إعادة صياغة الكلمات بنفس الوزن.'
      );
    } finally {
      setIsRewritingTopic(false);
    }
  };

  const handleUndoTopicRewrite = () => {
    if (previousTopicSnapshot === null) return;
    setTopic(previousTopicSnapshot);
    setPreviousTopicSnapshot(null);
    setTopicRewriteError(null);
  };

  const handleLoadHistorySong = (song: GeneratedSong) => {
    setCurrentSong(song);
    setRewriteError(null);
    setRewriteSummary(null);
    setPreviousLyricsSnapshot(null);
    if (STYLES_11.some((s) => s.id === song.styleId)) {
      setStyleId(song.styleId);
    }
    if (song.songLanguage && SONG_LANGUAGES.some((l) => l.id === song.songLanguage)) {
      setSongLanguage(song.songLanguage);
    } else {
      setSongLanguage('auto');
    }
    if ((ALLOWED_MOODS as readonly string[]).includes(song.mood)) {
      setMood(song.mood as SongMood);
    }
    if ((ALLOWED_VOICES as readonly string[]).includes(song.voice)) {
      setVoice(song.voice as SongVoice);
    }
    if (song.length === 'قصيرة' || song.length === 'متوسطة' || song.length === 'طويلة') {
      setLength(song.length);
    }
    if (song.keptOriginalLyrics) {
      setKeepLyricsOnly(true);
      setTopic(song.lyrics);
    } else {
      setKeepLyricsOnly(false);
      setTopic(song.topic === 'حر' ? '' : song.topic);
    }
    setSelectedTags(Array.isArray(song.musicalTags) ? song.musicalTags : []);
    setSelectedKey(typeof song.musicalKey === 'string' ? song.musicalKey : '');
    setUseTashkeel(song.tashkeel);
    setActiveTab('studio');
  };

  const handleDeleteSong = (id: string) => {
    setHistory((prev) => prev.filter((item) => item.id !== id));
    if (currentSong?.id === id) {
      setCurrentSong(null);
    }
  };

  const handleUseRai90sPrompt = (promptText: string) => {
    setRai90sPrompt(promptText);
    setSongLanguage('ar');
    setStyleId('rai_90s');
    setMood('نوستالجيا');
    setBpmOffset(0);
    setActiveTab('studio');
    void handleGenerate({
      styleId: 'rai_90s',
      songLanguage: 'ar',
      mood: 'نوستالجيا',
      customSunoHint: promptText,
    });
  };

  const favoritesCount = history.filter((item) => Boolean(item.isFavorite)).length;

  const handleReset = () => {
    setSelectedFile(null);
    setExtractedText('');
    setOriginalText('');
    setTranslatedText('');
    setTranscribeError(null);
    setExtractedMelody(null);
    setMelodyError(null);
    setIsMelodyApplied(false);
    setTopic('');
    setSongLanguage(uiLang);
    setStyleId(getDefaultStyleForLanguage(uiLang).id);
    setBpmOffset(0);
    setSelectedTags([]);
    setSelectedKey('');
    setKeepLyricsOnly(false);
    setCurrentSong(null);
    setGenerateError(null);
    setRewriteError(null);
    setRewriteSummary(null);
    setPreviousLyricsSnapshot(null);
    setTopicRewriteError(null);
    setPreviousTopicSnapshot(null);
    setActiveTab('studio');
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#0B0D10] text-[#F4F4F5] overflow-x-hidden">
      <Header
        activeTab={activeTab}
        onTabChange={setActiveTab}
        historyCount={history.length}
        favoritesCount={favoritesCount}
        onReset={handleReset}
      />

      <main className="flex-1 w-full max-w-[1400px] mx-auto px-4 sm:px-6 py-5 sm:py-6">
        {activeTab === 'studio' && (
          <div className="space-y-4">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-2 pb-1">
              <div className="space-y-1 max-w-2xl">
                <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-[#F4F4F5] [text-wrap:balance]">
                  {t.heroTitle}
                </h1>
                <p className="text-xs sm:text-sm text-[#9CA3AF]">
                  {t.heroSubtitle(STYLES_11.length)}
                </p>
              </div>
            </div>

            <section
              aria-label={keepLyricsOnly ? t.topicCardTitleKeep : t.topicCardTitle}
              className="bg-[#13161B] border border-[#E89B3C]/40 rounded-xl p-4 sm:p-5 space-y-3.5"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => setIsTopicOpen((prev) => !prev)}
                  aria-expanded={isTopicOpen}
                  className="flex items-center gap-2.5 flex-1 min-w-[200px] text-start cursor-pointer group"
                >
                  <div className="w-9 h-9 rounded-lg bg-[#E89B3C]/15 border border-[#E89B3C]/40 flex items-center justify-center text-[#E89B3C] shrink-0">
                    {keepLyricsOnly ? (
                      <Music className="w-4 h-4" />
                    ) : (
                      <PenLine className="w-4 h-4" />
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <span className="block text-sm sm:text-base font-bold text-[#F4F4F5] group-hover:text-[#E89B3C] transition-colors">
                      {keepLyricsOnly ? t.topicCardTitleKeep : t.topicCardTitle}
                    </span>
                    <p className="text-xs text-[#9CA3AF] truncate">
                      {!isTopicOpen && topic.trim()
                        ? topic.trim()
                        : keepLyricsOnly
                        ? t.topicCardDescKeep
                        : t.topicCardDesc}
                    </p>
                  </div>
                  {isTopicOpen ? (
                    <ChevronUp className="w-4 h-4 text-[#E89B3C] shrink-0" />
                  ) : (
                    <ChevronDown className="w-4 h-4 text-[#9CA3AF] group-hover:text-[#F4F4F5] shrink-0" />
                  )}
                </button>

                {isTopicOpen && (
                  <div className="flex items-center gap-3 shrink-0">
                    {topic.trim() && (
                      <button
                        type="button"
                        onClick={() => setTopic('')}
                        className="inline-flex items-center gap-1 text-xs text-[#9CA3AF] hover:text-[#F4F4F5] cursor-pointer"
                      >
                        <X className="w-3.5 h-3.5" />
                        <span>{t.clear}</span>
                      </button>
                    )}
                    <span
                      className="text-xs font-mono text-[#9CA3AF] tabular-nums"
                      dir="ltr"
                    >
                      {topic.length} / 5000
                    </span>
                  </div>
                )}
              </div>

              {isTopicOpen && (
                <>
                  <textarea
                    id="song-topic"
                    rows={keepLyricsOnly ? 6 : 4}
                    maxLength={5000}
                    dir="auto"
                    value={topic}
                    onChange={(e) => setTopic(e.target.value)}
                    placeholder={keepLyricsOnly ? t.topicPlaceholderKeep : t.topicPlaceholder}
                    className={`w-full rounded-xl bg-[#0F1216] border border-[#2A303C] px-4 py-3.5 text-base text-[#F4F4F5] placeholder:text-[#6B7280] leading-relaxed focus:outline-none focus:border-[#E89B3C] resize-y transition-colors ${
                      keepLyricsOnly
                        ? 'min-h-[168px] sm:min-h-[190px]'
                        : 'min-h-[124px] sm:min-h-[140px]'
                    }`}
                  />

                  <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                    <label
                      className={`inline-flex items-center gap-2.5 px-3 py-2 rounded-lg border text-xs font-medium cursor-pointer transition-colors ${
                        keepLyricsOnly
                          ? 'bg-[#E89B3C]/12 border-[#E89B3C] text-[#F4F4F5]'
                          : 'bg-[#0F1216] border-[#22262E] text-[#D1D5DB] hover:border-[#E89B3C]/50'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={keepLyricsOnly}
                        onChange={(e) => {
                          const next = e.target.checked;
                          setKeepLyricsOnly(next);
                          if (next && !topic.trim() && currentSong?.lyrics?.trim()) {
                            setTopic(currentSong.lyrics);
                          }
                        }}
                        className="w-4 h-4 accent-[#E89B3C] rounded cursor-pointer shrink-0"
                      />
                      <span>{t.keepLyricsLabel}</span>
                    </label>

                    <div className="flex flex-wrap items-center gap-2">
                      {previousTopicSnapshot !== null && !isRewritingTopic && (
                        <button
                          type="button"
                          onClick={handleUndoTopicRewrite}
                          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#0F1216] border border-[#2A303C] text-xs font-semibold text-[#E89B3C] hover:border-[#E89B3C] transition-colors whitespace-nowrap cursor-pointer"
                        >
                          <Undo2 className="w-3.5 h-3.5" />
                          <span>{t.undoRewrite}</span>
                        </button>
                      )}

                      {topic.trim().length >= 8 && (
                        <button
                          type="button"
                          onClick={() => void handleRewriteTopicSameMeter()}
                          disabled={isRewritingTopic || isGenerating}
                          title={t.rewriteSameMeterTitle}
                          className="inline-flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-lg bg-[#0F1216] border border-[#E89B3C]/60 text-xs font-semibold text-[#F4F4F5] hover:bg-[#E89B3C]/15 hover:border-[#E89B3C] disabled:opacity-60 disabled:cursor-not-allowed transition-colors whitespace-nowrap cursor-pointer"
                        >
                          {isRewritingTopic ? (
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
                        onClick={() => {
                          lyricsOutputRef.current?.scrollIntoView({
                            behavior: 'smooth',
                            block: 'start',
                          });
                          void handleGenerate();
                        }}
                        disabled={isGenerating || isRewritingTopic}
                        className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-[#E89B3C] text-[#0B0D10] font-bold text-sm hover:bg-[#F0A84E] disabled:opacity-60 disabled:cursor-not-allowed transition-colors whitespace-nowrap cursor-pointer"
                      >
                        {isGenerating ? (
                          <>
                            <Loader2 className="w-4 h-4 animate-spin" />
                            <span>
                              {keepLyricsOnly ? t.generatingMelodyOnly : t.generating}
                            </span>
                          </>
                        ) : keepLyricsOnly ? (
                          <>
                            <Music className="w-4 h-4" />
                            <span>{t.generateMelodyOnlyBtn}</span>
                          </>
                        ) : (
                          <>
                            <PenLine className="w-4 h-4" />
                            <span>{t.generateFromIdea}</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>

                  {topicRewriteError && (
                    <div className="flex items-start gap-2 rounded-lg bg-[#7F1D1D]/25 border border-[#EF4444]/40 px-3 py-2 text-xs text-[#FCA5A5]">
                      <AlertCircle className="w-4 h-4 text-[#EF4444] shrink-0 mt-0.5" />
                      <span>{topicRewriteError}</span>
                    </div>
                  )}
                </>
              )}
            </section>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <div className="lg:col-span-5 xl:col-span-4 space-y-5 min-w-0">
                <AudioDropzone
                  selectedFile={selectedFile}
                  onFileSelect={handleFileSelect}
                  transcribeMode={transcribeMode}
                  onTranscribeModeChange={handleTranscribeModeChange}
                  extractedText={extractedText}
                  originalText={originalText}
                  onExtractedTextChange={(txt) => {
                    setExtractedText(txt);
                    if (!txt) {
                      setOriginalText('');
                      setTranslatedText('');
                    }
                  }}
                  isTranscribing={isTranscribing}
                  isTranslating={isTranslating}
                  transcribeError={transcribeError}
                  onTranscribe={() => handleTranscribe()}
                  onTranslateCurrentText={handleTranslateCurrentText}
                  onRestoreOriginalText={() => {
                    if (originalText) {
                      setExtractedText(originalText);
                      setTranscribeMode('original');
                    }
                  }}
                  extractedMelody={extractedMelody}
                  isExtractingMelody={isExtractingMelody}
                  melodyError={melodyError}
                  isMelodyApplied={isMelodyApplied}
                  isGenerating={isGenerating}
                  generateError={generateError}
                  onExtractMelody={handleExtractMelody}
                  onToggleApplyMelody={handleToggleApplyMelody}
                  onGenerateForMelody={handleGenerateForMelody}
                  onClearMelody={() => {
                    setExtractedMelody(null);
                    setIsMelodyApplied(false);
                    setMelodyError(null);
                  }}
                />

                <SongControls
                  styleId={styleId}
                  onStyleChange={setStyleId}
                  songLanguage={songLanguage}
                  onSongLanguageChange={handleSongLanguageChange}
                  mood={mood}
                  onMoodChange={setMood}
                  voice={voice}
                  onVoiceChange={setVoice}
                  length={length}
                  onLengthChange={setLength}
                  useTashkeel={useTashkeel}
                  onUseTashkeelChange={setUseTashkeel}
                  bpmOffset={bpmOffset}
                  onBpmOffsetChange={setBpmOffset}
                  baseBpmOverride={isMelodyApplied && extractedMelody ? extractedMelody.bpm : null}
                  isMelodyApplied={isMelodyApplied}
                  extractedMelodyKey={
                    isMelodyApplied && extractedMelody ? extractedMelody.musicalKey : null
                  }
                  rai90sPrompt={rai90sPrompt}
                  onRai90sPromptChange={setRai90sPrompt}
                  onOpenExpandedRai90s={() => setActiveTab('rai90s')}
                  selectedTags={selectedTags}
                  onSelectedTagsChange={setSelectedTags}
                  selectedKey={selectedKey}
                  onSelectedKeyChange={setSelectedKey}
                  keepLyricsOnly={keepLyricsOnly}
                  onKeepLyricsOnlyChange={(next) => {
                    setKeepLyricsOnly(next);
                    if (next && !topic.trim() && currentSong?.lyrics?.trim()) {
                      setTopic(currentSong.lyrics);
                    }
                  }}
                  isGenerating={isGenerating}
                  onGenerate={() => handleGenerate()}
                />
              </div>

              <div ref={lyricsOutputRef} className="lg:col-span-7 xl:col-span-5 xl:sticky xl:top-24 min-w-0">
                <LyricsOutput
                  song={currentSong}
                  isGenerating={isGenerating}
                  error={generateError}
                  retryAfterSeconds={generateRetryAfterSec}
                  onUpdateSong={handleUpdateCurrentSong}
                  onToggleFavorite={handleToggleFavorite}
                  onRegenerate={() => handleGenerate()}
                  onRegenerateMelodyOnly={() => {
                    if (!currentSong?.lyrics?.trim()) return;
                    void handleGenerate({
                      keepLyricsOnly: true,
                      existingLyrics: currentSong.lyrics,
                    });
                  }}
                  isRewritingLyrics={isRewritingLyrics}
                  rewriteError={rewriteError}
                  rewriteSummary={rewriteSummary}
                  canUndoRewrite={Boolean(
                    previousLyricsSnapshot &&
                      currentSong &&
                      previousLyricsSnapshot.songId === currentSong.id
                  )}
                  onRewriteSameMeter={() => void handleRewriteSongSameMeter()}
                  onUndoRewrite={handleUndoSongRewrite}
                  onQuickPreset={handleQuickPreset}
                />
              </div>

              <div className="lg:col-span-12 xl:col-span-3 xl:sticky xl:top-24 min-w-0">
                <StyleTipsSidebar
                  styleId={styleId}
                  mood={mood}
                  length={length}
                  useTashkeel={useTashkeel}
                  bpmOffset={bpmOffset}
                  baseBpmOverride={isMelodyApplied && extractedMelody ? extractedMelody.bpm : null}
                  isMelodyApplied={isMelodyApplied}
                  hasReference={Boolean(extractedText.trim())}
                  onSelectTopic={(suggested) => {
                    setTopic(suggested);
                    setIsTopicOpen(true);
                  }}
                  onEnableTashkeel={() => setUseTashkeel(true)}
                  onResetBpm={() => setBpmOffset(0)}
                />
              </div>
            </div>
          </div>
        )}

        {activeTab === 'rai90s' && (
          <Rai90sGeneratorView
            promptText={rai90sPrompt}
            onPromptTextChange={setRai90sPrompt}
            onUseInStudio={handleUseRai90sPrompt}
            onBackToStudio={() => {
              setStyleId('rai_90s');
              setActiveTab('studio');
            }}
          />
        )}

        {activeTab === 'history' && (
          <HistoryView
            songs={history}
            customTags={customTags}
            viewMode="all"
            onLoadSong={handleLoadHistorySong}
            onToggleFavorite={handleToggleFavorite}
            onDeleteSong={handleDeleteSong}
            onCreateCustomTag={handleCreateCustomTag}
            onDeleteCustomTag={handleDeleteCustomTag}
            onToggleSongCustomTag={handleToggleSongCustomTag}
            onClearAll={() => {
              setHistory([]);
              setCurrentSong(null);
            }}
            onGoToStudio={() => setActiveTab('studio')}
          />
        )}

        {activeTab === 'favorites' && (
          <HistoryView
            songs={history}
            customTags={customTags}
            viewMode="favorites"
            onLoadSong={handleLoadHistorySong}
            onToggleFavorite={handleToggleFavorite}
            onDeleteSong={handleDeleteSong}
            onCreateCustomTag={handleCreateCustomTag}
            onDeleteCustomTag={handleDeleteCustomTag}
            onToggleSongCustomTag={handleToggleSongCustomTag}
            onClearAll={() => {
              setHistory([]);
              setCurrentSong(null);
            }}
            onClearFavorites={handleClearFavorites}
            onGoToStudio={() => setActiveTab('studio')}
            onGoToHistory={() => setActiveTab('history')}
          />
        )}

        {(activeTab === 'guide' || activeTab === 'adsense') && (
          <div className="space-y-6">
            <div className="max-w-5xl mx-auto flex flex-wrap items-center justify-between gap-4">
              <div className="inline-flex items-center p-1 rounded-lg bg-[#13161B] border border-[#22262E]">
                <button
                  type="button"
                  onClick={() => setActiveTab('adsense')}
                  className={`px-4 py-2 rounded-md text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                    activeTab === 'adsense'
                      ? 'bg-[#E89B3C] text-[#0B0D10]'
                      : 'text-[#9CA3AF] hover:text-[#F4F4F5]'
                  }`}
                >
                  {t.tabAdsense}
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('guide')}
                  className={`px-4 py-2 rounded-md text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                    activeTab === 'guide'
                      ? 'bg-[#E89B3C] text-[#0B0D10]'
                      : 'text-[#9CA3AF] hover:text-[#F4F4F5]'
                  }`}
                >
                  {t.tabSunoGuide}
                </button>
              </div>
            </div>

            {activeTab === 'adsense' ? <AdSenseGuidelinesView /> : <SunoGuideView />}
          </div>
        )}

        {activeTab === 'admin' && (
          <AdminCounterView
            localHistoryCount={history.length}
            localFavoritesCount={favoritesCount}
          />
        )}
      </main>

      <footer className="border-t border-[#22262E] py-5 mt-12">
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 flex flex-wrap items-center justify-between gap-4 text-xs text-[#9CA3AF]">
          <span>{t.footerTagline(STYLES_11.length)}</span>
          <div className="flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={() => setActiveTab('guide')}
              className="hover:text-[#F4F4F5] transition-colors cursor-pointer whitespace-nowrap"
            >
              {t.footerSunoGuide}
            </button>
            <span aria-hidden="true">·</span>
            <button
              type="button"
              onClick={() => setActiveTab('adsense')}
              className="hover:text-[#E89B3C] transition-colors cursor-pointer whitespace-nowrap"
            >
              {t.footerAdsense}
            </button>
            <span aria-hidden="true">·</span>
            <button
              type="button"
              onClick={() => setActiveTab('admin')}
              className={`transition-colors cursor-pointer whitespace-nowrap ${
                activeTab === 'admin' ? 'text-[#E89B3C] font-semibold' : 'hover:text-[#E89B3C]'
              }`}
            >
              {t.footerAdmin}
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
