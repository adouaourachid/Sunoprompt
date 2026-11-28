import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import os from 'os';
import path from 'path';
import multer from 'multer';
import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';
import {
  ALLOWED_MOODS,
  ALLOWED_VOICES,
  SONG_LANGUAGES,
  STYLES_11,
} from './src/types.ts';
import { createExtractMelodyHandler } from './backend/api/extract-melody.ts';
import {
  getAdminStatsSnapshot,
  recordSongGeneration,
  recordTranscription,
  recordTranslation,
  recordVisit,
  resetAdminStats,
  verifyAdminPin,
} from './backend/api/admin-stats.ts';

const PORT = Number(process.env.PORT) || 3000;
const app = express();

app.use(express.json({ limit: '10mb' }));

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 30 * 1024 * 1024 },
});

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY || 'MISSING_API_KEY',
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

const aiBeta = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY || 'MISSING_API_KEY',
  apiVersion: 'v1beta',
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

function normalizeAudioMimeType(originalMime: string, filename: string): string {
  const ext = path.extname(filename).toLowerCase();
  const extMap: Record<string, string> = {
    '.mp3': 'audio/mp3',
    '.wav': 'audio/wav',
    '.m4a': 'audio/mp4',
    '.mp4': 'audio/mp4',
    '.ogg': 'audio/ogg',
    '.flac': 'audio/flac',
    '.webm': 'audio/webm',
    '.aac': 'audio/aac',
  };

  if (originalMime === 'audio/x-m4a' || originalMime === 'audio/m4a') {
    return 'audio/mp4';
  }
  if (originalMime === 'audio/x-wav' || originalMime === 'audio/wave') {
    return 'audio/wav';
  }
  if (originalMime === 'audio/mpeg') {
    return 'audio/mp3';
  }
  if (originalMime && originalMime.startsWith('audio/')) {
    return originalMime;
  }
  return extMap[ext] || 'audio/mp3';
}

class RateLimitCooldownError extends Error {
  retryAfterSeconds: number;
  constructor(retryAfterSeconds: number, message?: string) {
    super(message || `RESOURCE_EXHAUSTED: retry in ${retryAfterSeconds}s`);
    this.name = 'RateLimitCooldownError';
    this.retryAfterSeconds = retryAfterSeconds;
  }
}

const modelCooldownUntil = new Map<string, number>();

function isRateLimitError(err: unknown): boolean {
  if (err instanceof RateLimitCooldownError) return true;
  const msg = err instanceof Error ? err.message : String(err);
  return (
    msg.includes('RESOURCE_EXHAUSTED') ||
    msg.includes('"code":429') ||
    /\b429\b/.test(msg) ||
    msg.toLowerCase().includes('quota exceeded')
  );
}

function extractRetryDelaySeconds(err: unknown): number {
  if (err instanceof RateLimitCooldownError) {
    return Math.max(5, Math.min(120, Math.ceil(err.retryAfterSeconds)));
  }
  const msg = err instanceof Error ? err.message : String(err);
  const retryInMatch = msg.match(/retry\s+in\s+([\d.]+)\s*s/i);
  if (retryInMatch) {
    const sec = Math.ceil(Number(retryInMatch[1]));
    if (Number.isFinite(sec) && sec > 0) return Math.max(5, Math.min(120, sec));
  }
  const retryDelayMatch = msg.match(/"retryDelay"\s*:\s*"(\d+)s"/i);
  if (retryDelayMatch) {
    const sec = Math.ceil(Number(retryDelayMatch[1]));
    if (Number.isFinite(sec) && sec > 0) return Math.max(5, Math.min(120, sec));
  }
  return 45;
}

function getModelCooldownRemainingSec(model: string): number {
  const until = modelCooldownUntil.get(model) || 0;
  const remainingMs = until - Date.now();
  return remainingMs > 0 ? Math.ceil(remainingMs / 1000) : 0;
}

function markModelRateLimited(model: string, err: unknown): number {
  const delaySec = extractRetryDelaySeconds(err);
  modelCooldownUntil.set(model, Date.now() + delaySec * 1000);
  return delaySec;
}

function getApiErrorMessage(err: unknown): {
  status: number;
  message: string;
  retryAfterSeconds?: number;
} {
  const msg = err instanceof Error ? err.message : String(err);
  if (msg.includes('API_KEY_INVALID') || msg.includes('PERMISSION_DENIED') || msg.includes('403')) {
    return {
      status: 403,
      message: 'تعذر التحقق من مفتاح Gemini API. يرجى التأكد من إعداده في Settings > Secrets.',
    };
  }
  if (isRateLimitError(err)) {
    const retryAfterSeconds = extractRetryDelaySeconds(err);
    return {
      status: 429,
      retryAfterSeconds,
      message: `تم تجاوز حد الطلبات المؤقت في الباقة المجانية. يرجى الانتظار ${retryAfterSeconds} ثانية ثم المحاولة مجدداً، أو اختيار مفتاح API مرتبط بالفوترة من Settings > Secrets لزيادة الحصة المتاحة.`,
    };
  }
  if (msg.includes('NOT_FOUND') || msg.includes('404')) {
    return {
      status: 404,
      message: 'النموذج المطلوب غير متاح حالياً لهذا الطلب. يرجى المحاولة مجدداً.',
    };
  }
  if (msg.includes('REQUEST_TIMEOUT') || msg.includes('TIMEOUT') || msg.includes('ETIMEDOUT')) {
    return {
      status: 504,
      message: 'استغرق توليد الاستجابة وقتاً أطول من المعتاد. يرجى المحاولة مجدداً.',
    };
  }
  if (err instanceof SyntaxError) {
    return {
      status: 502,
      message: 'تعذر تحليل استجابة النموذج بصيغة JSON. يرجى إعادة المحاولة.',
    };
  }
  return {
    status: 500,
    message: msg || 'حدث خطأ غير متوقع أثناء المعالجة.',
  };
}

async function withTimeout<T>(promise: Promise<T>, timeoutMs: number): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    return await Promise.race([
      promise,
      new Promise<never>((_resolve, reject) => {
        timer = setTimeout(() => reject(new Error('REQUEST_TIMEOUT')), timeoutMs);
      }),
    ]);
  } finally {
    if (timer) clearTimeout(timer);
  }
}

async function withRetry<T>(fn: () => Promise<T>, retries = 1, attempt = 0): Promise<T> {
  try {
    return await fn();
  } catch (err) {
    if (isRateLimitError(err)) {
      throw err;
    }
    const msg = err instanceof Error ? err.message : String(err);
    const isTransientServer =
      msg.includes('503') ||
      msg.includes('500') ||
      msg.includes('UNAVAILABLE') ||
      msg.includes('ECONNRESET') ||
      msg.toLowerCase().includes('overloaded');
    if (retries > 0 && isTransientServer) {
      const backoffMs = 800 * Math.pow(2, attempt);
      await new Promise((r) => setTimeout(r, backoffMs));
      return withRetry(fn, retries - 1, attempt + 1);
    }
    throw err;
  }
}

function shouldFallbackModel(err: unknown): boolean {
  if (isRateLimitError(err)) return true;
  const msg = err instanceof Error ? err.message : String(err);
  return (
    msg.includes('REQUEST_TIMEOUT') ||
    msg.includes('404') ||
    msg.includes('500') ||
    msg.includes('503') ||
    msg.includes('NOT_FOUND') ||
    msg.includes('not found') ||
    msg.includes('not supported') ||
    msg.includes('UNAVAILABLE') ||
    msg.toLowerCase().includes('overloaded')
  );
}

async function runWithModelFallback<T>(
  attempts: Array<{ model: string; run: () => Promise<T> }>
): Promise<T> {
  let lastErr: unknown = null;
  let minCooldownSec = Infinity;
  let ranAnyAttempt = false;

  for (const attempt of attempts) {
    const remainingSec = getModelCooldownRemainingSec(attempt.model);
    if (remainingSec > 0) {
      minCooldownSec = Math.min(minCooldownSec, remainingSec);
      continue;
    }

    ranAnyAttempt = true;
    try {
      return await withRetry(attempt.run, 1);
    } catch (err) {
      lastErr = err;
      if (isRateLimitError(err)) {
        const delaySec = markModelRateLimited(attempt.model, err);
        minCooldownSec = Math.min(minCooldownSec, delaySec);
        continue;
      }
      if (shouldFallbackModel(err)) {
        continue;
      }
      throw err;
    }
  }

  if (!ranAnyAttempt && Number.isFinite(minCooldownSec)) {
    throw new RateLimitCooldownError(minCooldownSec);
  }
  if (lastErr && isRateLimitError(lastErr) && Number.isFinite(minCooldownSec)) {
    throw new RateLimitCooldownError(minCooldownSec, lastErr instanceof Error ? lastErr.message : undefined);
  }
  throw lastErr || new Error('تعذر الاتصال بنموذج الذكاء الاصطناعي حالياً.');
}

