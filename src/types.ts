export interface Style11Definition {
  id: string;
  parentId?: string;
  label: string;
  languageLabel: string;
  languages: SongLanguageId[];
  isLatin: boolean;
  description: string;
  sunoHint: string;
  defaultBpm: number;
}

export const STYLES_11: Style11Definition[] = [
  // Arabic & Maghrebi styles
  {
    id: 'shaabi',
    label: 'شعبي مصري',
    languageLabel: 'عربي · مصري',
    languages: ['ar'],
    isLatin: false,
    description: 'شعبي مصري بالعامية المصرية، مفردات الحارة وخفة الدم',
    sunoHint:
      'Arabic shaabi pop, festive, darbuka, accordion, energetic male vocal, 110 BPM, street-party texture',
    defaultBpm: 110,
  },
  {
    id: 'moroccan_shaabi',
    label: 'شعبي مغربي',
    languageLabel: 'عربي · دارجة مغربية',
    languages: ['ar'],
    isLatin: false,
    description:
      'شعبي مغربي أصيل بالدارجة المغربية (العيطة والنايضة) — كمنجة شعبية، بندير، تعريجة، وتير، وإيقاع 6/8 احتفالي مع لازمة جماعية متصاعدة (التسخين)',
    sunoHint:
      'Moroccan chaabi, festive Maghrebi wedding folk pop, 6/8 compound groove, energetic male vocal, call-and-response group chant, folk violin riff, bendir, darbouka, taarija, watar lute, hand clap, accelerating celebratory energy, 118 BPM',
    defaultBpm: 118,
  },
  {
    id: 'mahraganat',
    label: 'مهرجانات',
    languageLabel: 'عربي · مصري',
    languages: ['ar'],
    isLatin: false,
    description: 'مهرجانات مصرية، جمل قصيرة وقافية متكررة وحماس',
    sunoHint:
      'Arabic mahraganat, hyped, distorted synth bass, rapid-fire vocal, 128 BPM, club energy',
    defaultBpm: 128,
  },
  {
    id: 'khaleeji',
    label: 'خليجي',
    languageLabel: 'عربي · خليجي',
    languages: ['ar'],
    isLatin: false,
    description: 'خليجي بلهجة بيضاء، مفردات نبطية وشاعرية',
    sunoHint:
      'Gulf Arabic pop, romantic, oud, qanun, soft darbuka, warm male vocal, 95 BPM, desert-night mood',
    defaultBpm: 95,
  },
  {
    id: 'egyptian_modern',
    label: 'مصري حديث',
    languageLabel: 'عربي · مصري',
    languages: ['ar'],
    isLatin: false,
    description:
      'أغنية مصرية حديثة (نيو مصري) بالعامية المصرية المعاصرة — جمل واضحة قابلة للغناء، مفردات شبابية حديثة ومزيج بوب-راب دافئ',
    sunoHint:
      'Egyptian modern pop, Cairo dialect, catchy sing-along hook, modern synth pad, darbuka groove, electric bass, warm male vocal, 100 BPM',
    defaultBpm: 100,
  },
  {
    id: 'rai',
    label: 'راي جزائري',
    languageLabel: 'عربي · وهراني',
    languages: ['ar'],
    isLatin: false,
    description:
      'راي جزائري أصيل بلهجة وهرانية واضحة وكورس يردده الجمهور مع الكمان والبندير والدربوكة',
    sunoHint:
      'Algerian rai, Oran dialect, violin riff, bendir, derbouka, warm male vocal, 105 BPM, emotional desert-night texture',
    defaultBpm: 105,
  },
  {
    id: 'rai_90s',
    parentId: 'rai',
    label: 'راي التسعينيات (90s Raï)',
    languageLabel: 'عربي · وهراني · نوستالجيا 90s',
    languages: ['ar'],
    isLatin: false,
    description:
      'راي جزائري بطابع التسعينيات الدافئ (90s Raï) — سنثسايزر، آلة إيقاع، بندير، أكورديون، وإحساس عاطفي نوستالجي أصيل',
    sunoHint:
      '90s Raï, Algerian folk pop, synthesizer, drum machine, bendir, accordion, sentimental male vocal, vintage production, warm analog tape, nostalgic, romantic, 108 BPM',
    defaultBpm: 108,
  },
  {
    id: 'rap',
    label: 'راب عربي',
    languageLabel: 'عربي',
    languages: ['ar'],
    isLatin: false,
    description: 'راب عربي بفقرات وقافية داخلية وهوك قوي',
    sunoHint:
      'Arabic rap, melancholic, oud sample, boom-bap drum, confident male flow, 88 BPM, dusty warm texture',
    defaultBpm: 88,
  },
  {
    id: 'moroccan_rap',
    label: 'راب مغربي',
    languageLabel: 'عربي · دارجة',
    languages: ['ar'],
    isLatin: false,
    description:
      'راب مغربي بالدارجة المغربية البيضاء (الدار البيضاء) — كلمات واضحة ومفردات حضرية معاصرة وجمل قصيرة قوية وهوك سهل الحفظ',
    sunoHint:
      'Moroccan Arabic rap, Casablanca dialect, confident male flow, boom-bap drum, oud sample, deep 808 sub, 90 BPM, street cinematic texture',
    defaultBpm: 90,
  },
  {
    id: 'trap',
    label: 'تراب عربي',
    languageLabel: 'عربي',
    languages: ['ar'],
    isLatin: false,
    description: 'تراب عربي بجمل متقطعة وثقة وهوك قصير',
    sunoHint:
      'Arabic trap, dark, 808 bass, hi-hat roll, autotuned hook, 140 BPM, nocturnal atmosphere',
    defaultBpm: 140,
  },
  {
    id: 'rnb',
    label: 'R&B عربي',
    languageLabel: 'عربي',
    languages: ['ar'],
    isLatin: false,
    description: 'R&B عربي ناعم ورومانسي وانسيابي',
    sunoHint:
      'Arabic R&B, intimate, smooth electric piano, soft percussion, breathy female vocal, 75 BPM, late-night vibe',
    defaultBpm: 75,
  },
  {
    id: 'classic_tarab',
    label: 'طرب شرقي كلاسيكي (أم كلثوم / عبد الحليم)',
    languageLabel: 'عربي · طرب أصيل',
    languages: ['ar'],
    isLatin: false,
    description:
      'يركز على المقامات الشرقية الأصيلة، الإيقاع الهادئ، والآلات الكلاسيكية (كمان، عود، قانون) مع شاعرية راقية ومذهب وكوبليهات طربية',
    sunoHint:
      'classic Arabic tarab, eastern maqam, slow calm tempo, violin, oud, qanun, expressive vibrato vocal, 72 BPM, warm vintage orchestral texture',
    defaultBpm: 72,
  },
  {
    id: 'explosive_rap',
    label: 'راب انفجاري (Eminem Style)',
    languageLabel: 'تدفق سريع · Double-Time',
    languages: ['ar', 'en'],
    isLatin: false,
    description:
      'يركز على التدفق السريع (Double-Time)، القافية المعقدة متعددة المقاطع، والطاقة العالية مع تصاعد انفعالي حاد ووضوح المخارج',
    sunoHint:
      'hardcore technical rap, high-energy aggressive rapid-fire double-time male vocal, complex multisyllabic internal rhyme flow, explosive delivery, dramatic minor piano loop, tense orchestral string stab, punchy snare, heavy 808 sub bass, 112 BPM',
    defaultBpm: 112,
  },
  {
    id: 'epic_soundtrack',
    label: 'موسيقى سينمائية (Epic Soundtrack)',
    languageLabel: 'ملحمي سينمائي',
    languages: ['ar', 'en'],
    isLatin: false,
    description:
      'يركز على الأوركسترا الكبيرة، والآلات النحاسية المهيبة، والمشاعر الدرامية المتصاعدة مع قرع سينمائي وكورال مهيب',
    sunoHint:
      'epic cinematic soundtrack, dramatic orchestral, grand brass horn, sweeping string, war drum, choir vocal, 96 BPM, widescreen theatrical atmosphere',
    defaultBpm: 96,
  },

  // English styles
  {
    id: 'english_pop',
    label: 'بوب إنجليزي حديث',
    languageLabel: 'English · Pop',
    languages: ['en'],
    isLatin: true,
    description: 'بوب إنجليزي عصري بكورس إذاعي جذاب وسينث لامع وإيقاع متوازن',
    sunoHint:
      'modern English synth-pop, radio-ready anthemic chorus, glossy synthesizer, punchy drum groove, warm electric bass, expressive male vocal, 118 BPM, polished studio mix',
    defaultBpm: 118,
  },
  {
    id: 'english_rap',
    label: 'راب إنجليزي',
    languageLabel: 'English · Hip-Hop',
    languages: ['en'],
    isLatin: true,
    description:
      'English Rap — يُكتب بالإنجليزية الحقيقية بالحروف اللاتينية بأسلوب hip-hop معاصر وقافية داخلية ووضوح في النطق',
    sunoHint:
      'English rap, conscious hip-hop, boom-bap drum, soulful piano sample, deep bass, confident male flow, 90 BPM, dusty warm vinyl texture',
    defaultBpm: 90,
  },
  {
    id: 'english_rnb',
    label: 'R&B وسول إنجليزي',
    languageLabel: 'English · R&B / Soul',
    languages: ['en'],
    isLatin: true,
    description: 'R&B وسول إنجليزي ناعم بإحساس دافئ وبيانو كهربائي وكوردات جازية',
    sunoHint:
      'contemporary English R&B soul, intimate late-night groove, Rhodes electric piano, silky sub bass, crisp rimshot snare, soulful smooth vocal, 82 BPM, velvet studio warmth',
    defaultBpm: 82,
  },
  {
    id: 'english_rock',
    label: 'روك بديل / إندي',
    languageLabel: 'English · Alt Rock',
    languages: ['en'],
    isLatin: true,
    description: 'روك بديل وإندي إنجليزي بجيتار كهربائي حيوي وإيقاع درامز متصاعد',
    sunoHint:
      'alternative indie rock, driving electric guitar riff, live acoustic drum kit, gritty bass guitar, raw emotional male vocal, anthemic chorus, 124 BPM, arena reverb texture',
    defaultBpm: 124,
  },
  {
    id: 'english_country',
    label: 'كانتري إنجليزي',
    languageLabel: 'English · Country',
    languages: ['en'],
    isLatin: true,
    description: 'موسيقى كانتري أمريكية دافئة بالجيتار الصوتي والبانجو وسرد قصصي صادق',
    sunoHint:
      'modern country folk ballad, warm acoustic guitar, pedal steel guitar, soft brush snare, storytelling male vocal, heartfelt chorus, 94 BPM, organic Nashville studio warmth',
    defaultBpm: 94,
  },

  // French styles
  {
    id: 'french_chanson',
    label: 'شانسون فرنسي كلاسيكي',
    languageLabel: 'Français · Chanson',
    languages: ['fr'],
    isLatin: true,
    description: 'شانسون فرنسي شاعري بالبيانو والأكورديون والأوتار مع أداء عاطفي صادق',
    sunoHint:
      'classic French chanson, poetic Parisian ballad, grand piano, gentle accordion, soft upright bass, intimate expressive French vocal, 88 BPM, warm cinematic café ambiance',
    defaultBpm: 88,
  },
  {
    id: 'french_rap',
    label: 'راب فرنسي',
    languageLabel: 'Français · Rap',
    languages: ['fr'],
    isLatin: true,
    description:
      'راب فرنسي (French Rap) — يُكتب بالفرنسية الحقيقية بالحروف اللاتينية بأسلوب حضري معاصر وقافية داخلية وتدفق سلس',
    sunoHint:
      'French rap, urban Parisian banlieue, boom-bap drum, sampled piano loop, deep 808 sub, confident male flow in French, 92 BPM, gritty cinematic street texture',
    defaultBpm: 92,
  },
  {
    id: 'french_pop',
    label: 'بوب إلكترو فرنسي',
    languageLabel: 'Français · French Pop',
    languages: ['fr'],
    isLatin: true,
    description: 'بوب فرنسي عصري بمزيج سينث فرنسي أنيق وإيقاع رقص ناعم',
    sunoHint:
      'French indie electro-pop, chic Parisian groove, analog synthesizer, funky bass guitar, crisp electronic drum, airy French vocal, 116 BPM, sleek nocturnal glow',
    defaultBpm: 116,
  },
  {
    id: 'french_afro',
    label: 'أفرو-تراب فرنسي',
    languageLabel: 'Français · Afro-Trap',
    languages: ['fr'],
    isLatin: true,
    description: 'أفرو-تراب فرنسي بإيقاعات أفريقية راقصة وباص 808 وطاقة شبابية',
    sunoHint:
      'French afro-trap, infectious afrobeat percussion, warm marimba melody, deep 808 bass, melodic autotuned French vocal hook, upbeat danceable energy, 106 BPM',
    defaultBpm: 106,
  },
  {
    id: 'french_rnb',
    label: 'R&B فرنسي معاصر',
    languageLabel: 'Français · Urban R&B',
    languages: ['fr'],
    isLatin: true,
    description: 'R&B فرنسي ناعم ورومانسي بإيقاع هادئ وهارموني دافئ',
    sunoHint:
      'French contemporary urban R&B, smooth electric piano, subtle acoustic guitar pluck, soft 808 groove, velvety emotional French vocal, 86 BPM, intimate midnight mix',
    defaultBpm: 86,
  },

  // Spanish styles
  {
    id: 'reggaeton',
    label: 'ريغيتون لاتيني',
    languageLabel: 'Español · Reggaeton',
    languages: ['es'],
    isLatin: true,
    description: 'ريغيتون إسباني بإيقاع ديمبو (Dembow) راقص ولازمة لاتينية حماسية',
    sunoHint:
      'Latin reggaeton urbano, classic dembow rhythm, punchy sub bass, tropical synth pluck, nylon guitar accent, charismatic Spanish male vocal, 94 BPM, club-ready clarity',
    defaultBpm: 94,
  },
  {
    id: 'flamenco_pop',
    label: 'فلامنكو بوب إسباني',
    languageLabel: 'Español · Flamenco Pop',
    languages: ['es'],
    isLatin: true,
    description: 'فلامنكو بوب أندلسي بالجيتار الإسباني والتصفيق (Palmas) والغناء العاطفي',
    sunoHint:
      'Spanish flamenco pop, passionate Andalusian groove, virtuosic nylon spanish guitar, rhythmic palmas handclap, cajon percussion, soulful raspy Spanish vocal, 108 BPM, sun-drenched acoustic warmth',
    defaultBpm: 108,
  },
  {
    id: 'bachata',
    label: 'باتشاتا رومانسية',
    languageLabel: 'Español · Bachata',
    languages: ['es'],
    isLatin: true,
    description: 'باتشاتا لاتينية رومانسية بجيتار الريكنتو والبونغو والغويرا',
    sunoHint:
      'romantic Dominican bachata, shimmering requinto guitar arpeggio, bongo drum, guira scraper, warm melodic bass, tender emotional Spanish vocal, 126 BPM, sensual Caribbean feel',
    defaultBpm: 126,
  },
  {
    id: 'latin_trap',
    label: 'تراب لاتيني',
    languageLabel: 'Español · Latin Trap',
    languages: ['es'],
    isLatin: true,
    description: 'تراب إسباني حديث بباص 808 داكن وتدفق حضري جريء',
    sunoHint:
      'dark Latin trap, heavy sliding 808 bass, rapid hi-hat roll, moody minor synth pad, confident melodic Spanish rap vocal, 136 BPM, nocturnal urban studio texture',
    defaultBpm: 136,
  },
  {
    id: 'salsa_latina',
    label: 'سالسا لاتينية كلاسيكية',
    languageLabel: 'Español · Salsa',
    languages: ['es'],
    isLatin: true,
    description: 'سالسا كاريبيّة احتفالية بآلات النحاس والبيانو مونتومو والكونغا',
    sunoHint:
      'classic Latin salsa dura, energetic piano montuno, bright brass trumpet, conga drum, timbale percussion, festive Spanish vocal with call-and-response chorus, 92 BPM, vibrant dancefloor energy',
    defaultBpm: 92,
  },

  // German styles
  {
    id: 'deutschrap',
    label: 'دويتش راب ألماني',
    languageLabel: 'Deutsch · Deutschrap',
    languages: ['de'],
    isLatin: true,
    description: 'راب ألماني حضري قوي بتدفق حازم وإيقاع مظلم وهوك واضح',
    sunoHint:
      'modern Deutschrap, gritty Berlin street hip-hop, punchy kick drum, moody minor piano loop, deep 808 sub bass, confident rhythmic German male vocal, 92 BPM, crisp urban production',
    defaultBpm: 92,
  },
  {
    id: 'german_pop',
    label: 'بوب ألماني معاصر',
    languageLabel: 'Deutsch · Deutschpop',
    languages: ['de'],
    isLatin: true,
    description: 'بوب ألماني عاطفي ومشرق بالبيانو والجيتار ولازمة قوية',
    sunoHint:
      'contemporary German pop ballad-anthem, warm acoustic piano, clean electric guitar, steady modern pop drum, heartfelt clear German vocal, 114 BPM, clean European radio mix',
    defaultBpm: 114,
  },
  {
    id: 'german_techno',
    label: 'إلكترو وتكنو برلين',
    languageLabel: 'Deutsch · Berlin Electro',
    languages: ['de'],
    isLatin: true,
    description: 'موسيقى إلكترونية وسينث-بوب ألمانية بنبض برلين الليلي',
    sunoHint:
      'Berlin melodic synth-pop techno, pulsing analog bassline, hypnotic arpeggiated synthesizer, crisp four-on-the-floor kick, atmospheric German vocal, 128 BPM, sleek club soundscape',
    defaultBpm: 128,
  },
  {
    id: 'german_rock',
    label: 'روك ألماني قوي',
    languageLabel: 'Deutsch · Deutschrock',
    languages: ['de'],
    isLatin: true,
    description: 'روك ألماني حاد بجيتار مشوّش وإيقاع طبول ضخم وطاقة ملحمية',
    sunoHint:
      'heavy German alternative rock, chugging distorted electric guitar, thunderous live drum, industrial synth undertone, deep commanding German vocal, 122 BPM, powerful arena production',
    defaultBpm: 122,
  },

  // Turkish styles
  {
    id: 'turkish_pop',
    label: 'بوب تركي حديث',
    languageLabel: 'Türkçe · Türk Pop',
    languages: ['tr'],
    isLatin: true,
    description: 'بوب تركي إسطنبولي نابض يمزج الإيقاع العصري بالباغلاما والوتريات',
    sunoHint:
      'modern Turkish pop, Istanbul danceable groove, electric baglama riff, rhythmic darbuka, glossy pop synth, warm expressive Turkish vocal, 114 BPM, polished Mediterranean pop mix',
    defaultBpm: 114,
  },
  {
    id: 'turkish_arabesk',
    label: 'أرابيسك تركي عاطفي',
    languageLabel: 'Türkçe · Arabesk',
    languages: ['tr'],
    isLatin: true,
    description: 'أرابيسك تركي عميق الشجن بالوتريات الدرامية والباغلاما والناي',
    sunoHint:
      'emotional Turkish arabesk, dramatic sweeping string section, melancholic baglama saz, soulful ney flute, slow swaying rhythm, passionate vibrato Turkish vocal, 82 BPM, nostalgic Anatolian warmth',
    defaultBpm: 82,
  },
  {
    id: 'anatolian_rock',
    label: 'روك أناضولي',
    languageLabel: 'Türkçe · Anadolu Rock',
    languages: ['tr'],
    isLatin: true,
    description: 'روك أناضولي أصيل يجمع الباغلاما الكهربائية مع جيتار الروك والطبول الحية',
    sunoHint:
      'Anatolian psychedelic rock, electric saz baglama lead, fuzz electric guitar, vintage analog organ, driving live drum groove, powerful poetic Turkish vocal, 106 BPM, warm 70s tape color',
    defaultBpm: 106,
  },
  {
    id: 'turkish_rap',
    label: 'راب تركي ميلودي',
    languageLabel: 'Türkçe · Türkçe Rap',
    languages: ['tr'],
    isLatin: true,
    description: 'راب تركي معاصر بملامح شرقية وإيقاع 808 وتدفق سريع واضح',
    sunoHint:
      'melodic Turkish rap, dark Istanbul hip-hop, melancholic plucked string sample, crisp snare, deep 808 bass, fast articulate Turkish flow, 96 BPM, atmospheric urban mix',
    defaultBpm: 96,
  },

  // Italian styles
  {
    id: 'italo_pop',
    label: 'بوب إيطالي (سانريمو)',
    languageLabel: 'Italiano · Italo Pop',
    languages: ['it'],
    isLatin: true,
    description: 'بوب إيطالي لحني راقٍ بالبيانو والوتريات ولازمة درامية عاطفية',
    sunoHint:
      'modern Italian Sanremo pop, soaring emotional chorus, grand piano, lush cinematic string, warm acoustic guitar, passionate clear Italian vocal, 102 BPM, classic Mediterranean studio sheen',
    defaultBpm: 102,
  },
  {
    id: 'italo_disco',
    label: 'إيتالو ديسكو ريترو',
    languageLabel: 'Italiano · Italo-Disco',
    languages: ['it'],
    isLatin: true,
    description: 'إيتالو ديسكو ثمانيني بالسينث اللامع وخطوط الباص الإيقاعية المبهجة',
    sunoHint:
      'vintage 80s Italo-disco synth-pop, sparkling arpeggiated synthesizer, bouncy octave synth bass, crisp gated snare drum, nostalgic dreamy Italian vocal, 122 BPM, neon retro dance vibe',
    defaultBpm: 122,
  },
  {
    id: 'italian_rap',
    label: 'راب وتراب إيطالي',
    languageLabel: 'Italiano · Rap Italiano',
    languages: ['it'],
    isLatin: true,
    description: 'راب إيطالي حضري بإيقاعات حديثة وتدفق ميلودي إيطالي سلس',
    sunoHint:
      'contemporary Italian urban rap, melodic trap groove, moody acoustic guitar loop, punchy 808 bass, confident stylish Italian flow, 96 BPM, Milan street production',
    defaultBpm: 96,
  },
  {
    id: 'italian_ballad',
    label: 'بالاد إيطالي رومانسي',
    languageLabel: 'Italiano · Canzone',
    languages: ['it'],
    isLatin: true,
    description: 'أغنية إيطالية رومانسية هادئة بالبيانو والغناء الدافئ العميق',
    sunoHint:
      'romantic Italian canzone ballad, intimate grand piano, soft cello harmony, gentle acoustic percussion, warm expressive Italian tenor vocal, 76 BPM, timeless acoustic elegance',
    defaultBpm: 76,
  },

  // Portuguese styles
  {
    id: 'bossa_nova',
    label: 'بوسا نوفا برازيلية',
    languageLabel: 'Português · Bossa Nova',
    languages: ['pt'],
    isLatin: true,
    description: 'بوسا نوفا ريو دي جانيرو الهادئة بالجيتار الكلاسيكي وكوردات الجاز الناعمة',
    sunoHint:
      'classic Brazilian bossa nova, syncopated nylon acoustic guitar, soft brushed snare, warm upright bass, mellow jazz chord, breathy intimate Portuguese vocal, 118 BPM, breezy Rio sunset feel',
    defaultBpm: 118,
  },
  {
    id: 'funk_carioca',
    label: 'فانك برازيلي (كاريوكا)',
    languageLabel: 'Português · Funk Carioca',
    languages: ['pt'],
    isLatin: true,
    description: 'بايلي فانك برازيلي بإيقاع Tamborzão النابض وباص قوي وطاقة احتفالية',
    sunoHint:
      'Brazilian funk carioca baile, punchy tamborzao percussion beat, heavy sub bass drop, catchy brass stab, energetic rhythmic Portuguese vocal, 130 BPM, street party club energy',
    defaultBpm: 130,
  },
  {
    id: 'sertanejo',
    label: 'سيرتانيجو برازيلي',
    languageLabel: 'Português · Sertanejo',
    languages: ['pt'],
    isLatin: true,
    description: 'سيرتانيجو رومانسي برازيلي بالجيتار الصوتي والأكورديون ولازمة جماعية',
    sunoHint:
      'modern Brazilian sertanejo universitario, rhythmic acoustic guitar, bright accordion lead, steady pop-country drum, heartfelt Portuguese vocal chorus, 104 BPM, warm festive acoustic mix',
    defaultBpm: 104,
  },
  {
    id: 'fado_portugues',
    label: 'فادو برتغالي أصيل',
    languageLabel: 'Português · Fado',
    languages: ['pt'],
    isLatin: true,
    description: 'فادو لشبونة الشاعري الحزين بالجيتار البرتغالي وإحساس الساودادي',
    sunoHint:
      'traditional Lisbon fado, expressive Portuguese guitar, warm classical nylon guitar, deep acoustic bass, poignant soulful Portuguese vocal filled with saudade, 74 BPM, intimate acoustic room',
    defaultBpm: 74,
  },

  // Japanese styles
  {
    id: 'jpop',
    label: 'جي-بوب ياباني (J-Pop)',
    languageLabel: '日本語 · J-Pop',
    languages: ['ja'],
    isLatin: true,
    description: 'جي-بوب طوكيو عصري بإيقاع حيوي وتغييرات كوردات مشرقة وكورس متفجر',
    sunoHint:
      'modern Tokyo J-Pop, bright energetic synth melody, crisp funky electric guitar, agile slap bass, sparkling piano chord, clear expressive Japanese vocal, 128 BPM, ultra-clean studio production',
    defaultBpm: 128,
  },
  {
    id: 'city_pop',
    label: 'سيتي بوب ياباني (80s)',
    languageLabel: '日本語 · City Pop',
    languages: ['ja'],
    isLatin: true,
    description: 'سيتي بوب ثمانيني ياباني بنكهة الفانك والسينث الدافئ وأضواء طوكيو الليلية',
    sunoHint:
      '80s Japanese city pop, groovy funk rhythm guitar, warm Rhodes electric piano, vintage analog synthesizer, slap bassline, bright brass hit, smooth nostalgic Japanese vocal, 112 BPM, Tokyo midnight sheen',
    defaultBpm: 112,
  },
  {
    id: 'anime_rock',
    label: 'أنمي روك (Anime J-Rock)',
    languageLabel: '日本語 · J-Rock',
    languages: ['ja'],
    isLatin: true,
    description: 'موسيقى روك يابانية حماسية بأسلوب شارات الأنمي وسرعة إيقاعية متصاعدة',
    sunoHint:
      'high-energy Japanese anime opening rock, fast soaring electric guitar lead, driving double-time live drum, dramatic piano arpeggio, passionate emotional Japanese vocal, 164 BPM, heroic anthem feel',
    defaultBpm: 164,
  },
  {
    id: 'japanese_ballad',
    label: 'بالاد ياباني عاطفي',
    languageLabel: '日本語 · J-Ballad',
    languages: ['ja'],
    isLatin: true,
    description: 'بالاد ياباني شاعري هادئ بالبيانو والأوتار الدرامية الرقيقة',
    sunoHint:
      'emotional Japanese piano ballad, delicate grand piano melody, sweeping orchestral string swell, soft acoustic drum, tender heartfelt Japanese vocal, 78 BPM, cinematic winter warmth',
    defaultBpm: 78,
  },

  // Korean styles
  {
    id: 'kpop',
    label: 'كي-بوب (K-Pop)',
    languageLabel: '한국어 · K-Pop',
    languages: ['ko'],
    isLatin: true,
    description: 'كي-بوب سيول حديث بإنتاج فائق الدقة وانتقالات ديناميكية ولازمة إدمانية',
    sunoHint:
      'modern Seoul K-Pop dance-pop, hyper-polished synth hook, punchy bass drop, crisp electronic percussion, dynamic verse-to-chorus switch, charismatic layered Korean vocal, 124 BPM, glossy stadium mix',
    defaultBpm: 124,
  },
  {
    id: 'kballad',
    label: 'كي-بالاد (K-Drama OST)',
    languageLabel: '한국어 · K-Ballad',
    languages: ['ko'],
    isLatin: true,
    description: 'بالاد كوري درامي بأسلوب موسيقى المسلسلات الكورية بالبيانو والوتريات',
    sunoHint:
      'emotional K-Drama OST ballad, expressive grand piano, tender acoustic guitar, soaring cinematic string section, heartfelt soaring Korean vocal, 72 BPM, warm atmospheric reverb',
    defaultBpm: 72,
  },
  {
    id: 'khiphop',
    label: 'كي-هيب هوب (K-Hip-Hop)',
    languageLabel: '한국어 · K-Hip-Hop',
    languages: ['ko'],
    isLatin: true,
    description: 'هيب هوب وتراب كوري معاصر بإيقاعات حادة وتدفق إيقاعي متقن',
    sunoHint:
      'contemporary Korean hip-hop, sleek Seoul trap groove, minimal atmospheric synth, hard-hitting 808 bass, crisp hi-hat pattern, confident sharp Korean rap flow, 98 BPM, modern studio punch',
    defaultBpm: 98,
  },
  {
    id: 'krnb',
    label: 'كي-آر أند بي (K-R&B)',
    languageLabel: '한국어 · K-R&B',
    languages: ['ko'],
    isLatin: true,
    description: 'آر أند بي كوري ناعم ومريح بأجواء ليلية وكوردات دافئة',
    sunoHint:
      'smooth Korean R&B chill groove, warm electric piano chord, subtle lo-fi guitar riff, soft sub bass, silky laid-back Korean vocal, 84 BPM, cozy late-night Seoul vibe',
    defaultBpm: 84,
  },

  // Hindi styles
  {
    id: 'bollywood_romantic',
    label: 'بوليوود رومانسي',
    languageLabel: 'हिन्दी · Bollywood',
    languages: ['hi'],
    isLatin: true,
    description: 'موسيقى بوليوود رومانسية غنية بالوتريات والسيتار والطبلة الهندية والفلوت',
    sunoHint:
      'lush Bollywood romantic ballad, expressive bansuri flute, gentle acoustic guitar, soft tabla percussion, sweeping orchestral string, soulful melismatic Hindi vocal, 92 BPM, grand cinematic warmth',
    defaultBpm: 92,
  },
  {
    id: 'punjabi_bhangra',
    label: 'بانغرا بنجابي احتفالي',
    languageLabel: 'हिन्दी · Bhangra Pop',
    languages: ['hi'],
    isLatin: true,
    description: 'إيقاعات البانغرا الهندية الاحتفالية بالدول (Dhol) والتومبي والباص العصري',
    sunoHint:
      'festive Punjabi bhangra pop, energetic dhol drum groove, bright tumbi plucked riff, modern dance bassline, joyful powerful Hindi-Punjabi vocal, 104 BPM, vibrant celebration energy',
    defaultBpm: 104,
  },
  {
    id: 'desi_hiphop',
    label: 'ديسي هيب هوب (راب هندي)',
    languageLabel: 'हिन्दी · Desi Hip-Hop',
    languages: ['hi'],
    isLatin: true,
    description: 'راب هندي حضري يمزج عينات السيتار والطبلة مع إيقاعات الهيب هوب القوية',
    sunoHint:
      'Desi hip-hop, Mumbai street rap, hard boom-bap drum, dark sitar melodic sample, deep 808 sub bass, confident rapid Hindi rap flow, 94 BPM, gritty urban energy',
    defaultBpm: 94,
  },
  {
    id: 'sufi_qawwali',
    label: 'صوفي وقوالي حديث',
    languageLabel: 'हिन्दी · Sufi Fusion',
    languages: ['hi'],
    isLatin: true,
    description: 'موسيقى صوفية هندية روحانية بالهارمونيوم والطبلة والتصفيق الإيقاعي',
    sunoHint:
      'modern Indian Sufi qawwali fusion, resonant harmonium, rhythmic tabla and dholak, steady handclap, acoustic guitar texture, ecstatic soaring Hindi vocal, 86 BPM, spiritual acoustic depth',
    defaultBpm: 86,
  },
];

