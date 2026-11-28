import { SongMood, SongVoice } from '../types.ts';

export interface KeyScaleSuggestion {
  id: string;
  sunoKey: string;
  labelAr: string;
  reasonAr: string;
  moods: SongMood[];
}

export interface VocalRangeAnalysis {
  registerLabelAr: string;
  registerLabelEn: string;
  comfortableRange: string;
  frequencyWindow: string;
  recommended: KeyScaleSuggestion;
  alternatives: KeyScaleSuggestion[];
  allOptions: KeyScaleSuggestion[];
}

interface VoiceRegisterProfile {
  registerLabelAr: string;
  registerLabelEn: string;
  comfortableRange: string;
  frequencyWindow: string;
  tonicShift: 'male' | 'female' | 'duet' | 'auto';
}

const VOICE_PROFILES: Record<SongVoice, VoiceRegisterProfile> = {
  'صوت رجالي': {
    registerLabelAr: 'باريتون / تينور رجالي',
    registerLabelEn: 'Male Baritone / Tenor',
    comfortableRange: 'C3 – G4',
    frequencyWindow: '130 – 392 Hz',
    tonicShift: 'male',
  },
  'صوت نسائي': {
    registerLabelAr: 'ألتو / ميتزو سوبرانو نسائي',
    registerLabelEn: 'Female Alto / Mezzo-Soprano',
    comfortableRange: 'G3 – D5',
    frequencyWindow: '196 – 587 Hz',
    tonicShift: 'female',
  },
  'دويتو': {
    registerLabelAr: 'نطاق مشترك متوازن (دويتو)',
    registerLabelEn: 'Balanced Duet Range',
    comfortableRange: 'E3 – C5',
    frequencyWindow: '165 – 523 Hz',
    tonicShift: 'duet',
  },
  'تلقائي': {
    registerLabelAr: 'نطاق استوديو متوازن',
    registerLabelEn: 'Balanced Studio Range',
    comfortableRange: 'D3 – A4',
    frequencyWindow: '147 – 440 Hz',
    tonicShift: 'auto',
  },
};

type StyleScalePool = {
  male: KeyScaleSuggestion[];
  female: KeyScaleSuggestion[];
  duet: KeyScaleSuggestion[];
};

