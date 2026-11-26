import React, { useState, useRef, useEffect } from 'react';
import {
  Search,
  ArrowRight,
  Layers,
  CheckCircle2,
  Zap,
  X,
  ChevronDown,
  Check,
  LayoutGrid,
  List,
  SlidersHorizontal
} from '../ui/icons';
import { useTheme } from '../../context/ThemeContext';

export interface SortOptionItem {
  label: string;
  value: string;
}

export function formatMetricNumber(num: number): string {
  if (num == null || isNaN(num)) return '0';
  if (num < 1000) return num.toString();
  if (num < 10000) {
    const formatted = (num / 1000).toFixed(2).replace(/\.?0+$/, '');
    return `${formatted}k`;
  }
  if (num < 100000) {
    const formatted = (num / 1000).toFixed(1).replace(/\.0$/, '');
    return `${formatted}k`;
  }
  if (num < 1000000) {
    return `${Math.round(num / 1000)}k`;
  }
  const formatted = (num / 1000000).toFixed(1).replace(/\.0$/, '');
  return `${formatted}M`;
}

interface MediaWorkspaceToolbarProps {
  eyebrow: string;
  title: string;
  subtitle: string;
  totalCount: number;
  totalLabel: string;
  matchOrIndexedCount: number;
  isFilteredOrSearchActive: boolean;
  queryTimeMs: number;
  searchQuery: string;
  onSearchQueryChange: (value: string) => void;
  onSearchSubmit: (e: React.FormEvent) => void;
  onClearSearch: () => void;
  searchPlaceholder?: string;
  searchRightAction?: React.ReactNode;
  searchInputPaddingClass?: string;
  containerRef?: React.RefObject<HTMLDivElement | null>;
  bannerSlot?: React.ReactNode;
  leftToolbarSlot: React.ReactNode;
  extraRightToolbarSlot?: React.ReactNode;
  sortOptions: SortOptionItem[];
  sortBy: string;
  onSortChange: (value: string) => void;
  viewMode: 'grid' | 'list';
  onViewModeChange: (mode: 'grid' | 'list') => void;
  onOpenMobileFilters?: () => void;
  mobileFilterCount?: number;
  modalSlot?: React.ReactNode;
}