export function getStylesForLanguage(lang: SongLanguageId): Style11Definition[] {
  if (lang === 'auto') return STYLES_11;
  const matched = STYLES_11.filter((s) => s.languages.includes(lang));
  return matched.length > 0 ? matched : STYLES_11;
}

export function getDefaultStyleForLanguage(lang: SongLanguageId): Style11Definition {
  const matched = getStylesForLanguage(lang);
  return matched[0] || STYLES_11[0];
}

export const ALLOWED_MOODS = [
  'رومانسي',
  'حماسي',
  'حزين',
  'فخر وتحدي',
  'اجتماعي',
  'كوميدي',
  'نوستالجيا',
  'هادئ',
] as const;

export type SongMood = (typeof ALLOWED_MOODS)[number];

export const ALLOWED_VOICES = [
  'صوت رجالي',
  'صوت نسائي',
  'دويتو',
  'تلقائي',
] as const;

export type SongVoice = (typeof ALLOWED_VOICES)[number];

export const SONG_LENGTHS = [
  { id: 'قصيرة', label: 'قصيرة', detail: 'مقطعان ولازمة' },
  { id: 'متوسطة', label: 'متوسطة', detail: 'مقدمة ومقطعان وجسر وخاتمة' },
  { id: 'طويلة', label: 'طويلة', detail: 'مقدمة و3 مقاطع وجسر وخاتمة' },
] as const;