const STYLE_SCALE_POOLS: Record<string, StyleScalePool> = {
  shaabi: {
    male: [
      {
        id: 'd-bayati',
        sunoKey: 'D Bayati',
        labelAr: 'بياتي ري (D)',
        reasonAr: 'طبقة مريحة للشعبي المصري تمنح القرار الدافئ والزخارف الحماسية وضوحاً ممتازاً في Suno.',
        moods: ['حماسي', 'اجتماعي', 'كوميدي', 'رومانسي'],
      },
      {
        id: 'd-hijaz',
        sunoKey: 'D Hijaz',
        labelAr: 'حجاز ري (D)',
        reasonAr: 'مقام حجازي شرقي صريح يبرز الأكورديون والصولو الشعبي بطاقة عالية.',
        moods: ['حماسي', 'فخر وتحدي', 'حزين'],
      },
      {
        id: 'c-kurd',
        sunoKey: 'C Kurd',
        labelAr: 'كرد دو (C)',
        reasonAr: 'سلم كرد سلس وقابل للغناء السريع مع كورس جماعي مريح.',
        moods: ['رومانسي', 'نوستالجيا', 'هادئ'],
      },
      {
        id: 'c-rast',
        sunoKey: 'C Rast',
        labelAr: 'راست دو (C)',
        reasonAr: 'طابع احتفالي أصيل يوازن بين الفرح الشعبي والوضوح اللحني.',
        moods: ['كوميدي', 'حماسي', 'اجتماعي'],
      },
    ],
    female: [
      {
        id: 'g-bayati',
        sunoKey: 'G Bayati',
        labelAr: 'بياتي صول (G)',
        reasonAr: 'طبقة نسائية مشرقة ومريحة للشعبي المصري دون إجهاد في الجمل المرتفعة.',
        moods: ['حماسي', 'اجتماعي', 'كوميدي', 'رومانسي'],
      },
      {
        id: 'a-hijaz',
        sunoKey: 'A Hijaz',
        labelAr: 'حجاز لا (A)',
        reasonAr: 'يعطي الصوت النسائي حضوراً طربياً قوياً مع الدربوكة والأكورديون.',
        moods: ['حماسي', 'فخر وتحدي', 'حزين'],
      },
      {
        id: 'g-kurd',
        sunoKey: 'G Kurd',
        labelAr: 'كرد صول (G)',
        reasonAr: 'طبقة ناعمة ومتماسكة للجمل العاطفية واللازمة الجذابة.',
        moods: ['رومانسي', 'نوستالجيا', 'هادئ'],
      },
      {
        id: 'f-rast',
        sunoKey: 'F Rast',
        labelAr: 'راست فا (F)',
        reasonAr: 'مقام مبهج ومتزن يناسب الصوت النسائي في الإيقاع الشعبي.',
        moods: ['كوميدي', 'اجتماعي', 'حماسي'],
      },
    ],
    duet: [
      {
        id: 'e-kurd',
        sunoKey: 'E Kurd',
        labelAr: 'كرد مي (E)',
        reasonAr: 'طبقة وسطية مثالية لتبادل الغناء بين الصوت الرجالي والنسائي بانسجام.',
        moods: ['رومانسي', 'اجتماعي', 'نوستالجيا'],
      },
      {
        id: 'g-bayati',
        sunoKey: 'G Bayati',
        labelAr: 'بياتي صول (G)',
        reasonAr: 'تسمح بانسجام الدويتو بفارق أوكتاف واضح في اللازمة الشعبية.',
        moods: ['حماسي', 'كوميدي'],
      },
      {
        id: 'e-hijaz',
        sunoKey: 'E Hijaz',
        labelAr: 'حجاز مي (E)',
        reasonAr: 'يعطي حواراً غنائياً درامياً قوياً بين الصوتين.',
        moods: ['فخر وتحدي', 'حزين'],
      },
      {
        id: 'f-nahawand',
        sunoKey: 'F Nahawand',
        labelAr: 'نهاوند فا (F)',
        reasonAr: 'طبقة عاطفية متوازنة للثنائيات الغنائية الدافئة.',
        moods: ['هادئ', 'رومانسي'],
      },
    ],
  },
  moroccan_shaabi: {
    male: [
      {
        id: 'd-bayati',
        sunoKey: 'D Bayati',
        labelAr: 'بياتي ري (D Bayati)',
        reasonAr: 'طبقة أصيلة للشعبي المغربي والعيطة — تمنح الكمنجة الشعبية والردّاد الجماعي دفئاً واندفاعاً مثالياً على إيقاع 6/8 في Suno.',
        moods: ['حماسي', 'اجتماعي', 'كوميدي', 'رومانسي'],
      },
      {
        id: 'g-hijaz',
        sunoKey: 'G Hijaz',
        labelAr: 'حجاز صول (G Hijaz)',
        reasonAr: 'مقام مغاربي مشرق يعزّز حيوية البندير والتعريجة وتصاعد «النايضة» الاحتفالية.',
        moods: ['حماسي', 'فخر وتحدي'],
      },
      {
        id: 'a-kurd',
        sunoKey: 'A Kurd',
        labelAr: 'كرد لا (A Kurd)',
        reasonAr: 'مثالي للشعبي العاطفي والنوستالجي مع تقاسيم الوتير والكمنجة.',
        moods: ['حزين', 'نوستالجيا', 'هادئ'],
      },
      {
        id: 'c-rast',
        sunoKey: 'C Rast',
        labelAr: 'راست دو (C Rast)',
        reasonAr: 'روح احتفالية مغربية مبهجة تناسب الأعراس والمناسبات السعيدة.',
        moods: ['كوميدي', 'اجتماعي', 'رومانسي'],
      },
    ],
    female: [
      {
        id: 'g-bayati',
        sunoKey: 'G Bayati',
        labelAr: 'بياتي صول (G Bayati)',
        reasonAr: 'طبقة نسائية قوية ومريحة لأداء الشعبي المغربي والعيطة مع الكمنجة والبندير.',
        moods: ['حماسي', 'اجتماعي', 'كوميدي', 'رومانسي'],
      },
      {
        id: 'a-hijaz',
        sunoKey: 'A Hijaz',
        labelAr: 'حجاز لا (A Hijaz)',
        reasonAr: 'يبرز الصوت النسائي الجهوري في اللازمة الجماعية المتصاعدة.',
        moods: ['فخر وتحدي', 'حماسي', 'حزين'],
      },
      {
        id: 'd-kurd',
        sunoKey: 'D Kurd',
        labelAr: 'كرد ري (D Kurd)',
        reasonAr: 'انسيابية عاطفية دافئة للجمل الشعبية الهادئة والحنين.',
        moods: ['نوستالجيا', 'هادئ', 'رومانسي'],
      },
      {
        id: 'f-rast',
        sunoKey: 'F Rast',
        labelAr: 'راست فا (F Rast)',
        reasonAr: 'نغمة أفراح مغربية مشرقة ومستقرة في محرك Suno.',
        moods: ['كوميدي', 'حماسي'],
      },
    ],
    duet: [
      {
        id: 'e-kurd',
        sunoKey: 'E Kurd',
        labelAr: 'كرد مي (E Kurd)',
        reasonAr: 'مثالي لأسلوب السؤال والجواب (الردّاد) بين الصوت الرجالي والنسائي في الشعبي المغربي.',
        moods: ['رومانسي', 'اجتماعي', 'نوستالجيا'],
      },
      {
        id: 'g-bayati',
        sunoKey: 'G Bayati',
        labelAr: 'بياتي صول (G Bayati)',
        reasonAr: 'يحافظ على أصالة المقام المغربي وانسجام الكورس الجماعي.',
        moods: ['حماسي', 'كوميدي'],
      },
      {
        id: 'a-hijaz',
        sunoKey: 'A Hijaz',
        labelAr: 'حجاز لا (A Hijaz)',
        reasonAr: 'طاقة عالية في التسخين النهائي (النايضة) للثنائيات.',
        moods: ['فخر وتحدي', 'حزين'],
      },
      {
        id: 'f-rast',
        sunoKey: 'F Rast',
        labelAr: 'راست فا (F Rast)',
        reasonAr: 'توازن احتفالي مبهج للأفراح المغربية.',
        moods: ['هادئ', 'رومانسي'],
      },
    ],
  },
  mahraganat: {
    male: [
      {
        id: 'c-phrygian-dominant',
        sunoKey: 'C Phrygian Dominant',
        labelAr: 'حجاز / فريجيان دو (C)',
        reasonAr: 'النغمة الأساسية الأشهر للمهرجانات — تمنح الباص والسنثسيزر اندفاعاً نارياً متوافقاً مع Suno.',
        moods: ['حماسي', 'فخر وتحدي', 'كوميدي'],
      },
      {
        id: 'd-kurd',
        sunoKey: 'D Kurd',
        labelAr: 'كرد ري (D)',
        reasonAr: 'مثالي للأداء السريع والإيقاع المرتفع 128 BPM بوضوح مخارج عالٍ.',
        moods: ['اجتماعي', 'حماسي', 'نوستالجيا'],
      },
      {
        id: 'c-minor',
        sunoKey: 'C Minor',
        labelAr: 'دو الصغير (C Minor)',
        reasonAr: 'يوفر عمقاً قوياً لباص الـ 808 مع طابع درامي وحماسي.',
        moods: ['حزين', 'فخر وتحدي'],
      },
      {
        id: 'd-hijaz',
        sunoKey: 'D Hijaz',
        labelAr: 'حجاز ري (D)',
        reasonAr: 'طبقة حادة ومؤثرة للـ Synth Lead واللازمات المكررة.',
        moods: ['رومانسي', 'كوميدي', 'حماسي'],
      },
    ],
    female: [
      {
        id: 'f-phrygian-dominant',
        sunoKey: 'F Phrygian Dominant',
        labelAr: 'حجاز / فريجيان فا (F)',
        reasonAr: 'طبقة نسائية عالية الطاقة تحافظ على قوة الباص وإشراق الصوت.',
        moods: ['حماسي', 'فخر وتحدي', 'كوميدي'],
      },
      {
        id: 'g-minor',
        sunoKey: 'G Minor',
        labelAr: 'صول الصغير (G Minor)',
        reasonAr: 'توازن ممتاز بين الإيقاع الإلكتروني السريع والغناء النسائي الواضح.',
        moods: ['اجتماعي', 'حزين', 'رومانسي'],
      },
      {
        id: 'a-kurd',
        sunoKey: 'A Kurd',
        labelAr: 'كرد لا (A)',
        reasonAr: 'مريح وسلس في اللازمات السريعة ذات القافية المتكررة.',
        moods: ['نوستالجيا', 'هادئ'],
      },
      {
        id: 'g-hijaz',
        sunoKey: 'G Hijaz',
        labelAr: 'حجاز صول (G)',
        reasonAr: 'يبرز الطابع الشرقي الإلكتروني بحدة جذابة.',
        moods: ['حماسي', 'فخر وتحدي'],
      },
    ],
    duet: [
      {
        id: 'e-phrygian-dominant',
        sunoKey: 'E Phrygian Dominant',
        labelAr: 'حجاز / فريجيان مي (E)',
        reasonAr: 'نطاق متوازن للثنائيات السريعة مع باص قوي ومتماسك.',
        moods: ['حماسي', 'فخر وتحدي', 'كوميدي'],
      },
      {
        id: 'f-minor',
        sunoKey: 'F Minor',
        labelAr: 'فا الصغير (F Minor)',
        reasonAr: 'مناسب تماماً للباص العميق وتداخل الصوتين في الكورس.',
        moods: ['حزين', 'اجتماعي'],
      },
      {
        id: 'g-kurd',
        sunoKey: 'G Kurd',
        labelAr: 'كرد صول (G)',
        reasonAr: 'يمنح سلاسة لحنية عالية في التبادل السريع.',
        moods: ['رومانسي', 'نوستالجيا', 'هادئ'],
      },
      {
        id: 'd-minor',
        sunoKey: 'D Minor',
        labelAr: 'ري الصغير (D Minor)',
        reasonAr: 'سلم إلكتروني قياسي مستقر جداً في محرك Suno.',
        moods: ['حماسي', 'فخر وتحدي'],
      },
    ],
  },
  khaleeji: {
    male: [
      {
        id: 'd-bayati',
        sunoKey: 'D Bayati',
        labelAr: 'بياتي ري (D)',
        reasonAr: 'أصالة خليجية دافئة تتناغم مع العود والقانون وطبقة الصوت الرجالي الهادئة.',
        moods: ['رومانسي', 'نوستالجيا', 'هادئ'],
      },
      {
        id: 'c-nahawand',
        sunoKey: 'C Nahawand',
        labelAr: 'نهاوند دو (C)',
        reasonAr: 'يعكس الشجن والشاعرية النبطية بعمق عاطفي واضح.',
        moods: ['حزين', 'رومانسي', 'نوستالجيا'],
      },
      {
        id: 'd-kurd',
        sunoKey: 'D Kurd',
        labelAr: 'كرد ري (D)',
        reasonAr: 'مثالي للبوب الخليجي المعاصر ذي الإيقاع المتمايل.',
        moods: ['حماسي', 'فخر وتحدي', 'اجتماعي'],
      },
      {
        id: 'd-saba',
        sunoKey: 'D Saba',
        labelAr: 'صبا ري (D)',
        reasonAr: 'خيار طربي عميق للحزن والعتاب الشاعري.',
        moods: ['حزين', 'هادئ'],
      },
    ],
    female: [
      {
        id: 'g-bayati',
        sunoKey: 'G Bayati',
        labelAr: 'بياتي صول (G)',
        reasonAr: 'طبقة نسائية مخملية تبرز رنين العود والقانون بنقاء عالٍ.',
        moods: ['رومانسي', 'نوستالجيا', 'هادئ'],
      },
      {
        id: 'g-nahawand',
        sunoKey: 'G Nahawand',
        labelAr: 'نهاوند صول (G)',
        reasonAr: 'يمنح الإحساس العاطفي الخليجي دفئاً واتساعاً في الطبقات الوسطى.',
        moods: ['حزين', 'رومانسي'],
      },
      {
        id: 'a-kurd',
        sunoKey: 'A Kurd',
        labelAr: 'كرد لا (A)',
        reasonAr: 'مناسب للبوب الخليجي المشرق والكورس الواسع.',
        moods: ['حماسي', 'فخر وتحدي', 'اجتماعي'],
      },
      {
        id: 'f-rast',
        sunoKey: 'F Rast',
        labelAr: 'راست فا (F)',
        reasonAr: 'طابع فخم ومتزن للأغاني الاحتفالية والاجتماعية.',
        moods: ['كوميدي', 'حماسي'],
      },
    ],
    duet: [
      {
        id: 'f-kurd',
        sunoKey: 'F Kurd',
        labelAr: 'كرد فا (F)',
        reasonAr: 'نقطة التقاء مثالية للثنائي الخليجي بين الدفء الرجالي والنعومة النسائية.',
        moods: ['رومانسي', 'هادئ', 'نوستالجيا'],
      },
      {
        id: 'g-nahawand',
        sunoKey: 'G Nahawand',
        labelAr: 'نهاوند صول (G)',
        reasonAr: 'يحقق انسجاماً هارمونياً شاعرياً في الدويتو العاطفي.',
        moods: ['حزين', 'رومانسي'],
      },
      {
        id: 'g-bayati',
        sunoKey: 'G Bayati',
        labelAr: 'بياتي صول (G)',
        reasonAr: 'يحافظ على روح المقام الخليجي الأصيل للصوتين.',
        moods: ['اجتماعي', 'حماسي', 'كوميدي'],
      },
      {
        id: 'e-hijaz',
        sunoKey: 'E Hijaz',
        labelAr: 'حجاز مي (E)',
        reasonAr: 'يضيف فخامة شرقية واضحة في الجمل المتصاعدة.',
        moods: ['فخر وتحدي', 'حماسي'],
      },
    ],
  },
  rai: {
    male: [
      {
        id: 'a-hijaz',
        sunoKey: 'A Hijaz',
        labelAr: 'حجاز لا (A)',
        reasonAr: 'الطبقة الوهرانية الكلاسيكية التي تبرز الشجن العاطفي والكمان والبندير.',
        moods: ['حزين', 'رومانسي', 'نوستالجيا'],
      },
      {
        id: 'd-kurd',
        sunoKey: 'D Kurd',
        labelAr: 'كرد ري (D)',
        reasonAr: 'مثالي لراي الرقص والاحتفال مع صولو الأكورديون والسنثسيزر.',
        moods: ['حماسي', 'اجتماعي', 'كوميدي'],
      },
      {
        id: 'e-harmonic-minor',
        sunoKey: 'E Harmonic Minor',
        labelAr: 'مي الصغير التوافقي (E Harmonic Minor)',
        reasonAr: 'يعطي إحساس الراي المغاربي الدرامي وتوافقاً عالياً مع Suno.',
        moods: ['فخر وتحدي', 'حزين', 'نوستالجيا'],
      },
      {
        id: 'd-dorian',
        sunoKey: 'D Dorian',
        labelAr: 'دوريان ري (D Dorian)',
        reasonAr: 'يضفي انسيابية دافئة للأغاني العاطفية الهادئة.',
        moods: ['هادئ', 'رومانسي'],
      },
    ],
    female: [
      {
        id: 'd-hijaz',
        sunoKey: 'D Hijaz',
        labelAr: 'حجاز ري (D)',
        reasonAr: 'طبقة نسائية مؤثرة ومريحة للزخارف المغاربية الطويلة.',
        moods: ['حزين', 'رومانسي', 'نوستالجيا'],
      },
      {
        id: 'g-kurd',
        sunoKey: 'G Kurd',
        labelAr: 'كرد صول (G)',
        reasonAr: 'ممتاز للإيقاع الوهراني المشرق والكورس الجماعي.',
        moods: ['حماسي', 'اجتماعي', 'كوميدي'],
      },
      {
        id: 'a-harmonic-minor',
        sunoKey: 'A Harmonic Minor',
        labelAr: 'لا الصغير التوافقي (A Harmonic Minor)',
        reasonAr: 'يبرز قوة الصوت النسائي في الذروة الدرامية واللازمة.',
        moods: ['فخر وتحدي', 'حزين'],
      },
      {
        id: 'g-dorian',
        sunoKey: 'G Dorian',
        labelAr: 'دوريان صول (G Dorian)',
        reasonAr: 'نغمة دافئة متوازنة للأجواء الهادئة والعاطفية.',
        moods: ['هادئ', 'رومانسي'],
      },
    ],
    duet: [
      {
        id: 'e-kurd',
        sunoKey: 'E Kurd',
        labelAr: 'كرد مي (E)',
        reasonAr: 'توازن ذهبي لدويتو الراي الرومانسي والعتاب بين الصوتين.',
        moods: ['رومانسي', 'نوستالجيا', 'حزين'],
      },
      {
        id: 'g-hijaz',
        sunoKey: 'G Hijaz',
        labelAr: 'حجاز صول (G)',
        reasonAr: 'يحافظ على الطابع الوهراني الأصيل بنطاق مريح للصوتين.',
        moods: ['حماسي', 'فخر وتحدي', 'اجتماعي'],
      },
      {
        id: 'f-harmonic-minor',
        sunoKey: 'F Harmonic Minor',
        labelAr: 'فا الصغير التوافقي (F Harmonic Minor)',
        reasonAr: 'يبرز الانسجام العاطفي مع الأكورديون والسنثسيزر.',
        moods: ['حزين', 'هادئ'],
      },
      {
        id: 'a-minor',
        sunoKey: 'A Minor',
        labelAr: 'لا الصغير (A Minor)',
        reasonAr: 'سلم مرن ومستقر لثنائيات الراي الكلاسيكي والحديث.',
        moods: ['كوميدي', 'نوستالجيا'],
      },
    ],
  },
  classic_tarab: {
    male: [
      {
        id: 'd-bayati',
        sunoKey: 'D Bayati',
        labelAr: 'بياتي دوكاه (D Bayati)',
        reasonAr: 'عماد الطرب الشرقي الأصيل — مثالي للتقاسيم الدافئة والعُرب الطربية.',
        moods: ['رومانسي', 'نوستالجيا', 'هادئ'],
      },
      {
        id: 'c-rast',
        sunoKey: 'C Rast',
        labelAr: 'راست دو (C Rast)',
        reasonAr: 'وقار وفخامة العصر الذهبي مع أوركسترا الوتريات والعود والقانون.',
        moods: ['فخر وتحدي', 'اجتماعي', 'حماسي'],
      },
      {
        id: 'c-nahawand',
        sunoKey: 'C Nahawand',
        labelAr: 'نهاوند دو (C Nahawand)',
        reasonAr: 'شاعرية رفيعة وشجن كلاسيكي يتناغم مع الناي والكمان.',
        moods: ['حزين', 'رومانسي', 'نوستالجيا'],
      },
      {
        id: 'd-hijaz',
        sunoKey: 'D Hijaz',
        labelAr: 'حجاز ري (D Hijaz)',
        reasonAr: 'عمق روحي وشرقي يبرز الأداء بالفيبراتو الطربي.',
        moods: ['حزين', 'هادئ'],
      },
    ],
    female: [
      {
        id: 'g-bayati',
        sunoKey: 'G Bayati',
        labelAr: 'بياتي نوى (G Bayati)',
        reasonAr: 'طبقة طربية نسائية مهيبة تسمح بالانتقال السلس بين القرار والجواب.',
        moods: ['رومانسي', 'نوستالجيا', 'هادئ'],
      },
      {
        id: 'f-rast',
        sunoKey: 'F Rast',
        labelAr: 'راست فا (F Rast)',
        reasonAr: 'يبرز فخامة الصوت النسائي الطربي في المذهب والكوبليهات.',
        moods: ['فخر وتحدي', 'اجتماعي', 'حماسي'],
      },
      {
        id: 'g-nahawand',
        sunoKey: 'G Nahawand',
        labelAr: 'نهاوند صول (G Nahawand)',
        reasonAr: 'نغمة حالمة ومفعمة بالشجن الكلاسيكي الدافئ.',
        moods: ['حزين', 'رومانسي'],
      },
      {
        id: 'a-hijaz',
        sunoKey: 'A Hijaz',
        labelAr: 'حجاز لا (A Hijaz)',
        reasonAr: 'إشراقة طربية قوية للتقفيلات والعُرب الشرقية.',
        moods: ['حزين', 'نوستالجيا'],
      },
    ],
    duet: [
      {
        id: 'f-nahawand',
        sunoKey: 'F Nahawand',
        labelAr: 'نهاوند فا (F Nahawand)',
        reasonAr: 'أنسب طبقة للثنائيات الطربية الشاعرية بتوازن هارموني راقٍ.',
        moods: ['رومانسي', 'حزين', 'نوستالجيا'],
      },
      {
        id: 'g-bayati',
        sunoKey: 'G Bayati',
        labelAr: 'بياتي صول (G Bayati)',
        reasonAr: 'يتيح حواراً طربياً أصيلاً بين الصوت الرجالي والنسائي.',
        moods: ['هادئ', 'اجتماعي'],
      },
      {
        id: 'c-rast',
        sunoKey: 'C Rast',
        labelAr: 'راست دو (C Rast)',
        reasonAr: 'مقام وقور ومشرق للأوبريت والغناء الثنائي الكلاسيكي.',
        moods: ['فخر وتحدي', 'حماسي', 'كوميدي'],
      },
      {
        id: 'e-hijaz',
        sunoKey: 'E Hijaz',
        labelAr: 'حجاز مي (E Hijaz)',
        reasonAr: 'درامية شرقية غنية في المقاطع المتبادلة.',
        moods: ['حزين', 'فخر وتحدي'],
      },
    ],
  },
  rap: {
    male: [
      {
        id: 'd-minor',
        sunoKey: 'D Minor',
        labelAr: 'ري الصغير (D Minor)',
        reasonAr: 'طبقة راب رجالية مركّزة تترك مساحة واضحة لنطق القوافي فوق إيقاع الـ Boom-Bap.',
        moods: ['اجتماعي', 'فخر وتحدي', 'حزين'],
      },
      {
        id: 'c-minor',
        sunoKey: 'C Minor',
        labelAr: 'دو الصغير (C Minor)',
        reasonAr: 'عمق سينمائي داكن مثالي للراب الواقعي والعتاب.',
        moods: ['حزين', 'نوستالجيا', 'هادئ'],
      },
      {
        id: 'e-phrygian',
        sunoKey: 'E Phrygian',
        labelAr: 'فريجيان مي (E Phrygian)',
        reasonAr: 'توتر إيقاعي حاد ومناسب للهوك القوي والتحدي.',
        moods: ['حماسي', 'فخر وتحدي'],
      },
      {
        id: 'a-minor',
        sunoKey: 'A Minor',
        labelAr: 'لا الصغير (A Minor)',
        reasonAr: 'سلم مرن يتماشى مع عينات العود والبيانو الحزينة بسلاسة.',
        moods: ['رومانسي', 'نوستالجيا', 'كوميدي'],
      },
    ],
    female: [
      {
        id: 'g-minor',
        sunoKey: 'G Minor',
        labelAr: 'صول الصغير (G Minor)',
        reasonAr: 'يبرز نبرة الراب النسائي الواثق دون تداخل مع ترددات الباص.',
        moods: ['فخر وتحدي', 'اجتماعي', 'حماسي'],
      },
      {
        id: 'f-minor',
        sunoKey: 'F Minor',
        labelAr: 'فا الصغير (F Minor)',
        reasonAr: 'عمق عاطفي وقوة في الهوك المغنّى والمقاطع السريعة.',
        moods: ['حزين', 'نوستالجيا'],
      },
      {
        id: 'a-phrygian',
        sunoKey: 'A Phrygian',
        labelAr: 'فريجيان لا (A Phrygian)',
        reasonAr: 'طابع حازم وهجومي متميز لأداء الراب القوي.',
        moods: ['حماسي', 'فخر وتحدي'],
      },
      {
        id: 'e-minor',
        sunoKey: 'E Minor',
        labelAr: 'مي الصغير (E Minor)',
        reasonAr: 'انسيابية ممتازة للراب الميلودي والهوك العاطفي.',
        moods: ['رومانسي', 'هادئ', 'كوميدي'],
      },
    ],
    duet: [
      {
        id: 'f-minor',
        sunoKey: 'F Minor',
        labelAr: 'فا الصغير (F Minor)',
        reasonAr: 'توازن ممتاز بين الراب الرجالي العميق والهوك النسائي المشرق.',
        moods: ['اجتماعي', 'حزين', 'فخر وتحدي'],
      },
      {
        id: 'g-minor',
        sunoKey: 'G Minor',
        labelAr: 'صول الصغير (G Minor)',
        reasonAr: 'يمنح وضوحاً عالياً للتناوب السريع بين الصوتين.',
        moods: ['حماسي', 'رومانسي'],
      },
      {
        id: 'e-minor',
        sunoKey: 'E Minor',
        labelAr: 'مي الصغير (E Minor)',
        reasonAr: 'مرن جداً لعينات البيانو والعود في الدويتو.',
        moods: ['نوستالجيا', 'هادئ', 'كوميدي'],
      },
      {
        id: 'd-phrygian',
        sunoKey: 'D Phrygian',
        labelAr: 'فريجيان ري (D Phrygian)',
        reasonAr: 'توتر درامي مناسب لثنائيات التحدي والراب الحماسي.',
        moods: ['فخر وتحدي', 'حماسي'],
      },
    ],
  },
  explosive_rap: {
    male: [
      {
        id: 'c-sharp-minor',
        sunoKey: 'C# Minor',
        labelAr: 'دو دييز الصغير (C# Minor)',
        reasonAr: 'طبقة درامية مشحونة تمنح البيانو الحاد والتدفق السريع (Double-Time) حدة وانفجاراً عالياً في Suno.',
        moods: ['فخر وتحدي', 'حماسي', 'حزين'],
      },
      {
        id: 'd-minor',
        sunoKey: 'D Minor',
        labelAr: 'ري الصغير (D Minor)',
        reasonAr: 'يبرز مخارج القوافي المركبة بوضوح فوق طبلة الـ Snare القوية والوتريات الدرامية.',
        moods: ['اجتماعي', 'فخر وتحدي', 'نوستالجيا'],
      },
      {
        id: 'f-minor',
        sunoKey: 'F Minor',
        labelAr: 'فا الصغير (F Minor)',
        reasonAr: 'طاقة باص 808 ضخمة ترفع الذروة الانفجارية في الكورس والمقاطع السريعة.',
        moods: ['حماسي', 'حزين'],
      },
      {
        id: 'e-harmonic-minor',
        sunoKey: 'E Harmonic Minor',
        labelAr: 'مي الصغير التوافقي (E Harmonic Minor)',
        reasonAr: 'توتر سينمائي حاد مثالي للسرد الغاضب والتصاعد الانفعالي المتواصل.',
        moods: ['رومانسي', 'هادئ', 'كوميدي'],
      },
    ],
    female: [
      {
        id: 'g-sharp-minor',
        sunoKey: 'G# Minor',
        labelAr: 'صول دييز الصغير (G# Minor)',
        reasonAr: 'يمنح الراب النسائي السريع سطوعاً وحزماً فائقاً فوق البيانو الدرامي والإيقاع القوي.',
        moods: ['فخر وتحدي', 'حماسي', 'حزين'],
      },
      {
        id: 'a-minor',
        sunoKey: 'A Minor',
        labelAr: 'لا الصغير (A Minor)',
        reasonAr: 'طبقة صافية ومريحة لسرعة الإلقاء وتعدّد القوافي الداخلية دون تداخل مع الباص.',
        moods: ['اجتماعي', 'نوستالجيا'],
      },
      {
        id: 'f-sharp-minor',
        sunoKey: 'F# Minor',
        labelAr: 'فا دييز الصغير (F# Minor)',
        reasonAr: 'طابع مظلم ومتوتر يبرز الانفجار الصوتي في الكورس.',
        moods: ['حزين', 'فخر وتحدي'],
      },
      {
        id: 'b-harmonic-minor',
        sunoKey: 'B Harmonic Minor',
        labelAr: 'سي الصغير التوافقي (B Harmonic Minor)',
        reasonAr: 'درامية حادة تعزّز الأداء السريع والتحولات الإيقاعية.',
        moods: ['رومانسي', 'هادئ', 'كوميدي'],
      },
    ],
    duet: [
      {
        id: 'f-minor',
        sunoKey: 'F Minor',
        labelAr: 'فا الصغير (F Minor)',
        reasonAr: 'توازن قوي بين الإلقاء الرجالي السريع والذروة النسائية الدرامية في الكورس.',
        moods: ['فخر وتحدي', 'حماسي', 'حزين'],
      },
      {
        id: 'e-minor',
        sunoKey: 'E Minor',
        labelAr: 'مي الصغير (E Minor)',
        reasonAr: 'يسمح بتبادل سريع وحاد بين الصوتين مع بيانو درامي واضح.',
        moods: ['اجتماعي', 'نوستالجيا'],
      },
      {
        id: 'g-minor',
        sunoKey: 'G Minor',
        labelAr: 'صول الصغير (G Minor)',
        reasonAr: 'طاقة عالية متزنة للكورس الانفجاري المشترك.',
        moods: ['رومانسي', 'كوميدي'],
      },
      {
        id: 'd-harmonic-minor',
        sunoKey: 'D Harmonic Minor',
        labelAr: 'ري الصغير التوافقي (D Harmonic Minor)',
        reasonAr: 'توتر مسرحي متصاعد يناسب ثنائيات التحدي.',
        moods: ['هادئ', 'حزين'],
      },
    ],
  },
  trap: {
    male: [
      {
        id: 'f-minor',
        sunoKey: 'F Minor',
        labelAr: 'فا الصغير (F Minor)',
        reasonAr: 'أفضل طبقة رنين لباص 808 العميق (~43 Hz) مع تدفق التراب الرجالي المظلم.',
        moods: ['فخر وتحدي', 'حماسي', 'حزين'],
      },
      {
        id: 'eb-minor',
        sunoKey: 'Eb Minor',
        labelAr: 'مي بيمول الصغير (Eb Minor)',
        reasonAr: 'أجواء ليلية ثقيلة وهوك أوتوتيون متماسك جداً في Suno.',
        moods: ['حزين', 'نوستالجيا', 'هادئ'],
      },
      {
        id: 'c-sharp-phrygian',
        sunoKey: 'C# Phrygian',
        labelAr: 'فريجيان دو دييز (C# Phrygian)',
        reasonAr: 'لمسة شرقية غامضة ومظلمة تناسب التراب العربي الحديث.',
        moods: ['فخر وتحدي', 'اجتماعي', 'حماسي'],
      },
      {
        id: 'g-minor',
        sunoKey: 'G Minor',
        labelAr: 'صول الصغير (G Minor)',
        reasonAr: 'طبقة حديثة تبرز الهوك الميلودي والـ Hi-Hats الحادة.',
        moods: ['رومانسي', 'كوميدي'],
      },
    ],
    female: [
      {
        id: 'g-minor',
        sunoKey: 'G Minor',
        labelAr: 'صول الصغير (G Minor)',
        reasonAr: 'توازن مثالي بين عمق الـ 808 ووضوح الهوك النسائي الممشوق.',
        moods: ['فخر وتحدي', 'حماسي', 'رومانسي'],
      },
      {
        id: 'f-sharp-minor',
        sunoKey: 'F# Minor',
        labelAr: 'فا دييز الصغير (F# Minor)',
        reasonAr: 'نغمة تراب ليلية بارزة تمنح الأوتوتيون بريقاً متزناً.',
        moods: ['حزين', 'نوستالجيا', 'هادئ'],
      },
      {
        id: 'a-phrygian',
        sunoKey: 'A Phrygian',
        labelAr: 'فريجيان لا (A Phrygian)',
        reasonAr: 'حضور قوي وهجومي بطابع شرقي عصري.',
        moods: ['فخر وتحدي', 'اجتماعي'],
      },
      {
        id: 'e-minor',
        sunoKey: 'E Minor',
        labelAr: 'مي الصغير (E Minor)',
        reasonAr: 'خيار ناعم للتراب الميلودي والهوك العاطفي.',
        moods: ['رومانسي', 'كوميدي'],
      },
    ],
    duet: [
      {
        id: 'f-minor',
        sunoKey: 'F Minor',
        labelAr: 'فا الصغير (F Minor)',
        reasonAr: 'يجمع بين أقوى رنين لباص 808 وتكامل الصوت الرجالي والنسائي.',
        moods: ['فخر وتحدي', 'حماسي', 'حزين'],
      },
      {
        id: 'g-minor',
        sunoKey: 'G Minor',
        labelAr: 'صول الصغير (G Minor)',
        reasonAr: 'مناسب لتداخل التراب السريع مع الكورس الميلودي.',
        moods: ['رومانسي', 'اجتماعي'],
      },
      {
        id: 'e-phrygian',
        sunoKey: 'E Phrygian',
        labelAr: 'فريجيان مي (E Phrygian)',
        reasonAr: 'يضيف توتراً سينمائياً لثنائيات التراب.',
        moods: ['نوستالجيا', 'فخر وتحدي'],
      },
      {
        id: 'd-minor',
        sunoKey: 'D Minor',
        labelAr: 'ري الصغير (D Minor)',
        reasonAr: 'سلم مظلم مستقر ومريح للصوتين.',
        moods: ['هادئ', 'كوميدي'],
      },
    ],
  },
  rnb: {
    male: [
      {
        id: 'c-minor',
        sunoKey: 'C Minor',
        labelAr: 'دو الصغير (C Minor)',
        reasonAr: 'دفء مخملي لـ R&B العربي يبرز البيانو الكهربائي وانتقالات الفالسيتو.',
        moods: ['رومانسي', 'حزين', 'هادئ'],
      },
      {
        id: 'd-dorian',
        sunoKey: 'D Dorian',
        labelAr: 'دوريان ري (D Dorian)',
        reasonAr: 'ملمس ناعم وأنيق لأجواء السهر والإيقاع الهادئ 75 BPM.',
        moods: ['نوستالجيا', 'هادئ', 'رومانسي'],
      },
      {
        id: 'bb-major',
        sunoKey: 'Bb Major',
        labelAr: 'سي بيمول الكبير (Bb Major)',
        reasonAr: 'إحساس رومانسي مشرق ودافئ للغناء السلس.',
        moods: ['رومانسي', 'اجتماعي', 'كوميدي'],
      },
      {
        id: 'f-minor',
        sunoKey: 'F Minor',
        labelAr: 'فا الصغير (F Minor)',
        reasonAr: 'عمق عاطفي متصاعد مناسب للكورس المؤثر.',
        moods: ['حزين', 'فخر وتحدي', 'حماسي'],
      },
    ],
    female: [
      {
        id: 'g-minor',
        sunoKey: 'G Minor',
        labelAr: 'صول الصغير (G Minor)',
        reasonAr: 'نطاق حريري مثالي للصوت النسائي الهادئ والـ R&B الحميمي.',
        moods: ['رومانسي', 'حزين', 'هادئ'],
      },
      {
        id: 'a-dorian',
        sunoKey: 'A Dorian',
        labelAr: 'دوريان لا (A Dorian)',
        reasonAr: 'يعطي إشراقة ناعمة وانسيابية عالية في الـ Runs الصوتية.',
        moods: ['نوستالجيا', 'رومانسي', 'اجتماعي'],
      },
      {
        id: 'eb-major',
        sunoKey: 'Eb Major',
        labelAr: 'مي بيمول الكبير (Eb Major)',
        reasonAr: 'طبقة دافئة ومشرقة للكوردات الجازية الهادئة.',
        moods: ['هادئ', 'كوميدي', 'حماسي'],
      },
      {
        id: 'f-minor',
        sunoKey: 'F Minor',
        labelAr: 'فا الصغير (F Minor)',
        reasonAr: 'يعزز الحضور العاطفي الدرامي في الجسر واللازمة.',
        moods: ['حزين', 'فخر وتحدي'],
      },
    ],
    duet: [
      {
        id: 'f-minor',
        sunoKey: 'F Minor',
        labelAr: 'فا الصغير (F Minor)',
        reasonAr: 'طبقة رومانسية ذهبية للثنائيات الغنائية الدافئة.',
        moods: ['رومانسي', 'حزين', 'نوستالجيا'],
      },
      {
        id: 'g-dorian',
        sunoKey: 'G Dorian',
        labelAr: 'دوريان صول (G Dorian)',
        reasonAr: 'توازن مريح للهارموني المزدوج والبيانو الكهربائي.',
        moods: ['هادئ', 'رومانسي'],
      },
      {
        id: 'eb-major',
        sunoKey: 'Eb Major',
        labelAr: 'مي بيمول الكبير (Eb Major)',
        reasonAr: 'مشرق وانسيابي للتناغم الرومانسي المبهج.',
        moods: ['اجتماعي', 'كوميدي', 'حماسي'],
      },
      {
        id: 'e-minor',
        sunoKey: 'E Minor',
        labelAr: 'مي الصغير (E Minor)',
        reasonAr: 'يسمح بانتقالات هادئة وسلسة بين الصوتين.',
        moods: ['فخر وتحدي', 'حزين'],
      },
    ],
  },
  epic_soundtrack: {
    male: [
      {
        id: 'd-minor',
        sunoKey: 'D Minor',
        labelAr: 'ري الصغير (D Minor)',
        reasonAr: 'الطبقة السينمائية الملحمية الأولى — تمنح النحاسيات والوتريات وقرع الطبول هيبة قصوى.',
        moods: ['فخر وتحدي', 'حماسي', 'حزين'],
      },
      {
        id: 'c-minor',
        sunoKey: 'C Minor',
        labelAr: 'دو الصغير (C Minor)',
        reasonAr: 'عمق أوركسترالي مهيب ومثالي للتصاعد الدرامي.',
        moods: ['حزين', 'نوستالجيا', 'اجتماعي'],
      },
      {
        id: 'd-dorian',
        sunoKey: 'D Dorian',
        labelAr: 'دوريان ري (D Dorian)',
        reasonAr: 'طابع بطولي وأملي متصاعد يناسب الكورال الملحمي.',
        moods: ['رومانسي', 'هادئ', 'حماسي'],
      },
      {
        id: 'e-minor',
        sunoKey: 'E Minor',
        labelAr: 'مي الصغير (E Minor)',
        reasonAr: 'وضوح عالٍ للأصوات الأوركسترالية والجمل الشعرية الفصحى.',
        moods: ['كوميدي', 'فخر وتحدي'],
      },
    ],
    female: [
      {
        id: 'g-minor',
        sunoKey: 'G Minor',
        labelAr: 'صول الصغير (G Minor)',
        reasonAr: 'طبقة أوركسترالية تحلق بالصوت النسائي فوق الوتريات والنحاسيات بوضوح سينمائي.',
        moods: ['حزين', 'فخر وتحدي', 'حماسي'],
      },
      {
        id: 'a-minor',
        sunoKey: 'A Minor',
        labelAr: 'لا الصغير (A Minor)',
        reasonAr: 'مثالية للصوت السوبرانو والأداء الدرامي المؤثر.',
        moods: ['رومانسي', 'نوستالجيا', 'هادئ'],
      },
      {
        id: 'f-minor',
        sunoKey: 'F Minor',
        labelAr: 'فا الصغير (F Minor)',
        reasonAr: 'تجمع بين الدفء العاطفي والذروة الملحمية الضخمة.',
        moods: ['حزين', 'اجتماعي'],
      },
      {
        id: 'g-dorian',
        sunoKey: 'G Dorian',
        labelAr: 'دوريان صول (G Dorian)',
        reasonAr: 'طابع أسطوري حالم يبرز الكورال والآلات النفخية.',
        moods: ['كوميدي', 'حماسي'],
      },
    ],
    duet: [
      {
        id: 'e-minor',
        sunoKey: 'E Minor',
        labelAr: 'مي الصغير (E Minor)',
        reasonAr: 'نطاق سينمائي متوازن يجمع الكورال والدويتو في الذروة الأوركسترالية.',
        moods: ['فخر وتحدي', 'حماسي', 'حزين'],
      },
      {
        id: 'd-minor',
        sunoKey: 'D Minor',
        labelAr: 'ري الصغير (D Minor)',
        reasonAr: 'ثقل أوركسترالي كلاسيكي وتناغم قوي بين الصوتين.',
        moods: ['اجتماعي', 'نوستالجيا'],
      },
      {
        id: 'g-minor',
        sunoKey: 'G Minor',
        labelAr: 'صول الصغير (G Minor)',
        reasonAr: 'درامية واسعة للثنائيات العاطفية والبطولية.',
        moods: ['رومانسي', 'هادئ'],
      },
      {
        id: 'c-minor',
        sunoKey: 'C Minor',
        labelAr: 'دو الصغير (C Minor)',
        reasonAr: 'فخامة مسرحية مهيبة مع النحاسيات والطبول.',
        moods: ['كوميدي', 'فخر وتحدي'],
      },
    ],
  },
};

