export interface SavedRaiPrompt {
  id: string;
  text: string;
  createdAt: number;
}

export const RAI_90S_STORAGE_KEY = 'qafiya_rai90s_favorite_prompts_v1';

export const DEFAULT_RAI_90S_PROMPT =
  '90s Raï, Algerian folk pop, bendir, sentimental male vocal, warm analog tape, romantic';

export const RAI_90S_DATA = {
  base: '90s Raï, Algerian folk pop',
  template:
    '90s Raï, Algerian folk pop, [instrument], [vocal], vintage production, warm analog tape, nostalgic, [mood]',
  categories: [
    {
      id: 'instruments',
      label: 'الآلات الموسيقية',
      items: [
        'Moroccan lotar lute',
        'oud',
        'qanun',
        'synthesizer',
        'drum machine',
        'bendir',
        'accordion',
        'electric guitar',
        'qarqabou',
        'keyboard',
      ],
    },
    {
      id: 'vocals',
      label: 'الأداء الصوتي',
      items: [
        'sentimental male vocal',
        'passionate female vocal',
        'call and response vocals',
        'melismatic singing',
      ],
    },
    {
      id: 'moods',
      label: 'المزاج والإحساس',
      items: [
        'romantic',
        'nostalgic',
        'melancholic',
        'celebratory',
        'heartbroken',
        'defiant',
      ],
    },
    {
      id: 'production',
      label: 'طابع الإنتاج',
      items: [
        'vintage production',
        'warm analog tape',
        'VHS texture',
        'lo-fi reverb',
        '90s mix',
      ],
    },
    {
      id: 'references',
      label: 'مرجعيات الأسلوب',
      items: [
        'Cheb Khaled style',
        'Cheb Hasni style',
        'Cheb Mami style',
        'Raï love song',
      ],
    },
  ],
} as const;

function pickRandom<T>(arr: readonly T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

export function generateRandomRai90sPrompt(): string {
  const inst = pickRandom(RAI_90S_DATA.categories[0].items);
  const vocal = pickRandom(RAI_90S_DATA.categories[1].items);
  const mood = pickRandom(RAI_90S_DATA.categories[2].items);
  const prod = pickRandom(RAI_90S_DATA.categories[3].items);
  return `${RAI_90S_DATA.base}, ${inst}, ${vocal}, ${prod}, ${mood}`;
}

export function toggleRai90sKeyword(currentPrompt: string, keyword: string): string {
  const parts = currentPrompt
    .split(',')
    .map((p) => p.trim())
    .filter(Boolean);

  const existingIdx = parts.findIndex(
    (p) => p.toLowerCase() === keyword.toLowerCase()
  );

  if (existingIdx >= 0) {
    parts.splice(existingIdx, 1);
    return parts.join(', ');
  }
  return parts.length > 0 ? `${parts.join(', ')}, ${keyword}` : keyword;
}

export function loadSavedRai90sPrompts(): SavedRaiPrompt[] {
  try {
    const raw = localStorage.getItem(RAI_90S_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveSavedRai90sPrompts(prompts: SavedRaiPrompt[]): void {
  try {
    localStorage.setItem(RAI_90S_STORAGE_KEY, JSON.stringify(prompts));
  } catch {
    // Ignore storage quota errors
  }
}

export function exportRai90sPromptsTxt(
  currentPrompt: string,
  savedPrompts: SavedRaiPrompt[]
): void {
  const lines: string[] = [];
  if (currentPrompt.trim()) {
    lines.push('=== البرومبت الحالي ===');
    lines.push(currentPrompt.trim());
    lines.push('');
  }
  if (savedPrompts.length > 0) {
    lines.push(`=== برومبتات راي التسعينيات المفضلة (${savedPrompts.length}) ===`);
    savedPrompts.forEach((item, idx) => {
      lines.push(`${idx + 1}. ${item.text}`);
    });
  }
  const content = lines.join('\n').trim() || RAI_90S_DATA.template;
  const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `rai_90s_prompts_${Date.now()}.txt`;
  link.click();
  URL.revokeObjectURL(url);
}
