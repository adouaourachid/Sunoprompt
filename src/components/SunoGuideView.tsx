import React, { useState } from 'react';
import { Copy, Check } from 'lucide-react';
import { STYLES_11 } from '../types.ts';

export const SunoGuideView: React.FC = () => {
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const copyText = async (text: string, id: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 1400);
    } catch {
      // Ignore clipboard failures
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <section className="bg-[#13161B] border border-[#22262E] rounded-xl p-6 space-y-4">
        <h2 className="text-xl font-bold text-[#F4F4F5]">
          دليل هندسة برومبت Suno للأنماط الـ {STYLES_11.length}
        </h2>
        <p className="text-sm text-[#9CA3AF] leading-relaxed">
          للحصول على أفضل جودة غناء وتوزيع موسيقي من منصة Suno.com، يلتزم المولّد بالقواعد التالية مع إبداع حر كامل دون أمثلة مسبقة:
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
          <div className="bg-[#0F1216] border border-[#22262E] rounded-lg p-4 space-y-1.5">
            <h3 className="text-sm font-semibold text-[#F4F4F5]">
              1. معادلة 5 إلى 7 عناصر في Style
            </h3>
            <p className="text-xs text-[#9CA3AF] leading-relaxed">
              اجمع العناصر مفصولة بفواصل بالترتيب: النوع الموسيقي + المزاج + الآلات بصيغة المفرد + نوع الصوت + سرعة BPM + الملمس الصوتي.
            </p>
          </div>

          <div className="bg-[#0F1216] border border-[#22262E] rounded-lg p-4 space-y-1.5">
            <h3 className="text-sm font-semibold text-[#F4F4F5]">
              2. ممنوع أسماء الفنانين وعبارات الدعاية
            </h3>
            <p className="text-xs text-[#9CA3AF] leading-relaxed">
              لا تكتب أسماء مطربين حقيقيين أو كلمات مثل High Quality وRadio-Ready لأن محرك Suno يرفضها أو يتجاهلها.
            </p>
          </div>

          <div className="bg-[#0F1216] border border-[#22262E] rounded-lg p-4 space-y-1.5">
            <h3 className="text-sm font-semibold text-[#F4F4F5]">
              3. صيغة المفرد للآلات الموسيقية
            </h3>
            <p className="text-xs text-[#9CA3AF] leading-relaxed">
              استخدم <span className="font-mono text-[#F4F4F5]">oud, darbuka, guitar, qanun</span> بصيغة المفرد بدلاً من الجمع لتحكم أدق في التوزيع.
            </p>
          </div>

          <div className="bg-[#0F1216] border border-[#22262E] rounded-lg p-4 space-y-1.5">
            <h3 className="text-sm font-semibold text-[#F4F4F5]">
              4. اللغات العالمية والتشكيل وتعديل BPM
            </h3>
            <p className="text-xs text-[#9CA3AF] leading-relaxed">
              يمكنك التوليد بـ 12 لغة عالمية أو بالأنماط اللاتينية مباشرة، وللعربية يمكنك تفعيل التشكيل أو تعديل BPM بدقة من 55 إلى 180.
            </p>
          </div>
        </div>
      </section>

      <section className="bg-[#13161B] border border-[#22262E] rounded-xl p-6 space-y-4">
        <h3 className="text-base font-semibold text-[#F4F4F5]">
          الأنماط الـ {STYLES_11.length} المتوفرة وقوالب Suno الجاهزة
        </h3>
        <div className="divide-y divide-[#22262E]">
          {STYLES_11.map((style, index) => (
            <div
              key={style.id}
              className="py-3.5 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
            >
              <div className="space-y-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2 text-sm font-semibold text-[#F4F4F5]">
                  <span className="font-mono text-xs text-[#E89B3C] tabular-nums">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <span>{style.label}</span>
                  <span className="text-xs font-normal text-[#9CA3AF]">
                    · {style.languageLabel}
                  </span>
                  <span className="text-xs font-normal text-[#9CA3AF] font-mono tabular-nums" dir="ltr">
                    · {style.defaultBpm} BPM
                  </span>
                </div>
                <p dir="ltr" className="font-mono text-xs text-[#9CA3AF] break-words">
                  {style.sunoHint}
                </p>
              </div>
              <button
                type="button"
                onClick={() => copyText(style.sunoHint, style.id)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0F1216] border border-[#22262E] text-xs font-medium text-[#D1D5DB] hover:border-[#E89B3C] whitespace-nowrap shrink-0 cursor-pointer self-start sm:self-center"
              >
                {copiedId === style.id ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-[#22C55E]" />
                    <span>تم النسخ</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>نسخ</span>
                  </>
                )}
              </button>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
