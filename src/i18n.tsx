import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  MusicalTagCategory,
  SONG_LANGUAGES,
  SongLanguageId,
  SongLength,
  SongMood,
  SongVoice,
  UILanguage,
} from './types.ts';

export interface UILanguageMeta {
  code: UILanguage;
  shortLabel: string;
  nativeName: string;
  dir: 'rtl' | 'ltr';
}

export const UI_LANGUAGES: UILanguageMeta[] = [
  { code: 'ar', shortLabel: 'AR', nativeName: 'العربية', dir: 'rtl' },
  { code: 'en', shortLabel: 'EN', nativeName: 'English', dir: 'ltr' },
  { code: 'fr', shortLabel: 'FR', nativeName: 'Français', dir: 'ltr' },
  { code: 'es', shortLabel: 'ES', nativeName: 'Español', dir: 'ltr' },
  { code: 'de', shortLabel: 'DE', nativeName: 'Deutsch', dir: 'ltr' },
  { code: 'tr', shortLabel: 'TR', nativeName: 'Türkçe', dir: 'ltr' },
];

export interface UIStrings {
  appName: string;
  docTitle: string;
  navStudio: string;
  navHistory: string;
  navFavorites: string;
  navGuides: string;
  newSong: string;
  languageMenuLabel: string;
  heroTitle: string;
  heroSubtitle: (count: number) => string;
  topicCardTitle: string;
  topicCardTitleKeep: string;
  topicCardDesc: string;
  topicCardDescKeep: string;
  topicPlaceholder: string;
  topicPlaceholderKeep: string;
  clear: string;
  keepLyricsLabel: string;
  keepLyricsDesc: string;
  generateFromIdea: string;
  generateMelodyOnlyBtn: string;
  generating: string;
  generatingMelodyOnly: string;
  audioSectionTitle: string;
  audioSectionDesc: string;
  audioDropPrompt: string;
  controlsTitle: (count: number) => string;
  controlsDesc: string;
  styleSectionLabel: string;
  songLangSectionLabel: string;
  songLangSectionDesc: string;
  songLangAuto: string;
  moodSectionLabel: string;
  lengthSectionLabel: string;
  voiceSectionLabel: string;
  vocalRangeTitle: string;
  vocalRangeDesc: string;
  autoLabel: string;
  comfortableRangeLabel: string;
  recommendedKeyLabel: string;
  applyKeyBtn: string;
  appliedKeyBtn: string;
  altKeysLabel: (styleLabel: string) => string;
  extractedMelodyKeyLabel: string;
  useMelodyKeyBtn: string;
  bpmLabel: string;
  resetBpm: (bpm: number) => string;
  bpmSlow: string;
  bpmMid: string;
  bpmFast: string;
  bpmFromMelody: (bpm: number) => string;
  sunoPreviewLabel: string;
  tagsTitle: string;
  tagsDesc: string;
  tagsSelected: (n: number) => string;
  tagsShowMore: string;
  tagsShowLess: string;
  tagsRecommendedFor: (style: string) => string;
  tagsApplyRecommended: string;
  tagsRecommendedApplied: string;
  tashkeelTitle: string;
  tashkeelDesc: string;
  nonArabicScriptNote: (lang: string) => string;
  generateMainBtn: string;
  generateMainMelodyBtn: string;
  generatingMain: string;
  generatingMainMelody: string;
  outputErrorTitle: string;
  retryBtn: string;
  retryAfter: (sec: number) => string;
  emptyStageTitle: string;
  emptyStageDesc: (count: number) => string;
  emptyCard1Title: (count: number) => string;
  emptyCard1Desc: string;
  emptyCard2Title: string;
  emptyCard2Desc: string;
  emptyCard3Title: string;
  emptyCard3Desc: string;
  quickPresetsTitle: (count: number) => string;
  onExtractedMelody: string;
  keptLyricsTag: string;
  favorite: string;
  favorited: string;
  downloadTxt: string;
  changeMelodyOnly: string;
  changeMelodyOnlyTitle: string;
  rewriteSameMeter: string;
  rewriteSameMeterTitle: string;
  rewritingSameMeter: string;
  undoRewrite: string;
  rewriteSuccessBadge: string;
  regenerate: string;
  styleOfMusicTitle: string;
  styleOfMusicDesc: string;
  copyStyle: string;
  copied: string;
  lyricsTitle: string;
  lyricsBracketsHint: string;
  formatText: string;
  formatted: string;
  edit: string;
  formattedView: string;
  copyLyrics: string;
  melodyAlignmentLabel: (words: number, notes: number) => string;
  sunoNotePrefix: string;
  footerTagline: (count: number) => string;
  footerSunoGuide: string;
  footerAdsense: string;
  footerAdmin: string;
  tabAdsense: string;
  tabSunoGuide: string;
  historyEmptyFavTitle: string;
  historyEmptyFavDesc: string;
  historyBrowseArchive: (n: number) => string;
  historyGenerateNew: string;
  historyEmptyTitle: string;
  historyEmptyDesc: string;
  historyBackStudio: string;
  historySearchFav: string;
  historySearchAll: string;
  historyAll: (n: number) => string;
  historyFavs: (n: number) => string;
  historyClearFavs: string;
  historyClearAll: string;
  historyNoFavsYet: string;
  historyNoResults: string;
  historyOpenStudio: string;
  historyCopyStyle: string;
  historyAllStyles: (n: number) => string;
  historyFilterByStyle: string;
  historyResetFilters: string;
  historyCustomTagsTitle: string;
  historyAllCustomTags: (n: number) => string;
  historyNewTagBtn: string;
  historyNewTagPlaceholder: string;
  historyCreateTag: string;
  historyManageTags: string;
  historyDoneManageTags: string;
  historyAssignTagBtn: string;
  historyNoCustomTagsHint: string;
  historyQuickAddTagPlaceholder: string;
  historyTagDuplicate: string;
  historyDeleteTagAria: string;
  historyRemoveTagFromSongAria: string;
  errMissingLyricsForMelody: string;
  sec01Audio: string;
  sec02Identity: string;
  sec03Lyrics: string;
  emptyLyricsHeadline: string;
  advancedSettingsLabel: string;
  resetAllBtn: string;
  pasteRefLyricsToggle: string;
  styleTipsToggle: string;
  shortStyleLabel: string;
  shortLangLabel: string;
  shortVoiceLabel: string;
}

