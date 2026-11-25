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
  List
} from '../ui/icons';

export interface SortOptionItem {
  label: string;
  value: string;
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
  modalSlot
}) => {
  const [isSortOpen, setIsSortOpen] = useState(false);
  const sortRef = useRef<HTMLDivElement>(null);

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
    <div className="workspace-toolbar hidden md:block space-y-4" ref={containerRef}>
      {/* Title & Live Metric Cards */}
      <div className="workspace-hero min-h-[130px] flex flex-wrap items-center justify-between gap-4">
        <div className="min-w-0 flex-1">
          <div className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#ff8a24] mb-0.5">
            {eyebrow}
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-[-0.03em] text-white">{title}</h1>
          <p className="text-[12px] leading-[17px] text-[#858b9d] mt-1 min-h-[34px] line-clamp-2">
            {subtitle}
          </p>
        </div>

        {/* Metric Badges (fixed widths so changing digit counts never shift layout) */}
        <div className="flex flex-wrap items-center gap-2 text-[12px] font-medium text-[#9a9ea9] shrink-0">
          <div className="w-[116px] justify-center flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[#111218] border border-[#202230] shadow-xs whitespace-nowrap shrink-0">
            <Layers className="w-3.5 h-3.5 text-[#ff8a24] shrink-0" />
            <span className="text-white text-[12px] font-bold font-mono tabular-nums">
              {totalCount}
            </span>
            <span className="text-[#686d7e] text-[11px]">{totalLabel}</span>
          </div>

          <div className="w-[124px] justify-center flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[#111218] border border-[#202230] shadow-xs whitespace-nowrap shrink-0">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
            <span className="text-white text-[12px] font-bold font-mono tabular-nums">
              {matchOrIndexedCount}
            </span>
            <span className="text-[#686d7e] text-[11px]">
              {isFilteredOrSearchActive ? 'Matches' : 'Indexed'}
            </span>
          </div>

          <div className="w-[148px] justify-center flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[#111218] border border-[#202230] shadow-xs whitespace-nowrap shrink-0">
            <Zap
              className={`w-3.5 h-3.5 shrink-0 ${isFilteredOrSearchActive ? 'text-[#ff5500]' : 'text-emerald-400'}`}
            />
            <span className="text-white text-[12px] font-bold font-mono tabular-nums">
              {queryTimeMs} ms
            </span>
            <span className="text-[#686d7e] text-[11px]">TopK Cloud</span>
          </div>
        </div>
      </div>

      {/* Main Search Input Form (exact 44px height, 36x36px submit button) */}
      <div className="workspace-search relative">
        <form onSubmit={onSearchSubmit} className="relative w-full">
          <div className="workspace-search-box relative h-[44px] min-h-[44px] max-h-[44px] flex items-center w-full bg-[#101117] ring-1 ring-[#252837] ring-inset hover:ring-[#383c50] focus-within:ring-[#3e4256] focus-within:bg-[#12141c] focus-within:shadow-[0_0_0_1px_rgba(62,66,86,0.55),0_4px_18px_rgba(0,0,0,0.22)] rounded-xl px-3 shadow-lg transition-all">
            <Search className="w-4 h-4 text-[#8e93a6] shrink-0 mr-2.5" />

            <input
              type="text"
              value={searchQuery}
              onChange={e => onSearchQueryChange(e.target.value)}
              placeholder={searchPlaceholder}
              className={`workspace-search-input h-[44px] min-h-[44px] max-h-[44px] flex-1 bg-transparent text-[13px] text-white placeholder-[#585d70] focus:outline-none leading-[44px] ${searchInputPaddingClass}`}
            />

            <div className="absolute right-1 flex items-center gap-1.5">
              {searchQuery && (
                <button
                  type="button"
                  onClick={onClearSearch}
                  className="compact-btn p-1 text-[#727685] hover:text-white rounded-lg hover:bg-[#1f212d] transition-colors cursor-pointer"
                  title="Clear search"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}

              {searchRightAction}

              <button
                type="submit"
                className="search-submit-btn w-[36px] h-[36px] min-w-[36px] min-h-[36px] max-w-[36px] max-h-[36px] p-0 rounded-xl bg-white text-black hover:bg-neutral-200 shadow-xs flex items-center justify-center transition-all hover:scale-105 active:scale-95 cursor-pointer shrink-0"
                title="Execute search"
              >
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </form>
      </div>

      {/* Optional Active Search Banner */}
      {bannerSlot}

      {/* Unified Filter, Sort & Grid/List Toolbar */}
      <div className="pt-1 flex flex-wrap items-center justify-between gap-3 text-[12px]">
        <div className="flex flex-wrap items-center gap-1.5 min-w-0">{leftToolbarSlot}</div>

        <div className="flex flex-wrap items-center gap-2 ml-auto">
          {extraRightToolbarSlot}

          {/* Sort Dropdown (fixed width so label changes never shift layout) */}
          <div className="relative shrink-0" ref={sortRef}>
            <button
              type="button"
              onClick={() => setIsSortOpen(prev => !prev)}
              className="compact-btn h-[36px] min-h-[36px] max-h-[36px] w-[172px] justify-between flex items-center gap-1.5 px-3 rounded-xl bg-[#111218] border border-[#222533] text-[#c4c7d2] hover:text-white transition-colors cursor-pointer text-[12px] whitespace-nowrap"
            >
              <span className="flex items-center gap-1.5">
                <span className="text-[#6c7182]">Sort:</span>
                <span className="capitalize font-medium text-white">{currentSortLabel}</span>
              </span>
              <ChevronDown className="w-3 h-3 text-[#6c7182] shrink-0" />
            </button>

            {isSortOpen && (
              <div className="absolute right-0 mt-1.5 w-[172px] bg-[#111219] border border-[#262939] rounded-xl shadow-xl py-1 z-30 animate-fade-in">
                {sortOptions.map(option => (
                  <button
                    type="button"
                    key={option.value}
                    onClick={() => {
                      onSortChange(option.value);
                      setIsSortOpen(false);
                    }}
                    className={`w-full flex items-center justify-between text-left px-3 py-1.5 capitalize hover:bg-[#1a1c27] cursor-pointer text-[12px] ${
                      sortBy === option.value
                        ? 'text-[#ff8a24] font-semibold bg-[#171924]'
                        : 'text-[#8e93a4]'
                    }`}
                  >
                    <span>{option.label}</span>
                    {sortBy === option.value && <Check className="w-3 h-3 text-[#ff8a24]" />}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Layout Toggle (Grid / List) */}
          <div className="h-[36px] min-h-[36px] max-h-[36px] flex items-center border border-[#222533] rounded-xl p-[2px] bg-[#101117] shrink-0 box-border">
            <button
              type="button"
              onClick={() => onViewModeChange('grid')}
              className={`compact-btn h-[30px] w-[32px] min-h-[30px] min-w-[32px] flex items-center justify-center rounded-lg transition-colors cursor-pointer ${
                viewMode === 'grid'
                  ? 'bg-[#1e212d] text-white shadow-xs'
                  : 'text-[#6f7485] hover:text-white'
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
                  ? 'bg-[#1e212d] text-white shadow-xs'
                  : 'text-[#6f7485] hover:text-white'
              }`}
              title="List layout"
              aria-label="List layout"
            >
              <List className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {modalSlot}
    </div>
  );
};