/** Shared Hero, Search Bar, and Filter/View Toolbar shell for Image & Video libraries. */
export const MediaWorkspaceToolbar: React.FC<MediaWorkspaceToolbarProps> = ({
  eyebrow,
  title,
  subtitle,
  totalCount,
  totalLabel,
  matchOrIndexedCount,
  isFilteredOrSearchActive,
  queryTimeMs,
  searchQuery,
  onSearchQueryChange,
  onSearchSubmit,
  onClearSearch,
  searchPlaceholder = 'Search by filename...',
  searchRightAction,
  searchInputPaddingClass = 'pr-16',
  containerRef,
  bannerSlot,
  leftToolbarSlot,
  extraRightToolbarSlot,
  sortOptions,
  sortBy,
  onSortChange,
  viewMode,
  onViewModeChange,
  onOpenMobileFilters,
  mobileFilterCount = 0,
  modalSlot
}) => {
  const [isSortOpen, setIsSortOpen] = useState(false);
  const sortRef = useRef<HTMLDivElement>(null);
  const { theme } = useTheme();
  const isLight = theme === 'light';

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (sortRef.current && !sortRef.current.contains(e.target as Node)) {
        setIsSortOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const currentSortLabel = sortOptions.find(o => o.value === sortBy)?.label ?? sortBy;

  return (
    <div className="workspace-toolbar contents" ref={containerRef}>
      {/* Title & Live Metric Cards (scrolls naturally on mobile before Search Bar sticks) */}
      <div className={`workspace-hero mb-4 md:min-h-[130px] flex flex-col md:flex-row md:items-center md:justify-between gap-3 md:gap-4 transition-colors ${
        isLight ? 'bg-white border-[#e5e7eb] shadow-xs' : ''
      }`}>
        <div className="min-w-0 flex-1">
          <div className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#ff5500] mb-0.5">
            {eyebrow}
          </div>
          <h1 className={`text-2xl sm:text-3xl font-bold tracking-[-0.03em] ${isLight ? 'text-[#121316]' : 'text-white'}`}>{title}</h1>
          <p className={`text-[12px] leading-[17px] mt-1 md:min-h-[34px] line-clamp-2 ${isLight ? 'text-[#525866]' : 'text-[#717688]'}`}>
            {subtitle}
          </p>
        </div>

        {/* Metric Badges (fixed stable width so changing numbers never jump layout) */}
        <div className={`w-full md:w-auto grid grid-cols-3 gap-1.5 md:flex md:items-center md:gap-2 text-[11px] md:text-[12px] font-medium shrink-0 ${
          isLight ? 'text-[#64748b]' : 'text-[#717688]'
        }`}>
          <div className={`justify-center flex items-center gap-1.5 md:gap-2 px-2.5 md:px-3.5 py-1.5 rounded-xl border shadow-xs whitespace-nowrap shrink-0 md:w-[136px] md:min-w-[136px] ${
            isLight ? 'bg-[#faf8f5] border-[#e8e5df]' : 'bg-[#111218] border-[#202230]'
          }`}>
            <Layers className="w-3.5 h-3.5 text-[#ff5500] shrink-0" />
            <span className={`text-[11px] md:text-[12px] font-bold font-mono tabular-nums ${isLight ? 'text-[#121316]' : 'text-white'}`}>
              {formatMetricNumber(totalCount)}
            </span>
            <span className={`text-[10px] md:text-[11px] whitespace-nowrap ${isLight ? 'text-[#717688]' : 'text-[#717688]'}`}>{totalLabel}</span>
          </div>

          <div className={`justify-center flex items-center gap-1.5 md:gap-2 px-2.5 md:px-3.5 py-1.5 rounded-xl border shadow-xs whitespace-nowrap shrink-0 md:w-[136px] md:min-w-[136px] ${
            isLight ? 'bg-[#faf8f5] border-[#e8e5df]' : 'bg-[#111218] border-[#202230]'
          }`}>
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
            <span className={`text-[11px] md:text-[12px] font-bold font-mono tabular-nums ${isLight ? 'text-[#121316]' : 'text-white'}`}>
              {formatMetricNumber(matchOrIndexedCount)}
            </span>
            <span className={`text-[10px] md:text-[11px] whitespace-nowrap ${isLight ? 'text-[#717688]' : 'text-[#717688]'}`}>
              {isFilteredOrSearchActive ? 'Matches' : 'Indexed'}
            </span>
          </div>

          <div className={`justify-center flex items-center gap-1.5 md:gap-2 px-2 md:px-3.5 py-1.5 rounded-xl border shadow-xs whitespace-nowrap shrink-0 md:w-[136px] md:min-w-[136px] ${
            isLight ? 'bg-[#faf8f5] border-[#e8e5df]' : 'bg-[#111218] border-[#202230]'
          }`}>
            <Zap
              className={`w-3.5 h-3.5 shrink-0 ${isFilteredOrSearchActive ? 'text-[#ff5500]' : 'text-emerald-500'}`}
            />
            <span className={`text-[11px] md:text-[12px] font-bold font-mono tabular-nums ${isLight ? 'text-[#121316]' : 'text-white'}`}>
              {queryTimeMs} ms
            </span>
            <span className={`text-[10px] md:text-[11px] whitespace-nowrap ${isLight ? 'text-[#717688]' : 'text-[#717688]'}`}>
              <span className="hidden sm:inline">TopK </span>Cloud
            </span>
          </div>
        </div>
      </div>

      {/* Main Search Input Form & Toolbar — sticks to top on mobile scroll with consistent padding, static on desktop */}
      <div className={`sticky top-0 z-30 -mx-4 px-4 sm:-mx-6 sm:px-6 py-2.5 mb-3 backdrop-blur-xl border-b md:static md:top-auto md:m-0 md:mb-5 md:p-0 md:bg-transparent md:border-b-0 md:backdrop-blur-none ${
        isLight ? 'bg-[#faf8f5]/95 border-[#e8e5df]' : 'bg-[#0b0c0e]/95 border-[#181a24]'
      }`}>
        <div className="workspace-search relative">
          <form onSubmit={onSearchSubmit} className="flex items-center gap-2 w-full">
            <div className={`workspace-search-box relative flex-1 h-[44px] min-h-[44px] max-h-[44px] flex items-center rounded-xl px-3 shadow-sm transition-all ${
              isLight
                ? 'bg-white ring-1 ring-[#d9dfe8] ring-inset hover:ring-[#b0b8c6] focus-within:ring-2 focus-within:ring-[#ff5500] focus-within:bg-white focus-within:shadow-[0_0_0_1px_rgba(255,85,0,0.4),0_4px_18px_rgba(0,0,0,0.06)]'
                : 'bg-[#101117] ring-1 ring-[#252837] ring-inset hover:ring-[#383c50] focus-within:ring-[#3e4256] focus-within:bg-[#12141c] focus-within:shadow-[0_0_0_1px_rgba(62,66,86,0.55),0_4px_18px_rgba(0,0,0,0.22)]'
            }`}>
              <Search className={`w-4 h-4 shrink-0 mr-2.5 ${isLight ? 'text-[#717688]' : 'text-[#717688]'}`} />

              <input
                type="text"
                value={searchQuery}
                onChange={e => onSearchQueryChange(e.target.value)}
                placeholder={searchPlaceholder}
                className={`workspace-search-input h-[44px] min-h-[44px] max-h-[44px] flex-1 bg-transparent text-[13px] focus:outline-none leading-[44px] ${
                  isLight
                    ? 'text-[#121316] placeholder-[#8c92a4]'
                    : 'text-white placeholder-[#717688]'
                }`}
              />

              {searchQuery && (
                <button
                  type="button"
                  onClick={onClearSearch}
                  className={`compact-btn p-1 rounded-lg transition-colors cursor-pointer shrink-0 ml-1 ${
                    isLight
                      ? 'text-[#717688] hover:text-[#121316] hover:bg-[#f5f3ef]'
                      : 'text-[#717688] hover:text-white hover:bg-[#1f212d]'
                  }`}
                  title="Clear search"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {/* Outside Search Action (e.g. Visual Search camera button) */}
            {searchRightAction}

            {/* Outside Search Submit Button with matching 44px height */}
            <button
              type="submit"
              className={`search-submit-btn h-[44px] w-[44px] min-h-[44px] min-w-[44px] max-h-[44px] max-w-[44px] p-0 rounded-xl shadow-md flex items-center justify-center transition-all hover:scale-105 active:scale-95 cursor-pointer shrink-0 ${
                isLight
                  ? 'bg-[#121316] text-white hover:bg-black focus-visible:ring-2 focus-visible:ring-black'
                  : 'bg-white text-black hover:bg-neutral-200 focus-visible:ring-2 focus-visible:ring-white'
              }`}
              title="Execute search"
              aria-label="Execute search"
            >
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>
        </div>

        {/* Optional Active Search Banner */}
        {bannerSlot && <div className="mt-2.5">{bannerSlot}</div>}

        {/* Unified Filter, Sort & Grid/List Toolbar */}
        <div className="mt-2.5 md:mt-4 flex flex-wrap items-center justify-between gap-2.5 md:gap-3 text-[12px]">
          <div className="flex flex-wrap items-center gap-1.5 min-w-0">{leftToolbarSlot}</div>

          <div className="flex flex-wrap items-center gap-2 ml-auto">
            {extraRightToolbarSlot}

            {/* Mobile Filter Button beside Sort */}
            {onOpenMobileFilters && (
              <button
                type="button"
                onClick={onOpenMobileFilters}
                className={`md:hidden compact-btn h-[36px] min-h-[36px] max-h-[36px] relative flex items-center gap-1.5 px-3 rounded-xl border text-[12px] font-medium transition-all shrink-0 cursor-pointer ${
                  (mobileFilterCount ?? 0) > 0
                    ? isLight
                      ? 'bg-[#fff4ec] border-[#ff5500] text-[#ff5500] shadow-[0_0_12px_rgba(255,85,0,0.2)]'
                      : 'bg-[#FF5500]/15 border-[#FF5500] text-white shadow-[0_0_12px_rgba(255,85,0,0.3)]'
                    : isLight
                    ? 'bg-white border-[#e2e4ea] text-[#525866] hover:text-[#121316] hover:border-[#c7ced8]'
                    : 'bg-[#111218] border-[#222533] text-[#717688] hover:text-white hover:border-[#333748]'
                }`}
                title="Open filters"
                aria-label="Open filters"
              >
                <SlidersHorizontal
                  className={`w-3.5 h-3.5 ${(mobileFilterCount ?? 0) > 0 ? 'text-[#FF5500]' : isLight ? 'text-[#64748b]' : 'text-[#717688]'}`}
                />
                <span className={(mobileFilterCount ?? 0) > 0 ? (isLight ? 'text-[#ff5500]' : 'text-white') : (isLight ? 'text-[#525866]' : 'text-[#717688]')}>Filters</span>
                {(mobileFilterCount ?? 0) > 0 && (
                  <span className="flex items-center justify-center min-w-[18px] h-[18px] px-1 rounded-full bg-[#FF5500] text-white text-[10px] font-extrabold shadow-sm">
                    {mobileFilterCount}
                  </span>
                )}
              </button>
            )}

            {/* Sort Dropdown (fixed width so label changes never shift layout) */}
            <div className="relative shrink-0" ref={sortRef}>
              <button
                type="button"
                onClick={() => setIsSortOpen(prev => !prev)}
                className={`compact-btn h-[36px] min-h-[36px] max-h-[36px] w-[150px] sm:w-[172px] justify-between flex items-center gap-1.5 px-3 rounded-xl border transition-colors cursor-pointer text-[12px] whitespace-nowrap shadow-xs ${
                  isLight
                    ? 'bg-white border-[#e2e4ea] text-[#525866] hover:border-[#ff5500]/50 hover:text-[#121316]'
                    : 'bg-[#111218] border-[#222533] text-[#717688] hover:text-white'
                }`}
              >
                <span className="flex items-center gap-1.5">
                  <span className={isLight ? 'text-[#717688]' : 'text-[#717688]'}>Sort:</span>
                  <span className={`capitalize font-semibold ${isLight ? 'text-[#121316]' : 'text-white'}`}>{currentSortLabel}</span>
                </span>
                <ChevronDown className={`w-3 h-3 shrink-0 ${isLight ? 'text-[#64748b]' : 'text-[#717688]'}`} />
              </button>

              {isSortOpen && (
                <div className={`absolute right-0 mt-1.5 w-[150px] sm:w-[172px] border rounded-xl shadow-xl py-1 z-30 animate-fade-in ${
                  isLight
                    ? 'bg-white border-[#e2e4ea] shadow-[0_12px_32px_rgba(0,0,0,0.12)] divide-y divide-[#f5f3ef]'
                    : 'bg-[#111219] border-[#262939]'
                }`}>
                  {sortOptions.map(option => (
                    <button
                      type="button"
                      key={option.value}
                      onClick={() => {
                        onSortChange(option.value);
                        setIsSortOpen(false);
                      }}
                      className={`w-full flex items-center justify-between text-left px-3 py-1.5 capitalize cursor-pointer text-[12px] transition-colors ${
                        sortBy === option.value
                          ? isLight
                            ? 'text-[#ff5500] font-semibold bg-[#fff4ec]'
                            : 'text-[#ff8a24] font-semibold bg-[#171924]'
                          : isLight
                          ? 'text-[#525866] hover:bg-[#f5f3ef] hover:text-[#121316]'
                          : 'text-[#717688] hover:bg-[#1a1c27] hover:text-white'
                      }`}
                    >
                      <span>{option.label}</span>
                      {sortBy === option.value && <Check className={`w-3 h-3 ${isLight ? 'text-[#ff5500]' : 'text-[#ff8a24]'}`} />}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Layout Toggle (Grid / List) */}
            <div className={`h-[36px] min-h-[36px] max-h-[36px] flex items-center border rounded-xl p-[2px] shrink-0 box-border ${
              isLight ? 'border-[#e2e4ea] bg-white shadow-xs' : 'border-[#222533] bg-[#101117]'
            }`}>
              <button
                type="button"
                onClick={() => onViewModeChange('grid')}
                className={`compact-btn h-[30px] w-[32px] min-h-[30px] min-w-[32px] flex items-center justify-center rounded-lg transition-colors cursor-pointer ${
                  viewMode === 'grid'
                    ? isLight
                      ? 'bg-[#121316] text-white shadow-xs'
                      : 'bg-[#1e212d] text-white shadow-xs'
                    : isLight
                    ? 'text-[#8c92a4] hover:text-[#121316]'
                    : 'text-[#717688] hover:text-white'
                }`}
                title="Grid layout"
                aria-label="Grid layout"
              >
                <LayoutGrid className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => onViewModeChange('list')}
                className={`compact-btn h-[30px] w-[32px] min-h-[30px] min-w-[32px] flex items-center justify-center rounded-lg transition-colors cursor-pointer ${
                  viewMode === 'list'
                    ? isLight
                      ? 'bg-[#121316] text-white shadow-xs'
                      : 'bg-[#1e212d] text-white shadow-xs'
                    : isLight
                    ? 'text-[#8c92a4] hover:text-[#121316]'
                    : 'text-[#717688] hover:text-white'
                }`}
                title="List layout"
                aria-label="List layout"
              >
                <List className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {modalSlot}
    </div>
  );
};
