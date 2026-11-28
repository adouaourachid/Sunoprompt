import fs from 'fs';
import os from 'os';
import path from 'path';
import type express from 'express';

export interface DailyCounterBucket {
  date: string; // YYYY-MM-DD
  visits: number;
  generations: number;
  melodies: number;
  transcriptions: number;
}

export interface AdminStatsSnapshot {
  startedAt: string;
  lastActivityAt: string | null;
  totalVisits: number;
  uniqueSessions: number;
  totalGeneratedSongs: number;
  totalExtractedMelodies: number;
  totalTranscriptions: number;
  totalTranslations: number;
  styleCounts: Record<string, number>;
  daily: DailyCounterBucket[];
}

interface PersistedStatsFile extends AdminStatsSnapshot {
  recentSessionIds: string[];
}

const STATS_FILE_PATH = path.join(os.tmpdir(), 'qafiya_admin_stats_v1.json');
const MAX_DAILY_DAYS = 14;
const MAX_STORED_SESSIONS = 2000;

function getTodayKey(): string {
  return new Date().toISOString().slice(0, 10);
}

function createEmptyState(): PersistedStatsFile {
  return {
    startedAt: new Date().toISOString(),
    lastActivityAt: null,
    totalVisits: 0,
    uniqueSessions: 0,
    totalGeneratedSongs: 0,
    totalExtractedMelodies: 0,
    totalTranscriptions: 0,
    totalTranslations: 0,
    styleCounts: {},
    daily: [],
    recentSessionIds: [],
  };
}

function loadInitialState(): PersistedStatsFile {
  try {
    if (!fs.existsSync(STATS_FILE_PATH)) return createEmptyState();
    const raw = fs.readFileSync(STATS_FILE_PATH, 'utf8');
    const parsed = JSON.parse(raw) as Partial<PersistedStatsFile>;
    const base = createEmptyState();
    return {
      startedAt: typeof parsed.startedAt === 'string' ? parsed.startedAt : base.startedAt,
      lastActivityAt:
        typeof parsed.lastActivityAt === 'string' ? parsed.lastActivityAt : null,
      totalVisits: Number(parsed.totalVisits) || 0,
      uniqueSessions: Number(parsed.uniqueSessions) || 0,
      totalGeneratedSongs: Number(parsed.totalGeneratedSongs) || 0,
      totalExtractedMelodies: Number(parsed.totalExtractedMelodies) || 0,
      totalTranscriptions: Number(parsed.totalTranscriptions) || 0,
      totalTranslations: Number(parsed.totalTranslations) || 0,
      styleCounts:
        parsed.styleCounts && typeof parsed.styleCounts === 'object'
          ? { ...parsed.styleCounts }
          : {},
      daily: Array.isArray(parsed.daily) ? parsed.daily.slice(-MAX_DAILY_DAYS) : [],
      recentSessionIds: Array.isArray(parsed.recentSessionIds)
        ? parsed.recentSessionIds.slice(-MAX_STORED_SESSIONS)
        : [],
    };
  } catch {
    return createEmptyState();
  }
}

let statsState: PersistedStatsFile = loadInitialState();

function persistStatsAsync(): void {
  try {
    const payload = JSON.stringify(statsState);
    fs.promises.writeFile(STATS_FILE_PATH, payload, 'utf8').catch(() => undefined);
  } catch {
    // Keep operating cleanly in memory if filesystem is read-only
  }
}

function getOrCreateTodayBucket(): DailyCounterBucket {
  const today = getTodayKey();
  let bucket = statsState.daily.find((d) => d.date === today);
  if (!bucket) {
    bucket = {
      date: today,
      visits: 0,
      generations: 0,
      melodies: 0,
      transcriptions: 0,
    };
    statsState.daily.push(bucket);
    if (statsState.daily.length > MAX_DAILY_DAYS) {
      statsState.daily = statsState.daily.slice(-MAX_DAILY_DAYS);
    }
  }
  return bucket;
}

