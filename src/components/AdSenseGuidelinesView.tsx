import React, { useEffect, useState } from 'react';
import {
  ExternalLink,
  CheckCircle2,
  Circle,
  RotateCcw,
  ShieldCheck,
} from 'lucide-react';
import { AdSenseResponsiveAd } from './AdSenseResponsiveAd.tsx';

type PolicyCategory = 'all' | 'traffic' | 'ads' | 'content' | 'privacy';

interface AdSensePolicySection {
  id: string;
  number: string;
  titleAr: string;
  titleFr: string;
  category: Exclude<PolicyCategory, 'all'>;
  summary: string;
  rules: string[];
}

const ADSENSE_POLICY_SECTIONS: AdSensePolicySection[] = [
  {
    id: 'invalid-clicks',
    number: '01',
    titleAr: 'النقرات ومرات الظهور غير الصالحة',
    titleFr: 'Clics et impressions incorrects',
    category: 'traffic',
    summary:
      'يجب أن تنتج كل نقرة أو مشاهدة للإعلانات عن اهتمام حقيقي ومستقل من الزائر دون أي تدخل مصطنع.',
    rules: [
      'يُمنع منعاً باتاً النقر على إعلاناتك الخاصة بأي ذريعة، بما في ذلك اختبار عمل الإعلان أو معاينة الصفحة المقصودة.',
      'يُحظر استخدام الأدوات الآلية أو الروبوتات أو السكربتات أو البرمجيات التي تولّد نقرات أو مرات ظهور متكررة.',
      'تراقب Google جميع النقرات ومرات الظهور باستمرار؛ وأي نشاط غير صالح قد يؤدي إلى تقييد عرض الإعلانات أو إيقاف الحساب نهائياً.',
    ],
  },
  {
    id: 'encouraging-clicks',
    number: '02',
    titleAr: 'حظر تشجيع النقرات أو المشاهدات',
    titleFr: 'Encouragement aux clics ou aux vues',
    category: 'traffic',
    summary:
      'لا يجوز حثّ الزوار أو مكافأتهم أو توجيه انتباههم بشكل مصطنع للنقر على الإعلانات.',
    rules: [
      'يُمنع كتابة عبارات تحفيزية مثل «انقر على الإعلانات لدعم الموقع» أو طلب النقر من الأصدقاء والمتابعين.',
      'يُحظر تقديم مكافآت أو نقاط أو فتح محتوى إضافي مقابل النقر على الإعلانات أو مشاهدتها.',
      'يُمنع استخدام الأسهم أو الإطارات أو الرسوم المتحركة للفت الانتباه نحو الوحدات الإعلانية، ولا يُسمح إلا بتسميات محايدة مثل «إعلانات» أو «روابط إعلانية».',
    ],
  },
  {
    id: 'traffic-sources',
    number: '03',
    titleAr: 'مصادر الزيارات (الترافيك)',
    titleFr: 'Sources de trafic',
    category: 'traffic',
    summary:
      'الناشر مسؤول مسؤولية كاملة عن جودة ومصداقية الزيارات الواردة إلى الصفحات التي تعرض إعلانات Google.',
    rules: [
      'يُمنع جلب الزيارات عبر برامج الدفع مقابل النقر (PTC) أو شبكات تبادل الزيارات الآلية (Auto-surf) أو رسائل البريد العشوائي.',
      'تجنّب شراء زيارات رخيصة أو غير موثوقة قد تحتوي على زيارات وهمية (Bots) تضر بالمعلنين.',
      'اعتمد على الزيارات العضوية من محركات البحث، والمشاركات الحقيقية على الشبكات الاجتماعية، والحملات الإعلانية المتوافقة مع سياسات Google.',
    ],
  },
  {
    id: 'ad-behavior',
    number: '04',
    titleAr: 'سلوك الإعلانات وتعديل الشفرة',
    titleFr: 'Comportement des annonces',
    category: 'ads',
    summary:
      'يجب الإبقاء على شفرة إعلانات AdSense وسلوكها القياسي كما توفرها المنصة دون تلاعب.',
    rules: [
      'لا تقم بتعديل شفرة HTML/JavaScript الخاصة بـ AdSense لتغيير سلوك الإعلان أو إخفاء عناصره أو فرض نقرات غير طبيعية.',
      'يُمنع عرض الإعلانات داخل نوافذ منبثقة (Pop-ups / Pop-unders) أو رسائل بريد إلكتروني أو برمجيات غير مصرّح بها.',
      'يجب أن يظل الإعلان واضحاً وقابلاً للتمييز بسهولة عن محتوى الصفحة وأدوات التطبيق.',
    ],
  },
  {
    id: 'ad-placement',
    number: '05',
    titleAr: 'موضع الإعلانات وتجربة المستخدم',
    titleFr: 'Emplacement des annonces',
    category: 'ads',
    summary:
      'تنظيم المساحات الإعلانية بشكل مريح يحمي الزائر من النقرات العرضية ويحافظ على جودة التصفح.',
    rules: [
      'اترك مسافة فاصلة واضحة بين الإعلانات والقوائم وأزرار التوليد أو التحميل لمنع النقرات الخاطئة.',
      'يُمنع تداخل الإعلانات مع النصوص أو طفوها فوق المحتوى الرئيسي أو إعاقة استخدام الأدوات التفاعلية.',
      'يُحظر وضع إعلانات على صفحات خالية من المحتوى ذي القيمة (مثل صفحات الأخطاء 404، أو صفحات تسجيل الدخول الفارغة، أو شاشات الخروج).',
    ],
  },
  {
    id: 'content-policies',
    number: '06',
    titleAr: 'سياسات المحتوى وحقوق الملكية الفكرية',
    titleFr: 'Règles relatives au contenu et droits d’auteur',
    category: 'content',
    summary:
      'يجب أن تلتزم جميع الصفحات التي تعرض إعلانات Google بسياسات الناشرين وتقديم محتوى أصلي وآمن.',
    rules: [
      'يُحظر نشر محتوى محمي بحقوق الطبع والنشر دون ترخيص قانوني (بما في ذلك كلمات أو تسجيلات أغاني محمية تُنشر للعموم دون إذن).',
      'يُمنع عرض الإعلانات على صفحات تتضمن محتوى للبالغين، أو خطاب كراهية، أو عنفاً ومحتوى صادماً، أو ترويجاً لمنتجات غير قانونية أو خطرة.',
      'يجب أن يقدّم الموقع محتوى أصلياً واضح القيمة للمستخدم، مع تجنّب المحتوى المكرر أو المضلّل أو استغلال الأحداث والمآسي الحساسة.',
    ],
  },
  {
    id: 'site-behavior',
    number: '07',
    titleAr: 'سلوك الموقع والمتطلبات التقنية',
    titleFr: 'Comportement des sites et exigences techniques',
    category: 'privacy',
    summary:
      'شفافية التنقل وسلامة الموقع تقنياً من الشروط الأساسية لقبول الموقع واستمرار عرض الإعلانات.',
    rules: [
      'يجب أن يكون التصفح واضحاً ومباشراً دون إعادة توجيه مخادعة أو برمجيات خبيثة أو تنزيلات غير مرغوب فيها.',
      'تأكد من إتاحة وصول برنامج الزحف الخاص بالإعلانات (Mediapartners-Google) في ملف robots.txt وتوفير ملف ads.txt صحيح بعد التفعيل.',
      'استخدم لغات مدعومة من AdSense (العربية والفرنسية والإنجليزية مدعومة بالكامل) مع سرعة استجابة وتصميم متجاوب للهاتف وسطح المكتب.',
    ],
  },
  {
    id: 'privacy-consent',
    number: '08',
    titleAr: 'سياسة الخصوصية وملفات تعريف الارتباط والموافقة',
    titleFr: 'Confidentialité, cookies et consentement utilisateur',
    category: 'privacy',
    summary:
      'الإفصاح الشفاف للمستخدمين حول البيانات وملفات تعريف الارتباط شرط إلزامي للامتثال.',
    rules: [
      'انشر سياسة خصوصية واضحة توضّح استخدام ملفات تعريف الارتباط (Cookies) وإمكانية عرض إعلانات مخصّصة من Google وأطراف ثالثة.',
      'أضف رابطاً واضحاً يمكّن الزوار من إدارة تفضيلات الإعلانات أو تعطيل الإعلانات المخصّصة عبر إعدادات إعلانات Google.',
      'عند استهداف زوار من المنطقة الاقتصادية الأوروبية أو المملكة المتحدة أو سويسرا، يجب تفعيل منصة إدارة موافقة (CMP) معتمدة من Google.',
    ],
  },
];

