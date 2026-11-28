import React, { useState } from 'react';
import { Lightbulb, SlidersHorizontal, ArrowUpRight, ChevronDown, ChevronUp } from 'lucide-react';
import { STYLES_11, SongLength, SongMood } from '../types.ts';

interface StyleTipProfile {
  tips: string[];
  engineeringTip: string;
  recommendedTopics: string[];
}

const STYLE_11_TIPS: Record<string, StyleTipProfile> = {
  shaabi: {
    tips: [
      'جرّب استخدام مفردات عامية أكثر من الشارع المصري والأمثال القريبة لروح الحارة.',
      'اجعل جمل الكورس قصيرة ومتكررة الإيقاع ليسهل ترديدها من أول مرة.',
      'أضف لمسة خفة دم أو حواراً مباشراً مع المستمع في مطلع المقطع الأول.',
    ],
    engineeringTip: 'تبرز الطبلة والأكورديون مع الصوت الرجالي الحماسي عند إيقاع 110 BPM.',
    recommendedTopics: [
      'جدعنة الصحاب في وقت الشدة',
      'حكاية حب في شوارع الحارة',
      'الفرحة بعد صبر سنين',
    ],
  },
  moroccan_shaabi: {
    tips: [
      'استعمل الدارجة المغربية الأصيلة والمفردات الاحتفالية (آه يا سيدي، نايضة، لالة، الفرحة، الدار، الزغاريد) بروح العيطة والشعبي.',
      'صمّم كورساً جماعياً قصيراً بأسلوب الردّاد (Call-and-Response) ليردّده الجمهور بسهولة مع التصفيق.',
      'اجعل الأغنية تبدأ بتمهيد كمنجة دافئ ثم تتسارع طاقتها تدريجياً في النهاية (التسخين / النايضة).',
    ],
    engineeringTip:
      'إيقاع 6/8 المغربي مع الكمنجة الشعبية والبندير والتعريجة والوتير عند 118 BPM يمنح Suno روح الأعراس المغربية الحقيقية.',
    recommendedTopics: [
      'ليلة عرس وفرحة العائلة والصحاب بالدار البيضاء',
      'الحنين إلى الدار والوالدين والعودة للمغرب',
      'فرحة النجاح ولمّة الأحباب في سهرة نايضة',
    ],
  },
  mahraganat: {
    tips: [
      'اعتمد جملاً سريعة متلاحقة ذات قافية متكررة لزيادة الحماس.',
      'ابدأ الكورس بكلمة مفتاحية قوية أو لازمة إيقاعية واضحة في [INTRO].',
      'قلّل الجمل الطويلة واستبدلها بعبارات حماسية متقطعة تلائم الإيقاع السريع.',
    ],
    engineeringTip: 'إبقاء الإيقاع حول 128 BPM مع باس إلكتروني قوي يمنح طاقة المهرجانات المعتادة.',
    recommendedTopics: [
      'الثبات والطموح وسط التحديات',
      'سهرة صيف وأجواء احتفالية',
      'قصة نجاح من قلب الشارع',
    ],
  },
  khaleeji: {
    tips: [
      'استخدم مفردات نبطية عذبة وصوراً من الصحراء والليل والبحر لعمق شاعري.',
      'حافظ على مدّات صوتية في نهايات الأبيات لتناسب تقسيمات العود والقانون.',
      'فعّل خيار التشكيل ليضبط Suno مخارج الحروف الخليجية والوقفات بدقة.',
    ],
    engineeringTip: 'الصوت الدافئ مع العود والقانون والطبلة الهادئة يظهر بأفضل صورة عند 95 BPM.',
    recommendedTopics: [
      'الشوق والحنين في ليالي السفر',
      'عتاب راقٍ بين الأحباب',
      'فخر واعتزاز بالجذور والكرامة',
    ],
  },
  rap: {
    tips: [
      'ركّز على القوافي الداخلية وتعدد المعاني داخل البيت الواحد.',
      'اجعل الـ [CHORUS] مختصراً ومباشراً بفكرة حاسمة يلتقطها المستمع فوراً.',
      'اكتب مقاطع سردية واقعية تحكي قصة أو تجربة شخصية واضحة.',
    ],
    engineeringTip: 'إيقاع 88 BPM مع طبلة Boom-Bap وعينة عود دافئة يمنح مساحة واضحة للأداء.',
    recommendedTopics: [
      'رحلة الكفاح من الصفر للقمة',
      'نظرة تأملية في واقع المدينة',
      'استقلالية الفكر ورفض التقليد',
    ],
  },
  trap: {
    tips: [
      'استخدم جملاً متقطعة مع وقفات واضحة وإعادة آخر كلمة في الكورس.',
      'حافظ على إيقاع واثق وحاد في الـ [VERSE] مقابل هوك قصير ومكرر.',
      'لا تكثر من الكلمات في السطر الواحد حتى لا يختنق التدفق الإيقاعي.',
    ],
    engineeringTip: 'إيقاع 140 BPM مع باس 808 عميق يبرز أسلوب التراب الليلي بوضوح.',
    recommendedTopics: [
      'ليالي المدينة وأضواء النيون',
      'الثقة بالنفس وتجاوز العقبات',
      'التركيز على الهدف دون التفات',
    ],
  },
  rnb: {
    tips: [
      'اختر كلمات ناعمة وحسية تعبّر عن تفاصيل صغيرة ومشاعر هادئة.',
      'اترك فراغات موسيقية في الـ [PRE-CHORUS] ليبرز الإحساس الدافئ قبل الذروة.',
      'امزج الفصحى المبسطة بالعامية الرقيقة لإحساس انسيابي معاصر.',
    ],
    engineeringTip: 'الصوت الهامس أو الدافئ عند 75 BPM مع البيانو الكهربائي مثالي لهذا اللون.',
    recommendedTopics: [
      'مكالمة متأخرة بعد منتصف الليل',
      'اعتراف صريح بمشاعر مؤجلة',
      'ذكريات مطر وهدوء في المنزل',
    ],
  },
  moroccan_rap: {
    tips: [
      'استعمل الدارجة المغربية البيضاء الواضحة (زنقة، درب، كازا، صافي، بزاف، دابا، واخا).',
      'اعتمد جملاً قصيرة قوية مع قافية داخلية وهوك سهل الحفظ بعيداً عن الغموض.',
      'تجنب الإطالة المبالغ فيها في السطر ليتماشى التدفق بسلاسة مع نبضة الـ 90 BPM.',
    ],
    engineeringTip: 'مزج Boom-Bap مع عينة عود وSub 808 عند 90 BPM يبرز لهجة الدار البيضاء بوضوح.',
    recommendedTopics: [
      'ضغوط الحياة والطموح في شوارع كازا',
      'الغربة وحنين الدرب والعائلة',
      'الصبر وبناء الطريق رغم الصعاب',
    ],
  },
  egyptian_modern: {
    tips: [
      'استخدم مفردات شبابية معاصرة سلسة في الغناء (دلوقتي، خلاص، كفاية، ما بينا، عادي).',
      'اجعل اللازمة جذابة وقابلة للترديد مع لمسة بوب-راب خفيفة.',
      'حافظ على توازن بين الدفء العاطفي وخفة الإيقاع الحديث.',
    ],
    engineeringTip: 'إيقاع 100 BPM مع Synth Pads ودربوكة حديثة وباس كهربائي يعطي طابعاً إذاعياً معاصراً.',
    recommendedTopics: [
      'بداية جديدة بعد نهاية علاقة متعبة',
      'سهرة شبابية وطاقة إيجابية في القاهرة',
      'شعور الحيرة بين العقل والقلب',
    ],
  },
  rai: {
    tips: [
      'وظّف لهجة وهرانية واضحة ومفردات الراي العاطفية الأصيلة دون تكلف.',
      'امنح المقطع مساحة للسرد العاطفي قبل الانفجار اللحني في كورس يردده الجمهور.',
      'فعّل التشكيل إذا أردت ضبط مدّات الكلمات الوهرانية في النطق.',
    ],
    engineeringTip: 'تداخل الكمان والبندير والدربوكة عند 105 BPM يولد روح الراي الوهراني الأصيل.',
    recommendedTopics: [
      'شوق الغربة والعودة لوهران',
      'عتاب صادق للمحبوب ووفاء رغم البعد',
      'ذكريات ليل الصحراء والانتظار',
    ],
  },
  rai_90s: {
    tips: [
      'ركّز على إحساس النوستالجيا والعتاب العاطفي الصادق بلهجة وهرانية سلسة وقريبة للقلب.',
      'اجمع بين كورس عاطفي متكرر يعلّق في الذهن ومقاطع سردية تحكي الشوق أو الغربة.',
      'استفد من مولّد الكلمات المفتاحية أسفل راي التسعينيات لمزج السنثسايزر والأكورديون والبندير وشريط الأنالوج.',
    ],
    engineeringTip:
      'مزج synthesizer وdrum machine وbendir مع warm analog tape عند 108 BPM يعيد دفء تسجيلات راي التسعينيات الكلاسيكية.',
    recommendedTopics: [
      'ذكريات الحب الأول في ليالي وهران بالتسعينيات',
      'شوق الغربة والعودة على شريط كاسيت قديم',
      'عتاب رومانسي صادق رغم الفراق والسنين',
    ],
  },
  french_rap: {
    tips: [
      'تُكتب الكلمات بالفرنسية الحقيقية بالحروف اللاتينية فقط دون أي ترجمة عربية.',
      'اعتمد قوافي داخلية واضحة (rime interne) وجمل قصيرة قوية بنهايات AABB أو ABAB.',
      'اختر مفردات فرنسية حضرية واضحة النطق لضمان تدفق سلس في Suno.',
    ],
    engineeringTip: 'إيقاع 92 BPM مع بيانو متكرر وBoom-Bap و808 يمنح نطقاً فرنسياً واضحاً.',
    recommendedTopics: [
      'Les rêves et l’espoir dans le quartier',
      'La famille, le respect et la persévérance',
      'Les nuits de Paris entre doute et ambition',
    ],
  },
  english_rap: {
    tips: [
      'تُكتب الكلمات بالإنجليزية الحقيقية بالحروف اللاتينية فقط دون أي حروف عربية.',
      'ركز على وضوح النطق (clear articulation) والقوافي الداخلية وتدفق Boom-Bap.',
      'اجعل الكورس مختصراً ومؤثراً بأسلوب Conscious Hip-Hop.',
    ],
    engineeringTip: 'إيقاع 90 BPM مع عينة بيانو دافئة وطبلة كلاسيكية يعزز وضوح المخارج الإنجليزية.',
    recommendedTopics: [
      'Struggle, hustle, and staying true to family',
      'Late-night reflections on city streets',
      'Turning past pain into lasting hope',
    ],
  },
  explosive_rap: {
    tips: [
      'استخدم قوافي متعددة المقاطع متلاحقة داخل السطر الواحد مع كلمات قصيرة حادة المخارج.',
      'اجعل المقطع يتصاعد تدريجياً من هدوء متوتر إلى ذروة انفجارية في نهاية المقطع والكورس.',
      'وظّف الصور الجريئة والتضاد الصوتي لإبراز الطاقة الدرامية وسرعة التدفق (Double-Time).',
    ],
    engineeringTip:
      'تداخل البيانو الدرامي الحزين مع الوتر الحاد وطبلة Snare القوية عند 112 BPM يمنح مساحة للانفجار الصوتي والتدفق السريع.',
    recommendedTopics: [
      'مواجهة الضغوط وتحويل الغضب إلى قوة',
      'صراع داخلي ورسالة تحدٍّ صريحة',
      'قصة صعود من الصفر دون أي تنازل',
    ],
  },
  classic_tarab: {
    tips: [
      'استخدم الفصحى الشاعرية أو العامية المصرية الكلاسيكية الراقية الغنية بصور الليل والشوق والذكرى.',
      'اجعل المذهب (الكورس) جملة طربية بليغة تتكرر بإحساس متصاعد بعد كل كوبليه.',
      'فعّل خيار التشكيل لضبط المدّات الصوتية ومخارج الحروف الطربية بدقة في Suno.',
    ],
    engineeringTip:
      'التركيز على المقامات الشرقية مع الكمان والعود والقانون على إيقاع هادئ (72 BPM) يمنح دفء الزمن الجميل.',
    recommendedTopics: [
      'حنين إلى لقاء طال انتظاره في سكون الليل',
      'عتاب شاعري راقٍ رغم قسوة البعد',
      'رسالة وفاء وذكرى حب من الزمن الجميل',
    ],
  },
  epic_soundtrack: {
    tips: [
      'استخدم عبارات فصحى موجزة وجليلة تعبّر عن المصير والصمود والتحول الدرامي.',
      'امنح التوزيع الأوركسترالي مساحة في المقطع والجسر عبر وسوم التوجيه المربعة.',
      'فعّل خيار التشكيل ليؤدي Suno النصوص الفصحى الملحمية بنطق فخم وواضح.',
    ],
    engineeringTip:
      'الأوركسترا الكبيرة مع الآلات النحاسية المهيبة والطبول السينمائية عند 96 BPM تصنع تصاعداً درامياً متكاملاً.',
    recommendedTopics: [
      'فجر جديد بعد معركة صعبة وصمود طويل',
      'رحلة بطل يواجه العاصفة بإرادة لا تنكسر',
      'وداع مهيب وذكرى خالدة عبر الزمن',
    ],
  },
};

