import React from 'react';
import { X, Sparkles } from '../ui/icons';
import { useVideoLibrary } from '../../context/VideoLibraryContext';
import { useLibrary } from '../../context/LibraryContext';
import { useTheme } from '../../context/ThemeContext';
import { MediaWorkspaceToolbar } from '../shared/MediaWorkspaceToolbar';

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

  const { theme } = useTheme();
  const isLight = theme === 'light';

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

  const aiBannerSlot = isAISearchActive ? (
    <div className={`p-3.5 rounded-2xl flex flex-wrap items-center justify-between gap-3 animate-fade-in border ${
      isLight ? 'bg-[#fff7f2] border-[#ffd7bd]' : 'bg-[#100804] border-[#ff5500]/35'
    }`}>
      <div className="flex items-start gap-2.5 min-w-0">
        <div className={`p-1.5 rounded-lg shrink-0 mt-0.5 ${
          isLight ? 'bg-[#ff5500]/15 text-[#ff5500]' : 'bg-[#ff5500]/20 text-[#ff8a24]'
        }`}>
          <Sparkles className="w-4 h-4" />
        </div>
        <div>
          <div className="flex items-center gap-2">
            <span className={`text-[11px] font-extrabold uppercase tracking-wider ${
              isLight ? 'text-[#ff5500]' : 'text-[#ff8a24]'
            }`}>
              AI Scene Discovery Active
            </span>
            <span className="text-[#717688] text-xs">·</span>
            <span className={`text-[12px] font-semibold font-mono ${
              isLight ? 'text-[#121316]' : 'text-white'
            }`}>
              "{aiSearchState.query}"
            </span>
          </div>
          <p className={`text-xs mt-0.5 ${isLight ? 'text-[#525866]' : 'text-[#9ea3b8]'}`}>{aiSearchState.queryExplanation}</p>
        </div>
      </div>

      <div className="flex items-center gap-2 shrink-0">
        <span className={`px-2.5 py-1 rounded-lg text-[11px] font-mono font-bold border ${
          isLight
            ? 'bg-white border-[#ffd7bd] text-[#ff5500]'
            : 'bg-[#18100c] border-[#2a2a2a] text-[#ff8a24]'
        }`}>
          {aiSearchState.totalScenesMatched} scenes / {aiSearchState.totalMatches} videos
        </span>
        <button
          type="button"
          onClick={clearAISearch}
          className={`flex items-center gap-1 px-3 py-1 rounded-lg text-[12px] font-medium transition-colors cursor-pointer ${
            isLight
              ? 'bg-[#121316] text-white hover:bg-black shadow-xs'
              : 'bg-[#1a1a1a] hover:bg-[#262626] text-white'
          }`}
          title="Return to standard video catalog"
        >
          <X className="w-3 h-3" />
          <span>Exit AI Search</span>
        </button>
      </div>
    </div>
  ) : null;

  const videoFilterCount =
    (activeFilters.category && activeFilters.category !== 'all' ? 1 : 0) +
    (activeFilters.duration && activeFilters.duration !== 'any' ? 1 : 0) +
    (activeFilters.resolution && activeFilters.resolution !== 'any' ? 1 : 0);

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
      leftToolbarSlot={null}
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