export type SongLength = (typeof SONG_LENGTHS)[number]['id'];

export type MusicalTagCategory = 'eastern' | 'electronic' | 'orchestral';

export interface MusicalTagOption {
  id: string;
  labelAr: string;
  sunoTag: string;
  category: MusicalTagCategory;
}

export const MUSICAL_TAG_CATEGORIES: { id: MusicalTagCategory; label: string }[] = [
  { id: 'eastern', label: 'آلات شرقية ومغاربية' },
  { id: 'electronic', label: 'إلكترونية وإيقاعية' },
  { id: 'orchestral', label: 'أوركسترا وملمس صوتي' },
];

export const MUSICAL_TAGS: MusicalTagOption[] = [
  { id: 'moroccan_lotar', labelAr: 'الوتار المغربي', sunoTag: 'Moroccan lotar lute', category: 'eastern' },
  { id: 'oud', labelAr: 'العود', sunoTag: 'oud', category: 'eastern' },
  { id: 'qanun', labelAr: 'القانون', sunoTag: 'qanun', category: 'eastern' },
  { id: 'ney', labelAr: 'ناي', sunoTag: 'ney flute', category: 'eastern' },
  { id: 'violin', labelAr: 'كمان شرقي', sunoTag: 'oriental violin', category: 'eastern' },
  { id: 'darbuka', labelAr: 'دربوكة', sunoTag: 'darbuka', category: 'eastern' },
  { id: 'bendir', labelAr: 'بندير', sunoTag: 'bendir', category: 'eastern' },
  { id: 'taarija', labelAr: 'تعريجة مغربية', sunoTag: 'Moroccan taarija', category: 'eastern' },
  { id: 'accordion', labelAr: 'أكورديون', sunoTag: 'accordion', category: 'eastern' },
  { id: 'synthesizer', labelAr: 'سنثسيزر', sunoTag: 'synthesizer', category: 'electronic' },
  { id: '808_bass', labelAr: 'باص 808', sunoTag: '808 sub bass', category: 'electronic' },
  { id: 'drum_machine', labelAr: 'آلة إيقاع', sunoTag: 'vintage drum machine', category: 'electronic' },
  { id: 'electric_piano', labelAr: 'بيانو كهربائي', sunoTag: 'electric piano', category: 'electronic' },
  { id: 'electric_guitar', labelAr: 'جيتار كهربائي', sunoTag: 'electric guitar', category: 'electronic' },
  { id: 'piano', labelAr: 'بيانو كلاسيكي', sunoTag: 'grand piano', category: 'orchestral' },
  { id: 'spanish_guitar', labelAr: 'جيتار إسباني', sunoTag: 'acoustic spanish guitar', category: 'orchestral' },
  { id: 'saxophone', labelAr: 'ساكسفون', sunoTag: 'saxophone', category: 'orchestral' },
  { id: 'brass_horn', labelAr: 'نحاسيات سينمائية', sunoTag: 'cinematic brass horn', category: 'orchestral' },
  { id: 'choir', labelAr: 'كورال', sunoTag: 'backing choir', category: 'orchestral' },
  { id: 'analog_tape', labelAr: 'دفء كاسيت أنالوج', sunoTag: 'warm analog tape', category: 'orchestral' },
];