const STRINGS: Record<UILanguage, UIStrings> = {
  ar: {
    appName: 'قافية',
    docTitle: 'قافية | مولّد كلمات الأغاني وبرومبت Suno',
    navStudio: 'الاستوديو',
    navHistory: 'الأرشيف',
    navFavorites: 'المفضلة',
    navGuides: 'الأدلة و AdSense',
    newSong: 'أغنية جديدة',
    languageMenuLabel: 'لغة التطبيق',
    heroTitle: 'مولّد كلمات الأغاني + برومبت Suno',
    heroSubtitle: (count) =>
      `أرفق أغنية للاستلهام أو اختر من ${count} نمطاً موسيقياً وبـ 12 لغة عالمية لإبداع حر متوافق مع Suno.com.`,
    topicCardTitle: 'فكرة وموضوع الأغنية',
    topicCardTitleKeep: 'كلمات الأغنية (تبقى كما هي — لحن فقط)',
    topicCardDesc:
      'اكتب قصتك أو المشاعر أو أي فكرة تريد تحويلها إلى أغنية كاملة — أو اتركه فارغاً للإبداع الحر',
    topicCardDescKeep:
      'الصق كلمات أغنيتك هنا وستبقى محفوظة حرفياً دون أي تعديل، وسيتم توليد لحن وبرومبت Suno لها فقط',
    topicPlaceholder:
      'مثال: قصة حنين إلى ليالي وهران القديمة بعد سنوات من الغربة، عتاب رومانسي صادق بين قلبين، أو رحلة طموح من شوارع الدار البيضاء نحو القمة...',
    topicPlaceholderKeep:
      'الصق كلمات أغنيتك الكاملة هنا (يمكنك تضمين وسوم مثل [VERSE] و [CHORUS])... لن نغيّر أي كلمة، سنصمم لها لحناً وتوزيعاً مناسباً لـ Suno فقط.',
    clear: 'مسح',
    keepLyricsLabel: 'عدم تغيير الكلمات (إضافة لحن وتوزيع فقط)',
    keepLyricsDesc: 'يحافظ على كلماتك حرفياً كما هي ويولّد لها برومبت لحن وتوزيع جديد لـ Suno',
    generateFromIdea: 'ولّد الأغنية من هذه الفكرة',
    generateMelodyOnlyBtn: 'أضف لحناً لهذه الكلمات فقط',
    generating: 'جاري التوليد...',
    generatingMelodyOnly: 'جاري تصميم اللحن فقط...',
    audioSectionTitle: '1. الأغنية المرجعية (الكلمات أو اللحن)',
    audioSectionDesc: 'ارفع أي أغنية لاستخراج كلماتها أو تحليل لحنها وتطبيقه على كلمات جديدة',
    audioDropPrompt: 'اسحب ملف الأغنية هنا أو اضغط للاختيار',
    controlsTitle: (count) => `2. إعدادات الأغنية (${count} نمطاً)`,
    controlsDesc: 'اختر النمط واللغة العالمية والمزاج لإبداع حر متوافق مع Suno',
    styleSectionLabel: 'الأسلوب واللون الموسيقي',
    songLangSectionLabel: 'لغة كلمات الأغنية (لغات عالمية)',
    songLangSectionDesc: 'اختر لغة الأغنية لتتغير الأنماط الموسيقية تلقائياً حسب الألوان الخاصة بكل لغة، أو اختر "الكل" لعرض جميع الأنماط',
    songLangAuto: 'كل اللغات (الكل)',
    moodSectionLabel: 'المزاج العام',
    lengthSectionLabel: 'طول الأغنية',
    voiceSectionLabel: 'نوع الصوت',
    vocalRangeTitle: 'تحليل النطاق الصوتي (Key / Scale)',
    vocalRangeDesc: 'يقترح الطبقة والمقام الأنسب للنمط والصوت لتوافق أعلى مع Suno',
    autoLabel: 'تلقائي',
    comfortableRangeLabel: 'النطاق الصوتي المريح',
    recommendedKeyLabel: 'الطبقة المقترحة الأنسب',
    applyKeyBtn: 'تطبيق الطبقة المقترحة',
    appliedKeyBtn: 'الطبقة المقترحة مطبّقة ✓',
    altKeysLabel: (styleLabel) => `طبقات ومقامات بديلة متوافقة مع ${styleLabel}:`,
    extractedMelodyKeyLabel: 'مقام اللحن المستخرج:',
    useMelodyKeyBtn: 'استخدام مقام اللحن',
    bpmLabel: 'سرعة الإيقاع (BPM)',
    resetBpm: (bpm) => `إعادة (${bpm})`,
    bpmSlow: '55 BPM (بطيء)',
    bpmMid: '115 BPM (متوسط)',
    bpmFast: '180 BPM (سريع)',
    bpmFromMelody: (bpm) => `مضبوط مبدئياً على اللحن المستخرج (${bpm} BPM)`,
    sunoPreviewLabel: 'معاينة برومبت Suno (يتحدّث تلقائياً مع السرعة واللغة والطبقة والتصنيفات):',
    tagsTitle: 'تصنيفات وآلات موسيقية إضافية (اختياري)',
    tagsDesc: 'اختر آلات معينة لتُضاف تلقائياً إلى برومبت Suno النهائي',
    tagsSelected: (n) => `${n} محدد`,
    tagsShowMore: 'عرض جميع الآلات والتصنيفات الأخرى',
    tagsShowLess: 'إخفاء الآلات الإضافية',
    tagsRecommendedFor: (style) => `مقترحة لنمط «${style}»`,
    tagsApplyRecommended: 'تطبيق أبرز 3',
    tagsRecommendedApplied: 'تم تطبيق الأبرز',
    tashkeelTitle: 'تشكيل الكلمات (حركات النطق)',
    tashkeelDesc: 'يساعد محرك Suno على نطق الكلمات العربية بدقة أعلى',
    nonArabicScriptNote: (lang) =>
      `ستُكتب الكلمات باللغة المختارة (${lang}) وبحروفها الأصلية لضمان النطق الصحيح في Suno.`,
    generateMainBtn: 'ولّد الكلمات + Style',
    generateMainMelodyBtn: 'إضافة لحن فقط (بدون تغيير الكلمات)',
    generatingMain: 'جارٍ الكتابة وتجهيز برومبت Suno...',
    generatingMainMelody: 'جارٍ تصميم اللحن مع الحفاظ على الكلمات...',
    outputErrorTitle: 'تعذر توليد الأغنية',
    retryBtn: 'المحاولة مجدداً',
    retryAfter: (sec) => `المحاولة مجدداً بعد ${sec} ثانية`,
    emptyStageTitle: 'مسرح الإخراج والكتابة',
    emptyStageDesc: (count) =>
      `إبداع حر بدون قوالب مكررة: ستظهر هنا صيغة Style of Music بالإنجليزية إلى جانب كلمات أصلية بـ ${count} نمطاً وبـ 12 لغة عالمية جاهزة لمنصة Suno.`,
    emptyCard1Title: (count) => `${count} نمطاً و 12 لغة`,
    emptyCard1Desc: 'عربية ومغاربية وإنجليزية وفرنسية وإسبانية وألمانية وتركية وإيطالية ويابانية وكورية وهندية.',
    emptyCard2Title: 'هندسة اللحن و Style',
    emptyCard2Desc:
      'وصف لحني وتوزيعي شامل بالإنجليزية (لا يتجاوز 1000 حرف) يشمل الآلات والمقام وتطور الأقسام وBPM لـ Suno.',
    emptyCard3Title: 'إبداع حر 100%',
    emptyCard3Desc: 'توليد مباشر دون أمثلة مقيدة في البرومبت مع وسوم البنية القياسية لـ Suno.',
    quickPresetsTitle: (count) => `تجارب سريعة من الأنماط الـ${count}`,
    onExtractedMelody: 'على اللحن المستخرج',
    keptLyricsTag: 'كلمات محفوظة (لحن فقط)',
    favorite: 'تفضيل',
    favorited: 'مفضلة',
    downloadTxt: 'تحميل .txt',
    changeMelodyOnly: 'تغيير اللحن فقط',
    changeMelodyOnlyTitle: 'يولّد لحناً وتوزيعاً جديداً وفق إعداداتك الحالية دون تغيير أي كلمة',
    rewriteSameMeter: 'تغيير الكلمات بنفس الوزن',
    rewriteSameMeterTitle: 'يعيد صياغة الكلمات بمفردات جديدة مع الحفاظ على نفس الوزن الشعري والقافية والمعنى',
    rewritingSameMeter: 'جاري تغيير الكلمات بنفس الوزن...',
    undoRewrite: 'استعادة الكلمات السابقة',
    rewriteSuccessBadge: 'تم تغيير الكلمات مع الحفاظ على الوزن الشعري والمعنى',
    regenerate: 'إعادة التوليد',
    styleOfMusicTitle: 'اللحن والتوزيع (Style of Music)',
    styleOfMusicDesc: 'وصف لحني شامل ومكثف لـ Suno (لا يتجاوز 1000 حرف)',
    copyStyle: 'نسخ اللحن / Style',
    copied: 'تم النسخ',
    lyricsTitle: 'كلمات الأغنية (Lyrics)',
    lyricsBracketsHint: 'كل ما بين [...] توجيهات لـ Suno ولا يُغنّى',
    formatText: 'تنسيق النص',
    formatted: 'تم التنسيق',
    edit: 'تعديل',
    formattedView: 'عرض منسق',
    copyLyrics: 'نسخ الكلمات',
    melodyAlignmentLabel: (words, notes) => `محاذاة الكلمات مع اللحن (${words} كلمة على ${notes} نغمة)`,
    sunoNotePrefix: 'ملاحظة هندسة الصوت:',
    footerTagline: (count) => `قافية — مولّد كلمات الأغاني (${count} نمطاً) ولغات عالمية لـ Suno`,
    footerSunoGuide: 'دليل Suno',
    footerAdsense: 'تعليمات AdSense وسياسة الخصوصية',
    footerAdmin: 'عداد المسؤول',
    tabAdsense: 'تعليمات Google AdSense',
    tabSunoGuide: 'دليل هندسة Suno',
    historyEmptyFavTitle: 'قائمة المفضلة فارغة حالياً',
    historyEmptyFavDesc:
      'اضغط على أيقونة القلب بجانب أي أغنية في الأرشيف أو في الاستوديو لحفظها هنا والوصول السريع إليها في أي وقت.',
    historyBrowseArchive: (n) => `تصفح الأرشيف (${n})`,
    historyGenerateNew: 'توليد أغنية جديدة',
    historyEmptyTitle: 'الأرشيف فارغ حالياً',
    historyEmptyDesc:
      'كل أغنية تقوم بتوليدها تُحفظ تلقائياً هنا في متصفحك لتعود إليها لاحقاً وتنسخ برومبت Suno أو تعدّل الكلمات.',
    historyBackStudio: 'العودة إلى الاستوديو',
    historySearchFav: 'ابحث في أغانيك المفضلة...',
    historySearchAll: 'ابحث في العنوان أو النمط أو اللغة أو الكلمات...',
    historyAll: (n) => `الكل (${n})`,
    historyFavs: (n) => `المفضلة (${n})`,
    historyClearFavs: 'إزالة الكل من المفضلة',
    historyClearAll: 'مسح الأرشيف بالكامل',
    historyNoFavsYet: 'لا توجد أغاني مفضلة بعد. اضغط على أيقونة القلب لحفظ أغانيك المميزة.',
    historyNoResults: 'لا توجد نتائج مطابقة للبحث.',
    historyOpenStudio: 'فتح في الاستوديو',
    historyCopyStyle: 'نسخ Style',
    historyAllStyles: (n) => `جميع الأنماط (${n})`,
    historyFilterByStyle: 'تصفية حسب النوع الموسيقي',
    historyResetFilters: 'إعادة ضبط الفلاتر',
    historyCustomTagsTitle: 'تصنيفاتك المخصصة',
    historyAllCustomTags: (n) => `كل التصنيفات (${n})`,
    historyNewTagBtn: 'تصنيف جديد',
    historyNewTagPlaceholder: 'اسم التصنيف (مثل: حفلات، ألبوم، مسودة)...',
    historyCreateTag: 'إنشاء',
    historyManageTags: 'إدارة',
    historyDoneManageTags: 'تم',
    historyAssignTagBtn: 'تصنيف',
    historyNoCustomTagsHint: 'أنشئ تصنيفاتك الخاصة لتنظيم أغانيك حسب ذوقك ومشاريعك بجانب الفرز التلقائي حسب النوع.',
    historyQuickAddTagPlaceholder: 'إنشاء وإضافة تصنيف جديد...',
    historyTagDuplicate: 'هذا التصنيف موجود بالفعل',
    historyDeleteTagAria: 'حذف التصنيف',
    historyRemoveTagFromSongAria: 'إزالة التصنيف من الأغنية',
    errMissingLyricsForMelody:
      'يرجى كتابة أو لصق كلمات الأغنية في المربع أعلاه أولاً، أو استخراجها من ملف صوتي، لتوليد لحن لها دون تغييرها.',
    sec01Audio: 'الصوت المرجعي',
    sec02Identity: 'الهوية الموسيقية',
    sec03Lyrics: 'الكلمات',
    emptyLyricsHeadline: 'هنا ستظهر كلماتك',
    advancedSettingsLabel: 'إعدادات متقدمة (BPM، الطبقة، الآلات، التشكيل)',
    resetAllBtn: 'مسح وإعادة البدء',
    pasteRefLyricsToggle: 'لصق نص مرجعي أو إعدادات الاستخراج',
    styleTipsToggle: 'نصائح النمط وأفكار سريعة',
    shortStyleLabel: 'النوع الموسيقي',
    shortLangLabel: 'اللغة / اللهجة',
    shortVoiceLabel: 'الصوت الرئيسي',
  },
  en: {
    appName: 'Qafiya',
    docTitle: 'Qafiya | Global Lyrics & Suno Prompt Studio',
    navStudio: 'Studio',
    navHistory: 'Archive',
    navFavorites: 'Favorites',
    navGuides: 'Guides & AdSense',
    newSong: 'New Song',
    languageMenuLabel: 'App Language',
    heroTitle: 'Lyrics Generator + Suno Style Studio',
    heroSubtitle: (count) =>
      `Upload a reference song or pick from ${count} musical styles across 12 global languages to craft original, Suno-ready songs.`,
    topicCardTitle: 'Song Idea & Theme',
    topicCardTitleKeep: 'Your Lyrics (Preserved Verbatim — Melody Only)',
    topicCardDesc:
      'Describe your story, mood, or theme to turn into a full song — or leave empty for pure creative freedom',
    topicCardDescKeep:
      'Paste your lyrics here. Every word stays untouched while we generate a tailored Suno melody & arrangement prompt',
    topicPlaceholder:
      'Example: A midnight drive through neon streets reflecting on resilience, an emotional love letter, or a high-energy rise from nothing...',
    topicPlaceholderKeep:
      'Paste your full lyrics here (you can include tags like [VERSE] and [CHORUS])... We will not alter a single word—only compose a fitting Suno melody.',
    clear: 'Clear',
    keepLyricsLabel: 'Keep lyrics unchanged (add melody & arrangement only)',
    keepLyricsDesc: 'Preserves your exact lyrics word-for-word and generates only a new Suno melody prompt',
    generateFromIdea: 'Generate Song from Idea',
    generateMelodyOnlyBtn: 'Add Melody to These Lyrics Only',
    generating: 'Generating...',
    generatingMelodyOnly: 'Designing melody only...',
    audioSectionTitle: '1. Reference Track (Lyrics or Melody)',
    audioSectionDesc: 'Upload any song to transcribe lyrics or extract its melody for new lyrics',
    audioDropPrompt: 'Drop an audio file here or click to browse',
    controlsTitle: (count) => `2. Song Settings (${count} Styles)`,
    controlsDesc: 'Pick a musical style, global songwriting language, mood, and production details',
    styleSectionLabel: 'Musical Style & Genre',
    songLangSectionLabel: 'Global Songwriting Language',
    songLangSectionDesc: 'Pick a song language to automatically show the musical styles native to that language, or choose All for every genre',
    songLangAuto: 'All Languages',
    moodSectionLabel: 'Mood & Vibe',
    lengthSectionLabel: 'Song Length',
    voiceSectionLabel: 'Vocal Type',
    vocalRangeTitle: 'Vocal Range Analysis (Key / Scale)',
    vocalRangeDesc: 'Recommends the optimal key & scale for your style and vocal register in Suno',
    autoLabel: 'Auto',
    comfortableRangeLabel: 'Comfortable Vocal Range',
    recommendedKeyLabel: 'Recommended Key / Scale',
    applyKeyBtn: 'Apply Recommended Key',
    appliedKeyBtn: 'Recommended Key Applied ✓',
    altKeysLabel: (styleLabel) => `Alternative keys & scales for ${styleLabel}:`,
    extractedMelodyKeyLabel: 'Extracted melody key:',
    useMelodyKeyBtn: 'Use Melody Key',
    bpmLabel: 'Tempo (BPM)',
    resetBpm: (bpm) => `Reset (${bpm})`,
    bpmSlow: '55 BPM (Slow)',
    bpmMid: '115 BPM (Mid)',
    bpmFast: '180 BPM (Fast)',
    bpmFromMelody: (bpm) => `Synced to extracted melody (${bpm} BPM)`,
    sunoPreviewLabel: 'Live Suno Prompt Preview (updates with tempo, language, key & tags):',
    tagsTitle: 'Optional Musical Instruments & Tags',
    tagsDesc: 'Select specific instruments to automatically include in your final Suno prompt',
    tagsSelected: (n) => `${n} selected`,
    tagsShowMore: 'Show all other instruments & tags',
    tagsShowLess: 'Hide extra instruments',
    tagsRecommendedFor: (style) => `Recommended for "${style}"`,
    tagsApplyRecommended: 'Apply Top 3',
    tagsRecommendedApplied: 'Top 3 Applied',
    tashkeelTitle: 'Arabic Diacritics (Tashkeel)',
    tashkeelDesc: 'Helps Suno pronounce Arabic words with higher accuracy',
    nonArabicScriptNote: (lang) =>
      `Lyrics will be written natively in ${lang} for accurate pronunciation in Suno.`,
    generateMainBtn: 'Generate Lyrics + Style',
    generateMainMelodyBtn: 'Add Melody Only (Keep Lyrics)',
    generatingMain: 'Writing lyrics & Suno prompt...',
    generatingMainMelody: 'Composing melody while keeping lyrics...',
    outputErrorTitle: 'Generation Failed',
    retryBtn: 'Try Again',
    retryAfter: (sec) => `Retry in ${sec}s`,
    emptyStageTitle: 'Songwriting & Production Stage',
    emptyStageDesc: (count) =>
      `100% original creation: your English Suno Style of Music prompt and full lyrics across ${count} styles and 12 global languages will appear here.`,
    emptyCard1Title: (count) => `${count} Styles · 12 Languages`,
    emptyCard1Desc: 'Arabic, Maghrebi, English, French, Spanish, German, Turkish, Italian, Portuguese, Japanese, Korean & Hindi.',
    emptyCard2Title: 'Suno Melody & Style Engine',
    emptyCard2Desc:
      'Rich English production prompt (under 1000 chars) covering instruments, key/maqam, structure, and BPM.',
    emptyCard3Title: '100% Free Creativity',
    emptyCard3Desc: 'Direct original generation with standard Suno [...] section and performance tags.',
    quickPresetsTitle: (count) => `Quick Presets from ${count} Styles`,
    onExtractedMelody: 'Matched to Extracted Melody',
    keptLyricsTag: 'Preserved Lyrics (Melody Only)',
    favorite: 'Favorite',
    favorited: 'Favorited',
    downloadTxt: 'Download .txt',
    changeMelodyOnly: 'Change Melody Only',
    changeMelodyOnlyTitle: 'Generates a brand-new melody & style prompt without changing any lyrics',
    rewriteSameMeter: 'Rewrite Same Meter',
    rewriteSameMeterTitle: 'Rephrases lyrics with fresh wording while preserving exact poetic meter, rhyme, and meaning',
    rewritingSameMeter: 'Rewriting in same meter...',
    undoRewrite: 'Restore Previous Lyrics',
    rewriteSuccessBadge: 'Lyrics rewritten with the same meter & meaning',
    regenerate: 'Regenerate',
    styleOfMusicTitle: 'Melody & Arrangement (Style of Music)',
    styleOfMusicDesc: 'Comprehensive Suno prompt (max 1000 chars)',
    copyStyle: 'Copy Style',
    copied: 'Copied',
    lyricsTitle: 'Lyrics',
    lyricsBracketsHint: 'Everything inside [...] directs Suno and is not sung',
    formatText: 'Format Lyrics',
    formatted: 'Formatted',
    edit: 'Edit',
    formattedView: 'Formatted View',
    copyLyrics: 'Copy Lyrics',
    melodyAlignmentLabel: (words, notes) => `Lyrics-to-Melody Alignment (${words} words across ${notes} notes)`,
    sunoNotePrefix: 'Audio Engineering Note:',
    footerTagline: (count) => `Qafiya — Global Lyrics (${count} styles) & Suno Prompt Studio`,
    footerSunoGuide: 'Suno Guide',
    footerAdsense: 'AdSense & Privacy',
    footerAdmin: 'Admin Counter',
    tabAdsense: 'Google AdSense Guidelines',
    tabSunoGuide: 'Suno Engineering Guide',
    historyEmptyFavTitle: 'No Favorites Yet',
    historyEmptyFavDesc: 'Tap the heart icon on any song in your studio or archive to save it here for quick access.',
    historyBrowseArchive: (n) => `Browse Archive (${n})`,
    historyGenerateNew: 'Generate New Song',
    historyEmptyTitle: 'Your Archive is Empty',
    historyEmptyDesc: 'Every generated song is saved locally in your browser so you can revisit, edit, or copy its Suno prompt anytime.',
    historyBackStudio: 'Back to Studio',
    historySearchFav: 'Search your favorites...',
    historySearchAll: 'Search title, style, language, or lyrics...',
    historyAll: (n) => `All (${n})`,
    historyFavs: (n) => `Favorites (${n})`,
    historyClearFavs: 'Clear All Favorites',
    historyClearAll: 'Clear Entire Archive',
    historyNoFavsYet: 'No favorite songs yet. Tap the heart icon to save your best tracks.',
    historyNoResults: 'No matching songs found.',
    historyOpenStudio: 'Open in Studio',
    historyCopyStyle: 'Copy Style',
    historyAllStyles: (n) => `All Styles (${n})`,
    historyFilterByStyle: 'Filter by musical style',
    historyResetFilters: 'Reset filters',
    historyCustomTagsTitle: 'Custom Tags',
    historyAllCustomTags: (n) => `All Tags (${n})`,
    historyNewTagBtn: 'New Tag',
    historyNewTagPlaceholder: 'Tag name (e.g. Live, Album, Draft)...',
    historyCreateTag: 'Create',
    historyManageTags: 'Manage',
    historyDoneManageTags: 'Done',
    historyAssignTagBtn: 'Tag',
    historyNoCustomTagsHint: 'Create custom tags to organize songs by your own vibe or projects alongside style filtering.',
    historyQuickAddTagPlaceholder: 'Create & assign new tag...',
    historyTagDuplicate: 'This tag already exists',
    historyDeleteTagAria: 'Delete tag',
    historyRemoveTagFromSongAria: 'Remove tag from song',
    errMissingLyricsForMelody:
      'Please enter or paste your song lyrics above first (or transcribe an audio file) to generate a melody without changing them.',
    sec01Audio: 'Reference Audio',
    sec02Identity: 'Musical Identity',
    sec03Lyrics: 'Lyrics',
    emptyLyricsHeadline: 'Your lyrics will appear here',
    advancedSettingsLabel: 'Advanced settings (BPM, Key, Instruments, Diacritics)',
    resetAllBtn: 'Clear & Start Over',
    pasteRefLyricsToggle: 'Paste reference lyrics or extraction options',
    styleTipsToggle: 'Style tips & quick ideas',
    shortStyleLabel: 'Musical Style',
    shortLangLabel: 'Language / Dialect',
    shortVoiceLabel: 'Lead Vocal',
  },
  fr: {
    appName: 'Qafiya',
    docTitle: 'Qafiya | Studio Paroles & Prompts Suno',
    navStudio: 'Studio',
    navHistory: 'Archives',
    navFavorites: 'Favoris',
    navGuides: 'Guides & AdSense',
    newSong: 'Nouveau titre',
    languageMenuLabel: 'Langue de l’application',
    heroTitle: 'Générateur de Paroles + Prompts Suno',
    heroSubtitle: (count) =>
      `Importez un audio ou choisissez parmi ${count} styles musicaux et 12 langues mondiales pour créer des chansons prêtes pour Suno.com.`,
    topicCardTitle: 'Idée et Thème de la Chanson',
    topicCardTitleKeep: 'Vos Paroles (Inchangées — Mélodie seule)',
    topicCardDesc:
      'Décrivez votre histoire, vos émotions ou votre thème — ou laissez vide pour une création libre',
    topicCardDescKeep:
      'Collez vos paroles ici : aucun mot ne sera modifié, nous générons uniquement le prompt musical Suno',
    topicPlaceholder:
      'Exemple : Une nuit nostalgique sur les boulevards, une lettre d’amour sincère ou une ascension pleine d’énergie...',
    topicPlaceholderKeep:
      'Collez vos paroles complètes ici (avec des balises comme [VERSE] et [CHORUS])... Aucun mot ne sera altéré.',
    clear: 'Effacer',
    keepLyricsLabel: 'Ne pas modifier les paroles (ajouter uniquement la mélodie)',
    keepLyricsDesc: 'Conserve vos paroles mot pour mot et crée uniquement un nouvel arrangement Suno',
    generateFromIdea: 'Générer depuis cette idée',
    generateMelodyOnlyBtn: 'Ajouter une mélodie uniquement',
    generating: 'Génération...',
    generatingMelodyOnly: 'Création de la mélodie...',
    audioSectionTitle: '1. Piste de Référence (Paroles ou Mélodie)',
    audioSectionDesc: 'Importez une chanson pour extraire ses paroles ou analyser sa mélodie',
    audioDropPrompt: 'Déposez un fichier audio ici ou cliquez pour choisir',
    controlsTitle: (count) => `2. Paramètres du Titre (${count} styles)`,
    controlsDesc: 'Choisissez le style, la langue des paroles, l’ambiance et les instruments',
    styleSectionLabel: 'Style & Genre Musical',
    songLangSectionLabel: 'Langue des Paroles (Langues Mondiales)',
    songLangSectionDesc: 'Choisissez une langue pour afficher automatiquement les styles musicaux propres à cette langue, ou Toutes pour tout voir',
    songLangAuto: 'Toutes les langues',
    moodSectionLabel: 'Ambiance',
    lengthSectionLabel: 'Durée',
    voiceSectionLabel: 'Type de Voix',
    vocalRangeTitle: 'Analyse de Tessiture (Key / Scale)',
    vocalRangeDesc: 'Suggère la tonalité et la gamme idéales pour Suno selon le style et la voix',
    autoLabel: 'Auto',
    comfortableRangeLabel: 'Tessiture Confortable',
    recommendedKeyLabel: 'Tonalité Recommandée',
    applyKeyBtn: 'Appliquer la tonalité',
    appliedKeyBtn: 'Tonalité appliquée ✓',
    altKeysLabel: (styleLabel) => `Tonalités alternatives pour ${styleLabel} :`,
    extractedMelodyKeyLabel: 'Tonalité de la mélodie extraite :',
    useMelodyKeyBtn: 'Utiliser cette tonalité',
    bpmLabel: 'Tempo (BPM)',
    resetBpm: (bpm) => `Réinitialiser (${bpm})`,
    bpmSlow: '55 BPM (Lent)',
    bpmMid: '115 BPM (Moyen)',
    bpmFast: '180 BPM (Rapide)',
    bpmFromMelody: (bpm) => `Synchronisé sur la mélodie extraite (${bpm} BPM)`,
    sunoPreviewLabel: 'Aperçu du prompt Suno (mis à jour en direct) :',
    tagsTitle: 'Instruments & Tags Musicaux (Optionnel)',
    tagsDesc: 'Sélectionnez des instruments à inclure automatiquement dans le prompt Suno',
    tagsSelected: (n) => `${n} sélectionné(s)`,
    tagsShowMore: 'Afficher tous les autres instruments',
    tagsShowLess: 'Masquer les instruments supplémentaires',
    tagsRecommendedFor: (style) => `Suggérés pour « ${style} »`,
    tagsApplyRecommended: 'Appliquer Top 3',
    tagsRecommendedApplied: 'Top 3 appliqués',
    tashkeelTitle: 'Voyelles arabes (Tashkeel)',
    tashkeelDesc: 'Aide Suno à prononcer l’arabe avec plus de précision',
    nonArabicScriptNote: (lang) =>
      `Les paroles seront écrites directement en ${lang} pour une prononciation optimale sur Suno.`,
    generateMainBtn: 'Générer Paroles + Style',
    generateMainMelodyBtn: 'Ajouter la mélodie seulement',
    generatingMain: 'Écriture des paroles et du prompt Suno...',
    generatingMainMelody: 'Création de la mélodie en conservant les paroles...',
    outputErrorTitle: 'Échec de la génération',
    retryBtn: 'Réessayer',
    retryAfter: (sec) => `Réessayer dans ${sec}s`,
    emptyStageTitle: 'Scène de Création',
    emptyStageDesc: (count) =>
      `Création 100% originale : votre prompt Style of Music en anglais et vos paroles parmi ${count} styles et 12 langues apparaîtront ici.`,
    emptyCard1Title: (count) => `${count} Styles · 12 Langues`,
    emptyCard1Desc: 'Arabe, maghrébin, français, anglais, espagnol, allemand, turc, italien, portugais, japonais, coréen et hindi.',
    emptyCard2Title: 'Moteur Style Suno',
    emptyCard2Desc: 'Prompt anglais détaillé (<1000 car.) couvrant instruments, tonalité, structure et BPM.',
    emptyCard3Title: 'Créativité 100% Libre',
    emptyCard3Desc: 'Génération directe avec les balises standards Suno [...].',
    quickPresetsTitle: (count) => `Préréglages rapides (${count} styles)`,
    onExtractedMelody: 'Sur la mélodie extraite',
    keptLyricsTag: 'Paroles conservées (mélodie seule)',
    favorite: 'Favori',
    favorited: 'En favori',
    downloadTxt: 'Télécharger .txt',
    changeMelodyOnly: 'Changer la mélodie',
    changeMelodyOnlyTitle: 'Génère une nouvelle mélodie sans toucher aux paroles',
    rewriteSameMeter: 'Réécrire même mètre',
    rewriteSameMeterTitle: 'Reformule les paroles en gardant exactement le même mètre poétique, la rime et le sens',
    rewritingSameMeter: 'Réécriture en cours...',
    undoRewrite: 'Restaurer l’ancienne version',
    rewriteSuccessBadge: 'Paroles réécrites avec le même mètre et le même sens',
    regenerate: 'Régénérer',
    styleOfMusicTitle: 'Mélodie & Style (Style of Music)',
    styleOfMusicDesc: 'Description musicale complète pour Suno (max 1000 car.)',
    copyStyle: 'Copier le Style',
    copied: 'Copié',
    lyricsTitle: 'Paroles (Lyrics)',
    lyricsBracketsHint: 'Tout texte entre [...] guide Suno sans être chanté',
    formatText: 'Mettre en forme',
    formatted: 'Mis en forme',
    edit: 'Modifier',
    formattedView: 'Vue formatée',
    copyLyrics: 'Copier les paroles',
    melodyAlignmentLabel: (words, notes) => `Alignement paroles/mélodie (${words} mots sur ${notes} notes)`,
    sunoNotePrefix: 'Note de production :',
    footerTagline: (count) => `Qafiya — Studio Paroles (${count} styles) & Prompts Suno`,
    footerSunoGuide: 'Guide Suno',
    footerAdsense: 'AdSense & Confidentialité',
    footerAdmin: 'Compteur Admin',
    tabAdsense: 'Directives Google AdSense',
    tabSunoGuide: 'Guide Ingénierie Suno',
    historyEmptyFavTitle: 'Aucun favori pour le moment',
    historyEmptyFavDesc: 'Cliquez sur le cœur d’une chanson pour la retrouver rapidement ici.',
    historyBrowseArchive: (n) => `Parcourir les archives (${n})`,
    historyGenerateNew: 'Créer une chanson',
    historyEmptyTitle: 'Archives vides',
    historyEmptyDesc: 'Chaque chanson générée est enregistrée localement dans votre navigateur.',
    historyBackStudio: 'Retour au Studio',
    historySearchFav: 'Rechercher dans vos favoris...',
    historySearchAll: 'Rechercher par titre, style, langue ou paroles...',
    historyAll: (n) => `Tout (${n})`,
    historyFavs: (n) => `Favoris (${n})`,
    historyClearFavs: 'Vider les favoris',
    historyClearAll: 'Vider les archives',
    historyNoFavsYet: 'Aucun favori pour l’instant.',
    historyNoResults: 'Aucun résultat trouvé.',
    historyOpenStudio: 'Ouvrir au Studio',
    historyCopyStyle: 'Copier Style',
    historyAllStyles: (n) => `Tous les styles (${n})`,
    historyFilterByStyle: 'Filtrer par style musical',
    historyResetFilters: 'Réinitialiser les filtres',
    historyCustomTagsTitle: 'Tags personnalisés',
    historyAllCustomTags: (n) => `Tous les tags (${n})`,
    historyNewTagBtn: 'Nouveau tag',
    historyNewTagPlaceholder: 'Nom du tag (ex : Scène, Album, Brouillon)...',
    historyCreateTag: 'Créer',
    historyManageTags: 'Gérer',
    historyDoneManageTags: 'Terminé',
    historyAssignTagBtn: 'Tag',
    historyNoCustomTagsHint: 'Créez des tags personnalisés pour classer vos chansons selon vos envies en plus du tri par style.',
    historyQuickAddTagPlaceholder: 'Créer et associer un tag...',
    historyTagDuplicate: 'Ce tag existe déjà',
    historyDeleteTagAria: 'Supprimer le tag',
    historyRemoveTagFromSongAria: 'Retirer le tag de la chanson',
    errMissingLyricsForMelody:
      'Veuillez d’abord saisir ou coller vos paroles ci-dessus pour générer uniquement la mélodie.',
    sec01Audio: 'Audio de référence',
    sec02Identity: 'Identité musicale',
    sec03Lyrics: 'Paroles',
    emptyLyricsHeadline: 'Vos paroles apparaîtront ici',
    advancedSettingsLabel: 'Réglages avancés (BPM, Tonalité, Instruments)',
    resetAllBtn: 'Effacer et recommencer',
    pasteRefLyricsToggle: 'Coller un texte de référence',
    styleTipsToggle: 'Conseils de style et idées rapides',
    shortStyleLabel: 'Style musical',
    shortLangLabel: 'Langue / Dialecte',
    shortVoiceLabel: 'Voix principale',
  },
  es: {
    appName: 'Qafiya',
    docTitle: 'Qafiya | Estudio Global de Letras y Prompts Suno',
    navStudio: 'Estudio',
    navHistory: 'Archivo',
    navFavorites: 'Favoritos',
    navGuides: 'Guías y AdSense',
    newSong: 'Nueva canción',
    languageMenuLabel: 'Idioma de la app',
    heroTitle: 'Generador de Letras + Prompts Suno',
    heroSubtitle: (count) =>
      `Sube un audio de referencia o elige entre ${count} estilos musicales y 12 idiomas globales para crear canciones listas para Suno.com.`,
    topicCardTitle: 'Idea y Tema de la Canción',
    topicCardTitleKeep: 'Tu Letra (Sin cambios — Solo melodía)',
    topicCardDesc:
      'Escribe tu historia, emoción o tema para convertirlo en una canción completa — o déjalo vacío para creación libre',
    topicCardDescKeep:
      'Pega tu letra aquí: no cambiaremos ninguna palabra, solo diseñaremos una melodía y prompt para Suno',
    topicPlaceholder:
      'Ejemplo: Un recuerdo bajo las luces de la ciudad, una declaración apasionada o una historia de superación...',
    topicPlaceholderKeep:
      'Pega tu letra completa aquí (puedes usar etiquetas como [VERSE] y [CHORUS])... Mantendremos cada palabra intacta.',
    clear: 'Limpiar',
    keepLyricsLabel: 'No cambiar la letra (añadir solo melodía y estilo)',
    keepLyricsDesc: 'Conserva tu letra exacta palabra por palabra y genera solo el prompt musical de Suno',
    generateFromIdea: 'Generar canción con esta idea',
    generateMelodyOnlyBtn: 'Añadir solo melodía a esta letra',
    generating: 'Generando...',
    generatingMelodyOnly: 'Diseñando solo la melodía...',
    audioSectionTitle: '1. Canción de Referencia (Letra o Melodía)',
    audioSectionDesc: 'Sube cualquier canción para transcribir la letra o extraer su melodía',
    audioDropPrompt: 'Arrastra un archivo de audio aquí o haz clic para elegir',
    controlsTitle: (count) => `2. Ajustes de la Canción (${count} estilos)`,
    controlsDesc: 'Elige estilo, idioma global de la letra, estado de ánimo e instrumentos',
    styleSectionLabel: 'Estilo y Género Musical',
    songLangSectionLabel: 'Idioma de la Letra (Idiomas Globales)',
    songLangSectionDesc: 'Elige un idioma para mostrar automáticamente los géneros musicales propios de ese idioma, o Todos para verlos todos',
    songLangAuto: 'Todos los idiomas',
    moodSectionLabel: 'Ambiente / Emoción',
    lengthSectionLabel: 'Duración',
    voiceSectionLabel: 'Tipo de Voz',
    vocalRangeTitle: 'Análisis de Rango Vocal (Key / Scale)',
    vocalRangeDesc: 'Sugiere la tonalidad y escala óptimas para el estilo y la voz en Suno',
    autoLabel: 'Auto',
    comfortableRangeLabel: 'Rango Vocal Cómodo',
    recommendedKeyLabel: 'Tonalidad Recomendada',
    applyKeyBtn: 'Aplicar tonalidad',
    appliedKeyBtn: 'Tonalidad aplicada ✓',
    altKeysLabel: (styleLabel) => `Tonalidades alternativas para ${styleLabel}:`,
    extractedMelodyKeyLabel: 'Tonalidad de melodía extraída:',
    useMelodyKeyBtn: 'Usar tonalidad',
    bpmLabel: 'Tempo (BPM)',
    resetBpm: (bpm) => `Restablecer (${bpm})`,
    bpmSlow: '55 BPM (Lento)',
    bpmMid: '115 BPM (Medio)',
    bpmFast: '180 BPM (Rápido)',
    bpmFromMelody: (bpm) => `Sincronizado con la melodía extraída (${bpm} BPM)`,
    sunoPreviewLabel: 'Vista previa del prompt Suno (se actualiza en vivo):',
    tagsTitle: 'Instrumentos y Etiquetas Musicales (Opcional)',
    tagsDesc: 'Elige instrumentos específicos para incluirlos automáticamente en tu prompt de Suno',
    tagsSelected: (n) => `${n} selec.`,
    tagsShowMore: 'Mostrar todos los demás instrumentos',
    tagsShowLess: 'Ocultar instrumentos adicionales',
    tagsRecommendedFor: (style) => `Recomendados para «${style}»`,
    tagsApplyRecommended: 'Aplicar Top 3',
    tagsRecommendedApplied: 'Top 3 aplicados',
    tashkeelTitle: 'Diacríticos árabes (Tashkeel)',
    tashkeelDesc: 'Ayuda a Suno a pronunciar el árabe con mayor claridad',
    nonArabicScriptNote: (lang) =>
      `La letra se escribirá de forma nativa en ${lang} para una pronunciación precisa en Suno.`,
    generateMainBtn: 'Generar Letra + Style',
    generateMainMelodyBtn: 'Añadir solo melodía',
    generatingMain: 'Escribiendo letra y prompt Suno...',
    generatingMainMelody: 'Componiendo melodía manteniendo la letra...',
    outputErrorTitle: 'Error al generar',
    retryBtn: 'Reintentar',
    retryAfter: (sec) => `Reintentar en ${sec}s`,
    emptyStageTitle: 'Escenario de Composición',
    emptyStageDesc: (count) =>
      `Creación 100% original: tu prompt Style of Music en inglés y tu letra en ${count} estilos y 12 idiomas aparecerán aquí.`,
    emptyCard1Title: (count) => `${count} Estilos · 12 Idiomas`,
    emptyCard1Desc: 'Árabe, magrebí, español, inglés, francés, alemán, turco, italiano, portugués, japonés, coreano e hindi.',
    emptyCard2Title: 'Motor de Estilo Suno',
    emptyCard2Desc: 'Prompt en inglés (<1000 car.) con instrumentos, tonalidad, estructura y BPM.',
    emptyCard3Title: 'Creatividad 100% Libre',
    emptyCard3Desc: 'Generación directa con etiquetas estándar de Suno [...].',
    quickPresetsTitle: (count) => `Pruebas rápidas (${count} estilos)`,
    onExtractedMelody: 'Sobre melodía extraída',
    keptLyricsTag: 'Letra conservada (solo melodía)',
    favorite: 'Favorito',
    favorited: 'En favoritos',
    downloadTxt: 'Descargar .txt',
    changeMelodyOnly: 'Cambiar solo melodía',
    changeMelodyOnlyTitle: 'Genera una nueva melodía sin modificar ninguna palabra',
    rewriteSameMeter: 'Reescribir misma métrica',
    rewriteSameMeterTitle: 'Cambia las palabras conservando la misma métrica poética, rima y significado',
    rewritingSameMeter: 'Reescribiendo con la misma métrica...',
    undoRewrite: 'Restaurar letra anterior',
    rewriteSuccessBadge: 'Letra reescrita manteniendo métrica y significado',
    regenerate: 'Regenerar',
    styleOfMusicTitle: 'Melodía y Arreglo (Style of Music)',
    styleOfMusicDesc: 'Descripción musical completa para Suno (máx. 1000 car.)',
    copyStyle: 'Copiar Style',
    copied: 'Copiado',
    lyricsTitle: 'Letra (Lyrics)',
    lyricsBracketsHint: 'Todo lo que está entre [...] dirige a Suno y no se canta',
    formatText: 'Formatear texto',
    formatted: 'Formateado',
    edit: 'Editar',
    formattedView: 'Vista formateada',
    copyLyrics: 'Copiar letra',
    melodyAlignmentLabel: (words, notes) => `Alineación letra/melodía (${words} palabras en ${notes} notas)`,
    sunoNotePrefix: 'Nota de producción:',
    footerTagline: (count) => `Qafiya — Generador de Letras (${count} estilos) y Prompts Suno`,
    footerSunoGuide: 'Guía Suno',
    footerAdsense: 'AdSense y Privacidad',
    footerAdmin: 'Contador Admin',
    tabAdsense: 'Directrices Google AdSense',
    tabSunoGuide: 'Guía de Ingeniería Suno',
    historyEmptyFavTitle: 'Aún no hay favoritos',
    historyEmptyFavDesc: 'Pulsa el corazón en cualquier canción para guardarla aquí.',
    historyBrowseArchive: (n) => `Ver archivo (${n})`,
    historyGenerateNew: 'Crear nueva canción',
    historyEmptyTitle: 'El archivo está vacío',
    historyEmptyDesc: 'Cada canción generada se guarda automáticamente en tu navegador.',
    historyBackStudio: 'Volver al Estudio',
    historySearchFav: 'Buscar en favoritos...',
    historySearchAll: 'Buscar por título, estilo, idioma o letra...',
    historyAll: (n) => `Todas (${n})`,
    historyFavs: (n) => `Favoritos (${n})`,
    historyClearFavs: 'Limpiar favoritos',
    historyClearAll: 'Vaciar archivo',
    historyNoFavsYet: 'Aún no hay canciones favoritas.',
    historyNoResults: 'No se encontraron resultados.',
    historyOpenStudio: 'Abrir en Estudio',
    historyCopyStyle: 'Copiar Style',
    historyAllStyles: (n) => `Todos los estilos (${n})`,
    historyFilterByStyle: 'Filtrar por estilo musical',
    historyResetFilters: 'Restablecer filtros',
    historyCustomTagsTitle: 'Etiquetas personalizadas',
    historyAllCustomTags: (n) => `Todas las etiquetas (${n})`,
    historyNewTagBtn: 'Nueva etiqueta',
    historyNewTagPlaceholder: 'Nombre (ej. Directo, Álbum, Borrador)...',
    historyCreateTag: 'Crear',
    historyManageTags: 'Gestionar',
    historyDoneManageTags: 'Listo',
    historyAssignTagBtn: 'Etiqueta',
    historyNoCustomTagsHint: 'Crea etiquetas personalizadas para organizar tus canciones a tu gusto junto al filtro por estilo.',
    historyQuickAddTagPlaceholder: 'Crear y asignar nueva etiqueta...',
    historyTagDuplicate: 'Esta etiqueta ya existe',
    historyDeleteTagAria: 'Eliminar etiqueta',
    historyRemoveTagFromSongAria: 'Quitar etiqueta de la canción',
    errMissingLyricsForMelody:
      'Por favor escribe o pega tu letra arriba primero para generar solo la melodía.',
    sec01Audio: 'Audio de referencia',
    sec02Identity: 'Identidad musical',
    sec03Lyrics: 'Letras',
    emptyLyricsHeadline: 'Aquí aparecerá tu letra',
    advancedSettingsLabel: 'Ajustes avanzados (BPM, Tonalidad, Instrumentos)',
    resetAllBtn: 'Limpiar y reiniciar',
    pasteRefLyricsToggle: 'Pegar letra de referencia',
    styleTipsToggle: 'Consejos de estilo e ideas rápidas',
    shortStyleLabel: 'Estilo musical',
    shortLangLabel: 'Idioma / Dialecto',
    shortVoiceLabel: 'Voz principal',
  },
  de: {
    appName: 'Qafiya',
    docTitle: 'Qafiya | Globales Songtext- & Suno-Prompt-Studio',
    navStudio: 'Studio',
    navHistory: 'Archiv',
    navFavorites: 'Favoriten',
    navGuides: 'Guides & AdSense',
    newSong: 'Neuer Song',
    languageMenuLabel: 'App-Sprache',
    heroTitle: 'Songtext-Generator + Suno Style Studio',
    heroSubtitle: (count) =>
      `Lade einen Referenztrack hoch oder wähle aus ${count} Musikstilen und 12 Weltsprachen für Suno-kompatible Songs.`,
    topicCardTitle: 'Song-Idee & Thema',
    topicCardTitleKeep: 'Dein Songtext (Unverändert — Nur Melodie)',
    topicCardDesc:
      'Beschreibe deine Geschichte oder Stimmung für einen kompletten Song — oder lasse das Feld frei',
    topicCardDescKeep:
      'Füge deinen Text ein: kein Wort wird geändert, wir erstellen nur den passenden Suno-Melodie-Prompt',
    topicPlaceholder:
      'Beispiel: Eine Nachtfahrt durch die Stadt voller Hoffnung, ein tiefes Liebeslied oder pure Energie...',
    topicPlaceholderKeep:
      'Füge hier deinen vollständigen Songtext ein (z. B. mit [VERSE] und [CHORUS])... Dein Text bleibt 100 % unverändert.',
    clear: 'Leeren',
    keepLyricsLabel: 'Text nicht ändern (nur Melodie & Arrangement hinzufügen)',
    keepLyricsDesc: 'Behält deinen Text exakt bei und generiert nur einen neuen Suno-Style-Prompt',
    generateFromIdea: 'Song aus dieser Idee erstellen',
    generateMelodyOnlyBtn: 'Nur Melodie hinzufügen',
    generating: 'Wird erstellt...',
    generatingMelodyOnly: 'Melodie wird erstellt...',
    audioSectionTitle: '1. Referenz-Audio (Text oder Melodie)',
    audioSectionDesc: 'Lade einen Song hoch, um Text zu transkribieren oder die Melodie zu extrahieren',
    audioDropPrompt: 'Audiodatei hier ablegen oder klicken',
    controlsTitle: (count) => `2. Song-Einstellungen (${count} Stile)`,
    controlsDesc: 'Wähle Musikstil, globale Songtext-Sprache, Stimmung und Instrumente',
    styleSectionLabel: 'Musikstil & Genre',
    songLangSectionLabel: 'Songtext-Sprache (Weltsprachen)',
    songLangSectionDesc: 'Wähle eine Sprache, um automatisch die passenden Musikstile dieser Sprache anzuzeigen, oder Alle für sämtliche Genres',
    songLangAuto: 'Alle Sprachen',
    moodSectionLabel: 'Stimmung',
    lengthSectionLabel: 'Songlänge',
    voiceSectionLabel: 'Stimmtyp',
    vocalRangeTitle: 'Stimmumfang-Analyse (Key / Scale)',
    vocalRangeDesc: 'Empfiehlt die optimale Tonart & Skala für Stil und Stimme in Suno',
    autoLabel: 'Auto',
    comfortableRangeLabel: 'Angenehmer Stimmumfang',
    recommendedKeyLabel: 'Empfohlene Tonart',
    applyKeyBtn: 'Tonart anwenden',
    appliedKeyBtn: 'Tonart aktiv ✓',
    altKeysLabel: (styleLabel) => `Alternative Tonarten für ${styleLabel}:`,
    extractedMelodyKeyLabel: 'Tonart der extrahierten Melodie:',
    useMelodyKeyBtn: 'Tonart nutzen',
    bpmLabel: 'Tempo (BPM)',
    resetBpm: (bpm) => `Reset (${bpm})`,
    bpmSlow: '55 BPM (Langsam)',
    bpmMid: '115 BPM (Mittel)',
    bpmFast: '180 BPM (Schnell)',
    bpmFromMelody: (bpm) => `An extrahierte Melodie angepasst (${bpm} BPM)`,
    sunoPreviewLabel: 'Live Suno-Prompt-Vorschau:',
    tagsTitle: 'Optionale Instrumente & Tags',
    tagsDesc: 'Wähle Instrumente, die automatisch in den Suno-Prompt aufgenommen werden',
    tagsSelected: (n) => `${n} gewählt`,
    tagsShowMore: 'Alle weiteren Instrumente anzeigen',
    tagsShowLess: 'Zusätzliche Instrumente ausblenden',
    tagsRecommendedFor: (style) => `Empfohlen für „${style}“`,
    tagsApplyRecommended: 'Top 3 wählen',
    tagsRecommendedApplied: 'Top 3 aktiv',
    tashkeelTitle: 'Arabische Vokalzeichen (Tashkeel)',
    tashkeelDesc: 'Hilft Suno bei einer klareren arabischen Aussprache',
    nonArabicScriptNote: (lang) =>
      `Der Songtext wird direkt in ${lang} für eine präzise Aussprache in Suno erstellt.`,
    generateMainBtn: 'Songtext + Style generieren',
    generateMainMelodyBtn: 'Nur Melodie hinzufügen',
    generatingMain: 'Songtext & Suno-Prompt werden erstellt...',
    generatingMainMelody: 'Melodie wird für deinen Text erstellt...',
    outputErrorTitle: 'Generierung fehlgeschlagen',
    retryBtn: 'Erneut versuchen',
    retryAfter: (sec) => `Erneut in ${sec}s`,
    emptyStageTitle: 'Songwriting-Bühne',
    emptyStageDesc: (count) =>
      `100 % originell: Dein englischer Suno-Style-Prompt und Songtexte in ${count} Stilen und 12 Sprachen erscheinen hier.`,
    emptyCard1Title: (count) => `${count} Stile · 12 Sprachen`,
    emptyCard1Desc: 'Arabisch, Englisch, Französisch, Spanisch, Deutsch, Türkisch, Italienisch, Portugiesisch, Japanisch, Koreanisch & Hindi.',
    emptyCard2Title: 'Suno Style-Engine',
    emptyCard2Desc: 'Detaillierter englischer Prompt (<1000 Zeichen) mit Instrumenten, Tonart, Ablauf und BPM.',
    emptyCard3Title: '100 % Freie Kreativität',
    emptyCard3Desc: 'Direkte Generierung mit Standard-Suno-[...]-Strukturtags.',
    quickPresetsTitle: (count) => `Schnellstart aus ${count} Stilen`,
    onExtractedMelody: 'Auf extrahierter Melodie',
    keptLyricsTag: 'Text unverändert (Nur Melodie)',
    favorite: 'Favorit',
    favorited: 'Favorisiert',
    downloadTxt: '.txt laden',
    changeMelodyOnly: 'Nur Melodie ändern',
    changeMelodyOnlyTitle: 'Erstellt eine neue Melodie, ohne den Songtext zu verändern',
    rewriteSameMeter: 'Gleiches Versmaß neu texten',
    rewriteSameMeterTitle: 'Formuliert den Text neu und behält Versmaß, Reimschema und Bedeutung exakt bei',
    rewritingSameMeter: 'Text wird im gleichen Versmaß umgeschrieben...',
    undoRewrite: 'Vorherigen Text wiederherstellen',
    rewriteSuccessBadge: 'Text neu formuliert mit gleichem Versmaß und Sinn',
    regenerate: 'Neu generieren',
    styleOfMusicTitle: 'Melodie & Stil (Style of Music)',
    styleOfMusicDesc: 'Umfassender Suno-Prompt (max. 1000 Zeichen)',
    copyStyle: 'Style kopieren',
    copied: 'Kopiert',
    lyricsTitle: 'Songtext (Lyrics)',
    lyricsBracketsHint: 'Alles in [...] steuert Suno und wird nicht gesungen',
    formatText: 'Formatieren',
    formatted: 'Formatiert',
    edit: 'Bearbeiten',
    formattedView: 'Formatierte Ansicht',
    copyLyrics: 'Text kopieren',
    melodyAlignmentLabel: (words, notes) => `Text-Melodie-Abgleich (${words} Wörter auf ${notes} Noten)`,
    sunoNotePrefix: 'Produktionshinweis:',
    footerTagline: (count) => `Qafiya — Songtext-Generator (${count} Stile) & Suno Studio`,
    footerSunoGuide: 'Suno-Guide',
    footerAdsense: 'AdSense & Datenschutz',
    footerAdmin: 'Admin-Zähler',
    tabAdsense: 'Google AdSense Richtlinien',
    tabSunoGuide: 'Suno Engineering Guide',
    historyEmptyFavTitle: 'Noch keine Favoriten',
    historyEmptyFavDesc: 'Klicke auf das Herz-Symbol eines Songs, um ihn hier zu speichern.',
    historyBrowseArchive: (n) => `Archiv öffnen (${n})`,
    historyGenerateNew: 'Neuen Song erstellen',
    historyEmptyTitle: 'Archiv ist leer',
    historyEmptyDesc: 'Jeder generierte Song wird automatisch lokal im Browser gespeichert.',
    historyBackStudio: 'Zurück zum Studio',
    historySearchFav: 'Favoriten durchsuchen...',
    historySearchAll: 'Titel, Stil, Sprache oder Text suchen...',
    historyAll: (n) => `Alle (${n})`,
    historyFavs: (n) => `Favoriten (${n})`,
    historyClearFavs: 'Favoriten leeren',
    historyClearAll: 'Archiv leeren',
    historyNoFavsYet: 'Noch keine Favoriten vorhanden.',
    historyNoResults: 'Keine Treffer gefunden.',
    historyOpenStudio: 'Im Studio öffnen',
    historyCopyStyle: 'Style kopieren',
    historyAllStyles: (n) => `Alle Stile (${n})`,
    historyFilterByStyle: 'Nach Musikstil filtern',
    historyResetFilters: 'Filter zurücksetzen',
    historyCustomTagsTitle: 'Eigene Tags',
    historyAllCustomTags: (n) => `Alle Tags (${n})`,
    historyNewTagBtn: 'Neuer Tag',
    historyNewTagPlaceholder: 'Tag-Name (z. B. Live, Album, Entwurf)...',
    historyCreateTag: 'Erstellen',
    historyManageTags: 'Verwalten',
    historyDoneManageTags: 'Fertig',
    historyAssignTagBtn: 'Tag',
    historyNoCustomTagsHint: 'Erstelle eigene Tags, um Songs zusätzlich zur Stil-Filterung nach deinem Geschmack zu ordnen.',
    historyQuickAddTagPlaceholder: 'Neuen Tag erstellen & zuweisen...',
    historyTagDuplicate: 'Dieser Tag existiert bereits',
    historyDeleteTagAria: 'Tag löschen',
    historyRemoveTagFromSongAria: 'Tag vom Song entfernen',
    errMissingLyricsForMelody:
      'Bitte gib zuerst deinen Songtext oben ein, um eine Melodie ohne Textänderung zu erstellen.',
    sec01Audio: 'Referenz-Audio',
    sec02Identity: 'Musikalische Identität',
    sec03Lyrics: 'Songtext',
    emptyLyricsHeadline: 'Hier erscheint dein Songtext',
    advancedSettingsLabel: 'Erweiterte Optionen (BPM, Tonart, Instrumente)',
    resetAllBtn: 'Zurücksetzen',
    pasteRefLyricsToggle: 'Referenztext einfügen',
    styleTipsToggle: 'Stil-Tipps & schnelle Ideen',
    shortStyleLabel: 'Musikstil',
    shortLangLabel: 'Sprache / Dialekt',
    shortVoiceLabel: 'Hauptstimme',
  },
  tr: {
    appName: 'Qafiya',
    docTitle: 'Qafiya | Küresel Şarkı Sözü & Suno Stüdyosu',
    navStudio: 'Stüdyo',
    navHistory: 'Arşiv',
    navFavorites: 'Favoriler',
    navGuides: 'Rehber & AdSense',
    newSong: 'Yeni Şarkı',
    languageMenuLabel: 'Uygulama Dili',
    heroTitle: 'Şarkı Sözü + Suno Style Stüdyosu',
    heroSubtitle: (count) =>
      `Bir referans şarkı yükleyin veya 12 dünya dilinde ${count} müzik tarzından seçerek Suno.com uyumlu özgün şarkılar üretin.`,
    topicCardTitle: 'Şarkı Fikri ve Teması',
    topicCardTitleKeep: 'Şarkı Sözleriniz (Değişmeden — Sadece Melodi)',
    topicCardDesc:
      'Hikayenizi, duygunuzu veya fikrinizi yazın — ya da tamamen özgür üretim için boş bırakın',
    topicCardDescKeep:
      'Sözlerinizi buraya yapıştırın; tek bir kelime bile değişmeden Suno için yeni melodi ve düzenleme üretilir',
    topicPlaceholder:
      'Örnek: Gece sokaklarında özlem dolu bir yolculuk, içten bir aşk hikayesi veya sıfırdan zirveye yükseliş...',
    topicPlaceholderKeep:
      'Şarkı sözlerinizi buraya yapıştırın ([VERSE], [CHORUS] etiketleri dahil)... Tek harf bile değiştirilmez.',
    clear: 'Temizle',
    keepLyricsLabel: 'Sözleri değiştirme (sadece melodi ve düzenleme ekle)',
    keepLyricsDesc: 'Sözlerinizi birebir korur ve sadece yeni bir Suno melodi/stil promptu üretir',
    generateFromIdea: 'Bu Fikirden Şarkı Üret',
    generateMelodyOnlyBtn: 'Sadece Melodi Ekle',
    generating: 'Üretiliyor...',
    generatingMelodyOnly: 'Sadece melodi tasarlanıyor...',
    audioSectionTitle: '1. Referans Şarkı (Söz veya Melodi)',
    audioSectionDesc: 'Sözlerini çıkarmak veya melodisini analiz etmek için herhangi bir şarkı yükleyin',
    audioDropPrompt: 'Ses dosyasını buraya sürükleyin veya seçmek için tıklayın',
    controlsTitle: (count) => `2. Şarkı Ayarları (${count} Tarz)`,
    controlsDesc: 'Müzik tarzını, şarkı dilini, ruh halini ve enstrümanları seçin',
    styleSectionLabel: 'Müzik Tarzı ve Türü',
    songLangSectionLabel: 'Küresel Şarkı Sözü Dili',
    songLangSectionDesc: 'Bir şarkı dili seçtiğinizde o dile özgü müzik tarzları otomatik olarak listelenir, veya Tümü ile tüm tarzları görün',
    songLangAuto: 'Tüm Diller',
    moodSectionLabel: 'Ruh Hali',
    lengthSectionLabel: 'Şarkı Uzunluğu',
    voiceSectionLabel: 'Vokal Türü',
    vocalRangeTitle: 'Vokal Aralığı Analizi (Key / Scale)',
    vocalRangeDesc: 'Suno ile en iyi uyum için tarza ve sese uygun ton ve makamı önerir',
    autoLabel: 'Otomatik',
    comfortableRangeLabel: 'Rahat Vokal Aralığı',
    recommendedKeyLabel: 'Önerilen Ton / Makam',
    applyKeyBtn: 'Önerilen Tonu Uygula',
    appliedKeyBtn: 'Önerilen Ton Uygulandı ✓',
    altKeysLabel: (styleLabel) => `${styleLabel} için alternatif tonlar:`,
    extractedMelodyKeyLabel: 'Çıkarılan melodi tonu:',
    useMelodyKeyBtn: 'Melodi Tonunu Kullan',
    bpmLabel: 'Tempo (BPM)',
    resetBpm: (bpm) => `Sıfırla (${bpm})`,
    bpmSlow: '55 BPM (Yavaş)',
    bpmMid: '115 BPM (Orta)',
    bpmFast: '180 BPM (Hızlı)',
    bpmFromMelody: (bpm) => `Çıkarılan melodiye ayarlandı (${bpm} BPM)`,
    sunoPreviewLabel: 'Canlı Suno Prompt Önizlemesi:',
    tagsTitle: 'İsteğe Bağlı Enstrümanlar ve Etiketler',
    tagsDesc: 'Final Suno promptuna otomatik eklenecek enstrümanları seçin',
    tagsSelected: (n) => `${n} seçili`,
    tagsShowMore: 'Diğer tüm enstrümanları göster',
    tagsShowLess: 'Ek enstrümanları gizle',
    tagsRecommendedFor: (style) => `«${style}» için önerilenler`,
    tagsApplyRecommended: 'İlk 3’ü Uygula',
    tagsRecommendedApplied: 'İlk 3 Uygulandı',
    tashkeelTitle: 'Arapça Hareke (Tashkeel)',
    tashkeelDesc: 'Suno’nun Arapça kelimeleri daha doğru telaffuz etmesine yardımcı olur',
    nonArabicScriptNote: (lang) =>
      `Sözler Suno’da doğru telaffuz için doğrudan ${lang} dilinde yazılacaktır.`,
    generateMainBtn: 'Söz + Style Üret',
    generateMainMelodyBtn: 'Sadece Melodi Ekle (Sözleri Koru)',
    generatingMain: 'Şarkı sözü ve Suno promptu hazırlanıyor...',
    generatingMainMelody: 'Sözler korunarak melodi tasarlanıyor...',
    outputErrorTitle: 'Üretim Başarısız',
    retryBtn: 'Tekrar Dene',
    retryAfter: (sec) => `${sec} sn sonra tekrar dene`,
    emptyStageTitle: 'Yazım ve Prodüksiyon Sahnesi',
    emptyStageDesc: (count) =>
      `%100 özgün üretim: İngilizce Suno Style promptu ve ${count} tarz ile 12 dünya dilinde sözler burada görünür.`,
    emptyCard1Title: (count) => `${count} Tarz · 12 Dil`,
    emptyCard1Desc: 'Türkçe, Arapça, İngilizce, Fransızca, İspanyolca, Almanca, İtalyanca, Portekizce, Japonca, Korece ve Hintçe.',
    emptyCard2Title: 'Suno Stil Motoru',
    emptyCard2Desc: 'Enstrümanlar, ton/makam, bölüm akışı ve BPM içeren kapsamlı İngilizce prompt (<1000 karakter).',
    emptyCard3Title: '%100 Özgür Yaratıcılık',
    emptyCard3Desc: 'Standart Suno [...] yapı etiketleriyle doğrudan özgün üretim.',
    quickPresetsTitle: (count) => `${count} Tarzdan Hızlı Denemeler`,
    onExtractedMelody: 'Çıkarılan Melodi Üzerinde',
    keptLyricsTag: 'Korunan Sözler (Sadece Melodi)',
    favorite: 'Favori',
    favorited: 'Favorilerde',
    downloadTxt: '.txt İndir',
    changeMelodyOnly: 'Sadece Melodiyi Değiştir',
    changeMelodyOnlyTitle: 'Tek bir kelimeyi değiştirmeden yeni melodi ve stil üretir',
    rewriteSameMeter: 'Aynı Ölçüde Yeniden Yaz',
    rewriteSameMeterTitle: 'Şiir ölçüsünü, kafiyeyi ve anlamı koruyarak sözleri yeni kelimelerle yeniden yazar',
    rewritingSameMeter: 'Aynı ölçüde yeniden yazılıyor...',
    undoRewrite: 'Önceki Sözlere Dön',
    rewriteSuccessBadge: 'Sözler aynı ölçü ve anlam korunarak yenilendi',
    regenerate: 'Yeniden Üret',
    styleOfMusicTitle: 'Melodi ve Düzenleme (Style of Music)',
    styleOfMusicDesc: 'Suno için kapsamlı müzik tanımı (maks. 1000 karakter)',
    copyStyle: 'Style Kopyala',
    copied: 'Kopyalandı',
    lyricsTitle: 'Şarkı Sözleri (Lyrics)',
    lyricsBracketsHint: '[...] içindeki tüm ifadeler Suno’yu yönlendirir, söylenmez',
    formatText: 'Metni Düzenle',
    formatted: 'Düzenlendi',
    edit: 'Düzenle',
    formattedView: 'Biçimli Görünüm',
    copyLyrics: 'Sözleri Kopyala',
    melodyAlignmentLabel: (words, notes) => `Söz-Melodi Hizalama (${words} kelime / ${notes} nota)`,
    sunoNotePrefix: 'Prodüksiyon Notu:',
    footerTagline: (count) => `Qafiya — Küresel Şarkı Sözü (${count} tarz) & Suno Stüdyosu`,
    footerSunoGuide: 'Suno Rehberi',
    footerAdsense: 'AdSense ve Gizlilik',
    footerAdmin: 'Yönetici Sayacı',
    tabAdsense: 'Google AdSense Kuralları',
    tabSunoGuide: 'Suno Mühendislik Rehberi',
    historyEmptyFavTitle: 'Henüz Favori Yok',
    historyEmptyFavDesc: 'Hızlı erişim için beğendiğiniz şarkıların kalp simgesine tıklayın.',
    historyBrowseArchive: (n) => `Arşive Göz At (${n})`,
    historyGenerateNew: 'Yeni Şarkı Üret',
    historyEmptyTitle: 'Arşiv Şu An Boş',
    historyEmptyDesc: 'Ürettiğiniz her şarkı tarayıcınızda otomatik olarak saklanır.',
    historyBackStudio: 'Stüdyoya Dön',
    historySearchFav: 'Favorilerde ara...',
    historySearchAll: 'Başlık, tarz, dil veya sözlerde ara...',
    historyAll: (n) => `Tümü (${n})`,
    historyFavs: (n) => `Favoriler (${n})`,
    historyClearFavs: 'Favorileri Temizle',
    historyClearAll: 'Tüm Arşivi Temizle',
    historyNoFavsYet: 'Henüz favori şarkı yok.',
    historyNoResults: 'Eşleşen sonuç bulunamadı.',
    historyOpenStudio: 'Stüdyoda Aç',
    historyCopyStyle: 'Style Kopyala',
    historyAllStyles: (n) => `Tüm Tarzlar (${n})`,
    historyFilterByStyle: 'Müzik tarzına göre filtrele',
    historyResetFilters: 'Filtreleri sıfırla',
    historyCustomTagsTitle: 'Özel Etiketler',
    historyAllCustomTags: (n) => `Tüm Etiketler (${n})`,
    historyNewTagBtn: 'Yeni Etiket',
    historyNewTagPlaceholder: 'Etiket adı (örn. Sahne, Albüm, Taslak)...',
    historyCreateTag: 'Oluştur',
    historyManageTags: 'Yönet',
    historyDoneManageTags: 'Bitti',
    historyAssignTagBtn: 'Etiket',
    historyNoCustomTagsHint: 'Şarkılarını tarz filtresinin yanında kendi zevkine göre düzenlemek için özel etiketler oluştur.',
    historyQuickAddTagPlaceholder: 'Yeni etiket oluştur ve ekle...',
    historyTagDuplicate: 'Bu etiket zaten var',
    historyDeleteTagAria: 'Etiketi sil',
    historyRemoveTagFromSongAria: 'Etiketi şarkıdan kaldır',
    errMissingLyricsForMelody:
      'Sözleri değiştirmeden melodi üretmek için önce yukarıya şarkı sözlerinizi yazın veya yapıştırın.',
    sec01Audio: 'Referans Ses',
    sec02Identity: 'Müzikal Kimlik',
    sec03Lyrics: 'Sözler',
    emptyLyricsHeadline: 'Sözleriniz burada görünecek',
    advancedSettingsLabel: 'Gelişmiş ayarlar (BPM, Ton, Enstrümanlar)',
    resetAllBtn: 'Temizle ve Baştan Başla',
    pasteRefLyricsToggle: 'Referans metin yapıştır',
    styleTipsToggle: 'Tarz ipuçları ve hızlı fikirler',
    shortStyleLabel: 'Müzik Tarzı',
    shortLangLabel: 'Dil / Lehçe',
    shortVoiceLabel: 'Ana Vokal',
  },
};

