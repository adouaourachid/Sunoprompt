import React, { useEffect, useRef, useState } from 'react';
import {
  Check,
  ChevronDown,
  Globe,
  Heart,
  History,
  Music,
  Plus,
} from 'lucide-react';
import { UI_LANGUAGES, useI18n } from '../i18n.tsx';

export type ActiveTab =
  | 'studio'
  | 'rai90s'
  | 'history'
  | 'favorites'
  | 'guide'
  | 'adsense'
  | 'admin';

interface HeaderProps {
  activeTab: ActiveTab;
  onTabChange: (tab: ActiveTab) => void;
  historyCount: number;
  favoritesCount: number;
  onReset: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  onTabChange,
  historyCount,
  favoritesCount,
  onReset,
}) => {
  const { lang, dir, setLang, t } = useI18n();
  const [langMenuOpen, setLangMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!langMenuOpen) return;
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setLangMenuOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setLangMenuOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [langMenuOpen]);

  const currentLangMeta =
    UI_LANGUAGES.find((l) => l.code === lang) || UI_LANGUAGES[0];
  const isStudioOrRai90s = activeTab === 'studio' || activeTab === 'rai90s';
  const isGuideOrAdsense = activeTab === 'guide' || activeTab === 'adsense';

  return (
    <header className="border-b border-[#1E222A] bg-[#0B0D10]/95 backdrop-blur-sm sticky top-0 z-30">
      <div className="max-w-[1280px] mx-auto px-3 sm:px-6 h-14 sm:h-16 flex items-center justify-between gap-2 sm:gap-5">
        <button
          type="button"
          onClick={() => onTabChange('studio')}
          className="inline-flex items-center gap-2.5 text-lg sm:text-xl font-bold tracking-tight text-[#F4F4F5] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#E89B3C]"
        >
          <span className="w-8 h-8 rounded-xl bg-[#E89B3C] text-[#0B0D10] flex items-center justify-center shrink-0">
            <Music className="w-4 h-4 stroke-[2.4]" />
          </span>
          <span>{t.appName}</span>
        </button>

        <nav className="flex items-center gap-3 sm:gap-5 text-xs sm:text-sm font-medium overflow-x-auto no-scrollbar min-w-0">
          <button
            type="button"
            onClick={() => onTabChange('studio')}
            className={`h-14 sm:h-16 inline-flex items-center transition-colors whitespace-nowrap shrink-0 cursor-pointer border-b-2 ${
              isStudioOrRai90s
                ? 'text-[#F4F4F5] border-[#E89B3C] font-semibold'
                : 'text-[#9CA3AF] border-transparent hover:text-[#F4F4F5]'
            }`}
          >
            {t.navStudio}
          </button>
          <button
            type="button"
            onClick={() => onTabChange('history')}
            className={`h-14 sm:h-16 inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer border-b-2 tabular-nums ${
              activeTab === 'history'
                ? 'text-[#F4F4F5] border-[#E89B3C] font-semibold'
                : 'text-[#9CA3AF] border-transparent hover:text-[#F4F4F5]'
            }`}
          >
            <History className="w-3.5 h-3.5 shrink-0" />
            <span>
              {t.navHistory}
              {historyCount > 0 ? ` (${historyCount})` : ''}
            </span>
          </button>
          <button
            type="button"
            onClick={() => onTabChange('favorites')}
            className={`h-14 sm:h-16 inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer border-b-2 tabular-nums ${
              activeTab === 'favorites'
                ? 'text-[#F4F4F5] border-[#E89B3C] font-semibold'
                : 'text-[#9CA3AF] border-transparent hover:text-[#F4F4F5]'
            }`}
          >
            <Heart className="w-3.5 h-3.5 shrink-0" />
            <span>
              {t.navFavorites}
              {favoritesCount > 0 ? ` (${favoritesCount})` : ''}
            </span>
          </button>
          <button
            type="button"
            onClick={() => onTabChange('adsense')}
            className={`hidden md:inline-flex h-14 sm:h-16 items-center transition-colors whitespace-nowrap shrink-0 cursor-pointer border-b-2 ${
              isGuideOrAdsense
                ? 'text-[#F4F4F5] border-[#E89B3C] font-semibold'
                : 'text-[#9CA3AF] border-transparent hover:text-[#F4F4F5]'
            }`}
          >
            {t.navGuides}
          </button>
        </nav>

        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <div className="relative" ref={menuRef}>
            <button
              type="button"
              onClick={() => setLangMenuOpen((prev) => !prev)}
              aria-label={t.languageMenuLabel}
              aria-expanded={langMenuOpen}
              aria-haspopup="listbox"
              className="inline-flex items-center gap-1 px-2 sm:px-2.5 h-9 text-xs font-semibold rounded-xl bg-[#13161B] text-[#E5E7EB] border border-[#242934] hover:border-[#E89B3C]/60 hover:text-[#F4F4F5] transition-colors whitespace-nowrap cursor-pointer"
            >
              <Globe className="w-3.5 h-3.5 text-[#E89B3C]" />
              <span className="font-mono" dir="ltr">
                {currentLangMeta.shortLabel}
              </span>
              <ChevronDown
                className={`w-3 h-3 text-[#9CA3AF] transition-transform hidden sm:block ${
                  langMenuOpen ? 'rotate-180' : ''
                }`}
              />
            </button>

            {langMenuOpen && (
              <div
                role="listbox"
                aria-label={t.languageMenuLabel}
                className={`absolute top-full mt-2 w-44 rounded-xl bg-[#13161B] border border-[#2A303C] shadow-xl py-1.5 z-50 ${
                  dir === 'rtl' ? 'left-0' : 'right-0'
                }`}
              >
                {UI_LANGUAGES.map((item) => {
                  const active = item.code === lang;
                  return (
                    <button
                      key={item.code}
                      type="button"
                      role="option"
                      aria-selected={active}
                      onClick={() => {
                        setLang(item.code);
                        setLangMenuOpen(false);
                      }}
                      className={`w-full px-3 py-2 text-xs flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#E89B3C]/12 text-[#E89B3C] font-semibold'
                          : 'text-[#D1D5DB] hover:bg-[#1A1E26] hover:text-[#F4F4F5]'
                      }`}
                    >
                      <span className="flex items-center gap-2">
                        <span
                          className="font-mono text-[10px] text-[#9CA3AF] w-5"
                          dir="ltr"
                        >
                          {item.shortLabel}
                        </span>
                        <span>{item.nativeName}</span>
                      </span>
                      {active && (
                        <Check className="w-3.5 h-3.5 text-[#E89B3C] shrink-0" />
                      )}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={onReset}
            aria-label={t.newSong}
            title={t.newSong}
            className="inline-flex items-center justify-center gap-1.5 w-9 sm:w-auto sm:px-3.5 h-9 text-xs font-semibold rounded-xl bg-[#151921] text-[#F4F4F5] border border-[#242934] hover:border-[#E89B3C]/60 hover:bg-[#1D222D] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span className="hidden sm:inline">{t.newSong}</span>
          </button>
        </div>
      </div>
    </header>
  );
};