const STYLE_RECOMMENDED_TAG_IDS: Record<string, string[]> = {
  // Arabic & Maghrebi
  shaabi: ['darbuka', 'accordion', 'oud', 'violin', 'ney', 'synthesizer'],
  moroccan_shaabi: ['moroccan_lotar', 'taarija', 'bendir', 'violin', 'darbuka', 'oud'],
  mahraganat: ['synthesizer', '808_bass', 'drum_machine', 'darbuka', 'accordion'],
  khaleeji: ['oud', 'qanun', 'darbuka', 'violin', 'ney', 'piano'],
  egyptian_modern: ['darbuka', 'synthesizer', 'electric_piano', 'oud', '808_bass', 'spanish_guitar'],
  rai: ['bendir', 'darbuka', 'violin', 'accordion', 'synthesizer', 'moroccan_lotar'],
  rai_90s: ['synthesizer', 'drum_machine', 'bendir', 'accordion', 'analog_tape', 'electric_guitar'],
  rap: ['808_bass', 'oud', 'piano', 'drum_machine', 'analog_tape', 'qanun'],
  moroccan_rap: ['808_bass', 'moroccan_lotar', 'oud', 'drum_machine', 'piano', 'taarija'],
  trap: ['808_bass', 'synthesizer', 'drum_machine', 'piano', 'electric_guitar'],
  rnb: ['electric_piano', 'saxophone', '808_bass', 'oud', 'spanish_guitar', 'analog_tape'],
  classic_tarab: ['oud', 'qanun', 'violin', 'ney', 'darbuka', 'analog_tape'],
  explosive_rap: ['piano', '808_bass', 'brass_horn', 'drum_machine', 'electric_guitar'],
  epic_soundtrack: ['brass_horn', 'choir', 'piano', 'violin', 'oud', 'ney'],

  // English
  english_pop: ['synthesizer', 'electric_piano', 'electric_guitar', 'piano', '808_bass'],
  english_rap: ['808_bass', 'piano', 'drum_machine', 'analog_tape', 'saxophone'],
  english_rnb: ['electric_piano', 'saxophone', '808_bass', 'analog_tape', 'choir'],
  english_rock: ['electric_guitar', 'piano', 'analog_tape', 'synthesizer', 'choir'],
  english_country: ['spanish_guitar', 'piano', 'violin', 'electric_guitar', 'analog_tape'],

  // French
  french_chanson: ['piano', 'accordion', 'spanish_guitar', 'violin', 'analog_tape'],
  french_rap: ['808_bass', 'piano', 'drum_machine', 'synthesizer', 'oud'],
  french_pop: ['synthesizer', 'electric_piano', 'drum_machine', 'electric_guitar', 'analog_tape'],
  french_afro: ['808_bass', 'synthesizer', 'drum_machine', 'spanish_guitar', 'electric_piano'],
  french_rnb: ['electric_piano', 'spanish_guitar', '808_bass', 'saxophone', 'analog_tape'],

  // Spanish
  reggaeton: ['808_bass', 'synthesizer', 'spanish_guitar', 'drum_machine', 'brass_horn'],
  flamenco_pop: ['spanish_guitar', 'oud', 'violin', 'choir', 'darbuka'],
  bachata: ['spanish_guitar', 'electric_guitar', 'piano', 'saxophone', 'choir'],
  latin_trap: ['808_bass', 'synthesizer', 'spanish_guitar', 'drum_machine', 'piano'],
  salsa_latina: ['brass_horn', 'piano', 'saxophone', 'choir', 'spanish_guitar'],

  // German
  deutschrap: ['808_bass', 'piano', 'synthesizer', 'drum_machine', 'brass_horn'],
  german_pop: ['piano', 'electric_guitar', 'synthesizer', 'electric_piano', 'choir'],
  german_techno: ['synthesizer', 'drum_machine', '808_bass', 'electric_piano', 'analog_tape'],
  german_rock: ['electric_guitar', 'synthesizer', 'brass_horn', 'choir', 'piano'],

  // Turkish
  turkish_pop: ['darbuka', 'oud', 'synthesizer', 'violin', 'qanun', 'ney'],
  turkish_arabesk: ['violin', 'ney', 'oud', 'qanun', 'darbuka', 'analog_tape'],
  anatolian_rock: ['electric_guitar', 'oud', 'synthesizer', 'analog_tape', 'darbuka'],
  turkish_rap: ['808_bass', 'oud', 'qanun', 'ney', 'piano', 'drum_machine'],

  // Italian
  italo_pop: ['piano', 'spanish_guitar', 'violin', 'electric_guitar', 'choir'],
  italo_disco: ['synthesizer', 'drum_machine', 'electric_piano', 'analog_tape', 'saxophone'],
  italian_rap: ['808_bass', 'spanish_guitar', 'piano', 'synthesizer', 'drum_machine'],
  italian_ballad: ['piano', 'violin', 'spanish_guitar', 'choir', 'analog_tape'],

  // Portuguese
  bossa_nova: ['spanish_guitar', 'electric_piano', 'saxophone', 'piano', 'analog_tape'],
  funk_carioca: ['808_bass', 'brass_horn', 'drum_machine', 'synthesizer', 'electric_guitar'],
  sertanejo: ['accordion', 'spanish_guitar', 'piano', 'electric_guitar', 'choir'],
  fado_portugues: ['spanish_guitar', 'oud', 'violin', 'piano', 'analog_tape'],

  // Japanese
  jpop: ['synthesizer', 'electric_guitar', 'piano', 'electric_piano', 'brass_horn'],
  city_pop: ['electric_piano', 'synthesizer', 'electric_guitar', 'saxophone', 'brass_horn', 'analog_tape'],
  anime_rock: ['electric_guitar', 'piano', 'synthesizer', 'brass_horn', 'choir'],
  japanese_ballad: ['piano', 'violin', 'spanish_guitar', 'choir', 'electric_piano'],

  // Korean
  kpop: ['synthesizer', '808_bass', 'drum_machine', 'electric_piano', 'brass_horn'],
  kballad: ['piano', 'violin', 'spanish_guitar', 'choir', 'electric_piano'],
  khiphop: ['808_bass', 'synthesizer', 'drum_machine', 'electric_piano', 'piano'],
  krnb: ['electric_piano', 'electric_guitar', '808_bass', 'saxophone', 'analog_tape'],

  // Hindi
  bollywood_romantic: ['ney', 'violin', 'spanish_guitar', 'piano', 'choir', 'qanun'],
  punjabi_bhangra: ['darbuka', '808_bass', 'synthesizer', 'brass_horn', 'oud'],
  desi_hiphop: ['808_bass', 'oud', 'drum_machine', 'piano', 'darbuka'],
  sufi_qawwali: ['accordion', 'oud', 'ney', 'choir', 'darbuka', 'qanun'],
};

