import React, { useMemo, useState } from 'react';
import {
  Copy,
  Check,
  Trash2,
  ArrowUpLeft,
  Search,
  Archive,
  Heart,
  SlidersHorizontal,
  Tag,
  Plus,
  X,
} from 'lucide-react';
import { CustomTag, CustomTagColorId, GeneratedSong, STYLES_11 } from '../types.ts';
import { useI18n } from '../i18n.tsx';

interface HistoryViewProps {
  songs: GeneratedSong[];
  customTags: CustomTag[];
  viewMode?: 'all' | 'favorites';
  onLoadSong: (song: GeneratedSong) => void;
  onToggleFavorite: (id: string) => void;
  onDeleteSong: (id: string) => void;
  onCreateCustomTag: (name: string, color: CustomTagColorId) => CustomTag | null;
  onDeleteCustomTag: (tagId: string) => void;
  onToggleSongCustomTag: (songId: string, tagId: string) => void;
  onClearAll: () => void;
  onClearFavorites?: () => void;
  onGoToStudio: () => void;
  onGoToHistory?: () => void;
}

interface StyleFilterOption {
  id: string;
  label: string;
  count: number;
}

const TAG_COLOR_ORDER: CustomTagColorId[] = [
  'amber',
  'emerald',
  'sky',
  'rose',
  'violet',
  'slate',
];

const TAG_COLOR_STYLES: Record<
  CustomTagColorId,
  {
    dot: string;
    chip: string;
    chipActive: string;
    cardBadge: string;
  }
> = {
  amber: {
    dot: 'bg-[#E89B3C]',
    chip: 'border-[#E89B3C]/35 text-[#F4F4F5] bg-[#E89B3C]/10 hover:border-[#E89B3C]/70',
    chipActive: 'bg-[#E89B3C] border-[#E89B3C] text-[#0B0D10] font-semibold',
    cardBadge: 'bg-[#E89B3C]/12 border-[#E89B3C]/40 text-[#F5C07A]',
  },
  emerald: {
    dot: 'bg-[#34D399]',
    chip: 'border-[#34D399]/35 text-[#F4F4F5] bg-[#34D399]/10 hover:border-[#34D399]/70',
    chipActive: 'bg-[#34D399] border-[#34D399] text-[#0B0D10] font-semibold',
    cardBadge: 'bg-[#34D399]/12 border-[#34D399]/40 text-[#6EE7B7]',
  },
  sky: {
    dot: 'bg-[#38BDF8]',
    chip: 'border-[#38BDF8]/35 text-[#F4F4F5] bg-[#38BDF8]/10 hover:border-[#38BDF8]/70',
    chipActive: 'bg-[#38BDF8] border-[#38BDF8] text-[#0B0D10] font-semibold',
    cardBadge: 'bg-[#38BDF8]/12 border-[#38BDF8]/40 text-[#7DD3FC]',
  },
  rose: {
    dot: 'bg-[#FB7185]',
    chip: 'border-[#FB7185]/35 text-[#F4F4F5] bg-[#FB7185]/10 hover:border-[#FB7185]/70',
    chipActive: 'bg-[#FB7185] border-[#FB7185] text-[#0B0D10] font-semibold',
    cardBadge: 'bg-[#FB7185]/12 border-[#FB7185]/40 text-[#FDA4AF]',
  },
  violet: {
    dot: 'bg-[#A78BFA]',
    chip: 'border-[#A78BFA]/35 text-[#F4F4F5] bg-[#A78BFA]/10 hover:border-[#A78BFA]/70',
    chipActive: 'bg-[#A78BFA] border-[#A78BFA] text-[#0B0D10] font-semibold',
    cardBadge: 'bg-[#A78BFA]/12 border-[#A78BFA]/40 text-[#C4B5FD]',
  },
  slate: {
    dot: 'bg-[#94A3B8]',
    chip: 'border-[#94A3B8]/35 text-[#F4F4F5] bg-[#94A3B8]/10 hover:border-[#94A3B8]/70',
    chipActive: 'bg-[#CBD5E1] border-[#CBD5E1] text-[#0B0D10] font-semibold',
    cardBadge: 'bg-[#94A3B8]/15 border-[#94A3B8]/40 text-[#CBD5E1]',
  },
};