const MOOD_LABELS: Record<Exclude<UILanguage, 'ar'>, Record<SongMood, string>> = {
  en: {
    رومانسي: 'Romantic',
    حماسي: 'Energetic',
    حزين: 'Sad',
    'فخر وتحدي': 'Defiant',
    اجتماعي: 'Social',
    كوميدي: 'Playful',
    نوستالجيا: 'Nostalgic',
    هادئ: 'Calm',
  },
  fr: {
    رومانسي: 'Romantique',
    حماسي: 'Énergique',
    حزين: 'Triste',
    'فخر وتحدي': 'Défi',
    اجتماعي: 'Social',
    كوميدي: 'Léger',
    نوستالجيا: 'Nostalgie',
    هادئ: 'Calme',
  },
  es: {
    رومانسي: 'Romántico',
    حماسي: 'Enérgico',
    حزين: 'Triste',
    'فخر وتحدي': 'Desafío',
    اجتماعي: 'Social',
    كوميدي: 'Alegre',
    نوستالجيا: 'Nostalgia',
    هادئ: 'Suave',
  },
  de: {
    رومانسي: 'Romantisch',
    حماسي: 'Energisch',
    حزين: 'Traurig',
    'فخر وتحدي': 'Stolz',
    اجتماعي: 'Sozial',
    كوميدي: 'Verspielt',
    نوستالجيا: 'Nostalgie',
    هادئ: 'Ruhig',
  },
  tr: {
    رومانسي: 'Romantik',
    حماسي: 'Coşkulu',
    حزين: 'Hüzünlü',
    'فخر وتحدي': 'Meydan Okuyan',
    اجتماعي: 'Toplumsal',
    كوميدي: 'Eğlenceli',
    نوستالجيا: 'Nostaljik',
    هادئ: 'Sakin',
  },
};

