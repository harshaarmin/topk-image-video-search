import React, { useState, useRef, useEffect } from 'react';
import { X, Sparkles, ChevronDown, RotateCcw, Check } from '../ui/icons';
import { useVideoLibrary } from '../../context/VideoLibraryContext';
import { useLibrary } from '../../context/LibraryContext';
import { VideoDurationFilter, VideoResolutionFilter } from '../../types/video';
import { MediaWorkspaceToolbar } from '../shared/MediaWorkspaceToolbar';

const VIDEO_CATEGORIES = ['All', 'Product', 'Lifestyle', 'Campaign', 'Interview', 'B-roll'];

const VIDEO_SORT_OPTIONS = [
  { label: 'Newest First', value: 'newest' },
  { label: 'Oldest First', value: 'oldest' },
  { label: 'Duration', value: 'duration' }
];

export const VideoSearchBar: React.FC = () => {
  const {
    metadataQuery,
    setMetadataQuery,
    executeMetadataSearch,
    clearMetadataSearch,
    aiSearchState,
    isAISearchActive,
    clearAISearch,
    activeFilters,
    setFilter,
    resetAllFilters,
    matchCount,
    totalIndexed,
    queryTimeMs,
    sortBy,
    setSortBy,
    viewMode,
    setViewMode,
    allVideos
  } = useVideoLibrary();
  const { setIsMobileFilterOpen } = useLibrary();

  const [isDurationOpen, setIsDurationOpen] = useState(false);
  const [isResolutionOpen, setIsResolutionOpen] = useState(false);
  const dropdownContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (dropdownContainerRef.current && !dropdownContainerRef.current.contains(e.target as Node)) {
        setIsDurationOpen(false);
        setIsResolutionOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const currentCatalogSize = allVideos.length > 0 ? allVideos.length : totalIndexed;
  const isFiltered = Boolean(
    metadataQuery.trim() ||
      isAISearchActive ||
      activeFilters.category ||
      activeFilters.duration ||
      activeFilters.resolution
  );

  const handleMetadataSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    executeMetadataSearch(metadataQuery);
  };

  const currentDurationLabel =
    activeFilters.duration === 'under_1_min' || activeFilters.duration === 'short'
      ? '< 1 min'
      : activeFilters.duration === '1_to_3_min' || activeFilters.duration === 'medium'
      ? '1–3 min'
      : activeFilters.duration === 'over_3_min' || activeFilters.duration === 'long'
      ? '> 3 min'
      : 'All';

  const aiBannerSlot = isAISearchActive ? (
    <div className="p-3.5 rounded-2xl bg-[#141219] border border-[#ff5500]/35 flex flex-wrap items-center justify-between gap-3 animate-fade-in">
      <div className="flex items-start gap-2.5 min-w-0">
        <div className="p-1.5 rounded-lg bg-[#ff5500]/20 text-[#ff8a24] shrink-0 mt-0.5">
          <Sparkles className="w-4 h-4" />
        </div>
        <div>
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#ff8a24]">
              AI Scene Discovery Active
            </span>
            <span className="text-[#717688] text-xs">·</span>
            <span className="text-[12px] font-semibold text-white font-mono">
              "{aiSearchState.query}"
            </span>
          </div>
          <p className="text-xs text-[#9ea3b8] mt-0.5">{aiSearchState.queryExplanation}</p>
        </div>
      </div>

      <div className="flex items-center gap-2 shrink-0">
        <span className="px-2.5 py-1 rounded-lg bg-[#1a1724] border border-[#2f273b] text-[#ff8a24] text-[11px] font-mono font-bold">
          {aiSearchState.totalScenesMatched} scenes / {aiSearchState.totalMatches} videos
        </span>
        <button
          type="button"
          onClick={clearAISearch}
          className="flex items-center gap-1 px-3 py-1 rounded-lg bg-[#1e202c] hover:bg-[#282a3a] text-white text-[12px] font-medium transition-colors cursor-pointer"
          title="Return to standard video catalog"
        >
          <X className="w-3 h-3" />
          <span>Exit AI Search</span>
        </button>
      </div>
    </div>
  ) : null;

  const categoryPillsSlot = (
    <div className="flex flex-wrap items-center gap-1.5">
      {VIDEO_CATEGORIES.map(cat => {
        const isSelected =
          cat === 'All'
            ? !activeFilters.category || activeFilters.category === 'all'
            : activeFilters.category?.toLowerCase() === cat.toLowerCase();

        return (
          <button
            type="button"
            key={cat}
            onClick={() => setFilter('category', cat === 'All' ? null : cat)}
            className={`inline-flex items-center justify-center px-3 py-1.5 rounded-xl text-xs font-medium transition-all cursor-pointer whitespace-nowrap shrink-0 ${
              isSelected
                ? 'bg-[#1e212d] text-white border border-[#383d52] shadow-xs'
                : 'bg-[#111218] hover:bg-[#181a24] text-[#717688] hover:text-white border border-[#1e202b]'
            }`}
          >
            {cat}
          </button>
        );
      })}

      {(metadataQuery || activeFilters.category || activeFilters.duration || activeFilters.resolution) && (
        <button
          type="button"
          onClick={resetAllFilters}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 hover:text-red-300 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0"
          title="Reset all filters"
        >
          <RotateCcw className="w-3 h-3 stroke-[1.75]" />
          <span>Reset</span>
        </button>
      )}
    </div>
  );

  const videoFilterCount =
    (activeFilters.category && activeFilters.category !== 'all' ? 1 : 0) +
    (activeFilters.duration && activeFilters.duration !== 'any' ? 1 : 0) +
    (activeFilters.resolution && activeFilters.resolution !== 'any' ? 1 : 0);

  const videoFilterDropdownsSlot = (
    <div className="hidden md:flex items-center gap-2 text-xs shrink-0" ref={dropdownContainerRef}>
      {/* Duration Filter Dropdown (fixed width so label changes never shift layout) */}
      <div className="relative shrink-0">
        <button
          type="button"
          onClick={() => {
            setIsDurationOpen(prev => !prev);
            setIsResolutionOpen(false);
          }}
          className={`compact-btn h-[36px] min-h-[36px] max-h-[36px] w-[150px] justify-between flex items-center gap-1.5 px-3 rounded-xl bg-[#111218] border text-[12px] transition-colors cursor-pointer whitespace-nowrap ${
            activeFilters.duration && activeFilters.duration !== 'any'
              ? 'border-[#ff5500]/60 text-white font-medium'
              : 'border-[#222533] text-[#717688] hover:text-white hover:border-[#35394d]'
          }`}
        >
          <span className="flex items-center gap-1.5">
            <span className="text-[#717688]">Duration:</span>
            <span className="font-medium text-white">{currentDurationLabel}</span>
          </span>
          <ChevronDown className="w-3 h-3 text-[#717688] shrink-0" />
        </button>

        {isDurationOpen && (
          <div className="absolute right-0 mt-1.5 w-[150px] bg-[#111219] border border-[#262939] rounded-xl shadow-2xl py-1 z-30 animate-fade-in text-xs divide-y divide-[#1b1c28]">
            {[
              { label: 'All Durations', val: 'any' },
              { label: '< 1 min', val: 'under_1_min' },
              { label: '1–3 min', val: '1_to_3_min' },
              { label: '> 3 min', val: 'over_3_min' }
            ].map(opt => (
              <button
                type="button"
                key={opt.val}
                onClick={() => {
                  setFilter('duration', opt.val === 'any' ? null : (opt.val as VideoDurationFilter));
                  setIsDurationOpen(false);
                }}
                className={`w-full flex items-center justify-between px-3 py-1.5 text-left transition-colors cursor-pointer ${
                  (opt.val === 'any' && !activeFilters.duration) || activeFilters.duration === opt.val
                    ? 'text-[#ff8a24] font-medium bg-[#1a1b24]'
                    : 'text-[#9ea3b8] hover:bg-[#171922] hover:text-white'
                }`}
              >
                <span>{opt.label}</span>
                {((opt.val === 'any' && !activeFilters.duration) || activeFilters.duration === opt.val) && (
                  <Check className="w-3 h-3 text-[#ff8a24]" />
                )}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Resolution Filter Dropdown (fixed width so label changes never shift layout) */}
      <div className="relative shrink-0">
        <button
          type="button"
          onClick={() => {
            setIsResolutionOpen(prev => !prev);
            setIsDurationOpen(false);
          }}
          className={`compact-btn h-[36px] min-h-[36px] max-h-[36px] w-[156px] justify-between flex items-center gap-1.5 px-3 rounded-xl bg-[#111218] border text-[12px] transition-colors cursor-pointer whitespace-nowrap ${
            activeFilters.resolution && activeFilters.resolution !== 'any'
              ? 'border-[#ff5500]/60 text-white font-medium'
              : 'border-[#222533] text-[#717688] hover:text-white hover:border-[#35394d]'
          }`}
        >
          <span className="flex items-center gap-1.5">
            <span className="text-[#717688]">Resolution:</span>
            <span className="font-medium text-white">
              {activeFilters.resolution ? activeFilters.resolution.toUpperCase() : 'All'}
            </span>
          </span>
          <ChevronDown className="w-3 h-3 text-[#717688] shrink-0" />
        </button>

        {isResolutionOpen && (
          <div className="absolute right-0 mt-1.5 w-[156px] bg-[#111219] border border-[#262939] rounded-xl shadow-2xl py-1 z-30 animate-fade-in text-xs divide-y divide-[#1b1c28]">
            {[
              { label: 'All Resolutions', val: 'any' },
              { label: '1080p', val: '1080p' },
              { label: '4K', val: '4K' },
              { label: '720p', val: '720p' }
            ].map(opt => (
              <button
                type="button"
                key={opt.val}
                onClick={() => {
                  setFilter('resolution', opt.val === 'any' ? null : (opt.val as VideoResolutionFilter));
                  setIsResolutionOpen(false);
                }}
                className={`w-full flex items-center justify-between px-3 py-1.5 text-left transition-colors cursor-pointer ${
                  (opt.val === 'any' && !activeFilters.resolution) || activeFilters.resolution === opt.val
                    ? 'text-[#ff8a24] font-medium bg-[#1a1b24]'
                    : 'text-[#9ea3b8] hover:bg-[#171922] hover:text-white'
                }`}
              >
                <span>{opt.label}</span>
                {((opt.val === 'any' && !activeFilters.resolution) || activeFilters.resolution === opt.val) && (
                  <Check className="w-3 h-3 text-[#ff8a24]" />
                )}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );

  return (
    <MediaWorkspaceToolbar
      eyebrow="Scene intelligence"
      title="Video Library"
      subtitle={
        isFiltered
          ? `Showing ${matchCount} matching videos across indexed scenes`
          : 'Direct multimodal scene vector retrieval powered by TopK Cloud'
      }
      totalCount={currentCatalogSize}
      totalLabel="Videos"
      matchOrIndexedCount={isFiltered ? matchCount : currentCatalogSize}
      isFilteredOrSearchActive={isFiltered}
      queryTimeMs={queryTimeMs}
      searchQuery={metadataQuery}
      onSearchQueryChange={val => {
        setMetadataQuery(val);
        executeMetadataSearch(val);
      }}
      onSearchSubmit={handleMetadataSubmit}
      onClearSearch={clearMetadataSearch}
      searchPlaceholder="Search by filename..."
      searchInputPaddingClass="pr-16"
      bannerSlot={aiBannerSlot}
      leftToolbarSlot={categoryPillsSlot}
      extraRightToolbarSlot={videoFilterDropdownsSlot}
      sortOptions={VIDEO_SORT_OPTIONS}
      sortBy={sortBy}
      onSortChange={val => setSortBy(val as typeof sortBy)}
      viewMode={viewMode}
      onViewModeChange={setViewMode}
      onOpenMobileFilters={() => setIsMobileFilterOpen(true)}
      mobileFilterCount={videoFilterCount}
    />
  );
};