export const HistoryView: React.FC<HistoryViewProps> = ({
  songs,
  customTags,
  viewMode = 'all',
  onLoadSong,
  onToggleFavorite,
  onDeleteSong,
  onCreateCustomTag,
  onDeleteCustomTag,
  onToggleSongCustomTag,
  onClearAll,
  onClearFavorites,
  onGoToStudio,
  onGoToHistory,
}) => {
  const { t, dir, getStyleLabel } = useI18n();
  const [query, setQuery] = useState('');
  const [selectedStyleId, setSelectedStyleId] = useState<string>('all');
  const [selectedCustomTagId, setSelectedCustomTagId] = useState<string>('all');
  const [onlyFavoritesInArchive, setOnlyFavoritesInArchive] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const [isCreatingTag, setIsCreatingTag] = useState(false);
  const [newTagName, setNewTagName] = useState('');
  const [newTagColor, setNewTagColor] = useState<CustomTagColorId>('amber');
  const [tagCreateError, setTagCreateError] = useState<string | null>(null);
  const [isManagingTags, setIsManagingTags] = useState(false);

  const [openTagPickerSongId, setOpenTagPickerSongId] = useState<string | null>(null);
  const [inlineTagInput, setInlineTagInput] = useState('');

  const isFavoritesTab = viewMode === 'favorites';

  const baseList = useMemo(
    () =>
      isFavoritesTab
        ? songs.filter((s) => Boolean(s.isFavorite))
        : onlyFavoritesInArchive
        ? songs.filter((s) => Boolean(s.isFavorite))
        : songs,
    [songs, isFavoritesTab, onlyFavoritesInArchive]
  );

  const { presentStyles, allStyleOptions } = useMemo(() => {
    const counts = new Map<string, number>();
    const fallbackLabels = new Map<string, string>();

    for (const song of baseList) {
      counts.set(song.styleId, (counts.get(song.styleId) || 0) + 1);
      if (!fallbackLabels.has(song.styleId) && song.styleLabel) {
        fallbackLabels.set(song.styleId, song.styleLabel);
      }
    }

    const knownIds = new Set<string>();
    const present: StyleFilterOption[] = [];
    const unused: StyleFilterOption[] = [];

    for (const style of STYLES_11) {
      knownIds.add(style.id);
      const count = counts.get(style.id) || 0;
      const option: StyleFilterOption = {
        id: style.id,
        label: getStyleLabel(style.id, style.label),
        count,
      };
      if (count > 0) {
        present.push(option);
      } else {
        unused.push(option);
      }
    }

    for (const [styleId, count] of counts.entries()) {
      if (!knownIds.has(styleId)) {
        const fallback = fallbackLabels.get(styleId) || styleId;
        present.push({
          id: styleId,
          label: getStyleLabel(styleId, fallback),
          count,
        });
      }
    }

    return {
      presentStyles: present,
      allStyleOptions: [...present, ...unused],
    };
  }, [baseList, getStyleLabel]);

  const customTagMap = useMemo(() => {
    const map = new Map<string, CustomTag>();
    for (const tag of customTags) {
      map.set(tag.id, tag);
    }
    return map;
  }, [customTags]);

  const customTagCounts = useMemo(() => {
    const counts = new Map<string, number>();
    for (const song of baseList) {
      if (!Array.isArray(song.customTags)) continue;
      for (const tagId of song.customTags) {
        if (customTagMap.has(tagId)) {
          counts.set(tagId, (counts.get(tagId) || 0) + 1);
        }
      }
    }
    return counts;
  }, [baseList, customTagMap]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return baseList.filter((s) => {
      if (selectedStyleId !== 'all' && s.styleId !== selectedStyleId) {
        return false;
      }
      if (selectedCustomTagId !== 'all') {
        const songTags = Array.isArray(s.customTags) ? s.customTags : [];
        if (!songTags.includes(selectedCustomTagId)) {
          return false;
        }
      }
      if (!q) return true;
      const localizedStyle = getStyleLabel(s.styleId, s.styleLabel || '').toLowerCase();
      const assignedTagNames = (Array.isArray(s.customTags) ? s.customTags : [])
        .map((id) => customTagMap.get(id)?.name.toLowerCase() || '')
        .join(' ');
      return (
        s.title.toLowerCase().includes(q) ||
        s.topic.toLowerCase().includes(q) ||
        (s.styleLabel || '').toLowerCase().includes(q) ||
        localizedStyle.includes(q) ||
        (s.languageLabel || '').toLowerCase().includes(q) ||
        s.mood.toLowerCase().includes(q) ||
        s.lyrics.toLowerCase().includes(q) ||
        assignedTagNames.includes(q)
      );
    });
  }, [baseList, selectedStyleId, selectedCustomTagId, query, getStyleLabel, customTagMap]);

  const hasActiveFilter =
    selectedStyleId !== 'all' || selectedCustomTagId !== 'all' || query.trim() !== '';
  const resetFilters = () => {
    setQuery('');
    setSelectedStyleId('all');
    setSelectedCustomTagId('all');
  };

  const handleSubmitNewTag = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = newTagName.trim().replace(/\s+/g, ' ');
    if (!clean) return;
    const duplicate = customTags.some(
      (tag) => tag.name.toLowerCase() === clean.toLowerCase()
    );
    if (duplicate) {
      setTagCreateError(t.historyTagDuplicate);
      return;
    }
    const created = onCreateCustomTag(clean, newTagColor);
    if (created) {
      setNewTagName('');
      setTagCreateError(null);
      setIsCreatingTag(false);
      const nextColorIndex =
        (TAG_COLOR_ORDER.indexOf(newTagColor) + 1) % TAG_COLOR_ORDER.length;
      setNewTagColor(TAG_COLOR_ORDER[nextColorIndex]);
    }
  };

  const handleDeleteTag = (tagId: string) => {
    onDeleteCustomTag(tagId);
    if (selectedCustomTagId === tagId) {
      setSelectedCustomTagId('all');
    }
    if (customTags.length <= 1) {
      setIsManagingTags(false);
    }
  };

  const handleInlineCreateAndAssign = (songId: string, e: React.FormEvent) => {
    e.preventDefault();
    const clean = inlineTagInput.trim().replace(/\s+/g, ' ');
    if (!clean) return;
    const nextColor = TAG_COLOR_ORDER[customTags.length % TAG_COLOR_ORDER.length];
    const tag = onCreateCustomTag(clean, nextColor);
    if (tag) {
      const targetSong = songs.find((s) => s.id === songId);
      const alreadyAssigned = Boolean(targetSong?.customTags?.includes(tag.id));
      if (!alreadyAssigned) {
        onToggleSongCustomTag(songId, tag.id);
      }
      setInlineTagInput('');
    }
  };

  const favoritesCount = songs.filter((s) => Boolean(s.isFavorite)).length;

  const copyStyle = async (song: GeneratedSong) => {
    try {
      await navigator.clipboard.writeText(song.styleLine);
      setCopiedId(song.id);
      setTimeout(() => setCopiedId(null), 1400);
    } catch {
      // Ignore clipboard failures
    }
  };

  if (isFavoritesTab && favoritesCount === 0) {
    return (
      <div className="bg-[#13161B] border border-[#22262E] rounded-xl p-12 text-center max-w-2xl mx-auto">
        <div className="w-12 h-12 rounded-xl bg-[#1A1E26] border border-[#2A303C] flex items-center justify-center mx-auto mb-4">
          <Heart className="w-5 h-5 text-[#E89B3C]" />
        </div>
        <h2 className="text-lg font-semibold text-[#F4F4F5]">{t.historyEmptyFavTitle}</h2>
        <p className="text-sm text-[#9CA3AF] mt-2 leading-relaxed">
          {t.historyEmptyFavDesc}
        </p>
        <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
          {songs.length > 0 && onGoToHistory && (
            <button
              type="button"
              onClick={onGoToHistory}
              className="px-4 py-2.5 rounded-lg bg-[#1A1E26] border border-[#2D333F] text-[#F4F4F5] text-sm font-semibold hover:border-[#E89B3C]/60 transition-colors cursor-pointer"
            >
              {t.historyBrowseArchive(songs.length)}
            </button>
          )}
          <button
            type="button"
            onClick={onGoToStudio}
            className="px-5 py-2.5 rounded-lg bg-[#E89B3C] text-[#0B0D10] text-sm font-semibold hover:bg-[#F0A84E] transition-colors cursor-pointer"
          >
            {t.historyGenerateNew}
          </button>
        </div>
      </div>
    );
  }

  if (!isFavoritesTab && songs.length === 0) {
    return (
      <div className="bg-[#13161B] border border-[#22262E] rounded-xl p-12 text-center max-w-2xl mx-auto">
        <div className="w-12 h-12 rounded-xl bg-[#1A1E26] border border-[#2A303C] flex items-center justify-center mx-auto mb-4">
          <Archive className="w-5 h-5 text-[#9CA3AF]" />
        </div>
        <h2 className="text-lg font-semibold text-[#F4F4F5]">{t.historyEmptyTitle}</h2>
        <p className="text-sm text-[#9CA3AF] mt-2 leading-relaxed">
          {t.historyEmptyDesc}
        </p>
        <button
          type="button"
          onClick={onGoToStudio}
          className="mt-5 px-5 py-2.5 rounded-lg bg-[#E89B3C] text-[#0B0D10] text-sm font-semibold hover:bg-[#F0A84E] transition-colors cursor-pointer"
        >
          {t.historyBackStudio}
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3 flex-1 min-w-[240px]">
          <div className="relative flex-1 min-w-[200px] max-w-md">
            <Search
              className={`w-4 h-4 text-[#9CA3AF] absolute top-1/2 -translate-y-1/2 pointer-events-none ${
                dir === 'rtl' ? 'right-3.5' : 'left-3.5'
              }`}
            />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={isFavoritesTab ? t.historySearchFav : t.historySearchAll}
              className={`w-full rounded-lg bg-[#13161B] border border-[#22262E] py-2.5 text-sm text-[#F4F4F5] placeholder:text-[#6B7280] focus:outline-none focus:border-[#E89B3C] ${
                dir === 'rtl' ? 'pr-10 pl-4' : 'pl-10 pr-4'
              }`}
            />
          </div>

          <div className="relative shrink-0 min-w-[190px]">
            <SlidersHorizontal
              className={`w-4 h-4 text-[#9CA3AF] absolute top-1/2 -translate-y-1/2 pointer-events-none ${
                dir === 'rtl' ? 'right-3' : 'left-3'
              }`}
            />
            <select
              value={selectedStyleId}
              onChange={(e) => setSelectedStyleId(e.target.value)}
              aria-label={t.historyFilterByStyle}
              className={`w-full rounded-lg bg-[#13161B] border py-2.5 text-sm text-[#F4F4F5] focus:outline-none focus:border-[#E89B3C] cursor-pointer transition-colors ${
                selectedStyleId !== 'all' ? 'border-[#E89B3C]/70' : 'border-[#22262E]'
              } ${dir === 'rtl' ? 'pr-9 pl-4' : 'pl-9 pr-4'}`}
            >
              <option value="all">{t.historyAllStyles(baseList.length)}</option>
              {allStyleOptions.map((style) => (
                <option key={style.id} value={style.id}>
                  {style.label} ({style.count})
                </option>
              ))}
            </select>
          </div>

          {!isFavoritesTab && (
            <div className="inline-flex items-center p-1 rounded-lg bg-[#13161B] border border-[#22262E] shrink-0">
              <button
                type="button"
                onClick={() => setOnlyFavoritesInArchive(false)}
                className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap cursor-pointer tabular-nums ${
                  !onlyFavoritesInArchive
                    ? 'bg-[#1F242D] text-[#F4F4F5]'
                    : 'text-[#9CA3AF] hover:text-[#F4F4F5]'
                }`}
              >
                {t.historyAll(songs.length)}
              </button>
              <button
                type="button"
                onClick={() => setOnlyFavoritesInArchive(true)}
                className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap cursor-pointer tabular-nums inline-flex items-center gap-1.5 ${
                  onlyFavoritesInArchive
                    ? 'bg-[#E89B3C] text-[#0B0D10] font-semibold'
                    : 'text-[#9CA3AF] hover:text-[#F4F4F5]'
                }`}
              >
                <Heart
                  className={`w-3.5 h-3.5 ${onlyFavoritesInArchive ? 'fill-current' : ''}`}
                />
                <span>{t.historyFavs(favoritesCount)}</span>
              </button>
            </div>
          )}
        </div>

        {isFavoritesTab ? (
          onClearFavorites && (
            <button
              type="button"
              onClick={onClearFavorites}
              className="px-3.5 py-2 rounded-lg bg-[#13161B] border border-[#22262E] text-xs font-medium text-[#FCA5A5] hover:border-[#EF4444]/60 transition-colors whitespace-nowrap cursor-pointer"
            >
              {t.historyClearFavs}
            </button>
          )
        ) : (
          <button
            type="button"
            onClick={onClearAll}
            className="px-3.5 py-2 rounded-lg bg-[#13161B] border border-[#22262E] text-xs font-medium text-[#FCA5A5] hover:border-[#EF4444]/60 transition-colors whitespace-nowrap cursor-pointer"
          >
            {t.historyClearAll}
          </button>
        )}
      </div>

      <section
        aria-label={t.historyCustomTagsTitle}
        className="bg-[#13161B] border border-[#22262E] rounded-xl p-3.5 space-y-3"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Tag className="w-3.5 h-3.5 text-[#E89B3C] shrink-0" />
            <span className="text-xs font-semibold text-[#F4F4F5]">
              {t.historyCustomTagsTitle}
            </span>
            {customTags.length > 0 && (
              <span className="text-[11px] font-mono text-[#9CA3AF] tabular-nums">
                ({customTags.length})
              </span>
            )}
          </div>

          <div className="flex items-center gap-2">
            {customTags.length > 0 && (
              <button
                type="button"
                onClick={() => setIsManagingTags((prev) => !prev)}
                className={`px-2.5 py-1 rounded-md border text-[11px] font-medium transition-colors cursor-pointer ${
                  isManagingTags
                    ? 'bg-[#1F242D] border-[#E89B3C]/60 text-[#E89B3C]'
                    : 'bg-[#0F1216] border-[#22262E] text-[#9CA3AF] hover:text-[#F4F4F5]'
                }`}
              >
                {isManagingTags ? t.historyDoneManageTags : t.historyManageTags}
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                setIsCreatingTag((prev) => !prev);
                setTagCreateError(null);
              }}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-[#E89B3C]/12 border border-[#E89B3C]/50 text-[11px] font-semibold text-[#E89B3C] hover:bg-[#E89B3C] hover:text-[#0B0D10] transition-colors cursor-pointer"
            >
              <Plus className="w-3 h-3" />
              <span>{t.historyNewTagBtn}</span>
            </button>
          </div>
        </div>

        {isCreatingTag && (
          <form
            onSubmit={handleSubmitNewTag}
            className="flex flex-wrap items-center gap-2 bg-[#0F1216] border border-[#22262E] rounded-lg p-2.5"
          >
            <input
              type="text"
              value={newTagName}
              onChange={(e) => {
                setNewTagName(e.target.value);
                if (tagCreateError) setTagCreateError(null);
              }}
              onKeyDown={(e) => {
                if (e.key === 'Escape') {
                  setIsCreatingTag(false);
                  setTagCreateError(null);
                }
              }}
              maxLength={28}
              autoFocus
              placeholder={t.historyNewTagPlaceholder}
              className="flex-1 min-w-[180px] rounded-md bg-[#13161B] border border-[#2A303C] px-3 py-1.5 text-xs text-[#F4F4F5] placeholder:text-[#6B7280] focus:outline-none focus:border-[#E89B3C]"
            />

            <div className="flex items-center gap-1.5 px-1">
              {TAG_COLOR_ORDER.map((colorId) => {
                const selected = newTagColor === colorId;
                return (
                  <button
                    key={colorId}
                    type="button"
                    onClick={() => setNewTagColor(colorId)}
                    aria-label={colorId}
                    aria-pressed={selected}
                    className={`w-5 h-5 rounded-md flex items-center justify-center border transition-transform cursor-pointer ${
                      selected
                        ? 'border-[#F4F4F5] scale-110 bg-[#1A1E26]'
                        : 'border-[#2A303C] hover:border-[#6B7280]'
                    }`}
                  >
                    <span
                      className={`w-2.5 h-2.5 rounded-sm ${TAG_COLOR_STYLES[colorId].dot}`}
                    />
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="submit"
                disabled={!newTagName.trim()}
                className="px-3 py-1.5 rounded-md bg-[#E89B3C] text-[#0B0D10] text-xs font-semibold hover:bg-[#F0A84E] disabled:opacity-50 disabled:cursor-not-allowed transition-colors cursor-pointer"
              >
                {t.historyCreateTag}
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsCreatingTag(false);
                  setTagCreateError(null);
                }}
                aria-label="Close"
                className="p-1.5 rounded-md text-[#9CA3AF] hover:text-[#F4F4F5] hover:bg-[#1A1E26] cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>

            {tagCreateError && (
              <p className="w-full text-[11px] text-[#FCA5A5]">{tagCreateError}</p>
            )}
          </form>
        )}

        {customTags.length === 0 ? (
          !isCreatingTag && (
            <p className="text-xs text-[#9CA3AF] leading-relaxed">
              {t.historyNoCustomTagsHint}
            </p>
          )
        ) : (
          <div className="flex flex-wrap items-center gap-2" role="group">
            <button
              type="button"
              onClick={() => setSelectedCustomTagId('all')}
              aria-pressed={selectedCustomTagId === 'all'}
              className={`px-3 py-1.5 rounded-lg border text-xs font-medium transition-colors whitespace-nowrap cursor-pointer tabular-nums ${
                selectedCustomTagId === 'all'
                  ? 'bg-[#E89B3C] border-[#E89B3C] text-[#0B0D10] font-semibold'
                  : 'bg-[#0F1216] border-[#22262E] text-[#D1D5DB] hover:border-[#E89B3C]/50 hover:text-[#F4F4F5]'
              }`}
            >
              {t.historyAllCustomTags(baseList.length)}
            </button>

            {customTags.map((tag) => {
              const isActive = selectedCustomTagId === tag.id;
              const count = customTagCounts.get(tag.id) || 0;
              const palette = TAG_COLOR_STYLES[tag.color] || TAG_COLOR_STYLES.amber;
              return (
                <div
                  key={tag.id}
                  className={`inline-flex items-center rounded-lg border text-xs transition-colors ${
                    isActive ? palette.chipActive : palette.chip
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setSelectedCustomTagId(isActive ? 'all' : tag.id)}
                    aria-pressed={isActive}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1.5 whitespace-nowrap cursor-pointer tabular-nums"
                  >
                    <span
                      className={`w-2 h-2 rounded-sm shrink-0 ${
                        isActive ? 'bg-[#0B0D10]/70' : palette.dot
                      }`}
                    />
                    <span>{tag.name}</span>
                    <span
                      className={`text-[11px] ${
                        isActive ? 'text-[#0B0D10]/75' : 'text-[#9CA3AF]'
                      }`}
                    >
                      ({count})
                    </span>
                  </button>
                  {isManagingTags && (
                    <button
                      type="button"
                      onClick={() => handleDeleteTag(tag.id)}
                      aria-label={t.historyDeleteTagAria}
                      className={`p-1.5 border-s transition-colors cursor-pointer ${
                        isActive
                          ? 'border-[#0B0D10]/20 text-[#0B0D10] hover:bg-[#0B0D10]/10'
                          : 'border-[#22262E] text-[#9CA3AF] hover:text-[#EF4444]'
                      }`}
                    >
                      <X className="w-3 h-3" />
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>

      {(presentStyles.length >= 2 || selectedStyleId !== 'all' || hasActiveFilter) && (
        <div
          className="flex flex-wrap items-center gap-2"
          role="group"
          aria-label={t.historyFilterByStyle}
        >
          {(presentStyles.length >= 2 || selectedStyleId !== 'all') && (
            <>
              <button
                type="button"
                onClick={() => setSelectedStyleId('all')}
                aria-pressed={selectedStyleId === 'all'}
                className={`px-3 py-1.5 rounded-lg border text-xs font-medium transition-colors whitespace-nowrap cursor-pointer tabular-nums ${
                  selectedStyleId === 'all'
                    ? 'bg-[#E89B3C] border-[#E89B3C] text-[#0B0D10] font-semibold'
                    : 'bg-[#13161B] border-[#22262E] text-[#D1D5DB] hover:border-[#E89B3C]/50 hover:text-[#F4F4F5]'
                }`}
              >
                {t.historyAllStyles(baseList.length)}
              </button>
              {presentStyles.map((style) => {
                const isActive = selectedStyleId === style.id;
                return (
                  <button
                    key={style.id}
                    type="button"
                    onClick={() => setSelectedStyleId(isActive ? 'all' : style.id)}
                    aria-pressed={isActive}
                    className={`px-3 py-1.5 rounded-lg border text-xs font-medium transition-colors whitespace-nowrap cursor-pointer tabular-nums inline-flex items-center gap-1.5 ${
                      isActive
                        ? 'bg-[#E89B3C] border-[#E89B3C] text-[#0B0D10] font-semibold'
                        : 'bg-[#13161B] border-[#22262E] text-[#D1D5DB] hover:border-[#E89B3C]/50 hover:text-[#F4F4F5]'
                    }`}
                  >
                    <span>{style.label}</span>
                    <span
                      className={`text-[11px] ${
                        isActive ? 'text-[#0B0D10]/80' : 'text-[#9CA3AF]'
                      }`}
                    >
                      ({style.count})
                    </span>
                  </button>
                );
              })}
            </>
          )}
          {hasActiveFilter && (
            <button
              type="button"
              onClick={resetFilters}
              className="px-2.5 py-1.5 rounded-lg border border-[#22262E] bg-[#0F1216] text-xs text-[#9CA3AF] hover:text-[#F4F4F5] hover:border-[#374151] transition-colors inline-flex items-center gap-1 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
              <span>{t.historyResetFilters}</span>
            </button>
          )}
        </div>
      )}

      {filtered.length === 0 ? (
        <div className="bg-[#13161B] border border-[#22262E] rounded-xl p-8 text-center text-sm text-[#9CA3AF] space-y-3">
          <p>
            {onlyFavoritesInArchive && favoritesCount === 0
              ? t.historyNoFavsYet
              : t.historyNoResults}
          </p>
          {hasActiveFilter && !(onlyFavoritesInArchive && favoritesCount === 0) && (
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#1A1E26] border border-[#2D333F] text-xs font-medium text-[#F4F4F5] hover:border-[#E89B3C]/60 transition-colors cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
              <span>{t.historyResetFilters}</span>
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filtered.map((song) => {
            const isFav = Boolean(song.isFavorite);
            const displayStyleLabel = getStyleLabel(song.styleId, song.styleLabel);
            return (
              <article
                key={song.id}
                className={`bg-[#13161B] border rounded-xl p-5 flex flex-col justify-between gap-4 transition-colors ${
                  isFav ? 'border-[#E89B3C]/40' : 'border-[#22262E]'
                }`}
              >
                <div className="space-y-2.5">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h3 className="text-base font-semibold text-[#F4F4F5] truncate" dir="auto">
                        {song.title}
                      </h3>
                      <p className="text-xs text-[#9CA3AF] mt-0.5 tabular-nums">
                        {displayStyleLabel} · {song.languageLabel} · {song.mood} · {song.bpm} BPM
                      </p>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => onToggleFavorite(song.id)}
                        aria-label={isFav ? 'إزالة من المفضلة' : 'إضافة إلى المفضلة'}
                        aria-pressed={isFav}
                        className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                          isFav
                            ? 'text-[#E89B3C] bg-[#E89B3C]/12 hover:bg-[#E89B3C]/20'
                            : 'text-[#9CA3AF] hover:text-[#E89B3C] hover:bg-[#1A1E26]'
                        }`}
                      >
                        <Heart className={`w-4 h-4 ${isFav ? 'fill-current' : ''}`} />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteSong(song.id)}
                        aria-label="حذف الأغنية"
                        className="p-1.5 rounded-lg text-[#9CA3AF] hover:text-[#EF4444] hover:bg-[#1A1E26] transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  <p
                    dir="ltr"
                    className="font-mono text-xs text-[#D1D5DB] bg-[#0F1216] border border-[#22262E] rounded-lg px-3 py-2 truncate"
                  >
                    {song.styleLine}
                  </p>

                  <p
                    dir={song.isLatin ? 'ltr' : 'rtl'}
                    className={`text-xs text-[#9CA3AF] line-clamp-3 leading-relaxed whitespace-pre-line ${
                      song.isLatin ? 'text-left' : 'text-right'
                    }`}
                  >
                    {song.lyrics}
                  </p>

                  {(() => {
                    const assignedTags = (Array.isArray(song.customTags) ? song.customTags : [])
                      .map((id) => customTagMap.get(id))
                      .filter((tag): tag is CustomTag => Boolean(tag));
                    const isPickerOpen = openTagPickerSongId === song.id;

                    return (
                      <div className="pt-1 space-y-2">
                        <div className="flex flex-wrap items-center gap-1.5">
                          {assignedTags.map((tag) => {
                            const palette =
                              TAG_COLOR_STYLES[tag.color] || TAG_COLOR_STYLES.amber;
                            return (
                              <span
                                key={tag.id}
                                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md border text-[11px] font-medium ${palette.cardBadge}`}
                              >
                                <span
                                  className={`w-1.5 h-1.5 rounded-sm shrink-0 ${palette.dot}`}
                                />
                                <span>{tag.name}</span>
                                <button
                                  type="button"
                                  onClick={() => onToggleSongCustomTag(song.id, tag.id)}
                                  aria-label={t.historyRemoveTagFromSongAria}
                                  className="opacity-70 hover:opacity-100 cursor-pointer"
                                >
                                  <X className="w-3 h-3" />
                                </button>
                              </span>
                            );
                          })}

                          <button
                            type="button"
                            onClick={() => {
                              setOpenTagPickerSongId(isPickerOpen ? null : song.id);
                              setInlineTagInput('');
                            }}
                            aria-expanded={isPickerOpen}
                            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md border text-[11px] font-medium transition-colors cursor-pointer ${
                              isPickerOpen
                                ? 'bg-[#E89B3C]/15 border-[#E89B3C] text-[#E89B3C]'
                                : 'bg-[#0F1216] border-[#22262E] text-[#9CA3AF] hover:text-[#F4F4F5] hover:border-[#374151]'
                            }`}
                          >
                            <Plus className="w-3 h-3" />
                            <span>{t.historyAssignTagBtn}</span>
                          </button>
                        </div>

                        {isPickerOpen && (
                          <div className="bg-[#0F1216] border border-[#22262E] rounded-lg p-2.5 space-y-2">
                            {customTags.length > 0 && (
                              <div className="flex flex-wrap gap-1.5">
                                {customTags.map((tag) => {
                                  const isAssigned = Boolean(song.customTags?.includes(tag.id));
                                  const palette =
                                    TAG_COLOR_STYLES[tag.color] || TAG_COLOR_STYLES.amber;
                                  return (
                                    <button
                                      key={tag.id}
                                      type="button"
                                      aria-pressed={isAssigned}
                                      onClick={() => onToggleSongCustomTag(song.id, tag.id)}
                                      className={`inline-flex items-center gap-1.5 px-2 py-1 rounded-md border text-[11px] transition-colors cursor-pointer ${
                                        isAssigned
                                          ? palette.chipActive
                                          : 'bg-[#13161B] border-[#22262E] text-[#D1D5DB] hover:border-[#374151]'
                                      }`}
                                    >
                                      {isAssigned ? (
                                        <Check className="w-3 h-3 shrink-0" />
                                      ) : (
                                        <span
                                          className={`w-2 h-2 rounded-sm shrink-0 ${palette.dot}`}
                                        />
                                      )}
                                      <span>{tag.name}</span>
                                    </button>
                                  );
                                })}
                              </div>
                            )}

                            <form
                              onSubmit={(e) => handleInlineCreateAndAssign(song.id, e)}
                              className="flex items-center gap-1.5"
                            >
                              <input
                                type="text"
                                value={inlineTagInput}
                                onChange={(e) => setInlineTagInput(e.target.value)}
                                maxLength={28}
                                placeholder={t.historyQuickAddTagPlaceholder}
                                className="flex-1 min-w-0 rounded-md bg-[#13161B] border border-[#2A303C] px-2.5 py-1 text-xs text-[#F4F4F5] placeholder:text-[#6B7280] focus:outline-none focus:border-[#E89B3C]"
                              />
                              <button
                                type="submit"
                                disabled={!inlineTagInput.trim()}
                                className="px-2.5 py-1 rounded-md bg-[#E89B3C] text-[#0B0D10] text-[11px] font-semibold hover:bg-[#F0A84E] disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer shrink-0"
                              >
                                {t.historyCreateTag}
                              </button>
                            </form>
                          </div>
                        )}
                      </div>
                    );
                  })()}
                </div>

                <div className="flex items-center justify-between gap-2 pt-3 border-t border-[#22262E]">
                  <button
                    type="button"
                    onClick={() => copyStyle(song)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0F1216] border border-[#22262E] text-xs font-medium text-[#D1D5DB] hover:border-[#E89B3C]/60 cursor-pointer"
                  >
                    {copiedId === song.id ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-[#22C55E]" />
                        <span>{t.copied}</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>{t.historyCopyStyle}</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => onLoadSong(song)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#E89B3C] text-[#0B0D10] text-xs font-semibold hover:bg-[#F0A84E] cursor-pointer"
                  >
                    <span>{t.historyOpenStudio}</span>
                    <ArrowUpLeft className="w-3.5 h-3.5" />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