function parseModelJson(raw: string): Record<string, unknown> {
  const cleaned = raw
    .trim()
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();
  return JSON.parse(cleaned) as Record<string, unknown>;
}

function clampStyleLength(style: string, maxLen = 1000): string {
  const clean = style.trim();
  if (clean.length <= maxLen) return clean;
  const sliced = clean.slice(0, maxLen);
  const lastPeriod = sliced.lastIndexOf('.');
  if (lastPeriod > maxLen - 160) {
    return sliced.slice(0, lastPeriod + 1).trim();
  }
  const lastComma = sliced.lastIndexOf(',');
  if (lastComma > maxLen - 120) {
    return sliced.slice(0, lastComma).trim();
  }
  const lastSpace = sliced.lastIndexOf(' ');
  return lastSpace > 0 ? sliced.slice(0, lastSpace).trim() : sliced;
}

function ensureMusicalTagsInStyle(style: string, tags: string[], maxLen = 1000): string {
  const base = style.trim();
  if (!tags.length) return clampStyleLength(base, maxLen);

  const missingTags = tags.filter((tag) => {
    const escaped = tag.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    return !new RegExp(`\\b${escaped}\\b`, 'i').test(base);
  });
  if (!missingTags.length) {
    return clampStyleLength(base, maxLen);
  }

  const suffix = `, ${missingTags.join(', ')}`;
  if (base.length + suffix.length <= maxLen) {
    return `${base}${suffix}`;
  }

  const available = Math.max(40, maxLen - suffix.length);
  const trimmedBase = clampStyleLength(base, available).replace(/[,\s]+$/, '');
  return `${trimmedBase}${suffix}`.slice(0, maxLen);
}

const ARABIC_CUE_TAG_MAP: Record<string, string> = {
  'مقدمة': '[INTRO]',
  'المقدمة': '[INTRO]',
  'مقدمة موسيقية': '[INTRO]',
  'المقطع الاول': '[VERSE 1]',
  'المقطع الأول': '[VERSE 1]',
  'مقطع 1': '[VERSE 1]',
  'المقطع الثاني': '[VERSE 2]',
  'مقطع 2': '[VERSE 2]',
  'المقطع الثالث': '[VERSE 3]',
  'مقطع 3': '[VERSE 3]',
  'ما قبل الكورس': '[PRE-CHORUS]',
  'تمهيد الكورس': '[PRE-CHORUS]',
  'الكورس': '[CHORUS]',
  'لازمة': '[CHORUS]',
  'اللازمة': '[CHORUS]',
  'الجسر': '[BRIDGE]',
  'جسر': '[BRIDGE]',
  'فاصل موسيقي': '[INSTRUMENTAL BREAK]',
  'فاصل': '[INSTRUMENTAL BREAK]',
  'موسيقى': '[INSTRUMENTAL]',
  'موسيقى هادئة': '[Soft Instrumental]',
  'عزف منفرد': '[Instrumental Solo]',
  'خاتمة': '[OUTRO]',
  'الخاتمة': '[OUTRO]',
  'خاتمة موسيقية': '[OUTRO]',
  'نهاية': '[END]',
  'النهاية': '[END]',
  'صمت': '[Silence]',
  'توقف': '[Pause]',
};

const INLINE_CUE_KEYWORDS =
  /\b(intro|verse|pre-?chorus|chorus|bridge|outro|hook|instrumental|solo|break|fade\s*out|fade\s*in|silence|pause|whisper|whispered|spoken|echo|ad-?lib|clap|applause|music|beat\s*drop)\b|(موسيقى|عزف|مقدمة|خاتمة|فاصل|صمت|توقف|صدى|تنهيدة|تصفيق|همس|إيقاع|لحن)/i;

function normalizeSunoLyricLine(rawEntry: string): string {
  let line = rawEntry.trim();
  if (!line) return '';

  const unwrappedMd = line
    .replace(/^#{1,6}\s*/, '')
    .replace(/^\*{1,2}([^*]+)\*{1,2}:?$/, '$1')
    .trim();

  if (/^\[[^\]]+\]$/.test(unwrappedMd)) {
    return unwrappedMd;
  }

  const parenOnlyMatch = unwrappedMd.match(/^\(([^()]+)\)$/);
  if (parenOnlyMatch) {
    const inner = parenOnlyMatch[1].trim();
    const mapped = ARABIC_CUE_TAG_MAP[inner];
    return mapped || `[${inner}]`;
  }

  const cleanHeading = unwrappedMd.replace(/[:\-–—]+$/, '').trim();
  if (
    /^(intro|verse(\s*\d+)?|pre-?\s*chorus|chorus(\s*\d+)?|bridge|outro|hook|interlude|instrumental(\s+break|\s+solo)?|solo|fade\s+out|end|spoken|whispered)$/i.test(
      cleanHeading
    )
  ) {
    return `[${cleanHeading.toUpperCase()}]`;
  }

  if (ARABIC_CUE_TAG_MAP[cleanHeading]) {
    return ARABIC_CUE_TAG_MAP[cleanHeading];
  }
  if (/^(موسيقى|عزف|فاصل موسيقي|مقدمة موسيقية|خاتمة موسيقية)\b/.test(cleanHeading) && cleanHeading.length <= 45) {
    return `[${cleanHeading}]`;
  }

  line = line.replace(/\(([^()]+)\)/g, (full, inner: string) => {
    if (INLINE_CUE_KEYWORDS.test(inner)) {
      return `[${inner.trim()}]`;
    }
    return full;
  });

  return line;
}

app.get('/api/health', (_req, res) => {
  res.json({ ok: true });
});

async function translateTextToArabic(text: string): Promise<string> {
  const translatePrompt = `ترجم كلمات الأغنية التالية إلى اللغة العربية ترجمة دقيقة وواضحة تحافظ على المعنى والإحساس وتنسيق الأبيات والأسطر ووسوم البنية مثل [VERSE] أو [CHORUS] إن وجدت. أعد النص العربي المترجم فقط بدون مقدمات أو شروحات:

${text}`;

  const response = await runWithModelFallback([
    {
      model: 'gemini-4-hydrogen',
      run: () =>
        withTimeout(
          ai.models.generateContent({
            model: 'gemini-4-hydrogen',
            contents: translatePrompt,
            config: {
              thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
            },
          }),
          45000
        ),
    },
    {
      model: 'gemini-3.1-flash-lite',
      run: () =>
        withTimeout(
          ai.models.generateContent({
            model: 'gemini-3.1-flash-lite',
            contents: translatePrompt,
          }),
          40000
        ),
    },
  ]);

  return (response.text || '').trim();
}