interface StyleTipsSidebarProps {
  styleId: string;
  mood: SongMood;
  length: SongLength;
  useTashkeel: boolean;
  bpmOffset: number;
  baseBpmOverride?: number | null;
  isMelodyApplied?: boolean;
  hasReference: boolean;
  onSelectTopic: (topic: string) => void;
  onEnableTashkeel: () => void;
  onResetBpm: () => void;
  defaultOpen?: boolean;
  onCollapse?: () => void;
}

export const StyleTipsSidebar: React.FC<StyleTipsSidebarProps> = ({
  styleId,
  mood,
  length,
  useTashkeel,
  bpmOffset,
  baseBpmOverride,
  isMelodyApplied = false,
  hasReference,
  onSelectTopic,
  onEnableTashkeel,
  onResetBpm,
  defaultOpen = true,
  onCollapse,
}) => {
  const [isOpen, setIsOpen] = useState(defaultOpen);
  const styleDef = STYLES_11.find((s) => s.id === styleId) || STYLES_11[0];
  const profile: StyleTipProfile = STYLE_11_TIPS[styleId] || {
    tips: [
      styleDef.description,
      'حافظ على جمل غنائية واضحة وقوافٍ متناغمة تتماشى مع إيقاع هذا اللون الموسيقي.',
      'اجعل الكورس [CHORUS] قصيراً ومميزاً ليسهل ترديده ويبرز هوية الأغنية في Suno.',
    ],
    engineeringTip: `السرعة الإيقاعية المثالية لهذا النمط هي ${styleDef.defaultBpm} BPM (${styleDef.languageLabel}) مع توزيع متوازن يبرز الآلات الأصيلة للنمط.`,
    recommendedTopics: [
      'قصة حب وذكريات تحت أضواء المدينة ليلاً',
      'رحلة طموح وبداية جديدة مليئة بالأمل',
      'لحظة فرح واحتفال مع الأصدقاء في ليلة صيف',
    ],
  };
  const baseBpm = typeof baseBpmOverride === 'number' ? baseBpmOverride : styleDef.defaultBpm;
  const effectiveBpm = Math.max(55, Math.min(180, baseBpm + bpmOffset));

  return (
    <aside
      aria-label="نصائح ذكية لتحسين جودة المخرجات"
      className="bg-[#13161B] border border-[#22262E] rounded-xl p-4 sm:p-5"
    >
      <button
        type="button"
        onClick={() => {
          if (onCollapse && isOpen) {
            onCollapse();
          } else {
            setIsOpen((prev) => !prev);
          }
        }}
        aria-expanded={isOpen}
        className="w-full flex items-center justify-between gap-3 text-start cursor-pointer group"
      >
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <Lightbulb className="w-4 h-4 text-[#E89B3C] shrink-0" />
            <h2 className="text-sm sm:text-base font-semibold text-[#F4F4F5] group-hover:text-[#E89B3C] transition-colors">
              نصائح ذكية للأسلوب
            </h2>
          </div>
          <p className="text-xs text-[#9CA3AF] mt-1 tabular-nums truncate">
            {styleDef.label} · {mood} · {length} · {effectiveBpm} BPM
          </p>
        </div>
        {isOpen ? (
          <ChevronUp className="w-4 h-4 text-[#E89B3C] shrink-0" />
        ) : (
          <ChevronDown className="w-4 h-4 text-[#9CA3AF] group-hover:text-[#F4F4F5] shrink-0" />
        )}
      </button>

      {isOpen && (
        <div className="mt-4 pt-4 border-t border-[#22262E] space-y-5">
      <div className="space-y-3">
        <h3 className="text-xs font-semibold text-[#9CA3AF]">
          توصيات الصياغة ({styleDef.label})
        </h3>
        <ul className="space-y-2.5">
          {profile.tips.map((tip, idx) => (
            <li
              key={idx}
              className="flex items-start gap-2.5 text-xs text-[#E5E7EB] leading-relaxed"
            >
              <span className="font-mono text-[11px] text-[#E89B3C] tabular-nums pt-0.5 shrink-0">
                0{idx + 1}
              </span>
              <span>{tip}</span>
            </li>
          ))}
        </ul>
      </div>

      <div className="pt-4 border-t border-[#22262E] space-y-2">
        <div className="flex items-center gap-1.5 text-xs font-semibold text-[#9CA3AF]">
          <SlidersHorizontal className="w-3.5 h-3.5 text-[#E89B3C]" />
          <span>ضبط هندسة Suno</span>
        </div>
        <p className="text-xs text-[#D1D5DB] leading-relaxed">
          {profile.engineeringTip}
        </p>

        {!useTashkeel && !styleDef.isLatin && (styleId === 'khaleeji' || styleId === 'rai' || styleId === 'rai_90s' || styleId === 'moroccan_shaabi' || styleId === 'classic_tarab' || styleId === 'epic_soundtrack') && (
          <button
            type="button"
            onClick={onEnableTashkeel}
            className="w-full mt-2 py-2 px-3 rounded-lg bg-[#0F1216] border border-[#2A303C] hover:border-[#E89B3C] text-xs font-medium text-[#E89B3C] text-right flex items-center justify-between gap-2 transition-colors cursor-pointer"
          >
            <span>تفعيل تشكيل الكلمات لهذا النمط</span>
            <ArrowUpRight className="w-3.5 h-3.5 shrink-0" />
          </button>
        )}

        {bpmOffset !== 0 && (
          <button
            type="button"
            onClick={onResetBpm}
            className="w-full mt-2 py-2 px-3 rounded-lg bg-[#0F1216] border border-[#2A303C] hover:border-[#E89B3C] text-xs font-medium text-[#D1D5DB] text-right flex items-center justify-between gap-2 transition-colors cursor-pointer tabular-nums"
          >
            <span>العودة للسرعة الافتراضية ({baseBpm} BPM)</span>
            <ArrowUpRight className="w-3.5 h-3.5 shrink-0" />
          </button>
        )}
      </div>

      <div className="pt-4 border-t border-[#22262E] space-y-2.5">
        <h3 className="text-xs font-semibold text-[#9CA3AF]">
          أفكار مواضيع مناسبة لـ {styleDef.label}
        </h3>
        <div className="space-y-1.5">
          {profile.recommendedTopics.map((suggestedTopic) => (
            <button
              key={suggestedTopic}
              type="button"
              onClick={() => onSelectTopic(suggestedTopic)}
              dir="auto"
              className="w-full text-start py-2 px-3 rounded-lg bg-[#0F1216] border border-[#22262E] hover:border-[#E89B3C]/60 text-xs text-[#D1D5DB] hover:text-[#F4F4F5] transition-colors flex items-center justify-between gap-2 cursor-pointer"
            >
              <span className="truncate">{suggestedTopic}</span>
              <span className="text-[11px] text-[#E89B3C] shrink-0">تطبيق</span>
            </button>
          ))}
        </div>
      </div>

      {(hasReference || isMelodyApplied) && (
        <div className="pt-4 border-t border-[#22262E] space-y-1.5">
          {isMelodyApplied && (
            <p className="text-xs text-[#E89B3C] leading-relaxed">
              اللحن المستخرج مفعّل: سيطابق المولّد التقطيع الإيقاعي والسرعة ({baseBpm} BPM) مع هذا اللحن.
            </p>
          )}
          {hasReference && (
            <p className="text-xs text-[#9CA3AF] leading-relaxed">
              تم إرفاق نص مرجعي؛ سيستلهم المولّد منه الفكرة والإحساس فقط دون نسخ.
            </p>
          )}
        </div>
      )}
        </div>
      )}
    </aside>
  );
};
