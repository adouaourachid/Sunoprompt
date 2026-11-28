import React, { useEffect, useState } from 'react';
import {
  Shuffle,
  Copy,
  Check,
  Heart,
  Download,
  Trash2,
  RotateCcw,
  ArrowUpLeft,
  ArrowRight,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import {
  RAI_90S_DATA,
  SavedRaiPrompt,
  exportRai90sPromptsTxt,
  generateRandomRai90sPrompt,
  loadSavedRai90sPrompts,
  saveSavedRai90sPrompts,
  toggleRai90sKeyword,
} from '../utils/rai90sData.ts';

interface Rai90sGeneratorViewProps {
  promptText: string;
  onPromptTextChange: (val: string) => void;
  onUseInStudio: (promptText: string) => void;
  onBackToStudio: () => void;
}

export const Rai90sGeneratorView: React.FC<Rai90sGeneratorViewProps> = ({
  promptText,
  onPromptTextChange,
  onUseInStudio,
  onBackToStudio,
}) => {
  const [copiedField, setCopiedField] = useState<'main' | 'template' | string | null>(null);
  const [savedPrompts, setSavedPrompts] = useState<SavedRaiPrompt[]>(loadSavedRai90sPrompts);
  const [isKeywordsOpen, setIsKeywordsOpen] = useState(false);
  const [isTemplateOpen, setIsTemplateOpen] = useState(false);
  const [isFavoritesOpen, setIsFavoritesOpen] = useState(false);

  useEffect(() => {
    saveSavedRai90sPrompts(savedPrompts);
  }, [savedPrompts]);

  const handleRandomGenerate = () => {
    onPromptTextChange(generateRandomRai90sPrompt());
  };

  const handleToggleKeyword = (keyword: string) => {
    onPromptTextChange(toggleRai90sKeyword(promptText, keyword));
  };

  const handleCopy = async (text: string, id: string) => {
    if (!text.trim()) return;
    try {
      await navigator.clipboard.writeText(text);
      setCopiedField(id);
      setTimeout(() => setCopiedField(null), 1500);
    } catch {
      // Ignore clipboard failures
    }
  };

  const isCurrentSaved = savedPrompts.some(
    (item) => item.text.trim().toLowerCase() === promptText.trim().toLowerCase()
  );

  const handleToggleSavePrompt = () => {
    const clean = promptText.trim();
    if (!clean) return;
    if (isCurrentSaved) {
      setSavedPrompts((prev) =>
        prev.filter((item) => item.text.trim().toLowerCase() !== clean.toLowerCase())
      );
    } else {
      setSavedPrompts((prev) => [
        {
          id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          text: clean,
          createdAt: Date.now(),
        },
        ...prev,
      ]);
    }
  };

  const handleExportTxt = () => {
    exportRai90sPromptsTxt(promptText, savedPrompts);
  };

  const activeTokens = new Set(
    promptText
      .split(',')
      .map((p) => p.trim().toLowerCase())
      .filter(Boolean)
  );

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <div className="space-y-2">
        <button
          type="button"
          onClick={onBackToStudio}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[#E89B3C] hover:underline cursor-pointer"
        >
          <ArrowRight className="w-3.5 h-3.5" />
          <span>العودة إلى الاستوديو · راي جزائري</span>
        </button>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#F4F4F5] [text-wrap:balance]">
          مولّد برومبتات راي التسعينيات (90s Raï)
        </h1>
        <p className="text-sm text-[#9CA3AF] max-w-2xl">
          فرع مخصص تحت «راي جزائري» لتوليد برومبتات أصلية لراي التسعينيات جاهزة للصق في Suno أو Udio، أو تركيبها من الكلمات المفتاحية وحفظ المفضل منها.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 space-y-5">
          <section className="bg-[#13161B] border border-[#22262E] rounded-xl p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-base font-semibold text-[#F4F4F5]">
                توليد وتعديل البرومبت
              </h2>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleRandomGenerate}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#E89B3C] text-[#0B0D10] text-xs font-bold hover:bg-[#F0A84E] transition-colors whitespace-nowrap cursor-pointer"
                >
                  <Shuffle className="w-3.5 h-3.5" />
                  <span>توليد عشوائي</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleCopy(promptText, 'main')}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#0F1216] border border-[#22262E] text-xs font-medium text-[#F4F4F5] hover:border-[#E89B3C]/60 transition-colors whitespace-nowrap cursor-pointer"
                >
                  {copiedField === 'main' ? (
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
                <button
                  type="button"
                  onClick={handleToggleSavePrompt}
                  aria-pressed={isCurrentSaved}
                  className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                    isCurrentSaved
                      ? 'bg-[#E89B3C]/15 border-[#E89B3C] text-[#E89B3C]'
                      : 'bg-[#0F1216] border-[#22262E] text-[#D1D5DB] hover:border-[#E89B3C]/60'
                  }`}
                >
                  <Heart
                    className={`w-3.5 h-3.5 ${isCurrentSaved ? 'fill-current' : ''}`}
                  />
                  <span>{isCurrentSaved ? 'في المفضلة' : 'حفظ بالمفضلة'}</span>
                </button>
              </div>
            </div>

            <textarea
              dir="ltr"
              rows={3}
              maxLength={1000}
              value={promptText}
              onChange={(e) => onPromptTextChange(e.target.value.slice(0, 1000))}
              placeholder='اضغط "توليد عشوائي" أو اختر كلمات مفتاحية بالأسفل...'
              className="w-full rounded-lg bg-[#0F1216] border border-[#22262E] px-4 py-3 font-mono text-sm text-[#F4F4F5] placeholder:text-[#6B7280] focus:outline-none focus:border-[#E89B3C] leading-relaxed resize-y"
            />

            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => onPromptTextChange(RAI_90S_DATA.base)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0F1216] border border-[#22262E] text-xs text-[#9CA3AF] hover:text-[#F4F4F5] hover:border-[#374151] transition-colors whitespace-nowrap cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>إعادة للأساس</span>
                </button>
                <button
                  type="button"
                  onClick={handleExportTxt}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0F1216] border border-[#22262E] text-xs text-[#D1D5DB] hover:border-[#E89B3C]/60 transition-colors whitespace-nowrap cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>تصدير .txt</span>
                </button>
              </div>

              <button
                type="button"
                onClick={() => onUseInStudio(promptText.trim() || RAI_90S_DATA.base)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#1A1E26] border border-[#E89B3C]/60 text-xs font-semibold text-[#E89B3C] hover:bg-[#E89B3C] hover:text-[#0B0D10] transition-colors whitespace-nowrap cursor-pointer"
              >
                <span>توليد كلمات راي بهذا البرومبت</span>
                <ArrowUpLeft className="w-3.5 h-3.5" />
              </button>
            </div>
          </section>

          <section className="bg-[#13161B] border border-[#22262E] rounded-xl p-4 sm:p-5 space-y-3">
            <button
              type="button"
              onClick={() => setIsKeywordsOpen((prev) => !prev)}
              aria-expanded={isKeywordsOpen}
              className="w-full flex items-center justify-between gap-3 text-start cursor-pointer group"
            >
              <div>
                <h2 className="text-sm sm:text-base font-semibold text-[#F4F4F5] group-hover:text-[#E89B3C] transition-colors">
                  كلمات مفتاحية (اضغط للإضافة أو الإزالة)
                </h2>
                <p className="text-xs text-[#9CA3AF] mt-0.5">
                  انقر لفتح قائمة الكلمات المفتاحية وإضافتها مباشرة إلى البرومبت.
                </p>
              </div>
              {isKeywordsOpen ? (
                <ChevronUp className="w-4 h-4 text-[#E89B3C] shrink-0" />
              ) : (
                <ChevronDown className="w-4 h-4 text-[#9CA3AF] group-hover:text-[#F4F4F5] shrink-0" />
              )}
            </button>

            {isKeywordsOpen && (
              <div className="space-y-4 pt-3 border-t border-[#22262E]">
                {RAI_90S_DATA.categories.map((cat) => (
                  <div key={cat.id} className="space-y-2">
                    <span className="block text-xs font-medium text-[#9CA3AF]">
                      {cat.label}
                    </span>
                    <div className="flex flex-wrap gap-2" dir="ltr">
                      {cat.items.map((kw) => {
                        const isActive = activeTokens.has(kw.toLowerCase());
                        return (
                          <button
                            key={kw}
                            type="button"
                            onClick={() => handleToggleKeyword(kw)}
                            className={`px-3 py-1.5 rounded-lg text-xs font-mono border transition-colors whitespace-nowrap cursor-pointer ${
                              isActive
                                ? 'bg-[#E89B3C] text-[#0B0D10] border-[#E89B3C] font-semibold'
                                : 'bg-[#0F1216] text-[#D1D5DB] border-[#22262E] hover:border-[#E89B3C]/60 hover:text-[#F4F4F5]'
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
            )}
          </section>
        </div>

        <div className="lg:col-span-5 space-y-4">
          <section className="bg-[#13161B] border border-[#22262E] rounded-xl p-4 sm:p-5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => setIsTemplateOpen((prev) => !prev)}
                aria-expanded={isTemplateOpen}
                className="flex items-center gap-2 text-start flex-1 cursor-pointer group"
              >
                <h2 className="text-sm sm:text-base font-semibold text-[#F4F4F5] group-hover:text-[#E89B3C] transition-colors">
                  القالب الأساسي
                </h2>
                {isTemplateOpen ? (
                  <ChevronUp className="w-4 h-4 text-[#E89B3C] shrink-0" />
                ) : (
                  <ChevronDown className="w-4 h-4 text-[#9CA3AF] group-hover:text-[#F4F4F5] shrink-0" />
                )}
              </button>
              <button
                type="button"
                onClick={() => handleCopy(RAI_90S_DATA.template, 'template')}
                className="inline-flex items-center gap-1 text-xs text-[#E89B3C] hover:text-[#F0A84E] whitespace-nowrap cursor-pointer shrink-0"
              >
                {copiedField === 'template' ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-[#22C55E]" />
                    <span>تم النسخ</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>نسخ القالب</span>
                  </>
                )}
              </button>
            </div>
            {isTemplateOpen && (
              <div className="space-y-3 pt-2 border-t border-[#22262E]">
                <p
                  dir="ltr"
                  className="font-mono text-xs text-[#D1D5DB] bg-[#0F1216] border border-[#22262E] rounded-lg p-3.5 leading-relaxed"
                >
                  {RAI_90S_DATA.template}
                </p>
                <p className="text-xs text-[#9CA3AF] leading-relaxed">
                  ملاحظة لمستخدمي Suno: يُفضّل عند اللصق في Suno استبدال أسماء الفنانين بوصف الأسلوب والآلات (مثل bendir, accordion, warm analog tape) لتجنب رفض البرومبت.
                </p>
              </div>
            )}
          </section>

          <section className="bg-[#13161B] border border-[#22262E] rounded-xl p-4 sm:p-5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => setIsFavoritesOpen((prev) => !prev)}
                aria-expanded={isFavoritesOpen}
                className="flex items-center gap-2 text-start flex-1 cursor-pointer group"
              >
                <h2 className="text-sm sm:text-base font-semibold text-[#F4F4F5] group-hover:text-[#E89B3C] transition-colors tabular-nums">
                  البرومبتات المفضلة ({savedPrompts.length})
                </h2>
                {isFavoritesOpen ? (
                  <ChevronUp className="w-4 h-4 text-[#E89B3C] shrink-0" />
                ) : (
                  <ChevronDown className="w-4 h-4 text-[#9CA3AF] group-hover:text-[#F4F4F5] shrink-0" />
                )}
              </button>
              {savedPrompts.length > 0 && (
                <button
                  type="button"
                  onClick={handleExportTxt}
                  className="text-xs text-[#E89B3C] hover:underline whitespace-nowrap cursor-pointer shrink-0"
                >
                  تصدير الكل (.txt)
                </button>
              )}
            </div>

            {isFavoritesOpen && (
              <div className="pt-2 border-t border-[#22262E]">
                {savedPrompts.length === 0 ? (
                  <p className="text-xs text-[#9CA3AF] leading-relaxed py-4 text-center bg-[#0F1216] border border-[#22262E] rounded-lg px-4">
                    لم تحفظ أي برومبت بعد. اضغط على زر «حفظ بالمفضلة» للاحتفاظ بأفضل تركيبات راي التسعينيات هنا.
                  </p>
                ) : (
                  <div className="space-y-2.5 max-h-[360px] overflow-y-auto">
                    {savedPrompts.map((item) => (
                      <div
                        key={item.id}
                        className="bg-[#0F1216] border border-[#22262E] rounded-lg p-3 space-y-2.5"
                      >
                        <p
                          dir="ltr"
                          className="font-mono text-xs text-[#E5E7EB] leading-relaxed break-words"
                        >
                          {item.text}
                        </p>
                        <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#1D222B]">
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => handleCopy(item.text, item.id)}
                              className="inline-flex items-center gap-1 text-[11px] text-[#D1D5DB] hover:text-[#F4F4F5] cursor-pointer"
                            >
                              {copiedField === item.id ? (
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
                              onClick={() => onPromptTextChange(item.text)}
                              className="text-[11px] text-[#E89B3C] hover:underline cursor-pointer"
                            >
                              تعديل
                            </button>
                          </div>
                          <button
                            type="button"
                            onClick={() =>
                              setSavedPrompts((prev) => prev.filter((p) => p.id !== item.id))
                            }
                            aria-label="حذف البرومبت"
                            className="p-1 text-[#9CA3AF] hover:text-[#EF4444] cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
};