function resolvePoolKey(styleId: string): string {
  if (
    styleId === 'rai' ||
    styleId === 'rai_90s' ||
    styleId === 'flamenco_pop' ||
    styleId === 'turkish_arabesk' ||
    styleId === 'fado_portugues'
  ) {
    return 'rai';
  }
  if (styleId === 'explosive_rap') return 'explosive_rap';
  if (
    styleId === 'latin_trap' ||
    styleId === 'french_afro' ||
    styleId === 'khiphop' ||
    styleId === 'funk_carioca'
  ) {
    return 'trap';
  }
  if (
    styleId === 'rap' ||
    styleId === 'moroccan_rap' ||
    styleId === 'french_rap' ||
    styleId === 'english_rap' ||
    styleId === 'deutschrap' ||
    styleId === 'turkish_rap' ||
    styleId === 'italian_rap' ||
    styleId === 'desi_hiphop' ||
    styleId === 'reggaeton'
  ) {
    return 'rap';
  }
  if (
    styleId === 'english_rock' ||
    styleId === 'german_rock' ||
    styleId === 'anatolian_rock' ||
    styleId === 'anime_rock'
  ) {
    return 'epic_soundtrack';
  }
  if (styleId === 'sufi_qawwali') {
    return 'classic_tarab';
  }
  if (STYLE_SCALE_POOLS[styleId]) return styleId;
  return 'rnb';
}

export function analyzeVocalRange(
  styleId: string,
  voice: SongVoice,
  mood: SongMood
): VocalRangeAnalysis {
  const voiceProfile = VOICE_PROFILES[voice] || VOICE_PROFILES['صوت رجالي'];
  const pool = STYLE_SCALE_POOLS[resolvePoolKey(styleId)] || STYLE_SCALE_POOLS.shaabi;
  const bucketKey =
    voiceProfile.tonicShift === 'female'
      ? 'female'
      : voiceProfile.tonicShift === 'duet'
      ? 'duet'
      : 'male';

  const candidates = pool[bucketKey];
  const recommended =
    candidates.find((item) => item.moods.includes(mood)) || candidates[0];
  const alternatives = candidates.filter((item) => item.id !== recommended.id);

  return {
    registerLabelAr: voiceProfile.registerLabelAr,
    registerLabelEn: voiceProfile.registerLabelEn,
    comfortableRange: voiceProfile.comfortableRange,
    frequencyWindow: voiceProfile.frequencyWindow,
    recommended,
    alternatives,
    allOptions: [recommended, ...alternatives],
  };
}