app.post('/api/transcribe', upload.single('audio'), async (req, res) => {
  if (!req.file) {
    res.status(400).json({ error: 'لم يتم رفع ملف صوتي.' });
    return;
  }

  if (!process.env.GEMINI_API_KEY) {
    res.status(500).json({ error: 'مفتاح GEMINI_API_KEY غير مضبوط على الخادم.' });
    return;
  }

  const mode = req.body?.mode === 'translate_ar' ? 'translate_ar' : 'original';
  const mimeType = normalizeAudioMimeType(req.file.mimetype, req.file.originalname);
  const inlineThresholdBytes = 15 * 1024 * 1024;
  let tempFilePath: string | null = null;
  let uploadedFileName: string | null = null;

  try {
    let audioPart:
      | { inlineData: { mimeType: string; data: string } }
      | { fileData: { mimeType: string; fileUri: string } };

    if (req.file.size <= inlineThresholdBytes) {
      audioPart = {
        inlineData: {
          mimeType,
          data: req.file.buffer.toString('base64'),
        },
      };
    } else {
      const ext = path.extname(req.file.originalname) || '.mp3';
      tempFilePath = path.join(os.tmpdir(), `qafiya-${Date.now()}${ext}`);
      await fs.promises.writeFile(tempFilePath, req.file.buffer);
      const uploaded = await aiBeta.files.upload({
        file: tempFilePath,
        config: { mimeType },
      });
      uploadedFileName = uploaded.name ?? null;
      if (!uploaded.uri) {
        throw new Error('تعذر رفع الملف الصوتي للمعالجة.');
      }
      audioPart = {
        fileData: {
          mimeType: uploaded.mimeType || mimeType,
          fileUri: uploaded.uri,
        },
      };
    }

    const transcribePrompt =
      'استخرج جميع الكلمات المغناة أو المنطوقة في هذه الأغنية بدقة كاملة بلغتها الأصلية كما هي تماماً (سواء كانت عربية أو دارجة أو إنجليزية أو فرنسية أو إسبانية أو تركية أو أي لغة أخرى)، مع الحفاظ على تقسيم الأسطر والأبيات. أعد النص المستخرج فقط بدون شروحات أو مقدمات.';

    const audioClient = 'fileData' in audioPart ? aiBeta : ai;
    const response = await runWithModelFallback([
      {
        model: 'gemini-3.5-transcribe',
        run: () =>
          withTimeout(
            audioClient.models.generateContent({
              model: 'gemini-3.5-transcribe',
              contents: { parts: [audioPart, { text: transcribePrompt }] },
            }),
            50000
          ),
      },
      {
        model: 'gemini-4-hydrogen',
        run: () =>
          withTimeout(
            audioClient.models.generateContent({
              model: 'gemini-4-hydrogen',
              contents: { parts: [audioPart, { text: transcribePrompt }] },
              config: { thinkingConfig: { thinkingLevel: ThinkingLevel.LOW } },
            }),
            55000
          ),
      },
      {
        model: 'gemini-3.1-flash-lite',
        run: () =>
          withTimeout(
            audioClient.models.generateContent({
              model: 'gemini-3.1-flash-lite',
              contents: { parts: [audioPart, { text: transcribePrompt }] },
            }),
            45000
          ),
      },
    ]);

    const originalText = (response.text || '').trim();

    if (!originalText) {
      res.status(422).json({
        error: 'لم يتم العثور على كلمات واضحة في المقطع الصوتي. يمكنك كتابة وصف أو مرجع نصي يدوياً.',
      });
      return;
    }

    let translatedText = '';
    if (mode === 'translate_ar') {
      translatedText = await translateTextToArabic(originalText);
    }

    recordTranscription();
    res.json({
      success: true,
      mode,
      originalText,
      translatedText: translatedText || originalText,
      text: mode === 'translate_ar' ? translatedText || originalText : originalText,
    });
  } catch (err) {
    const parsed = getApiErrorMessage(err);
    if (parsed.status === 429 && parsed.retryAfterSeconds) {
      console.warn(`[/api/transcribe 429] Rate-limited; retry after ${parsed.retryAfterSeconds}s`);
      res.setHeader('Retry-After', String(parsed.retryAfterSeconds));
    } else {
      console.error('[/api/transcribe error]', err);
    }
    res.status(parsed.status).json({
      error: parsed.message,
      ...(parsed.retryAfterSeconds ? { retryAfterSeconds: parsed.retryAfterSeconds } : {}),
    });
  } finally {
    if (tempFilePath && fs.existsSync(tempFilePath)) {
      fs.promises.unlink(tempFilePath).catch(() => undefined);
    }
    if (uploadedFileName) {
      aiBeta.files.delete({ name: uploadedFileName }).catch(() => undefined);
    }
  }
});

app.post('/api/translate', async (req, res) => {
  if (!process.env.GEMINI_API_KEY) {
    res.status(500).json({ error: 'مفتاح GEMINI_API_KEY غير مضبوط على الخادم.' });
    return;
  }

  const text = typeof req.body?.text === 'string' ? req.body.text.trim() : '';
  if (!text) {
    res.status(400).json({ error: 'لا يوجد نص لترجمته.' });
    return;
  }

  try {
    const translatedText = await translateTextToArabic(text.slice(0, 6000));
    recordTranslation();
    res.json({
      success: true,
      translatedText,
    });
  } catch (err) {
    const parsed = getApiErrorMessage(err);
    if (parsed.status === 429 && parsed.retryAfterSeconds) {
      console.warn(`[/api/translate 429] Rate-limited; retry after ${parsed.retryAfterSeconds}s`);
      res.setHeader('Retry-After', String(parsed.retryAfterSeconds));
    } else {
      console.error('[/api/translate error]', err);
    }
    res.status(parsed.status).json({
      error: parsed.message,
      ...(parsed.retryAfterSeconds ? { retryAfterSeconds: parsed.retryAfterSeconds } : {}),
    });
  }
});

const extractMelody = createExtractMelodyHandler({
  ai,
  aiBeta,
  normalizeAudioMimeType,
  clampStyleLength,
  parseModelJson,
  withRetry,
  withTimeout,
  shouldFallbackModel,
  getApiErrorMessage,
});

app.post('/api/extract-melody', upload.single('audio'), extractMelody);