export interface SmartMusicalTagSuggestions {
  recommended: MusicalTagOption[];
  remainingByCategory: {
    category: (typeof MUSICAL_TAG_CATEGORIES)[number];
    items: MusicalTagOption[];
  }[];
}

export function getSmartMusicalTagsForStyle(styleId: string): SmartMusicalTagSuggestions {
  const tagMap = new Map<string, MusicalTagOption>();
  for (const tag of MUSICAL_TAGS) {
    tagMap.set(tag.id, tag);
  }

  const styleDef = STYLES_11.find((s) => s.id === styleId);
  const curatedIds = STYLE_RECOMMENDED_TAG_IDS[styleId] || [];
  const recommendedList: MusicalTagOption[] = [];
  const recommendedIdSet = new Set<string>();

  for (const id of curatedIds) {
    const found = tagMap.get(id);
    if (found && !recommendedIdSet.has(found.id)) {
      recommendedList.push(found);
      recommendedIdSet.add(found.id);
    }
  }

  // Fallback token matching against style.sunoHint if curated list is empty or short
  if (recommendedList.length < 5 && styleDef) {
    const hintLower = `${styleDef.sunoHint} ${styleDef.description}`.toLowerCase();
    for (const tag of MUSICAL_TAGS) {
      if (recommendedIdSet.has(tag.id)) continue;
      const keywords = tag.sunoTag.toLowerCase().split(/\s+/).filter((w) => w.length >= 3);
      if (keywords.some((kw) => hintLower.includes(kw))) {
        recommendedList.push(tag);
        recommendedIdSet.add(tag.id);
        if (recommendedList.length >= 6) break;
      }
    }
  }

  // Rank categories by affinity with the recommended tags so the closest category appears first
  const categoryScore = new Map<MusicalTagCategory, number>();
  recommendedList.forEach((tag, idx) => {
    const weight = recommendedList.length - idx;
    categoryScore.set(tag.category, (categoryScore.get(tag.category) || 0) + weight);
  });

  const orderedCategories = [...MUSICAL_TAG_CATEGORIES].sort((a, b) => {
    const diff = (categoryScore.get(b.id) || 0) - (categoryScore.get(a.id) || 0);
    if (diff !== 0) return diff;
    return (
      MUSICAL_TAG_CATEGORIES.findIndex((c) => c.id === a.id) -
      MUSICAL_TAG_CATEGORIES.findIndex((c) => c.id === b.id)
    );
  });

  const remainingByCategory = orderedCategories
    .map((category) => ({
      category,
      items: MUSICAL_TAGS.filter(
        (tag) => tag.category === category.id && !recommendedIdSet.has(tag.id)
      ),
    }))
    .filter((group) => group.items.length > 0);

  return {
    recommended: recommendedList,
    remainingByCategory,
  };
}