const VOICE_LABELS: Record<Exclude<UILanguage, 'ar'>, Record<SongVoice, string>> = {
  en: {
    'صوت رجالي': 'Male Vocal',
    'صوت نسائي': 'Female Vocal',
    دويتو: 'Duet',
    تلقائي: 'Auto',
  },
  fr: {
    'صوت رجالي': 'Voix Homme',
    'صوت نسائي': 'Voix Femme',
    دويتو: 'Duo',
    تلقائي: 'Auto',
  },
  es: {
    'صوت رجالي': 'Voz Masculina',
    'صوت نسائي': 'Voz Femenina',
    دويتو: 'Dúo',
    تلقائي: 'Auto',
  },
  de: {
    'صوت رجالي': 'Männlich',
    'صوت نسائي': 'Weiblich',
    دويتو: 'Duett',
    تلقائي: 'Auto',
  },
  tr: {
    'صوت رجالي': 'Erkek Vokal',
    'صوت نسائي': 'Kadın Vokal',
    دويتو: 'Düet',
    تلقائي: 'Otomatik',
  },
};

const LENGTH_LABELS: Record<
  Exclude<UILanguage, 'ar'>,
  Record<SongLength, { label: string; detail: string }>
> = {
  en: {
    قصيرة: { label: 'Short', detail: '2 verses & chorus' },
    متوسطة: { label: 'Medium', detail: 'Intro, 2 verses, bridge & outro' },
    طويلة: { label: 'Long', detail: 'Intro, 3 verses, bridge & outro' },
  },
  fr: {
    قصيرة: { label: 'Courte', detail: '2 couplets et refrain' },
    متوسطة: { label: 'Moyenne', detail: 'Intro, 2 couplets, pont, outro' },
    طويلة: { label: 'Longue', detail: 'Intro, 3 couplets, pont, outro' },
  },
  es: {
    قصيرة: { label: 'Corta', detail: '2 versos y estribillo' },
    متوسطة: { label: 'Media', detail: 'Intro, 2 versos, puente, outro' },
    طويلة: { label: 'Larga', detail: 'Intro, 3 versos, puente, outro' },
  },
  de: {
    قصيرة: { label: 'Kurz', detail: '2 Strophen & Refrain' },
    متوسطة: { label: 'Mittel', detail: 'Intro, 2 Strophen, Bridge, Outro' },
    طويلة: { label: 'Lang', detail: 'Intro, 3 Strophen, Bridge, Outro' },
  },
  tr: {
    قصيرة: { label: 'Kısa', detail: '2 kıta ve nakarat' },
    متوسطة: { label: 'Orta', detail: 'Giriş, 2 kıta, köprü, çıkış' },
    طويلة: { label: 'Uzun', detail: 'Giriş, 3 kıta, köprü, çıkış' },
  },
};