async function handleGenerateLyrics(req: express.Request, res: express.Response) {
  if (!process.env.GEMINI_API_KEY) {
    res.status(500).json({ success: false, error: 'مفتاح GEMINI_API_KEY غير مضبوط على الخادم.' });
    return;
  }

  const body = req.body || {};
  const melody = body.melody && typeof body.melody === 'object' ? body.melody : null;
  const applyExtractedMelody = Boolean(body.applyExtractedMelody && melody);

  const rawStyleKey = typeof body.style === 'string' && body.style.trim() ? body.style.trim() : 'shaabi';
  const styleDef =
    STYLES_11.find((s) => s.id === rawStyleKey) ||
    (applyExtractedMelody ? STYLES_11[0] : undefined);
  if (!styleDef) {
    res.status(400).json({ success: false, error: 'النمط الموسيقي المختار غير مدعوم.' });
    return;
  }

  const rawMood = typeof body.mood === 'string' && body.mood.trim() ? body.mood.trim() : 'رومانسي';
  const mood = (ALLOWED_MOODS as readonly string[]).includes(rawMood)
    ? rawMood
    : applyExtractedMelody
    ? 'رومانسي'
    : '';
  if (!mood) {
    res.status(400).json({ success: false, error: 'المزاج الموسيقي غير مدعوم.' });
    return;
  }

  const voice = typeof body.voice === 'string' && body.voice.trim() ? body.voice.trim() : 'صوت رجالي';
  if (!(ALLOWED_VOICES as readonly string[]).includes(voice)) {
    res.status(400).json({ success: false, error: 'نوع الصوت غير مدعوم.' });
    return;
  }

  const length =
    body.length === 'قصيرة' || body.length === 'متوسطة' || body.length === 'طويلة'
      ? body.length
      : 'متوسطة';

  const rawSongLang = typeof body.songLanguage === 'string' ? body.songLanguage.trim() : 'auto';
  const songLangDef =
    SONG_LANGUAGES.find((item) => item.id === rawSongLang) || SONG_LANGUAGES[0];
  const rawUiLang = typeof body.uiLanguage === 'string' ? body.uiLanguage.trim().toLowerCase() : 'ar';
  const uiNoteLanguageMap: Record<string, string> = {
    ar: 'العربية',
    en: 'English',
    fr: 'French',
    es: 'Spanish',
    de: 'German',
    tr: 'Turkish',
  };
  const sunoNotesLanguage = uiNoteLanguageMap[rawUiLang] || 'العربية';
  const nativeStyleLangDef =
    SONG_LANGUAGES.find((item) => item.id === styleDef.languages[0]) || SONG_LANGUAGES[1];
  const isNonArabicOutput =
    songLangDef.id === 'auto'
      ? styleDef.isLatin || !styleDef.languages.includes('ar')
      : !songLangDef.isRtl;

  const keepLyricsOnly = Boolean(body.keepLyricsOnly);
  const existingLyricsRaw =
    typeof body.existingLyrics === 'string' ? body.existingLyrics.replace(/\r\n/g, '\n') : '';
  const existingLyrics = existingLyricsRaw.trim();
  const topic = typeof body.topic === 'string' ? body.topic.trim() : '';
  const ref = typeof body.ref === 'string' ? body.ref.trim().slice(0, 1200) : '';
  const tashkeel = Boolean(body.tashkeel ?? body.useTashkeel) && !isNonArabicOutput;
  const bpmOffset = typeof body.bpmOffset === 'number' ? Math.max(-125, Math.min(125, body.bpmOffset)) : 0;

  if (keepLyricsOnly) {
    if (!existingLyrics) {
      res.status(400).json({
        success: false,
        error: 'يرجى كتابة أو لصق كلمات الأغنية أولاً لتوليد لحن لها دون تغييرها.',
      });
      return;
    }
    if (existingLyrics.length > 5000) {
      res.status(400).json({
        success: false,
        error: 'كلمات الأغنية تتجاوز الحد الأقصى المسموح به (5000 حرف).',
      });
      return;
    }
  } else if (topic.length > 5000) {
    res.status(400).json({ success: false, error: 'موضوع الأغنية طويل جداً (الحد الأقصى 5000 حرف).' });
    return;
  }

  const parsedMelodyBpm = Number(melody?.bpm);
  const baseBpm =
    applyExtractedMelody && Number.isFinite(parsedMelodyBpm) && parsedMelodyBpm > 0
      ? Math.round(parsedMelodyBpm)
      : styleDef.defaultBpm;
  const requestedTargetBpm = Number(body.targetBpm);
  const targetBpm =
    Number.isFinite(requestedTargetBpm) && requestedTargetBpm > 0
      ? Math.max(55, Math.min(180, Math.round(requestedTargetBpm)))
      : Math.max(55, Math.min(180, Math.round(baseBpm + bpmOffset)));

  const voiceEnglishHint =
    voice === 'صوت رجالي'
      ? 'male vocal'
      : voice === 'صوت نسائي'
      ? 'female vocal'
      : voice === 'دويتو'
      ? 'male and female duet vocal'
      : 'fitting expressive vocal';

  const lengthMap: Record<string, string> = {
    قصيرة: 'أغنية قصيرة من [VERSE 1] و [CHORUS] و [VERSE 2] و [CHORUS]',
    متوسطة: 'أغنية متوسطة من [INTRO] و [VERSE] و [PRE-CHORUS] و [CHORUS] و [VERSE 2] و [BRIDGE] و [OUTRO]',
    طويلة: 'أغنية طويلة من [INTRO] و [VERSE 1] و [PRE-CHORUS] و [CHORUS] و [VERSE 2] و [CHORUS] و [VERSE 3] و [BRIDGE] و [OUTRO]',
  };

  const tashkeelRule = isNonArabicOutput
    ? ''
    : tashkeel
    ? 'شكّل الكلمات العربية بالحركات قدر الإمكان لمساعدة Suno على النطق الصحيح.'
    : 'اكتب الكلمات بدون تشكيل وبإملاء طبيعي واضح.';

  const effectiveLangDef = songLangDef.id !== 'auto' ? songLangDef : nativeStyleLangDef;
  const globalLanguageRule =
    songLangDef.id !== 'auto'
      ? `
تنبيه صارم حول لغة الأغنية العالمية المطلوبة (${songLangDef.englishName} / ${songLangDef.nativeName}):
- اكتب جميع كلمات الأغنية (lyricsLines) وعنوان الأغنية (title) بالكامل بلغة ${songLangDef.englishName} (${songLangDef.nativeName}) الأصيلة وبحروفها الرسمية الطبيعية فقط، حتى لو كان الموضوع مكتوباً بلغة أخرى أو كان النمط الموسيقي إقليمياً.
- حافظ على القالب الموسيقي والآلات والإيقاع للنمط المختار (${styleDef.label}) بينما تكون الكلمات والغناء بلغة ${songLangDef.englishName} (${songLangDef.nativeName}) بشكل سلس وطبيعي وقوافٍ واضحة سهلة الغناء.
- تأكد من تضمين "${songLangDef.sunoTag}" داخل styleLine ليلتزم محرك Suno بالغناء بهذه اللغة بدقة.
- أبقِ وسوم الأقسام والتوجيهات داخل الأقواس المربعة [...] بالإنجليزية دائماً (مثل [INTRO] و [VERSE 1] و [CHORUS]).`
      : isNonArabicOutput
      ? `
تنبيه خاص لهذا النمط (${effectiveLangDef.englishName} / ${effectiveLangDef.nativeName}):
- اكتب جميع كلمات الأغنية (lyricsLines) وعنوان الأغنية (title) بالكامل بلغة ${effectiveLangDef.englishName} (${effectiveLangDef.nativeName}) الأصيلة وبحروفها الرسمية الطبيعية فقط، ولا تستخدم الحروف العربية إطلاقاً.
- لا تخلط العربية مع ${effectiveLangDef.englishName} داخل أي قسم.
- تأكد من تضمين "${effectiveLangDef.sunoTag}" داخل styleLine ليلتزم محرك Suno بالغناء بهذه اللغة بدقة.
- تأكد من وضوح النطق وسلاسة الإيقاع والقافية الطبيعية لهذا النمط الموسيقي.`
      : '';

  const rawCustomSunoHint =
    typeof body.customSunoHint === 'string' ? body.customSunoHint.trim().slice(0, 1000) : '';
  const customSunoHint = rawCustomSunoHint
    .replace(/\bCheb\s+Khaled\s+style\b/gi, 'energetic festive 90s Oran rai vocal style')
    .replace(/\bCheb\s+Hasni\s+style\b/gi, 'sentimental romantic 90s rai love-ballad style')
    .replace(/\bCheb\s+Mami\s+style\b/gi, 'high-register melismatic 90s rai vocal style');
  const rawMusicalTags: unknown[] = Array.isArray(body.musicalTags) ? body.musicalTags : [];
  const musicalTags: string[] = Array.from(
    new Set<string>(
      rawMusicalTags
        .filter((item): item is string => typeof item === 'string')
        .map((item) => item.trim().replace(/[,\n\r]+/g, ' ').slice(0, 40))
        .filter(Boolean)
    )
  ).slice(0, 18);

  const musicalKey =
    typeof body.musicalKey === 'string'
      ? body.musicalKey.trim().replace(/[,\n\r]+/g, ' ').slice(0, 40)
      : '';
  const effectiveLangSunoTag =
    songLangDef.sunoTag || (isNonArabicOutput ? nativeStyleLangDef.sunoTag : '');
  const forcedStyleTokens = [
    ...(effectiveLangSunoTag ? [effectiveLangSunoTag] : []),
    ...(musicalKey ? [musicalKey] : []),
    ...musicalTags,
  ];

  const rawSunoHint = customSunoHint
    ? customSunoHint
    : applyExtractedMelody && typeof melody?.sunoStyle === 'string' && melody.sunoStyle.trim()
    ? melody.sunoStyle.trim().slice(0, 1000)
    : styleDef.sunoHint;
  const bpmAdjustedHint = /\b\d{2,3}\s*BPM\b/i.test(rawSunoHint)
    ? rawSunoHint.replace(/\b\d{2,3}\s*BPM\b/gi, `${targetBpm} BPM`)
    : `${rawSunoHint}, ${targetBpm} BPM`;
  const effectiveSunoHint = ensureMusicalTagsInStyle(bpmAdjustedHint, forcedStyleTokens, 1000);

  const extractedNotesCount =
    applyExtractedMelody && Array.isArray(melody?.noteEvents) ? melody.noteEvents.length : 0;
  const syllableTarget =
    applyExtractedMelody && typeof melody?.syllableTargetPerPhrase === 'number'
      ? melody.syllableTargetPerPhrase
      : null;

  const melodyBlock = applyExtractedMelody
    ? `
- اللحن المستخرج المطبّق (صمم وزن الكلمات وتقطيع المقاطع لتركب على هذا اللحن تحديداً):
  * المقام/السلم: ${melody.musicalKey || 'غير محدد'}
  * الآلات: ${melody.instruments || ''}
  * خط الغناء المعزول: ${melody.vocalSeparationSummary || ''}
  * الخلفية الموسيقية: ${melody.accompanimentSummary || ''}
  * وصف اللحن والإيقاع: ${melody.rhythmAndMood || ''}
  * نمط التقطيع الصوتي المطلوب: ${melody.vocalPattern || ''}${
    syllableTarget ? `\n  * الكثافة الإيقاعية المستهدفة: قرابة ${syllableTarget} مقاطع صوتية في كل شطر لتلائم عدد نغمات الجملة اللحنية (${extractedNotesCount} نغمة مستخرجة).` : ''
  }`
    : '';

  const explosiveRapRule =
    styleDef.id === 'explosive_rap'
      ? `
تنبيه خاص لأسلوب الراب الانفجاري:
- اكتب بتقنية القوافي المركبة المتعددة المقاطع (multisyllabic rhymes) والقافية الداخلية السريعة داخل كل سطر مع وضوح المخارج.
- صمّم تصاعداً درامياً واضحاً: بداية مركزة ومتوترة في [VERSE 1]، ثم تسارع حاد في [Fast Double-Time Flow]، وصولاً إلى ذروة انفجارية حماسية في [CHORUS].
- أضف توجيهات أداء إنجليزية داخل أقواس مربعة مثل [Dramatic Piano Intro] و [Fast Double-Time Flow] و [Aggressive Vocal Delivery] و [Explosive Chorus].
- في styleLine أبرز التدفق السريع (rapid-fire double-time flow) والطاقة العالية والبيانو الدرامي الحزين والـ Snare القوي بدون ذكر أي أسماء فنانين حقيقيين مطلقاً.`
      : '';

  const classicTarabRule =
    styleDef.id === 'classic_tarab'
      ? `
تنبيه خاص لأسلوب الطرب الشرقي القديم:
- اكتب بأسلوب القصيدة الغنائية العربية الكلاسيكية الراقية أو العامية المصرية الشاعرية من العصر الذهبي (صور بليغة عن الليل والشوق والوفاء والنجوم، بدون أي مفردات حديثة أو مبتذلة).
- صمّم البناء على مذهب وكوبليهات طربية متدرجة الإحساس مع مساحة للتقاسيم والطرب، واستخدم توجيهات موسيقية إنجليزية داخل أقواس مربعة مثل [Orchestral String Intro] و [Oud Taqsim] و [Ney Solo] و [Emotional Vibrato] و [Qanun Break].`
      : '';

  const epicSoundtrackRule =
    styleDef.id === 'epic_soundtrack'
      ? `
تنبيه خاص لأسلوب الموسيقى السينمائية (Epic Soundtrack):
- اكتب كلمات عربية فصحى مهيبة موجزة ومشحونة بالدراما والبطولة أو الأمل المهيب لتناسب الأوركسترا الضخمة والكورال.
- ركّز على التصاعد الدرامي من همس أو هدوء متوتر إلى ذروة أوركسترالية ضخمة، واستخدم توجيهات سينمائية داخل أقواس مربعة مثل [Orchestral Intro] و [Brass Fanfare] و [Choir Build] و [Dramatic Percussion Drop] و [Cinematic Climax].`
      : '';

  const rai90sRule =
    styleDef.id === 'rai_90s'
      ? `
تنبيه خاص لأسلوب راي التسعينيات الجزائري (90s Raï):
- اكتب بلهجة وهرانية جزائرية أصيلة وعاطفية تستحضر روح أشرطة الكاسيت الكلاسيكية في التسعينيات (الشوق، الغربة، العتاب الرومانسي الصادق، وكورس سهل الترديد).
- اجعل التوجيهات الموسيقية داخل أقواس مربعة تعكس إنتاج التسعينيات مثل [Analog Synth Intro] و [Bendir Groove] و [Accordion Solo] و [Emotional Chorus] و [Warm Tape Fade Out].
- تأكد في styleLine من إبراز طابع 90s Raï وAlgerian folk pop والإنتاج الأنالوج الدافئ بدون ذكر أي أسماء فنانين حقيقيين.`
      : '';

  const moroccanShaabiRule =
    styleDef.id === 'moroccan_shaabi'
      ? `
تنبيه خاص لأسلوب الشعبي المغربي (Moroccan Chaabi):
- اكتب بالدارجة المغربية الأصيلة الواضحة والمبهجة بروح العيطة والشعبي المغربي والأفراح، مع جمل إيقاعية متماسكة ولازمة جماعية سهلة الترديد بأسلوب الردّاد (Call-and-Response).
- صمّم تصاعداً إيقاعياً واضحاً يبدأ بتمهيد كمنجة وبندير ثم يشتعل حماساً في النهاية (التسخين / النايضة).
- أضف توجيهات موسيقية إنجليزية داخل أقواس مربعة مثل [Folk Violin Intro] و [Bendir & Taarija Groove] و [Call-and-Response Chorus] و [Moroccan Lotar Solo] و [Accelerating Nayda Finale].
- في styleLine أبرز طابع Moroccan chaabi وإيقاع 6/8 والآلات المغربية المفردة (folk violin, bendir, darbouka, taarija, Moroccan lotar lute) بدون ذكر أي أسماء فنانين حقيقيين.`
      : '';

  const prompt = keepLyricsOnly
    ? `أنت ملحن ومهندس برومبت احترافي لمحرك Suno AI.

المطلوب: تصميم وصف لحن وتوزيع موسيقي متكامل (Style of Music) بالإنجليزية جاهز للصق في Suno ليتناغم بدقة مع كلمات الأغنية الجاهزة التالية، **دون أي تعديل أو إعادة كتابة للكلمات** (ستبقى الكلمات محفوظة حرفياً كما هي).

معطيات اللحن المطلوب:
- اللون/اللهجة المستهدفة: ${styleDef.description}
- تلميح الأسلوب لـ Suno (استخدمه كأساس وعدّله ليتناغم مع إيقاع الكلمات والسرعة والمزاج${applyExtractedMelody ? ' وحافظ على الآلات والطابع اللحني المستخرج' : ''}): ${effectiveSunoHint}
- السرعة الإيقاعية المستهدفة: ${targetBpm} BPM
- المزاج: ${mood}
- نوع الصوت: ${voice} (${voiceEnglishHint})${
        musicalKey
          ? `\n- الطبقة والمقام الصوتي المطلوب (Key/Scale): ${musicalKey} (التزم بهذه الطبقة/المقام بوضوح في styleLine ليتوافق مع النطاق الصوتي في Suno)`
          : ''
      }${
        musicalTags.length > 0
          ? `\n- تصنيفات وآلات موسيقية اختيارية مطلوبة (أدرجها بوضوح ضمن styleLine وأبرز دورها في التوزيع): ${musicalTags.join(', ')}`
          : ''
      }${melodyBlock}

كلمات الأغنية الجاهزة (لتحليل الإيقاع الشعري والمقاطع والإحساس فقط — لا تعدّلها):
"""
${existingLyrics}
"""

قواعد الإخراج الصارمة:
1. styleLine (وصف اللحن والأسلوب الموسيقي بالإنجليزية فقط — شامل ومكثف ومفصل، يستهدف 700 إلى 950 حرفاً، وبحد أقصى صارم لا يتجاوز 1000 حرف ليتوافق مع حقل Style في Suno):
   - حلل طول الأسطر وتقطيع المقاطع والإحساس العاطفي في الكلمات أعلاه وصمّم لها لحناً وتوزيعاً مناسباً تماماً.
   - يغطي بوضوح وإيجاز مهني: النوع الموسيقي واللون الإقليمي والمزاج وسرعة الإيقاع (${targetBpm} BPM)، المقام أو السلم والتدرج الهارموني، الآلات الموسيقية بصيغة المفرد فقط بالإنجليزية (مثل oud, violin, qanun, darbuka, piano, bass)، تطور التوزيع عبر الأقسام (Intro, Verse, Chorus, Bridge, Outro)، توجيه الأداء الصوتي (${voiceEnglishHint})، والملمس الصوتي العام.
   - ممنوع ذكر أسماء فنانين حقيقيين، وممنوع الكلمات التسويقية، وممنوع صيغة الجمع للآلات، وممنوع تجاوز 1000 حرف.
2. title: عنوان قصير معبّر مناسب لهذه الكلمات وبنفس لغتها.
3. bpm: الرقم ${targetBpm}.
4. sunoNotes: نصيحة موجزة في جملة واحدة بلغة (${sunoNotesLanguage}) حول أفضل ضبط للأسلوب في Suno مع هذه الكلمات.`
    : `أنت كاتب أغاني ومهندس برومبت لمحرك Suno AI.

المطلوب: كتابة كلمات أغنية أصلية بإبداع حر بالكامل + وصف أسلوب موسيقي (Style of Music) جاهز للصق في Suno.

معطيات:
- اللون/النمط الموسيقي: ${styleDef.description}${
        songLangDef.id !== 'auto'
          ? `\n- لغة كلمات الأغنية المطلوبة: ${songLangDef.englishName} (${songLangDef.nativeName})`
          : ''
      }
- تلميح الأسلوب لـ Suno (استخدمه كأساس وعدّله ليتناسب مع السرعة والمزاج${applyExtractedMelody ? ' وحافظ على الآلات والطابع اللحني المستخرج' : ''}): ${effectiveSunoHint}
- السرعة الإيقاعية المستهدفة: ${targetBpm} BPM
- المزاج: ${mood}
- نوع الصوت: ${voice} (${voiceEnglishHint})
- البنية والطول: ${lengthMap[length]}
- الموضوع: ${topic || 'حر'}${
        musicalKey
          ? `\n- الطبقة والمقام الصوتي المطلوب (Key/Scale): ${musicalKey} (التزم بهذه الطبقة/المقام بوضوح في styleLine ليتوافق مع النطاق الصوتي في Suno)`
          : ''
      }${
        musicalTags.length > 0
          ? `\n- تصنيفات وآلات موسيقية اختيارية مطلوبة (أدرجها بوضوح ضمن styleLine وأبرز دورها في التوزيع وفي فواصل العزف داخل الأقواس المربعة مثل [Moroccan Lotar Solo] أو [Oud Solo] أو [Qanun Solo] عند اختيارها): ${musicalTags.join(', ')}`
          : ''
      }
- مرجع للإلهام فقط (لا تنسخ): ${ref || 'لا يوجد'}${melodyBlock}

قواعد الإخراج الصارمة:
1. styleLine (وصف اللحن والأسلوب الموسيقي بالإنجليزية فقط — شامل ومكثف ومفصل، يستهدف 700 إلى 950 حرفاً، وبحد أقصى صارم لا يتجاوز 1000 حرف ليتوافق مع حقل Style في Suno):
   - يغطي بوضوح وإيجاز مهني: النوع الموسيقي واللون الإقليمي والمزاج وسرعة الإيقاع (${targetBpm} BPM)، المقام أو السلم والتدرج الهارموني، الآلات الموسيقية بصيغة المفرد فقط بالإنجليزية (مثل oud, violin, qanun, darbuka, piano, bass)، تطور التوزيع عبر الأقسام (Intro, Verse, Chorus, Bridge, Outro)، توجيه الأداء الصوتي (${voiceEnglishHint})، والملمس الصوتي العام.
   - ممنوع ذكر أسماء فنانين حقيقيين، وممنوع الكلمات التسويقية، وممنوع صيغة الجمع للآلات، وممنوع تجاوز 1000 حرف.
2. lyricsLines (مصفوفة من الأسطر النصية):
   - لغة أو لهجة أصلية متقنة بدون خلط، قوافٍ واضحة، وكورس جذاب يتكرر${applyExtractedMelody ? ' ومطابق تماماً لإيقاع وتقطيع اللحن المستخرج' : ''}.
   - قاعدة Suno الصارمة للأقواس المربعة [...]: كل ما ليس من كلمات الغناء المغنّاة (أقسام الأغنية، التوجيهات الموسيقية، وصف الآلات، المؤثرات الصوتية، تعليمات الأداء مثل الهمس أو الصمت) يجب أن يكون **بالكامل داخل أقواس مربعة [ ... ] بالإنجليزية** مثل "[INTRO]" و "[Oud Solo]" و "[VERSE 1]" و "[PRE-CHORUS]" و "[CHORUS]" و "[Instrumental Break]" و "[BRIDGE]" و "[Fade Out]" و "[OUTRO]".
   - ممنوع وضع أي عنوان قسم أو توجيه موسيقي أو شرح أو اسم الأغنية خارج الأقواس المربعة [...]، ولا تستخدم الأقواس الدائرية (...) للتوجيهات؛ لأن محرك Suno يقرأ ويغنّي أي نص خارج [...].
   - ضع كل وسم/توجيه [...] كعنصر مستقل، وكل شطر غنائي كعنصر مستقل في المصفوفة، وضع عنصر سطر فارغ "" قبل كل قسم جديد.
   ${tashkeelRule ? `- ${tashkeelRule}` : ''}
3. title: عنوان معبر للأغنية بلغة الأغنية نفسها.
4. bpm: الرقم ${targetBpm}.
5. sunoNotes: نصيحة موجزة في جملة واحدة بلغة (${sunoNotesLanguage}) حول أفضل ضبط للأسلوب في Suno.${globalLanguageRule}${explosiveRapRule}${classicTarabRule}${epicSoundtrackRule}${rai90sRule}${moroccanShaabiRule}`;

  const MAX_STYLE_CHARS = 1000;
  const requestedMaxChars = Number(body.maxChars);
  const maxChars =
    Number.isFinite(requestedMaxChars) && requestedMaxChars > 0
      ? Math.max(500, Math.min(5000, Math.round(requestedMaxChars)))
      : 5000;
  const clientSystemInstruction =
    typeof body.systemInstruction === 'string'
      ? body.systemInstruction.trim().slice(0, 2000)
      : '';
  const mergedSystemInstruction = keepLyricsOnly
    ? [
        `أنت ملحن ومهندس برومبت احترافي لمنصة Suno AI. مهمتك توليد وصف اللحن والأسلوب الموسيقي (styleLine) فقط ليناسب كلمات الأغنية المقدّمة دون تعديلها.`,
        `الحد الأقصى الصارم لوصف اللحن والأسلوب (styleLine) هو ${MAX_STYLE_CHARS} حرف فقط (استهدف 700 إلى 950 حرفاً شاملاً ومكثفاً لـ Suno) بالإنجليزية بدون أسماء فنانين حقيقيين وبآلات مفردة فقط.`,
        `التزم بدقة ببنية JSON المطلوبة دون مقدمات أو شروحات خارج JSON.`,
      ].join('\n')
    : [
        `أنت كاتب أغاني ومهندس برومبت احترافي لمنصة Suno AI. التزم بدقة ببنية JSON المطلوبة دون مقدمات أو شروحات خارج JSON.`,
        `الحد الأقصى الصارم لوصف اللحن والأسلوب (styleLine) هو ${MAX_STYLE_CHARS} حرف فقط (استهدف 700 إلى 950 حرفاً شاملاً ومكثفاً لـ Suno)، والحد الأقصى لكلمات الأغنية (lyricsLines) هو ${maxChars} حرف.`,
        `اجعل styleLine بالإنجليزية بدون أسماء فنانين حقيقيين وبآلات مفردة فقط، واجعل كل وسم أو توجيه غير مغنّى داخل lyricsLines محصوراً في أقواس مربعة [...].`,
        clientSystemInstruction,
      ]
        .filter(Boolean)
        .join('\n');

  try {
    const generateConfig = {
      systemInstruction: mergedSystemInstruction,
      responseMimeType: 'application/json',
      responseSchema: keepLyricsOnly
        ? {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING },
              styleLine: {
                type: Type.STRING,
                description:
                  'Comprehensive yet concise English Suno Style of Music & melody blueprint (700 to 950 characters, STRICTLY max 1000 characters) tailored to the provided lyrics: genre, regional feel, mood, exact target BPM, key/maqam, harmony, singular English instrumentation, section progression (Intro to Outro), vocal direction, and mix texture. Never mention real artist names or exceed 1000 characters.',
              },
              bpm: { type: Type.INTEGER },
              sunoNotes: { type: Type.STRING },
            },
            required: ['title', 'styleLine', 'bpm', 'sunoNotes'],
          }
        : {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING },
              styleLine: {
                type: Type.STRING,
                description:
                  'Comprehensive yet concise English Suno Style of Music & melody blueprint (700 to 950 characters, STRICTLY max 1000 characters): genre, regional feel, mood, exact target BPM, key/maqam, harmony, singular English instrumentation, section progression (Intro to Outro), vocal direction, and mix texture. Never mention real artist names or exceed 1000 characters.',
              },
              bpm: { type: Type.INTEGER },
              lyricsLines: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: `Complete song lyrics lines (total combined text up to ${maxChars} characters) with all section tags and non-sung musical cues strictly wrapped in English square brackets [...].`,
              },
              sunoNotes: { type: Type.STRING },
            },
            required: ['title', 'styleLine', 'bpm', 'lyricsLines', 'sunoNotes'],
          },
    };

    const response = await runWithModelFallback([
      {
        model: 'gemini-4-hydrogen',
        run: () =>
          withTimeout(
            ai.models.generateContent({
              model: 'gemini-4-hydrogen',
              contents: prompt,
              config: {
                ...generateConfig,
                thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
              },
            }),
            90000
          ),
      },
      {
        model: 'gemini-3.1-flash-lite',
        run: () =>
          withTimeout(
            ai.models.generateContent({
              model: 'gemini-3.1-flash-lite',
              contents: prompt,
              config: generateConfig,
            }),
            60000
          ),
      },
    ]);

    const raw = (response.text || '').trim();
    const parsed = parseModelJson(raw) as {
      title?: string;
      styleLine?: string;
      bpm?: number;
      lyricsLines?: unknown[];
      lyrics?: string;
      sunoNotes?: string;
    };
    const extractedStyle =
      applyExtractedMelody && typeof melody?.sunoStyle === 'string' && melody.sunoStyle.trim().length >= 400
        ? melody.sunoStyle.trim()
        : '';
    const rawStyleLine =
      extractedStyle && (!parsed.styleLine || parsed.styleLine.trim().length < extractedStyle.length * 0.7)
        ? extractedStyle
        : parsed.styleLine || effectiveSunoHint;
    const syncedStyleLine = /\b\d{2,3}\s*BPM\b/i.test(rawStyleLine)
      ? rawStyleLine.replace(/\b\d{2,3}\s*BPM\b/gi, `${targetBpm} BPM`)
      : `${rawStyleLine}, ${targetBpm} BPM`;
    const styleLine = ensureMusicalTagsInStyle(syncedStyleLine, forcedStyleTokens, MAX_STYLE_CHARS);

    let formattedLyrics = '';
    if (keepLyricsOnly) {
      formattedLyrics = existingLyrics.slice(0, 5000);
    } else if (Array.isArray(parsed.lyricsLines)) {
      const normalizedLines: string[] = [];
      for (const entry of parsed.lyricsLines) {
        const line = typeof entry === 'string' ? normalizeSunoLyricLine(entry) : '';
        if (!line) {
          if (normalizedLines.length > 0 && normalizedLines[normalizedLines.length - 1] !== '') {
            normalizedLines.push('');
          }
          continue;
        }
        const isTag = /^\[[^\]]+\]$/.test(line);
        if (isTag && normalizedLines.length > 0 && normalizedLines[normalizedLines.length - 1] !== '') {
          normalizedLines.push('');
        }
        normalizedLines.push(line);
        if (isTag) {
          normalizedLines.push('');
        }
      }
      formattedLyrics = normalizedLines.join('\n').replace(/\n{3,}/g, '\n\n').trim();
    } else if (typeof parsed.lyrics === 'string') {
      formattedLyrics = parsed.lyrics
        .split('\n')
        .map((line) => normalizeSunoLyricLine(line))
        .join('\n')
        .replace(/\n{3,}/g, '\n\n')
        .trim();
    }

    if (!keepLyricsOnly && formattedLyrics.length > maxChars) {
      const sliced = formattedLyrics.slice(0, maxChars);
      const lastNewline = sliced.lastIndexOf('\n');
      formattedLyrics = (lastNewline > maxChars - 300 ? sliced.slice(0, lastNewline) : sliced).trim();
    }

    recordSongGeneration(styleDef.id);
    res.json({
      success: true,
      title: parsed.title || 'أغنية جديدة',
      styleLine,
      style: styleLine,
      bpm: targetBpm,
      lyrics: formattedLyrics,
      keptOriginalLyrics: keepLyricsOnly,
      sunoNotes: parsed.sunoNotes || '',
      styleId: styleDef.id,
      styleLabel: styleDef.label,
      songLanguage: songLangDef.id,
      languageLabel:
        songLangDef.id !== 'auto'
          ? rawUiLang === 'ar'
            ? songLangDef.labelAr
            : songLangDef.nativeName
          : styleDef.languageLabel,
      isLatin: keepLyricsOnly ? !/[\u0600-\u06FF]/.test(formattedLyrics) : isNonArabicOutput,
      mood,
      voice,
      length,
    });
  } catch (err) {
    const parsed = getApiErrorMessage(err);
    if (parsed.status === 429 && parsed.retryAfterSeconds) {
      console.warn(`[/api/generate 429] Rate-limited; retry after ${parsed.retryAfterSeconds}s`);
      res.setHeader('Retry-After', String(parsed.retryAfterSeconds));
    } else {
      console.error('[/api/generate error]', err);
    }
    res.status(parsed.status).json({
      success: false,
      error: parsed.message,
      ...(parsed.retryAfterSeconds ? { retryAfterSeconds: parsed.retryAfterSeconds } : {}),
    });
  }
}

