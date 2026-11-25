import React, { useState } from 'react';
import {
  Search,
  X,
  Sparkles,
  ChevronDown,
  LayoutGrid,
  List,
  RotateCcw,
  Check,
  ArrowRight
} from '../ui/icons';
import { useVideoLibrary } from '../../context/VideoLibraryContext';
import { VideoDurationFilter, VideoResolutionFilter } from '../../types/video';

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
    totalIndexed,
    sortBy,
    setSortBy,
    viewMode,
    setViewMode,
    allVideos
  } = useVideoLibrary();

  const [isSortOpen, setIsSortOpen] = useState(false);
  const [isDurationOpen, setIsDurationOpen] = useState(false);
  const [isResolutionOpen, setIsResolutionOpen] = useState(false);

  const categories = ['All', 'Product', 'Lifestyle', 'Campaign', 'Interview', 'B-roll'];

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
      : 'All Durations';

  return (
    <div className="workspace-toolbar hidden md:block space-y-4">
      {/* 3.1 Header */}
      <div className="workspace-hero flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#242733]">
        <div className="flex items-start gap-3">
          <div className="w-1 h-8 rounded-full bg-[#ff6b1c] shadow-[0_0_14px_rgba(255,107,28,0.45)] mt-1" />
          <div>
            <div className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#ff8a24] mb-0.5">Scene intelligence</div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-[-0.03em] text-white">Video Library</h1>
            <p className="text-[12px] text-[#858b9d] mt-1">
              Browse videos by filename, title, and metadata, or use Ask AI to discover specific visual scenes.
            </p>
          </div>
        </div>

        {/* View Mode & Reset Filter Quick Action */}
        <div className="flex items-center gap-2">
          {(metadataQuery || activeFilters.category || activeFilters.duration || activeFilters.resolution) && (
            <button type="button"
              onClick={resetAllFilters}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#17141a] border border-[#3b2226] text-rose-400 hover:text-rose-300 text-[12px] font-medium transition-colors cursor-pointer"
              title="Reset all filters"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Reset</span>
            </button>
          )}

          <div className="flex items-center p-0.5 rounded-xl bg-[#111218] border border-[#212330]">
            <button type="button"
              onClick={() => setViewMode('grid')}
              className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                viewMode === 'grid' ? 'bg-[#20222f] text-white shadow-xs' : 'text-[#6e7284] hover:text-white'
              }`}
              title="Grid View"
            >
              <LayoutGrid className="w-3.5 h-3.5" />
            </button>
            <button type="button"
              onClick={() => setViewMode('list')}
              className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                viewMode === 'list' ? 'bg-[#20222f] text-white shadow-xs' : 'text-[#6e7284] hover:text-white'
              }`}
              title="List View"
            >
              <List className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* 3.2 Main Search and Action Area */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3">
        {/* Mode A: Primary Metadata Search ("Find a video") */}
        <div className="workspace-search lg:col-span-12">
          <form onSubmit={handleMetadataSubmit} className="relative w-full">
            <div className="workspace-search-box relative h-[44px] min-h-[44px] max-h-[44px] flex items-center w-full bg-[#12141a] ring-1 ring-[#2a2e3c] ring-inset hover:ring-[#454b60] focus-within:ring-[#596177] focus-within:bg-[#151823] focus-within:shadow-[0_0_0_1px_rgba(89,97,119,0.5),0_12px_32px_rgba(0,0,0,0.3)] rounded-xl px-3 shadow-lg transition-all">
              <Search className="w-4 h-4 text-[#8e93a6] shrink-0 mr-2.5" />

              <input
                type="text"
                value={metadataQuery}
                onChange={(e) => {
                  setMetadataQuery(e.target.value);
                  executeMetadataSearch(e.target.value);
                }}
                placeholder="Search by filename..."
                className="workspace-search-input h-[44px] min-h-[44px] max-h-[44px] flex-1 bg-transparent text-[13px] text-white placeholder-[#585d70] focus:outline-none leading-[44px] pr-16"
              />

              <div className="absolute right-1 flex items-center gap-1.5">
                {metadataQuery && (
                  <button
                    type="button"
                    onClick={clearMetadataSearch}
                    className="compact-btn p-1 text-[#727685] hover:text-white rounded-lg hover:bg-[#1f212d] transition-colors cursor-pointer"
                    title="Clear search input"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}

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
      </div>

      {/* 3.4 Dedicated AI Search Results Banner (Shows when AI search actually occurred) */}
      {isAISearchActive && (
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
                <span className="text-[#686c7f] text-xs">·</span>
                <span className="text-[12px] font-semibold text-white font-mono">
                  "{aiSearchState.query}"
                </span>
              </div>
              <p className="text-xs text-[#a4a9bb] mt-0.5">
                {aiSearchState.queryExplanation}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <span className="px-2.5 py-1 rounded-lg bg-[#1a1724] border border-[#2f273b] text-[#ff8a24] text-[11px] font-mono font-bold">
              {aiSearchState.totalScenesMatched} scenes / {aiSearchState.totalMatches} videos
            </span>
            <button type="button"
              onClick={clearAISearch}
              className="flex items-center gap-1 px-3 py-1 rounded-lg bg-[#1e202c] hover:bg-[#282a3a] text-white text-[12px] font-medium transition-colors cursor-pointer"
              title="Return to standard video catalog"
            >
              <X className="w-3 h-3" />
              <span>Exit AI Search</span>
            </button>
          </div>
        </div>
      )}

      {/* Filter Row: Category Chips, Duration, Resolution, and Sort Dropdowns */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
        {/* Category Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-0.5">
          {categories.map((cat) => {
            const isSelected =
              cat === 'All'
                ? !activeFilters.category || activeFilters.category === 'all'
                : activeFilters.category?.toLowerCase() === cat.toLowerCase();

            return (
              <button type="button"
                key={cat}
                onClick={() => setFilter('category', cat === 'All' ? null : cat)}
                className={`px-3 py-1.5 rounded-xl text-[12px] font-medium transition-all cursor-pointer whitespace-nowrap ${
                  isSelected
                    ? 'bg-white text-black font-semibold shadow-xs'
                    : 'bg-[#121319] hover:bg-[#181a24] text-[#8e93a6] hover:text-white border border-[#212330]'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        {/* Dropdowns Toolbar */}
        <div className="flex items-center gap-2 text-xs">
          {/* Duration Filter Dropdown */}
          <div className="relative">
            <button type="button"
              onClick={() => {
                setIsDurationOpen(!isDurationOpen);
                setIsResolutionOpen(false);
                setIsSortOpen(false);
              }}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#121319] border text-[12px] transition-colors cursor-pointer ${
                activeFilters.duration && activeFilters.duration !== 'any'
                  ? 'border-[#ff5500]/60 text-white font-medium'
                  : 'border-[#212330] text-[#8e93a6] hover:text-white hover:border-[#35394d]'
              }`}
            >
              <span>{currentDurationLabel}</span>
              <ChevronDown className="w-3 h-3 text-[#6e7284]" />
            </button>

            {isDurationOpen && (
              <div className="absolute right-0 mt-1.5 w-36 bg-[#121319] border border-[#262836] rounded-xl shadow-2xl py-1 z-30 animate-fade-in text-xs divide-y divide-[#1b1c28]">
                {[
                  { label: 'All Durations', val: 'any' },
                  { label: '< 1 min', val: 'under_1_min' },
                  { label: '1–3 min', val: '1_to_3_min' },
                  { label: '> 3 min', val: 'over_3_min' }
                ].map((opt) => (
                  <button type="button"
                    key={opt.val}
                    onClick={() => {
                      setFilter('duration', opt.val === 'any' ? null : (opt.val as VideoDurationFilter));
                      setIsDurationOpen(false);
                    }}
                    className={`w-full flex items-center justify-between px-3 py-1.5 text-left transition-colors cursor-pointer ${
                      (opt.val === 'any' && !activeFilters.duration) || activeFilters.duration === opt.val
                        ? 'text-[#ff8a24] font-medium bg-[#1a1b24]'
                        : 'text-[#9ea3b5] hover:bg-[#171822] hover:text-white'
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

          {/* Resolution Filter Dropdown */}
          <div className="relative">
            <button type="button"
              onClick={() => {
                setIsResolutionOpen(!isResolutionOpen);
                setIsDurationOpen(false);
                setIsSortOpen(false);
              }}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#121319] border text-[12px] transition-colors cursor-pointer ${
                activeFilters.resolution && activeFilters.resolution !== 'any'
                  ? 'border-[#ff5500]/60 text-white font-medium'
                  : 'border-[#212330] text-[#8e93a6] hover:text-white hover:border-[#35394d]'
              }`}
            >
              <span>{activeFilters.resolution ? activeFilters.resolution.toUpperCase() : 'All Resolutions'}</span>
              <ChevronDown className="w-3 h-3 text-[#6e7284]" />
            </button>

            {isResolutionOpen && (
              <div className="absolute right-0 mt-1.5 w-36 bg-[#121319] border border-[#262836] rounded-xl shadow-2xl py-1 z-30 animate-fade-in text-xs divide-y divide-[#1b1c28]">
                {[
                  { label: 'All Resolutions', val: 'any' },
                  { label: '1080p', val: '1080p' },
                  { label: '4K', val: '4K' },
                  { label: '720p', val: '720p' }
                ].map((opt) => (
                  <button type="button"
                    key={opt.val}
                    onClick={() => {
                      setFilter('resolution', opt.val === 'any' ? null : (opt.val as VideoResolutionFilter));
                      setIsResolutionOpen(false);
                    }}
                    className={`w-full flex items-center justify-between px-3 py-1.5 text-left transition-colors cursor-pointer ${
                      (opt.val === 'any' && !activeFilters.resolution) || activeFilters.resolution === opt.val
                        ? 'text-[#ff8a24] font-medium bg-[#1a1b24]'
                        : 'text-[#9ea3b5] hover:bg-[#171822] hover:text-white'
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

          {/* Sort Dropdown */}
          <div className="relative">
            <button type="button"
              onClick={() => {
                setIsSortOpen(!isSortOpen);
                setIsDurationOpen(false);
                setIsResolutionOpen(false);
              }}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#121319] border border-[#212330] hover:border-[#35394d] text-[#8e93a6] hover:text-white text-[12px] transition-colors cursor-pointer"
            >
              <span className="capitalize">{sortBy}</span>
              <ChevronDown className="w-3 h-3 text-[#6e7284]" />
            </button>

            {isSortOpen && (
              <div className="absolute right-0 mt-1.5 w-36 bg-[#121319] border border-[#262836] rounded-xl shadow-2xl py-1 z-30 animate-fade-in text-xs divide-y divide-[#1b1c28]">
                {[
                  { label: 'Newest First', val: 'newest' },
                  { label: 'Oldest First', val: 'oldest' },
                  { label: 'Duration', val: 'duration' }
                ].map((opt) => (
                  <button type="button"
                    key={opt.val}
                    onClick={() => {
                      setSortBy(opt.val as any);
                      setIsSortOpen(false);
                    }}
                    className={`w-full flex items-center justify-between px-3 py-1.5 text-left transition-colors cursor-pointer ${
                      sortBy === opt.val
                        ? 'text-[#ff8a24] font-medium bg-[#1a1b24]'
                        : 'text-[#9ea3b5] hover:bg-[#171822] hover:text-white'
                    }`}
                  >
                    <span>{opt.label}</span>
                    {sortBy === opt.val && <Check className="w-3 h-3 text-[#ff8a24]" />}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