export interface MelodyNoteEvent {
  startTime: number;
  endTime: number;
  pitch: number;
  frequencyHz?: number;
  centsOffset?: number;
  noteName: string;
  velocity: number;
}

export interface MelodyAlignmentEntry {
  word: string;
  startNote: number;
  endNote: number;
  startTime: number;
  endTime: number;
  noteName: string;
}

export interface ExtractedMelody {
  sunoStyle: string;
  bpm: number;
  musicalKey: string;
  instruments: string;
  rhythmAndMood: string;
  vocalPattern: string;
  suggestedStyleId: string;
  suggestedMood: string;
  vocalSeparationSummary?: string;
  accompanimentSummary?: string;
  syllableTargetPerPhrase?: number;
  noteEvents?: MelodyNoteEvent[];
  detectedRhythmFeel?: string;
  microtonalDetected?: boolean;
  preprocessingApplied?: string;
  pitchExtractionEngine?: string;
}

export type UILanguage = 'ar' | 'en' | 'fr' | 'es' | 'de' | 'tr';

export type SongLanguageId =
  | 'auto'
  | 'ar'
  | 'en'
  | 'fr'
  | 'es'
  | 'de'
  | 'tr'
  | 'it'
  | 'pt'
  | 'ja'
  | 'ko'
  | 'hi';

