import React, { useCallback, useEffect, useState } from 'react';
import {
  BarChart3,
  Download,
  Lock,
  LogOut,
  Music2,
  RefreshCw,
  RotateCcw,
  ShieldCheck,
  Users,
  AudioWaveform,
  FileText,
  AlertCircle,
} from 'lucide-react';
import { STYLES_11 } from '../types.ts';

interface DailyBucket {
  date: string;
  visits: number;
  generations: number;
  melodies: number;
  transcriptions: number;
}

interface AdminStatsData {
  startedAt: string;
  lastActivityAt: string | null;
  totalVisits: number;
  uniqueSessions: number;
  totalGeneratedSongs: number;
  totalExtractedMelodies: number;
  totalTranscriptions: number;
  totalTranslations: number;
  styleCounts: Record<string, number>;
  daily: DailyBucket[];
  today: DailyBucket;
}

interface AdminCounterViewProps {
  localHistoryCount: number;
  localFavoritesCount: number;
}

const SESSION_PIN_KEY = 'qafiya_admin_pin_session_v1';

function formatShortDate(isoDate: string): string {
  try {
    const [, month, day] = isoDate.split('-');
    return `${day}/${month}`;
  } catch {
    return isoDate;
  }
}

function formatDateTime(iso: string | null): string {
  if (!iso) return 'لا يوجد نشاط بعد';
  try {
    return new Intl.DateTimeFormat('ar-EG', {
      dateStyle: 'medium',
      timeStyle: 'short',
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

export const AdminCounterView: React.FC<AdminCounterViewProps> = ({
  localHistoryCount,
  localFavoritesCount,
}) => {
  const [pinInput, setPinInput] = useState('');
  const [activePin, setActivePin] = useState<string>(() => {
    try {
      return sessionStorage.getItem(SESSION_PIN_KEY) || '';
    } catch {
      return '';
    }
  });
  const [stats, setStats] = useState<AdminStatsData | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const [isResetting, setIsResetting] = useState(false);

  const fetchStats = useCallback(async (pinToUse: string) => {
    if (!pinToUse) return;
    setIsLoading(true);
    setError(null);
    try {
      const response = await fetch('/api/admin/stats', {
        method: 'GET',
        headers: {
          Accept: 'application/json',
          'x-admin-pin': pinToUse,
        },
      });
      const data = (await response.json()) as {
        success?: boolean;
        stats?: AdminStatsData;
        error?: string;
      };
      if (!response.ok || !data.stats) {
        if (response.status === 401) {
          try {
            sessionStorage.removeItem(SESSION_PIN_KEY);
          } catch {
            // Ignore
          }
          setActivePin('');
          setStats(null);
        }
        throw new Error(data.error || 'رمز المسؤول غير صحيح.');
      }
      setStats(data.stats);
      setActivePin(pinToUse);
      try {
        sessionStorage.setItem(SESSION_PIN_KEY, pinToUse);
      } catch {
        // Ignore
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'تعذر تحميل إحصائيات المسؤول.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (activePin && !stats) {
      void fetchStats(activePin);
    }
  }, [activePin, stats, fetchStats]);

  const handleUnlock = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = pinInput.trim();
    if (!cleaned) {
      setError('يرجى إدخال رمز المسؤول.');
      return;
    }
    void fetchStats(cleaned);
  };

  const handleLock = () => {
    try {
      sessionStorage.removeItem(SESSION_PIN_KEY);
    } catch {
      // Ignore
    }
    setActivePin('');
    setPinInput('');
    setStats(null);
    setConfirmReset(false);
    setError(null);
  };

  const handleResetStats = async () => {
    if (!activePin) return;
    setIsResetting(true);
    setError(null);
    try {
      const response = await fetch('/api/admin/stats/reset', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
          'x-admin-pin': activePin,
        },
      });
      const data = (await response.json()) as {
        success?: boolean;
        stats?: AdminStatsData;
        error?: string;
      };
      if (!response.ok || !data.stats) {
        throw new Error(data.error || 'تعذر تصفير العدادات.');
      }
      setStats(data.stats);
      setConfirmReset(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'حدث خطأ أثناء تصفير العدادات.');
    } finally {
      setIsResetting(false);
    }
  };

  const handleExportReport = () => {
    if (!stats) return;
    const blob = new Blob([JSON.stringify(stats, null, 2)], {
      type: 'application/json;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `qafiya_admin_stats_${new Date().toISOString().slice(0, 10)}.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  if (!stats) {
    return (
      <div className="max-w-md mx-auto py-8">
        <section className="bg-[#13161B] border border-[#22262E] rounded-xl p-6 space-y-5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-[#E89B3C]/12 border border-[#E89B3C]/40 flex items-center justify-center text-[#E89B3C] shrink-0">
              <Lock className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-[#F4F4F5]">عداد المسؤول</h1>
              <p className="text-xs text-[#9CA3AF]">
                لوحة خاصة لمتابعة الزيارات وعدد الأغاني والألحان المستخرجة
              </p>
            </div>
          </div>

          <form onSubmit={handleUnlock} className="space-y-4">
            <div className="space-y-1.5">
              <label htmlFor="admin-pin-input" className="block text-xs font-medium text-[#9CA3AF]">
                رمز المسؤول (PIN)
              </label>
              <input
                id="admin-pin-input"
                type="password"
                autoComplete="current-password"
                dir="ltr"
                value={pinInput}
                onChange={(e) => setPinInput(e.target.value)}
                placeholder="••••"
                className="w-full rounded-lg bg-[#0F1216] border border-[#22262E] px-3.5 py-2.5 text-sm font-mono text-[#F4F4F5] placeholder:text-[#6B7280] focus:outline-none focus:border-[#E89B3C]"
              />
              <p className="text-[11px] text-[#6B7280]">
                الرمز الافتراضي للتجربة: <span className="font-mono text-[#9CA3AF]">2025</span> (يمكن تغييره عبر متغير البيئة <span className="font-mono text-[#9CA3AF]">ADMIN_PIN</span>).
              </p>
            </div>

            {error && (
              <div className="flex items-start gap-2 text-xs text-[#FCA5A5] bg-[#7F1D1D]/25 border border-[#EF4444]/30 rounded-lg p-3">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-[#EF4444]" />
                <span>{error}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-2.5 px-4 rounded-lg bg-[#E89B3C] text-[#0B0D10] font-bold text-sm hover:bg-[#F0A84E] disabled:opacity-60 transition-colors cursor-pointer"
            >
              {isLoading ? 'جاري التحقق...' : 'دخول إلى عداد المسؤول'}
            </button>
          </form>
        </section>
      </div>
    );
  }

  const rankedStyles = Object.entries(stats.styleCounts)
    .map(([id, count]) => {
      const def = STYLES_11.find((s) => s.id === id);
      return {
        id,
        label: def ? def.label : id,
        count,
      };
    })
    .sort((a, b) => b.count - a.count);

  const totalStyleHits = rankedStyles.reduce((acc, s) => acc + s.count, 0) || 1;
  const maxDailyActivity = Math.max(
    1,
    ...stats.daily.map((d) => d.visits + d.generations + d.melodies)
  );

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-[#E89B3C]" />
            <h1 className="text-2xl font-bold tracking-tight text-[#F4F4F5]">
              عداد المسؤول — إحصائيات قافية
            </h1>
          </div>
          <p className="text-xs text-[#9CA3AF] tabular-nums">
            بداية العد: {formatDateTime(stats.startedAt)} · آخر نشاط: {formatDateTime(stats.lastActivityAt)}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => void fetchStats(activePin)}
            disabled={isLoading}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#13161B] border border-[#22262E] text-xs font-medium text-[#F4F4F5] hover:border-[#E89B3C]/60 disabled:opacity-50 transition-colors whitespace-nowrap cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 text-[#E89B3C] ${isLoading ? 'animate-spin' : ''}`} />
            <span>تحديث</span>
          </button>

          <button
            type="button"
            onClick={handleExportReport}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#13161B] border border-[#22262E] text-xs font-medium text-[#D1D5DB] hover:border-[#E89B3C]/60 transition-colors whitespace-nowrap cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>تصدير JSON</span>
          </button>

          {!confirmReset ? (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#13161B] border border-[#22262E] text-xs font-medium text-[#FCA5A5] hover:border-[#EF4444]/60 transition-colors whitespace-nowrap cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>تصفير العداد</span>
            </button>
          ) : (
            <div className="inline-flex items-center gap-1.5 bg-[#7F1D1D]/30 border border-[#EF4444]/50 rounded-lg px-2.5 py-1.5">
              <span className="text-xs text-[#FCA5A5]">تأكيد التصفير؟</span>
              <button
                type="button"
                disabled={isResetting}
                onClick={() => void handleResetStats()}
                className="px-2 py-1 rounded bg-[#EF4444] text-white text-[11px] font-bold hover:bg-[#DC2626] cursor-pointer"
              >
                {isResetting ? '...' : 'نعم'}
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="px-2 py-1 rounded bg-[#1A1E26] text-[#D1D5DB] text-[11px] hover:text-white cursor-pointer"
              >
                إلغاء
              </button>
            </div>
          )}

          <button
            type="button"
            onClick={handleLock}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#1A1E26] border border-[#2A303C] text-xs font-medium text-[#9CA3AF] hover:text-[#F4F4F5] transition-colors whitespace-nowrap cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>قفل</span>
          </button>
        </div>
      </div>

      {error && (
        <div className="flex items-start gap-2 text-xs text-[#FCA5A5] bg-[#7F1D1D]/25 border border-[#EF4444]/30 rounded-lg p-3">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-[#EF4444]" />
          <span>{error}</span>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-[#13161B] border border-[#22262E] rounded-xl p-5 space-y-2">
          <div className="flex items-center justify-between text-[#9CA3AF]">
            <span className="text-xs font-medium">إجمالي الزيارات</span>
            <Users className="w-4 h-4 text-[#E89B3C]" />
          </div>
          <p className="text-3xl font-bold text-[#F4F4F5] font-mono tabular-nums">
            {stats.totalVisits.toLocaleString('en-US')}
          </p>
          <p className="text-xs text-[#9CA3AF] tabular-nums">
            اليوم: <span className="text-[#E89B3C] font-semibold">{stats.today.visits}</span> · جلسات فريدة: {stats.uniqueSessions}
          </p>
        </div>

        <div className="bg-[#13161B] border border-[#22262E] rounded-xl p-5 space-y-2">
          <div className="flex items-center justify-between text-[#9CA3AF]">
            <span className="text-xs font-medium">الأغاني المُولَّدة</span>
            <Music2 className="w-4 h-4 text-[#E89B3C]" />
          </div>
          <p className="text-3xl font-bold text-[#F4F4F5] font-mono tabular-nums">
            {stats.totalGeneratedSongs.toLocaleString('en-US')}
          </p>
          <p className="text-xs text-[#9CA3AF] tabular-nums">
            اليوم: <span className="text-[#E89B3C] font-semibold">{stats.today.generations}</span> · أرشيفك المحلي: {localHistoryCount}
          </p>
        </div>

        <div className="bg-[#13161B] border border-[#22262E] rounded-xl p-5 space-y-2">
          <div className="flex items-center justify-between text-[#9CA3AF]">
            <span className="text-xs font-medium">الألحان المستخرجة</span>
            <AudioWaveform className="w-4 h-4 text-[#E89B3C]" />
          </div>
          <p className="text-3xl font-bold text-[#F4F4F5] font-mono tabular-nums">
            {stats.totalExtractedMelodies.toLocaleString('en-US')}
          </p>
          <p className="text-xs text-[#9CA3AF] tabular-nums">
            اليوم: <span className="text-[#E89B3C] font-semibold">{stats.today.melodies}</span> · المفضلة محلياً: {localFavoritesCount}
          </p>
        </div>

        <div className="bg-[#13161B] border border-[#22262E] rounded-xl p-5 space-y-2">
          <div className="flex items-center justify-between text-[#9CA3AF]">
            <span className="text-xs font-medium">تفريغ الصوت والترجمة</span>
            <FileText className="w-4 h-4 text-[#E89B3C]" />
          </div>
          <p className="text-3xl font-bold text-[#F4F4F5] font-mono tabular-nums">
            {(stats.totalTranscriptions + stats.totalTranslations).toLocaleString('en-US')}
          </p>
          <p className="text-xs text-[#9CA3AF] tabular-nums">
            تفريغ: {stats.totalTranscriptions} · ترجمة: {stats.totalTranslations}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <section className="lg:col-span-7 bg-[#13161B] border border-[#22262E] rounded-xl p-5 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-[#E89B3C]" />
              <h2 className="text-base font-semibold text-[#F4F4F5]">
                النشاط اليومي (آخر 7 أيام)
              </h2>
            </div>
            <span className="text-[11px] text-[#9CA3AF]">
              زيارات · توليد أغاني · استخراج ألحان
            </span>
          </div>

          <div className="space-y-3">
            {stats.daily.map((day) => {
              const totalDay = day.visits + day.generations + day.melodies;
              const pct = Math.max(4, Math.round((totalDay / maxDailyActivity) * 100));
              return (
                <div key={day.date} className="space-y-1">
                  <div className="flex items-center justify-between text-xs tabular-nums">
                    <span className="font-mono text-[#D1D5DB]" dir="ltr">
                      {formatShortDate(day.date)}
                    </span>
                    <span className="text-[#9CA3AF]">
                      {day.visits} زيارة · {day.generations} أغنية · {day.melodies} لحن
                    </span>
                  </div>
                  <div className="h-2 w-full rounded-full bg-[#0F1216] overflow-hidden border border-[#1E232B]">
                    <div
                      className="h-full bg-[#E89B3C] rounded-full transition-all"
                      style={{ width: `${totalDay === 0 ? 0 : pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        <section className="lg:col-span-5 bg-[#13161B] border border-[#22262E] rounded-xl p-5 space-y-4">
          <div>
            <h2 className="text-base font-semibold text-[#F4F4F5]">
              الأنماط الموسيقية الأكثر طلباً
            </h2>
            <p className="text-xs text-[#9CA3AF] mt-0.5">
              توزيع الأغاني المُولَّدة حسب النمط المختار
            </p>
          </div>

          {rankedStyles.length === 0 ? (
            <p className="text-xs text-[#9CA3AF] text-center py-8 bg-[#0F1216] border border-[#22262E] rounded-lg">
              لم يتم تسجيل أي عمليات توليد أغاني بعد.
            </p>
          ) : (
            <div className="space-y-3 max-h-72 overflow-y-auto pl-1">
              {rankedStyles.map((item) => {
                const share = Math.round((item.count / totalStyleHits) * 100);
                return (
                  <div key={item.id} className="space-y-1">
                    <div className="flex items-center justify-between gap-2 text-xs tabular-nums">
                      <span className="text-[#E5E7EB] font-medium truncate">
                        {item.label}
                      </span>
                      <span className="font-mono text-[#E89B3C] shrink-0" dir="ltr">
                        {item.count} ({share}%)
                      </span>
                    </div>
                    <div className="h-1.5 w-full rounded-full bg-[#0F1216] overflow-hidden">
                      <div
                        className="h-full bg-[#E89B3C]/85 rounded-full"
                        style={{ width: `${Math.max(4, share)}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </div>
  );
};
