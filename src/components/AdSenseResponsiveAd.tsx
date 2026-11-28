import React, { useEffect, useRef, useState } from 'react';
import { Check, Code2, Copy } from 'lucide-react';

declare global {
  interface Window {
    adsbygoogle?: Record<string, unknown>[];
  }
}

export interface AdSenseResponsiveAdProps {
  clientId?: string;
  slotId?: string;
  format?: 'auto' | 'rectangle' | 'horizontal' | 'vertical';
  label?: string;
  className?: string;
}

const DEFAULT_ADSENSE_CLIENT_ID = 'ca-pub-3312377428939400';
const ENV_CLIENT_ID = (import.meta.env.VITE_ADSENSE_CLIENT_ID || DEFAULT_ADSENSE_CLIENT_ID).trim();
const ENV_SLOT_ID = (import.meta.env.VITE_ADSENSE_SLOT_ID || '').trim();

export const AdSenseResponsiveAd: React.FC<AdSenseResponsiveAdProps> = ({
  clientId = ENV_CLIENT_ID,
  slotId = ENV_SLOT_ID,
  format = 'auto',
  label = 'إعلانات',
  className = '',
}) => {
  const resolvedClient = clientId.trim();
  const resolvedSlot = slotId.trim();
  const isConfigured =
    /^ca-pub-\d{10,20}$/.test(resolvedClient) && /^\d{6,20}$/.test(resolvedSlot);

  const insRef = useRef<HTMLModElement | null>(null);
  const pushedRef = useRef(false);
  const [copiedSnippet, setCopiedSnippet] = useState<'head' | 'unit' | 'adstxt' | null>(null);

  useEffect(() => {
    if (!isConfigured) return;

    const existingScript = document.querySelector(
      'script[src*="pagead2.googlesyndication.com/pagead/js/adsbygoogle.js"]'
    ) as HTMLScriptElement | null;
    if (!existingScript) {
      const scriptEl = document.createElement('script');
      scriptEl.id = 'google-adsense-script';
      scriptEl.async = true;
      scriptEl.crossOrigin = 'anonymous';
      scriptEl.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${encodeURIComponent(
        resolvedClient
      )}`;
      document.head.appendChild(scriptEl);
    }

    const insEl = insRef.current;
    if (pushedRef.current || insEl?.getAttribute('data-adsbygoogle-status') === 'done') {
      return;
    }

    try {
      (window.adsbygoogle = window.adsbygoogle || []).push({});
      pushedRef.current = true;
    } catch {
      // Ignore AdSense push errors if blocked by browser privacy extensions
    }
  }, [isConfigured, resolvedClient, resolvedSlot]);

  const headSnippet = `<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${
    resolvedClient || 'ca-pub-XXXXXXXXXXXXXXXX'
  }" crossorigin="anonymous"></script>`;

  const unitSnippet = `<ins class="adsbygoogle"
     style="display:block"
     data-ad-client="${resolvedClient || 'ca-pub-XXXXXXXXXXXXXXXX'}"
     data-ad-slot="${resolvedSlot || 'XXXXXXXXXX'}"
     data-ad-format="${format}"
     data-full-width-responsive="true"></ins>
<script>
     (adsbygoogle = window.adsbygoogle || []).push({});
</script>`;

  const adsTxtSnippet = `google.com, ${(resolvedClient || 'ca-pub-XXXXXXXXXXXXXXXX').replace(
    /^ca-/,
    ''
  )}, DIRECT, f08c47fec0942fa0`;

  const handleCopy = async (text: string, key: 'head' | 'unit' | 'adstxt') => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedSnippet(key);
      setTimeout(() => setCopiedSnippet(null), 1600);
    } catch {
      // Ignore clipboard failures
    }
  };

  return (
    <aside
      aria-label={label}
      className={`my-6 bg-[#13161B] border border-[#22262E] rounded-xl p-5 space-y-4 ${className}`.trim()}
    >
      <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-[#22262E]">
        <span className="text-[11px] font-medium text-[#9CA3AF]">{label}</span>
        <span className="text-[11px] text-[#6B7280]">
          وحدة إعلانية متجاوبة ومفصولة عن عناصر التفاعل وفق سياسات Google AdSense
        </span>
      </div>

      {isConfigured ? (
        <div className="w-full min-h-[100px] overflow-hidden rounded-lg bg-[#0F1216] py-2">
          <ins
            ref={insRef}
            className="adsbygoogle block w-full min-h-[90px]"
            data-ad-client={resolvedClient}
            data-ad-slot={resolvedSlot}
            data-ad-format={format}
            data-full-width-responsive="true"
          />
        </div>
      ) : (
        <div className="space-y-4">
          <div className="rounded-lg bg-[#0F1216] border border-dashed border-[#2A303C] px-4 py-5 text-center space-y-1.5">
            <p className="text-xs font-medium text-[#D1D5DB]">
              مساحة وحدة Google AdSense المتجاوبة (Auto Responsive)
            </p>
            <p className="text-[11px] text-[#9CA3AF] max-w-2xl mx-auto leading-relaxed">
              لتفعيل عرض الإعلانات الفعلية تلقائياً دون تعديل الشفرة القياسية، اضبط متغيّري البيئة{' '}
              <code dir="ltr" className="font-mono text-[#E89B3C]">
                VITE_ADSENSE_CLIENT_ID
              </code>{' '}
              و{' '}
              <code dir="ltr" className="font-mono text-[#E89B3C]">
                VITE_ADSENSE_SLOT_ID
              </code>{' '}
              بعد قبول الموقع في Google AdSense.
            </p>
          </div>

          <div className="space-y-3 pt-1">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#F4F4F5]">
              <Code2 className="w-4 h-4 text-[#E89B3C] shrink-0" />
              <span>شفرة AdSense القياسية (غير معدّلة وفق السياسة رقم 04)</span>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
              <div className="rounded-lg bg-[#0F1216] border border-[#22262E] p-3.5 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-medium text-[#D1D5DB]">
                    1. شفرة الترويسة (
                    <code dir="ltr" className="font-mono text-[#E89B3C]">
                      &lt;head&gt;
                    </code>
                    )
                  </span>
                  <button
                    type="button"
                    onClick={() => handleCopy(headSnippet, 'head')}
                    className="inline-flex items-center gap-1 text-[11px] text-[#E89B3C] hover:underline cursor-pointer"
                  >
                    {copiedSnippet === 'head' ? (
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
                <pre
                  dir="ltr"
                  className="font-mono text-[11px] text-[#D1D5DB] bg-[#0B0D10] border border-[#1E232B] rounded-md p-2.5 overflow-x-auto leading-relaxed"
                >
                  <code>{headSnippet}</code>
                </pre>

                <div className="pt-2 border-t border-[#1E232B] space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-medium text-[#D1D5DB]">
                      2. سطر ملف{' '}
                      <code dir="ltr" className="font-mono text-[#E89B3C]">
                        ads.txt
                      </code>
                    </span>
                    <button
                      type="button"
                      onClick={() => handleCopy(adsTxtSnippet, 'adstxt')}
                      className="inline-flex items-center gap-1 text-[11px] text-[#E89B3C] hover:underline cursor-pointer"
                    >
                      {copiedSnippet === 'adstxt' ? (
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
                  <pre
                    dir="ltr"
                    className="font-mono text-[11px] text-[#D1D5DB] bg-[#0B0D10] border border-[#1E232B] rounded-md p-2 overflow-x-auto"
                  >
                    <code>{adsTxtSnippet}</code>
                  </pre>
                </div>
              </div>

              <div className="rounded-lg bg-[#0F1216] border border-[#22262E] p-3.5 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-medium text-[#D1D5DB]">
                    3. وحدة الإعلان المتجاوبة (
                    <code dir="ltr" className="font-mono text-[#E89B3C]">
                      &lt;ins&gt;
                    </code>
                    )
                  </span>
                  <button
                    type="button"
                    onClick={() => handleCopy(unitSnippet, 'unit')}
                    className="inline-flex items-center gap-1 text-[11px] text-[#E89B3C] hover:underline cursor-pointer"
                  >
                    {copiedSnippet === 'unit' ? (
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
                <pre
                  dir="ltr"
                  className="font-mono text-[11px] text-[#D1D5DB] bg-[#0B0D10] border border-[#1E232B] rounded-md p-2.5 overflow-x-auto leading-relaxed"
                >
                  <code>{unitSnippet}</code>
                </pre>
              </div>
            </div>
          </div>
        </div>
      )}
    </aside>
  );
};