const CHECKLIST_ITEMS = [
  { id: 'orig-content', label: 'الموقع يقدّم محتوى أصلياً وذا قيمة حقيقية بدون انتهاك لحقوق النشر' },
  { id: 'no-self-click', label: 'الالتزام الكامل بعدم النقر على الإعلانات الشخصية أو حثّ الزوار على النقر' },
  { id: 'clean-traffic', label: 'الزيارات طبيعية وموثوقة دون استخدام شبكات تبادل الزيارات أو PTC' },
  { id: 'safe-placement', label: 'الإعلانات مفصولة بوضوح عن الأزرار التفاعلية والقوائم ولا تحجب المحتوى' },
  { id: 'no-empty-pages', label: 'عدم عرض إعلانات على صفحات الأخطاء أو الشاشات الفارغة من المحتوى' },
  { id: 'privacy-page', label: 'وجود سياسة خصوصية واضحة تفصح عن ملفات تعريف الارتباط وإعلانات Google' },
  { id: 'cmp-eu', label: 'تفعيل رسالة موافقة معتمدة (CMP) لزوار أوروبا والمملكة المتحدة عند عرض الإعلانات' },
  { id: 'ads-txt', label: 'إعداد ملف ads.txt الصحيح وإتاحة الوصول لزاحف Google بعد ربط الحساب' },
] as const;