const STYLE_LABELS: Record<Exclude<UILanguage, 'ar'>, Record<string, { label: string; lang: string }>> = {
  en: {
    shaabi: { label: 'Egyptian Shaabi', lang: 'Egyptian Pop' },
    moroccan_shaabi: { label: 'Moroccan Chaabi', lang: 'Moroccan Folk 6/8' },
    mahraganat: { label: 'Mahraganat', lang: 'Electro-Shaabi' },
    khaleeji: { label: 'Khaleeji', lang: 'Gulf Arabic' },
    rap: { label: 'Arabic Rap', lang: 'Boom-Bap Hip-Hop' },
    trap: { label: 'Arabic Trap', lang: '808 Dark Trap' },
    rnb: { label: 'Arabic R&B', lang: 'Smooth R&B' },
    moroccan_rap: { label: 'Moroccan Rap', lang: 'Casablanca Flow' },
    rai: { label: 'Algerian Raï', lang: 'Oran Folk Pop' },
    rai_90s: { label: '90s Raï', lang: 'Vintage 90s Synth' },
    egyptian_modern: { label: 'Modern Egyptian', lang: 'Contemporary Pop' },
    explosive_rap: { label: 'Explosive Rap (Eminem Style)', lang: 'Fast Double-Time' },
    classic_tarab: { label: 'Classic Eastern Tarab', lang: 'Golden Era Maqam' },
    epic_soundtrack: { label: 'Epic Soundtrack', lang: 'Cinematic Orchestra' },
    english_pop: { label: 'Modern English Pop', lang: 'Synth-Pop' },
    english_rap: { label: 'English Rap', lang: 'Boom-Bap Hip-Hop' },
    english_rnb: { label: 'English R&B & Soul', lang: 'Smooth Soul' },
    english_rock: { label: 'Alternative / Indie Rock', lang: 'Electric Guitar' },
    english_country: { label: 'Modern Country', lang: 'Nashville Folk' },
    french_chanson: { label: 'French Chanson', lang: 'Classic Parisian' },
    french_rap: { label: 'French Rap', lang: 'Urban Banlieue' },
    french_pop: { label: 'French Electro-Pop', lang: 'Chic Synth-Pop' },
    french_afro: { label: 'French Afro-Trap', lang: 'Afrobeat 808' },
    french_rnb: { label: 'French Urban R&B', lang: 'Smooth R&B' },
    reggaeton: { label: 'Reggaeton', lang: 'Latin Dembow' },
    flamenco_pop: { label: 'Flamenco Pop', lang: 'Andalusian Guitar' },
    bachata: { label: 'Romantic Bachata', lang: 'Caribbean Requinto' },
    latin_trap: { label: 'Latin Trap', lang: 'Dark 808 Urbano' },
    salsa_latina: { label: 'Classic Salsa', lang: 'Brass & Montuno' },
    deutschrap: { label: 'Deutschrap', lang: 'Berlin Hip-Hop' },
    german_pop: { label: 'Deutschpop', lang: 'Modern Pop' },
    german_techno: { label: 'Berlin Electro / Synth', lang: 'Club Techno-Pop' },
    german_rock: { label: 'German Rock', lang: 'Heavy Alt-Rock' },
    turkish_pop: { label: 'Modern Turkish Pop', lang: 'Istanbul Pop' },
    turkish_arabesk: { label: 'Turkish Arabesk', lang: 'Emotional Strings' },
    anatolian_rock: { label: 'Anatolian Rock', lang: 'Psych Baglama' },
    turkish_rap: { label: 'Turkish Melodic Rap', lang: 'Istanbul Hip-Hop' },
    italo_pop: { label: 'Italian Sanremo Pop', lang: 'Melodic Pop' },
    italo_disco: { label: '80s Italo-Disco', lang: 'Retro Synth-Pop' },
    italian_rap: { label: 'Italian Urban Rap', lang: 'Milan Trap-Rap' },
    italian_ballad: { label: 'Italian Canzone Ballad', lang: 'Romantic Piano' },
    bossa_nova: { label: 'Brazilian Bossa Nova', lang: 'Rio Jazz Guitar' },
    funk_carioca: { label: 'Funk Carioca', lang: 'Baile Tamborzão' },
    sertanejo: { label: 'Sertanejo', lang: 'Brazilian Acoustic' },
    fado_portugues: { label: 'Portuguese Fado', lang: 'Lisbon Saudade' },
    jpop: { label: 'Modern J-Pop', lang: 'Tokyo Pop' },
    city_pop: { label: '80s Japanese City Pop', lang: 'Funk & Analog Synth' },
    anime_rock: { label: 'Anime J-Rock', lang: 'High-Energy Rock' },
    japanese_ballad: { label: 'Japanese Ballad', lang: 'Piano & Strings' },
    kpop: { label: 'K-Pop Dance Pop', lang: 'Seoul Pop' },
    kballad: { label: 'K-Drama OST Ballad', lang: 'Cinematic Piano' },
    khiphop: { label: 'K-Hip-Hop', lang: 'Seoul Trap' },
    krnb: { label: 'Smooth K-R&B', lang: 'Chill Seoul Groove' },
    bollywood_romantic: { label: 'Bollywood Romantic', lang: 'Orchestral & Bansuri' },
    punjabi_bhangra: { label: 'Punjabi Bhangra Pop', lang: 'Dhol & Tumbi' },
    desi_hiphop: { label: 'Desi Hip-Hop', lang: 'Mumbai Street Rap' },
    sufi_qawwali: { label: 'Modern Sufi Qawwali', lang: 'Harmonium & Tabla' },
  },
  fr: {
    shaabi: { label: 'Chaâbi Égyptien', lang: 'Pop égyptienne' },
    moroccan_shaabi: { label: 'Chaâbi Marocain', lang: 'Folk marocain 6/8' },
    mahraganat: { label: 'Mahraganat', lang: 'Électro-Chaâbi' },
    khaleeji: { label: 'Khaleeji', lang: 'Golfe' },
    rap: { label: 'Rap Arabe', lang: 'Boom-Bap' },
    trap: { label: 'Trap Arabe', lang: 'Trap 808' },
    rnb: { label: 'R&B Arabe', lang: 'R&B doux' },
    moroccan_rap: { label: 'Rap Marocain', lang: 'Darija urbaine' },
    rai: { label: 'Raï Algérien', lang: 'Oranais' },
    rai_90s: { label: 'Raï des années 90 (90s Raï)', lang: 'Nostalgie 90s' },
    egyptian_modern: { label: 'Égyptien Moderne', lang: 'Pop moderne' },
    explosive_rap: { label: 'Rap Explosif (Eminem Style)', lang: 'Double-Time rapide' },
    classic_tarab: { label: 'Tarab Oriental Classique', lang: 'Maqam classique' },
    epic_soundtrack: { label: 'Bande Originale Épique', lang: 'Orchestre cinéma' },
    english_pop: { label: 'Pop Anglaise Moderne', lang: 'Synth-Pop' },
    english_rap: { label: 'Rap Anglais', lang: 'Hip-Hop' },
    english_rnb: { label: 'R&B & Soul Anglais', lang: 'Soul douce' },
    english_rock: { label: 'Rock Alternatif / Indie', lang: 'Guitare électrique' },
    english_country: { label: 'Country Moderne', lang: 'Folk Nashville' },
    french_chanson: { label: 'Chanson Française', lang: 'Ballade parisienne' },
    french_rap: { label: 'Rap Français', lang: 'Urbain' },
    french_pop: { label: 'Électro-Pop Française', lang: 'French Touch' },
    french_afro: { label: 'Afro-Trap Français', lang: 'Afrobeat 808' },
    french_rnb: { label: 'R&B Urbain Français', lang: 'R&B doux' },
    reggaeton: { label: 'Reggaeton', lang: 'Dembow latin' },
    flamenco_pop: { label: 'Flamenco Pop', lang: 'Guitare andalouse' },
    bachata: { label: 'Bachata Romantique', lang: 'Caraïbes' },
    latin_trap: { label: 'Trap Latino', lang: '808 Urbain' },
    salsa_latina: { label: 'Salsa Classique', lang: 'Cuivres & Montuno' },
    deutschrap: { label: 'Deutschrap', lang: 'Rap allemand' },
    german_pop: { label: 'Deutschpop', lang: 'Pop allemande' },
    german_techno: { label: 'Électro / Techno Berlin', lang: 'Synthé club' },
    german_rock: { label: 'Rock Allemand', lang: 'Rock puissant' },
    turkish_pop: { label: 'Pop Turque Moderne', lang: 'Pop Istanbul' },
    turkish_arabesk: { label: 'Arabesk Turc', lang: 'Cordes & Saz' },
    anatolian_rock: { label: 'Rock Anatolien', lang: 'Rock psychédélique' },
    turkish_rap: { label: 'Rap Turc Mélodique', lang: 'Hip-Hop Istanbul' },
    italo_pop: { label: 'Pop Italienne (Sanremo)', lang: 'Pop mélodique' },
    italo_disco: { label: 'Italo-Disco 80s', lang: 'Synthé rétro' },
    italian_rap: { label: 'Rap Italien', lang: 'Trap Milan' },
    italian_ballad: { label: 'Ballade Italienne', lang: 'Canzone piano' },
    bossa_nova: { label: 'Bossa Nova Brésilienne', lang: 'Guitare jazz Rio' },
    funk_carioca: { label: 'Funk Carioca', lang: 'Baile Brésil' },
    sertanejo: { label: 'Sertanejo', lang: 'Acoustique Brésil' },
    fado_portugues: { label: 'Fado Portugais', lang: 'Saudade Lisbonne' },
    jpop: { label: 'J-Pop Moderne', lang: 'Pop Tokyo' },
    city_pop: { label: 'City Pop 80s', lang: 'Funk & Synthé' },
    anime_rock: { label: 'J-Rock Anime', lang: 'Rock énergique' },
    japanese_ballad: { label: 'Ballade Japonaise', lang: 'Piano & Cordes' },
    kpop: { label: 'K-Pop Dance', lang: 'Pop Séoul' },
    kballad: { label: 'Ballade K-Drama', lang: 'Piano cinématique' },
    khiphop: { label: 'K-Hip-Hop', lang: 'Trap Séoul' },
    krnb: { label: 'K-R&B Doux', lang: 'Groove nocturne' },
    bollywood_romantic: { label: 'Bollywood Romantique', lang: 'Orchestre & Flûte' },
    punjabi_bhangra: { label: 'Bhangra Pendjabi', lang: 'Dhol festif' },
    desi_hiphop: { label: 'Desi Hip-Hop', lang: 'Rap indien' },
    sufi_qawwali: { label: 'Soufi Qawwali Moderne', lang: 'Harmonium & Tabla' },
  },
  es: {
    shaabi: { label: 'Shaabi Egipcio', lang: 'Pop egipcio' },
    moroccan_shaabi: { label: 'Chaabi Marroquí', lang: 'Folk 6/8' },
    mahraganat: { label: 'Mahraganat', lang: 'Electro-Shaabi' },
    khaleeji: { label: 'Khaleeji', lang: 'Golfo' },
    rap: { label: 'Rap Árabe', lang: 'Boom-Bap' },
    trap: { label: 'Trap Árabe', lang: 'Trap 808' },
    rnb: { label: 'R&B Árabe', lang: 'R&B suave' },
    moroccan_rap: { label: 'Rap Marroquí', lang: 'Flow Casablanca' },
    rai: { label: 'Raï Argelino', lang: 'Orán' },
    rai_90s: { label: 'Raï de los 90 (90s Raï)', lang: 'Nostalgia 90s' },
    egyptian_modern: { label: 'Egipcio Moderno', lang: 'Pop actual' },
    explosive_rap: { label: 'Rap Explosivo (Eminem Style)', lang: 'Flujo Double-Time' },
    classic_tarab: { label: 'Tarab Oriental Clásico', lang: 'Maqam clásico' },
    epic_soundtrack: { label: 'Banda Sonora Épica', lang: 'Orquesta épica' },
    english_pop: { label: 'Pop Inglés Moderno', lang: 'Synth-Pop' },
    english_rap: { label: 'Rap en Inglés', lang: 'Hip-Hop' },
    english_rnb: { label: 'R&B y Soul Inglés', lang: 'Soul suave' },
    english_rock: { label: 'Rock Alternativo / Indie', lang: 'Guitarra eléctrica' },
    english_country: { label: 'Country Moderno', lang: 'Folk Nashville' },
    french_chanson: { label: 'Chanson Francesa', lang: 'Balada clásica' },
    french_rap: { label: 'Rap Francés', lang: 'Urbano' },
    french_pop: { label: 'Electro-Pop Francés', lang: 'Synth-Pop' },
    french_afro: { label: 'Afro-Trap Francés', lang: 'Afrobeat 808' },
    french_rnb: { label: 'R&B Francés', lang: 'R&B urbano' },
    reggaeton: { label: 'Reggaetón Urbano', lang: 'Ritmo Dembow' },
    flamenco_pop: { label: 'Flamenco Pop', lang: 'Guitarra andaluza' },
    bachata: { label: 'Bachata Romántica', lang: 'Requinto y Bongó' },
    latin_trap: { label: 'Trap Latino', lang: '808 Oscuro' },
    salsa_latina: { label: 'Salsa Clásica', lang: 'Metales y Montuno' },
    deutschrap: { label: 'Deutschrap', lang: 'Rap alemán' },
    german_pop: { label: 'Pop Alemán', lang: 'Deutschpop' },
    german_techno: { label: 'Electro / Techno Berlín', lang: 'Synth-Pop club' },
    german_rock: { label: 'Rock Alemán', lang: 'Rock potente' },
    turkish_pop: { label: 'Pop Turco Moderno', lang: 'Pop Estambul' },
    turkish_arabesk: { label: 'Arabesk Turco', lang: 'Cuerdas y Saz' },
    anatolian_rock: { label: 'Rock Anatolio', lang: 'Psicodélico' },
    turkish_rap: { label: 'Rap Turco Melódico', lang: 'Hip-Hop Estambul' },
    italo_pop: { label: 'Pop Italiano (Sanremo)', lang: 'Pop melódico' },
    italo_disco: { label: 'Italo-Disco 80s', lang: 'Synth retro' },
    italian_rap: { label: 'Rap Italiano', lang: 'Urbano Milán' },
    italian_ballad: { label: 'Balada Italiana', lang: 'Canzone piano' },
    bossa_nova: { label: 'Bossa Nova Brasileña', lang: 'Guitarra jazz Río' },
    funk_carioca: { label: 'Funk Carioca', lang: 'Baile Brasil' },
    sertanejo: { label: 'Sertanejo', lang: 'Acústico Brasil' },
    fado_portugues: { label: 'Fado Portugués', lang: 'Saudade Lisboa' },
    jpop: { label: 'J-Pop Moderno', lang: 'Pop Tokio' },
    city_pop: { label: 'City Pop 80s', lang: 'Funk y Synth' },
    anime_rock: { label: 'Anime J-Rock', lang: 'Rock enérgico' },
    japanese_ballad: { label: 'Balada Japonesa', lang: 'Piano y Cuerdas' },
    kpop: { label: 'K-Pop Dance', lang: 'Pop Seúl' },
    kballad: { label: 'Balada K-Drama', lang: 'Piano emotivo' },
    khiphop: { label: 'K-Hip-Hop', lang: 'Trap Seúl' },
    krnb: { label: 'K-R&B Suave', lang: 'Groove nocturno' },
    bollywood_romantic: { label: 'Bollywood Romántico', lang: 'Orquesta y Flauta' },
    punjabi_bhangra: { label: 'Bhangra Punjabi', lang: 'Dhol festivo' },
    desi_hiphop: { label: 'Desi Hip-Hop', lang: 'Rap indio' },
    sufi_qawwali: { label: 'Sufi Qawwali Moderno', lang: 'Armonio y Tabla' },
  },
  de: {
    shaabi: { label: 'Ägyptischer Shaabi', lang: 'Ägyptischer Pop' },
    moroccan_shaabi: { label: 'Marokkanischer Chaabi', lang: '6/8 Folk' },
    mahraganat: { label: 'Mahraganat', lang: 'Elektro-Shaabi' },
    khaleeji: { label: 'Khaleeji', lang: 'Golf-Pop' },
    rap: { label: 'Arabischer Rap', lang: 'Boom-Bap' },
    trap: { label: 'Arabischer Trap', lang: 'Dark Trap' },
    rnb: { label: 'Arabischer R&B', lang: 'Smooth R&B' },
    moroccan_rap: { label: 'Marokkanischer Rap', lang: 'Urban Flow' },
    rai: { label: 'Algerischer Raï', lang: 'Oran Folk-Pop' },
    rai_90s: { label: '90er Raï (90s Raï)', lang: '90s Vintage' },
    egyptian_modern: { label: 'Modern Ägyptisch', lang: 'Moderner Pop' },
    explosive_rap: { label: 'Explosiver Rap (Eminem Style)', lang: 'Fast Double-Time' },
    classic_tarab: { label: 'Klassischer Tarab', lang: 'Östlicher Maqam' },
    epic_soundtrack: { label: 'Epischer Soundtrack', lang: 'Kino-Orchester' },
    english_pop: { label: 'Moderner Englisch-Pop', lang: 'Synth-Pop' },
    english_rap: { label: 'Englischer Rap', lang: 'Hip-Hop' },
    english_rnb: { label: 'Englischer R&B & Soul', lang: 'Smooth Soul' },
    english_rock: { label: 'Alternative / Indie Rock', lang: 'E-Gitarre' },
    english_country: { label: 'Moderner Country', lang: 'Nashville Folk' },
    french_chanson: { label: 'Französisches Chanson', lang: 'Pariser Ballade' },
    french_rap: { label: 'Französischer Rap', lang: 'Urban' },
    french_pop: { label: 'Französischer Elektro-Pop', lang: 'Synth-Pop' },
    french_afro: { label: 'Französischer Afro-Trap', lang: 'Afrobeat 808' },
    french_rnb: { label: 'Französischer R&B', lang: 'Urban R&B' },
    reggaeton: { label: 'Reggaeton', lang: 'Latin Dembow' },
    flamenco_pop: { label: 'Flamenco Pop', lang: 'Andalusische Gitarre' },
    bachata: { label: 'Romantische Bachata', lang: 'Karibik' },
    latin_trap: { label: 'Latin Trap', lang: 'Dark 808' },
    salsa_latina: { label: 'Klassischer Salsa', lang: 'Bläser & Montuno' },
    deutschrap: { label: 'Deutschrap', lang: 'Berlin Hip-Hop' },
    german_pop: { label: 'Deutschpop', lang: 'Moderner Pop' },
    german_techno: { label: 'Berlin Elektro / Techno', lang: 'Club Synth-Pop' },
    german_rock: { label: 'Deutschrock', lang: 'Kraftvoller Rock' },
    turkish_pop: { label: 'Türkischer Pop', lang: 'Istanbul Pop' },
    turkish_arabesk: { label: 'Türkischer Arabesk', lang: 'Streicher & Saz' },
    anatolian_rock: { label: 'Anatolischer Rock', lang: 'Psych Baglama' },
    turkish_rap: { label: 'Türkischer Rap', lang: 'Melodischer Hip-Hop' },
    italo_pop: { label: 'Italo Pop (Sanremo)', lang: 'Melodischer Pop' },
    italo_disco: { label: '80er Italo-Disco', lang: 'Retro Synth-Pop' },
    italian_rap: { label: 'Italienischer Rap', lang: 'Mailand Trap' },
    italian_ballad: { label: 'Italienische Ballade', lang: 'Canzone Klavier' },
    bossa_nova: { label: 'Brasilianische Bossa Nova', lang: 'Rio Jazz-Gitarre' },
    funk_carioca: { label: 'Funk Carioca', lang: 'Baile Funk' },
    sertanejo: { label: 'Sertanejo', lang: 'Akustik Brasilien' },
    fado_portugues: { label: 'Portugiesischer Fado', lang: 'Lissabon Saudade' },
    jpop: { label: 'Moderner J-Pop', lang: 'Tokio Pop' },
    city_pop: { label: '80er City Pop', lang: 'Funk & Analog-Synth' },
    anime_rock: { label: 'Anime J-Rock', lang: 'Energie-Rock' },
    japanese_ballad: { label: 'Japanische Ballade', lang: 'Klavier & Streicher' },
    kpop: { label: 'K-Pop Dance', lang: 'Seoul Pop' },
    kballad: { label: 'K-Drama OST Ballade', lang: 'Kino-Klavier' },
    khiphop: { label: 'K-Hip-Hop', lang: 'Seoul Trap' },
    krnb: { label: 'Smooth K-R&B', lang: 'Chill Groove' },
    bollywood_romantic: { label: 'Bollywood Romantisch', lang: 'Orchester & Flöte' },
    punjabi_bhangra: { label: 'Punjabi Bhangra', lang: 'Dhol & Tumbi' },
    desi_hiphop: { label: 'Desi Hip-Hop', lang: 'Indischer Rap' },
    sufi_qawwali: { label: 'Moderner Sufi Qawwali', lang: 'Harmonium & Tabla' },
  },
  tr: {
    shaabi: { label: 'Mısır Shaabi', lang: 'Mısır Pop' },
    moroccan_shaabi: { label: 'Fas Chaabi', lang: '6/8 Halk Müziği' },
    mahraganat: { label: 'Mahraganat', lang: 'Elektro-Shaabi' },
    khaleeji: { label: 'Halici (Khaleeji)', lang: 'Körfez Pop' },
    rap: { label: 'Arapça Rap', lang: 'Boom-Bap' },
    trap: { label: 'Arapça Trap', lang: '808 Trap' },
    rnb: { label: 'Arapça R&B', lang: 'Yumuşak R&B' },
    moroccan_rap: { label: 'Fas Rap', lang: 'Şehir Akışı' },
    rai: { label: 'Cezayir Raï', lang: 'Oran Folk-Pop' },
    rai_90s: { label: '90’lar Raï (90s Raï)', lang: '90’lar Nostalji' },
    egyptian_modern: { label: 'Modern Mısır Pop', lang: 'Çağdaş Pop' },
    explosive_rap: { label: 'Patlayıcı Rap (Eminem Style)', lang: 'Hızlı Double-Time' },
    classic_tarab: { label: 'Klasik Doğu Tarab', lang: 'Klasik Makam' },
    epic_soundtrack: { label: 'Epik Film Müziği', lang: 'Sinematik Orkestra' },
    english_pop: { label: 'Modern İngilizce Pop', lang: 'Synth-Pop' },
    english_rap: { label: 'İngilizce Rap', lang: 'Hip-Hop' },
    english_rnb: { label: 'İngilizce R&B & Soul', lang: 'Yumuşak Soul' },
    english_rock: { label: 'Alternatif / Indie Rock', lang: 'Elektro Gitar' },
    english_country: { label: 'Modern Country', lang: 'Nashville Folk' },
    french_chanson: { label: 'Fransız Şanson', lang: 'Klasik Paris' },
    french_rap: { label: 'Fransızca Rap', lang: 'Şehir Akışı' },
    french_pop: { label: 'Fransız Elektro-Pop', lang: 'Synth-Pop' },
    french_afro: { label: 'Fransız Afro-Trap', lang: 'Afrobeat 808' },
    french_rnb: { label: 'Fransız R&B', lang: 'Modern R&B' },
    reggaeton: { label: 'Reggaeton', lang: 'Latin Dembow' },
    flamenco_pop: { label: 'Flamenko Pop', lang: 'Endülüs Gitarı' },
    bachata: { label: 'Romantik Bachata', lang: 'Karayip Ritmi' },
    latin_trap: { label: 'Latin Trap', lang: 'Karanlık 808' },
    salsa_latina: { label: 'Klasik Salsa', lang: 'Üflemeli & Montuno' },
    deutschrap: { label: 'Deutschrap', lang: 'Almanca Rap' },
    german_pop: { label: 'Alman Pop', lang: 'Deutschpop' },
    german_techno: { label: 'Berlin Elektro / Techno', lang: 'Kulüp Synth' },
    german_rock: { label: 'Alman Rock', lang: 'Güçlü Rock' },
    turkish_pop: { label: 'Modern Türkçe Pop', lang: 'İstanbul Pop' },
    turkish_arabesk: { label: 'Türkçe Arabesk', lang: 'Yaylılar & Bağlama' },
    anatolian_rock: { label: 'Anadolu Rock', lang: 'Elektro Bağlama' },
    turkish_rap: { label: 'Melodik Türkçe Rap', lang: 'İstanbul Hip-Hop' },
    italo_pop: { label: 'İtalyan Pop (Sanremo)', lang: 'Melodik Pop' },
    italo_disco: { label: '80’ler Italo-Disco', lang: 'Retro Synth-Pop' },
    italian_rap: { label: 'İtalyanca Rap', lang: 'Milano Trap' },
    italian_ballad: { label: 'İtalyan Balad', lang: 'Romantik Piyano' },
    bossa_nova: { label: 'Brezilya Bossa Nova', lang: 'Rio Caz Gitarı' },
    funk_carioca: { label: 'Funk Carioca', lang: 'Baile Ritim' },
    sertanejo: { label: 'Sertanejo', lang: 'Brezilya Akustik' },
    fado_portugues: { label: 'Portekiz Fado', lang: 'Lizbon Saudade' },
    jpop: { label: 'Modern J-Pop', lang: 'Tokyo Pop' },
    city_pop: { label: '80’ler City Pop', lang: 'Funk & Synth' },
    anime_rock: { label: 'Anime J-Rock', lang: 'Yüksek Enerji Rock' },
    japanese_ballad: { label: 'Japon Balad', lang: 'Piyano & Yaylılar' },
    kpop: { label: 'K-Pop Dance', lang: 'Seul Pop' },
    kballad: { label: 'K-Drama OST Balad', lang: 'Sinematik Piyano' },
    khiphop: { label: 'K-Hip-Hop', lang: 'Seul Trap' },
    krnb: { label: 'Yumuşak K-R&B', lang: 'Gece Groove' },
    bollywood_romantic: { label: 'Romantik Bollywood', lang: 'Orkestra & Flüt' },
    punjabi_bhangra: { label: 'Pencap Bhangra Pop', lang: 'Dhol & Tumbi' },
    desi_hiphop: { label: 'Desi Hip-Hop', lang: 'Hintçe Rap' },
    sufi_qawwali: { label: 'Modern Sufi Kavvali', lang: 'Armonyum & Tabla' },
  },
};