app.post('/api/generate', handleGenerateLyrics);
app.post('/api/generate-arabic-lyrics', handleGenerateLyrics);

async function handleRewriteLyricsPreserveMeter(
  req: express.Request,
  res: express.Response
) {
  try {
    const body = req.body || {};
    const originalLyrics =
      typeof body.lyrics === 'string' ? body.lyrics.trim().slice(0, 5000) : '';

    if (originalLyrics.length < 4) {
      res.status(400).json({
        success: false,
        error: 'يرجى توفير كلمات الأغنية أولاً لإعادة صياغتها بنفس الوزن والمعنى.',
      });
      return;
    }

    const styleId = typeof body.styleId === 'string' ? body.styleId : STYLES_11[0].id;
    const styleDef = STYLES_11.find((s) => s.id === styleId) || STYLES_11[0];
    const requestedSongLangId =
      typeof body.songLanguage === 'string' ? body.songLanguage : 'auto';
    const songLangDef =
      SONG_LANGUAGES.find((item) => item.id === requestedSongLangId) || SONG_LANGUAGES[0];

    const requestedBpm = Number(body.bpm);
    const targetBpm = Number.isFinite(requestedBpm)
      ? Math.max(55, Math.min(180, Math.round(requestedBpm)))
      : styleDef.defaultBpm;

    const mood = typeof body.mood === 'string' ? body.mood.trim().slice(0, 40) : 'رومانسي';
    const useTashkeel = Boolean(body.useTashkeel);

    const rawUiLang =
      typeof body.uiLang === 'string' && ['ar', 'en', 'fr', 'es', 'de', 'tr'].includes(body.uiLang)
        ? body.uiLang
        : 'ar';
    const summaryLangMap: Record<string, string> = {
      ar: 'Arabic',
      en: 'English',
      fr: 'French',
      es: 'Spanish',
      de: 'German',
      tr: 'Turkish',
    };
    const summaryLanguage = summaryLangMap[rawUiLang] || 'Arabic';

    const hasArabicChars = /[\u0600-\u06FF]/.test(originalLyrics);
    const tashkeelRule =
      useTashkeel && hasArabicChars
        ? '- أضف تشكيلاً عربياً خفيفاً على الكلمات التي قد يلتبس نطقها لتحسين الأداء الصوتي في Suno.'
        : '- اكتب الكلمات بوضوح طبيعي دون مبالغة في التشكيل.';

    const languageContext =
      songLangDef.id !== 'auto'
        ? `${songLangDef.englishName} (${songLangDef.nativeName})`
        : hasArabicChars
        ? `نفس اللهجة أو اللغة العربية المستخدمة في النص الأصلي (${styleDef.languageLabel})`
        : `نفس اللغة الأصلية المستخدمة في النص الأصلي`;

    const prompt = `أنت شاعر غنائي محترف وخبير في علم العروض والإيقاع الموسيقي وتقطيع المقاطع الصوتية للغناء.

المطلوب: إعادة كتابة وتغيير كلمات الأغنية التالية بمفردات وصور شعرية جديدة ومختلفة، مع **الحفاظ الصارم التام على نفس الوزن الشعري والتقطيع الإيقاعي والمعنى والإحساس** بحيث يمكن غناؤها على نفس اللحن تماماً.

معطيات السياق:
- النمط الموسيقي: ${styleDef.description}
- سرعة الإيقاع: ${targetBpm} BPM
- المزاج العام: ${mood}
- اللغة/اللهجة المطلوبة: ${languageContext}

الكلمات الأصلية المراد تغيير صياغتها مع حفظ الوزن والمعنى:
"""
${originalLyrics}
"""

القواعد الصارمة التي يجب الالتزام بها 100%:
1. **الحفاظ التام على المعنى والإحساس**: احتفظ بنفس الرسالة والموضوع والمشاعر وتسلسل الأحداث في كل شطر وقسم، لكن استبدل الكلمات والجمل بمرادفات وصياغات شعرية جديدة ومبتكرة (ممنوع نسخ نفس الأشطر الأصلية كما هي؛ يجب تغيير الألفاظ بوضوح مع بقاء نفس المعنى).
2. **الحفاظ الصارم على الوزن الشعري والإيقاع (Meter & Syllables)**:
   - طابِق بدقة عدد المقاطع الصوتية والتفعيلات والوقفات الإيقاعية في كل شطر (فارق 0 إلى 1 مقطع صوتي كحد أقصى) ليطابق اللحن الأصلي وسرعة ${targetBpm} BPM حرفياً دون أي زيادة أو نقصان يخل بالغناء.
   - حافظ على نفس نظام القافية والإيقاع النهائي للأبيات، وحافظ على تكرار اللازمة وتناسقها في [CHORUS].
3. **الحفاظ التام على البنية ووسوم Suno**:
   - أبقِ نفس عدد الأقسام ونفس عدد الأشطر الغنائية في كل قسم.
   - أبقِ جميع وسوم Suno داخل الأقواس المربعة [...] (مثل [INTRO] و [VERSE 1] و [CHORUS] و [BRIDGE] و [OUTRO] وفواصل الآلات) كما هي تماماً في مواضعها دون حذف أو تعديل.
   - حافظ على نفس اللغة أو اللهجة الأصلية للنص بدقة بدون خلط.
   - ضع كل وسم [...] كعنصر مستقل، وكل شطر غنائي كعنصر مستقل في مصفوفة lyricsLines، وضع "" كسطر فارغ بين الأقسام.
   ${tashkeelRule}
4. **rewriteSummary**: جملة واحدة قصيرة بلغة (${summaryLanguage}) توضح كيف تم تجديد الكلمات مع الحفاظ على الوزن الشعري والقافية والمعنى.`;

    const rewriteConfig = {
      responseMimeType: 'application/json' as const,
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          lyricsLines: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description:
              'Rewritten song lyrics line by line preserving every [...] section tag in place, exact line count, poetic meter/syllable cadence, rhyme scheme, language/dialect, and original meaning with fresh wording.',
          },
          rewriteSummary: {
            type: Type.STRING,
            description: `One concise sentence in ${summaryLanguage} summarizing how wording was refreshed while preserving meter and meaning.`,
          },
        },
        required: ['lyricsLines', 'rewriteSummary'],
      },
    };

    const response = await runWithModelFallback([
      {
        model: 'gemini-4-hydrogen',
        run: () =>
          withTimeout(
            ai.models.generateContent({
              model: 'gemini-4-hydrogen',
              contents: prompt,
              config: {
                ...rewriteConfig,
                thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
              },
            }),
            90000
          ),
      },
      {
        model: 'gemini-3.1-flash-lite',
        run: () =>
          withTimeout(
            ai.models.generateContent({
              model: 'gemini-3.1-flash-lite',
              contents: prompt,
              config: rewriteConfig,
            }),
            60000
          ),
      },
    ]);

    const raw = (response.text || '').trim();
    const parsed = parseModelJson(raw) as {
      lyricsLines?: unknown[];
      lyrics?: string;
      rewriteSummary?: string;
    };

    let rewrittenLyrics = '';
    if (Array.isArray(parsed.lyricsLines)) {
      const normalizedLines: string[] = [];
      for (const entry of parsed.lyricsLines) {
        const line = typeof entry === 'string' ? normalizeSunoLyricLine(entry) : '';
        if (!line) {
          if (normalizedLines.length > 0 && normalizedLines[normalizedLines.length - 1] !== '') {
            normalizedLines.push('');
          }
          continue;
        }
        const isTag = /^\[[^\]]+\]$/.test(line);
        if (isTag && normalizedLines.length > 0 && normalizedLines[normalizedLines.length - 1] !== '') {
          normalizedLines.push('');
        }
        normalizedLines.push(line);
        if (isTag) {
          normalizedLines.push('');
        }
      }
      rewrittenLyrics = normalizedLines.join('\n').replace(/\n{3,}/g, '\n\n').trim();
    } else if (typeof parsed.lyrics === 'string') {
      rewrittenLyrics = parsed.lyrics
        .split('\n')
        .map((line) => normalizeSunoLyricLine(line))
        .join('\n')
        .replace(/\n{3,}/g, '\n\n')
        .trim();
    }

    if (!rewrittenLyrics) {
      throw new Error('لم يُعد النموذج كلمات بديلة صالحة. يرجى المحاولة مرة أخرى.');
    }

    if (rewrittenLyrics.length > 5000) {
      rewrittenLyrics = rewrittenLyrics.slice(0, 5000).trim();
    }

    res.json({
      success: true,
      lyrics: rewrittenLyrics,
      rewriteSummary:
        typeof parsed.rewriteSummary === 'string' ? parsed.rewriteSummary.trim() : '',
    });
  } catch (err) {
    const parsed = getApiErrorMessage(err);
    if (parsed.status === 429 && parsed.retryAfterSeconds) {
      console.warn(
        `[/api/rewrite-lyrics 429] Rate-limited; retry after ${parsed.retryAfterSeconds}s`
      );
      res.setHeader('Retry-After', String(parsed.retryAfterSeconds));
    } else {
      console.error('[/api/rewrite-lyrics error]', err);
    }
    res.status(parsed.status).json({
      success: false,
      error: parsed.message,
      ...(parsed.retryAfterSeconds ? { retryAfterSeconds: parsed.retryAfterSeconds } : {}),
    });
  }
}