const CHECKLIST_STORAGE_KEY = 'qafiya_adsense_checklist_v1';

function loadCheckedIds(): string[] {
  try {
    const raw = localStorage.getItem(CHECKLIST_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export const AdSenseGuidelinesView: React.FC = () => {
  const [category, setCategory] = useState<PolicyCategory>('all');
  const [checkedIds, setCheckedIds] = useState<string[]>(loadCheckedIds);

  useEffect(() => {
    try {
      localStorage.setItem(CHECKLIST_STORAGE_KEY, JSON.stringify(checkedIds));
    } catch {
      // Ignore storage quota errors
    }
  }, [checkedIds]);

  const toggleCheck = (id: string) => {
    setCheckedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const filteredSections =
    category === 'all'
      ? ADSENSE_POLICY_SECTIONS
      : ADSENSE_POLICY_SECTIONS.filter((s) => s.category === category);

  const completedCount = checkedIds.length;
  const totalCount = CHECKLIST_ITEMS.length;

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <section className="bg-[#13161B] border border-[#22262E] rounded-xl p-6 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1.5 max-w-2xl">
            <h2 className="text-xl sm:text-2xl font-bold text-[#F4F4F5] [text-wrap:balance]">
              تعليمات وسياسات برنامج Google AdSense
            </h2>
            <p className="text-sm text-[#9CA3AF] leading-relaxed">
              ملخص عملي ومنظم لقواعد برنامج AdSense الرسمية لضمان قبول موقعك واستمرار عرض الإعلانات بأمان دون مخالفات أو تقييد للزيارات.
            </p>
          </div>

          <a
            href="https://support.google.com/adsense/answer/48182?hl=fr-FR"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#E89B3C] text-[#0B0D10] text-xs font-bold hover:bg-[#F0A84E] transition-colors whitespace-nowrap shrink-0"
          >
            <span>المرجع الرسمي على Google (48182)</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 p-1 bg-[#0F1216] border border-[#22262E] rounded-lg w-fit">
          {[
            { id: 'all', label: 'جميع القواعد (8)' },
            { id: 'traffic', label: 'الزيارات والنقرات' },
            { id: 'ads', label: 'سلوك وموضع الإعلان' },
            { id: 'content', label: 'المحتوى وحقوق النشر' },
            { id: 'privacy', label: 'الخصوصية والتقنية' },
          ].map((tab) => {
            const active = category === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setCategory(tab.id as PolicyCategory)}
                className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                  active
                    ? 'bg-[#1F242D] text-[#F4F4F5]'
                    : 'text-[#9CA3AF] hover:text-[#F4F4F5]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </section>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filteredSections.map((section) => (
          <article
            key={section.id}
            className="bg-[#13161B] border border-[#22262E] rounded-xl p-5 space-y-3"
          >
            <div className="space-y-1">
              <div className="flex items-baseline justify-between gap-3">
                <h3 className="text-base font-semibold text-[#F4F4F5]">
                  <span className="font-mono text-xs text-[#E89B3C] ml-2 tabular-nums">
                    {section.number}.
                  </span>
                  {section.titleAr}
                </h3>
              </div>
              <p className="text-xs text-[#6B7280] font-mono" dir="ltr">
                {section.titleFr}
              </p>
            </div>

            <p className="text-xs text-[#D1D5DB] leading-relaxed">
              {section.summary}
            </p>

            <ul className="space-y-2 pt-2 border-t border-[#22262E] text-xs text-[#9CA3AF] leading-relaxed list-disc pr-4">
              {section.rules.map((rule, idx) => (
                <li key={idx}>{rule}</li>
              ))}
            </ul>
          </article>
        ))}
      </div>

      <AdSenseResponsiveAd />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <section className="lg:col-span-7 bg-[#13161B] border border-[#22262E] rounded-xl p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-base font-semibold text-[#F4F4F5]">
                قائمة التحقق قبل التقديم لـ AdSense
              </h3>
              <p className="text-xs text-[#9CA3AF] mt-0.5 tabular-nums">
                مكتمل {completedCount} من {totalCount} بنود (يُحفظ التقدم تلقائياً في متصفحك)
              </p>
            </div>

            {completedCount > 0 && (
              <button
                type="button"
                onClick={() => setCheckedIds([])}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0F1216] border border-[#22262E] text-xs text-[#9CA3AF] hover:text-[#F4F4F5] hover:border-[#374151] transition-colors whitespace-nowrap cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>إعادة ضبط</span>
              </button>
            )}
          </div>

          <div className="w-full h-1.5 bg-[#0F1216] rounded-full overflow-hidden border border-[#22262E]">
            <div
              className="h-full bg-[#E89B3C] transition-all duration-200"
              style={{ width: `${(completedCount / totalCount) * 100}%` }}
            />
          </div>

          <div className="divide-y divide-[#22262E]">
            {CHECKLIST_ITEMS.map((item) => {
              const checked = checkedIds.includes(item.id);
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => toggleCheck(item.id)}
                  aria-pressed={checked}
                  className="w-full py-3 first:pt-1 last:pb-1 flex items-start gap-3 text-right hover:text-[#F4F4F5] transition-colors cursor-pointer"
                >
                  {checked ? (
                    <CheckCircle2 className="w-4 h-4 text-[#22C55E] shrink-0 mt-0.5" />
                  ) : (
                    <Circle className="w-4 h-4 text-[#6B7280] shrink-0 mt-0.5" />
                  )}
                  <span
                    className={`text-xs leading-relaxed ${
                      checked ? 'text-[#9CA3AF] line-through' : 'text-[#E5E7EB]'
                    }`}
                  >
                    {item.label}
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        <section
          id="privacy-disclosure"
          className="lg:col-span-5 bg-[#13161B] border border-[#22262E] rounded-xl p-5 space-y-3.5"
        >
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-[#E89B3C] shrink-0" />
            <h3 className="text-base font-semibold text-[#F4F4F5]">
              سياسة الخصوصية والإفصاح (قافية)
            </h3>
          </div>

          <div className="space-y-3 text-xs text-[#9CA3AF] leading-relaxed">
            <p>
              يحترم تطبيق <strong className="text-[#F4F4F5]">قافية</strong> خصوصية المستخدمين وحقوق الملكية الفكرية؛ إذ تُحفظ الأغاني المولّدة والمفضلة وقائمة التحقق محلياً داخل متصفحك (<span className="font-mono text-[#D1D5DB]">localStorage</span>) ويمكنك مسحها في أي وقت.
            </p>
            <p>
              تُستخدم الملفات الصوتية المرفوعة بشكل فوري ومؤقت فقط لتنفيذ طلب استخراج النص أو تحليل اللحن، ولا يتم تخزينها بشكل دائم أو إعادة نشرها. يلتزم المستخدم برفع محتوى يملك حق استخدامه للاستلهام الشخصي فقط.
            </p>
            <p>
              في حال تفعيل إعلانات Google AdSense مستقبلاً، قد تستخدم Google وشركاؤها ملفات تعريف الارتباط (Cookies) لعرض إعلانات ملائمة استناداً إلى زيارات المستخدم السابقة، ويمكن للمستخدم إدارة أو تعطيل الإعلانات المخصّصة في أي وقت عبر{' '}
              <a
                href="https://adssettings.google.com"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#E89B3C] hover:underline"
              >
                إعدادات إعلانات Google
              </a>
              .
            </p>
          </div>
        </section>
      </div>
    </div>
  );
};