const TAG_CATEGORY_LABELS: Record<Exclude<UILanguage, 'ar'>, Record<MusicalTagCategory, string>> = {
  en: {
    eastern: 'Eastern & Maghrebi Instruments',
    electronic: 'Electronic & Percussion',
    orchestral: 'Orchestral & Sonic Texture',
  },
  fr: {
    eastern: 'Instruments orientaux & maghrébins',
    electronic: 'Électronique & Percussions',
    orchestral: 'Orchestre & Texture sonore',
  },
  es: {
    eastern: 'Instrumentos orientales y magrebíes',
    electronic: 'Electrónica y Percusión',
    orchestral: 'Orquesta y Textura sonora',
  },
  de: {
    eastern: 'Orientalische & Maghreb-Instrumente',
    electronic: 'Elektronik & Perkussion',
    orchestral: 'Orchester & Klangtextur',
  },
  tr: {
    eastern: 'Doğu ve Mağrip Enstrümanları',
    electronic: 'Elektronik ve Ritim',
    orchestral: 'Orkestra ve Ses Dokusu',
  },
};

const UI_LANG_STORAGE_KEY = 'qafiya_ui_lang_v1';

function loadInitialUiLang(): UILanguage {
  try {
    const saved = localStorage.getItem(UI_LANG_STORAGE_KEY);
    if (saved && UI_LANGUAGES.some((l) => l.code === saved)) {
      return saved as UILanguage;
    }
  } catch {
    // ignore storage errors
  }
  return 'ar';
}