export interface SongLanguageOption {
  id: SongLanguageId;
  nativeName: string;
  englishName: string;
  labelAr: string;
  sunoTag: string;
  isRtl: boolean;
}

export const SONG_LANGUAGES: SongLanguageOption[] = [
  { id: 'auto', nativeName: 'Auto', englishName: 'Auto', labelAr: 'تلقائي (حسب النمط)', sunoTag: '', isRtl: false },
  { id: 'ar', nativeName: 'العربية', englishName: 'Arabic', labelAr: 'العربية', sunoTag: 'sung in Arabic', isRtl: true },
  { id: 'en', nativeName: 'English', englishName: 'English', labelAr: 'الإنجليزية', sunoTag: 'sung in English', isRtl: false },
  { id: 'fr', nativeName: 'Français', englishName: 'French', labelAr: 'الفرنسية', sunoTag: 'sung in French', isRtl: false },
  { id: 'es', nativeName: 'Español', englishName: 'Spanish', labelAr: 'الإسبانية', sunoTag: 'sung in Spanish', isRtl: false },
  { id: 'de', nativeName: 'Deutsch', englishName: 'German', labelAr: 'الألمانية', sunoTag: 'sung in German', isRtl: false },
  { id: 'tr', nativeName: 'Türkçe', englishName: 'Turkish', labelAr: 'التركية', sunoTag: 'sung in Turkish', isRtl: false },
  { id: 'it', nativeName: 'Italiano', englishName: 'Italian', labelAr: 'الإيطالية', sunoTag: 'sung in Italian', isRtl: false },
  { id: 'pt', nativeName: 'Português', englishName: 'Portuguese', labelAr: 'البرتغالية', sunoTag: 'sung in Portuguese', isRtl: false },
  { id: 'ja', nativeName: '日本語', englishName: 'Japanese', labelAr: 'اليابانية', sunoTag: 'sung in Japanese', isRtl: false },
  { id: 'ko', nativeName: '한국어', englishName: 'Korean', labelAr: 'الكورية', sunoTag: 'sung in Korean', isRtl: false },
  { id: 'hi', nativeName: 'हिन्दी', englishName: 'Hindi', labelAr: 'الهندية', sunoTag: 'sung in Hindi', isRtl: false },
];

export type CustomTagColorId = 'amber' | 'emerald' | 'sky' | 'rose' | 'violet' | 'slate';

export interface CustomTag {
  id: string;
  name: string;
  color: CustomTagColorId;
  createdAt: number;
}

export interface GeneratedSong {
  id: string;
  createdAt: number;
  title: string;
  styleId: string;
  styleLabel: string;
  languageLabel: string;
  songLanguage?: SongLanguageId;
  isLatin: boolean;
  mood: string;
  voice: string;
  length: string;
  topic: string;
  styleLine: string;
  bpm: number;
  lyrics: string;
  sunoNotes: string;
  usedReference: boolean;
  usedExtractedMelody?: boolean;
  melodyNotesCount?: number;
  melodyAlignment?: MelodyAlignmentEntry[];
  musicalTags?: string[];
  musicalKey?: string;
  keptOriginalLyrics?: boolean;
  tashkeel: boolean;
  isFavorite?: boolean;
  customTags?: string[];
}