export function recordVisit(sessionId?: string): void {
  const bucket = getOrCreateTodayBucket();
  statsState.totalVisits += 1;
  bucket.visits += 1;

  const cleanSid = typeof sessionId === 'string' ? sessionId.trim().slice(0, 80) : '';
  if (cleanSid && !statsState.recentSessionIds.includes(cleanSid)) {
    statsState.uniqueSessions += 1;
    statsState.recentSessionIds.push(cleanSid);
    if (statsState.recentSessionIds.length > MAX_STORED_SESSIONS) {
      statsState.recentSessionIds = statsState.recentSessionIds.slice(-MAX_STORED_SESSIONS);
    }
  }

  statsState.lastActivityAt = new Date().toISOString();
  persistStatsAsync();
}

export function recordSongGeneration(styleId: string): void {
  const bucket = getOrCreateTodayBucket();
  statsState.totalGeneratedSongs += 1;
  bucket.generations += 1;
  if (styleId) {
    statsState.styleCounts[styleId] = (statsState.styleCounts[styleId] || 0) + 1;
  }
  statsState.lastActivityAt = new Date().toISOString();
  persistStatsAsync();
}

export function recordMelodyExtraction(): void {
  const bucket = getOrCreateTodayBucket();
  statsState.totalExtractedMelodies += 1;
  bucket.melodies += 1;
  statsState.lastActivityAt = new Date().toISOString();
  persistStatsAsync();
}

export function recordTranscription(): void {
  const bucket = getOrCreateTodayBucket();
  statsState.totalTranscriptions += 1;
  bucket.transcriptions += 1;
  statsState.lastActivityAt = new Date().toISOString();
  persistStatsAsync();
}

export function recordTranslation(): void {
  statsState.totalTranslations += 1;
  statsState.lastActivityAt = new Date().toISOString();
  persistStatsAsync();
}

export function getAdminStatsSnapshot(): AdminStatsSnapshot & {
  today: DailyCounterBucket;
} {
  const todayKey = getTodayKey();
  const todayBucket = statsState.daily.find((d) => d.date === todayKey) || {
    date: todayKey,
    visits: 0,
    generations: 0,
    melodies: 0,
    transcriptions: 0,
  };

  // Fill last 7 consecutive calendar days for a clean chart
  const last7Days: DailyCounterBucket[] = [];
  for (let offset = 6; offset >= 0; offset--) {
    const dt = new Date();
    dt.setUTCDate(dt.getUTCDate() - offset);
    const key = dt.toISOString().slice(0, 10);
    const found = statsState.daily.find((d) => d.date === key);
    last7Days.push(
      found || {
        date: key,
        visits: 0,
        generations: 0,
        melodies: 0,
        transcriptions: 0,
      }
    );
  }

  return {
    startedAt: statsState.startedAt,
    lastActivityAt: statsState.lastActivityAt,
    totalVisits: statsState.totalVisits,
    uniqueSessions: statsState.uniqueSessions,
    totalGeneratedSongs: statsState.totalGeneratedSongs,
    totalExtractedMelodies: statsState.totalExtractedMelodies,
    totalTranscriptions: statsState.totalTranscriptions,
    totalTranslations: statsState.totalTranslations,
    styleCounts: { ...statsState.styleCounts },
    daily: last7Days,
    today: todayBucket,
  };
}

export function resetAdminStats(): void {
  statsState = createEmptyState();
  persistStatsAsync();
}

export function getConfiguredAdminPin(): string {
  const envPin = typeof process.env.ADMIN_PIN === 'string' ? process.env.ADMIN_PIN.trim() : '';
  return envPin || '2025';
}

export function verifyAdminPin(req: express.Request): boolean {
  const headerPin =
    typeof req.headers['x-admin-pin'] === 'string' ? req.headers['x-admin-pin'].trim() : '';
  const bodyPin =
    req.body && typeof req.body.pin === 'string' ? req.body.pin.trim() : '';
  const provided = headerPin || bodyPin;
  return Boolean(provided) && provided === getConfiguredAdminPin();
}