interface I18nContextValue {
  lang: UILanguage;
  dir: 'rtl' | 'ltr';
  setLang: (lang: UILanguage) => void;
  t: UIStrings;
  getMoodLabel: (mood: SongMood) => string;
  getVoiceLabel: (voice: SongVoice) => string;
  getLengthMeta: (length: SongLength, fallback: { label: string; detail: string }) => {
    label: string;
    detail: string;
  };
  getStyleLabel: (styleId: string, fallbackLabel: string) => string;
  getStyleLangLabel: (styleId: string, fallbackLang: string) => string;
  getTagCategoryLabel: (cat: MusicalTagCategory, fallback: string) => string;
  getSongLanguageLabel: (id: SongLanguageId) => string;
}

const I18nContext = createContext<I18nContextValue | null>(null);

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [lang, setLangState] = useState<UILanguage>(loadInitialUiLang);
  const meta = UI_LANGUAGES.find((l) => l.code === lang) || UI_LANGUAGES[0];
  const t = STRINGS[lang];

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = meta.dir;
    document.title = t.docTitle;
    try {
      localStorage.setItem(UI_LANG_STORAGE_KEY, lang);
    } catch {
      // ignore storage errors
    }
  }, [lang, meta.dir, t.docTitle]);

  const value: I18nContextValue = {
    lang,
    dir: meta.dir,
    setLang: setLangState,
    t,
    getMoodLabel: (mood) => (lang === 'ar' ? mood : MOOD_LABELS[lang][mood] || mood),
    getVoiceLabel: (voice) => (lang === 'ar' ? voice : VOICE_LABELS[lang][voice] || voice),
    getLengthMeta: (length, fallback) =>
      lang === 'ar' ? fallback : LENGTH_LABELS[lang][length] || fallback,
    getStyleLabel: (styleId, fallbackLabel) =>
      lang === 'ar' ? fallbackLabel : STYLE_LABELS[lang][styleId]?.label || fallbackLabel,
    getStyleLangLabel: (styleId, fallbackLang) =>
      lang === 'ar' ? fallbackLang : STYLE_LABELS[lang][styleId]?.lang || fallbackLang,
    getTagCategoryLabel: (cat, fallback) =>
      lang === 'ar' ? fallback : TAG_CATEGORY_LABELS[lang][cat] || fallback,
    getSongLanguageLabel: (id) => {
      const found = SONG_LANGUAGES.find((item) => item.id === id);
      if (!found) return id;
      if (id === 'auto') return t.songLangAuto;
      return lang === 'ar' ? found.labelAr : found.nativeName;
    },
  };

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
};

export function useI18n(): I18nContextValue {
  const ctx = useContext(I18nContext);
  if (!ctx) {
    throw new Error('useI18n must be used within a LanguageProvider');
  }
  return ctx;
}