app.post('/api/rewrite-lyrics', handleRewriteLyricsPreserveMeter);

app.post('/api/stats/visit', (req, res) => {
  const sessionId = typeof req.body?.sessionId === 'string' ? req.body.sessionId : undefined;
  recordVisit(sessionId);
  res.json({ success: true });
});

app.get('/api/admin/stats', (req, res) => {
  if (!verifyAdminPin(req)) {
    res.status(401).json({ success: false, error: 'رمز المسؤول غير صحيح.' });
    return;
  }
  res.json({ success: true, stats: getAdminStatsSnapshot() });
});

app.post('/api/admin/stats/reset', (req, res) => {
  if (!verifyAdminPin(req)) {
    res.status(401).json({ success: false, error: 'رمز المسؤول غير صحيح.' });
    return;
  }
  resetAdminStats();
  res.json({ success: true, stats: getAdminStatsSnapshot() });
});

app.use('/api', (_req, res) => {
  res.status(404).json({
    success: false,
    error: 'نقطة النهاية المطلوبة غير موجودة.',
  });
});

app.use(
  (
    err: unknown,
    req: express.Request,
    res: express.Response,
    next: express.NextFunction
  ) => {
    if (!req.path.startsWith('/api') && !req.originalUrl.startsWith('/api')) {
      next(err);
      return;
    }

    if (err instanceof multer.MulterError) {
      if (err.code === 'LIMIT_FILE_SIZE') {
        res.status(413).json({
          success: false,
          error: 'حجم الملف الصوتي يتجاوز الحد الأقصى المسموح به (30 ميجابايت).',
        });
        return;
      }
      res.status(400).json({
        success: false,
        error: `تعذر رفع الملف الصوتي: ${err.message}`,
      });
      return;
    }

    const errObj = err as { status?: number; type?: string; message?: string } | null;
    if (errObj?.type === 'entity.too.large' || errObj?.status === 413) {
      res.status(413).json({
        success: false,
        error: 'حجم الطلب يتجاوز الحد المسموح به.',
      });
      return;
    }

    if (err instanceof SyntaxError && errObj?.status === 400) {
      res.status(400).json({
        success: false,
        error: 'صيغة بيانات الطلب غير صالحة.',
      });
      return;
    }

    console.error('[Express /api error]', err);
    res.status(errObj?.status && errObj.status >= 400 ? errObj.status : 500).json({
      success: false,
      error: errObj?.message || 'حدث خطأ داخلي في الخادم.',
    });
  }
);

async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
