import React, { useState } from 'react';
import {
  Search,
  X,
  Sparkles,
  ChevronDown,
  LayoutGrid,
  List,
  RotateCcw,
  Check
} from 'lucide-react';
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
    setIsAiPanelOpen,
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

  const handleOpenAskAI = () => {
    setIsAiPanelOpen(true);
    const aiInput = document.querySelector('textarea[name="ai-prompt"]') as HTMLTextAreaElement | null;
    if (aiInput) {
      aiInput.focus();
    }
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
    <div className="space-y-4">
      {/* 3.1 Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-1 border-b border-[#181923]">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-white">Video Library</h1>
            <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-[#13141c] text-[#8e93a8] border border-[#232635]">
              {allVideos.length > 0 ? allVideos.length : totalIndexed} Videos
            </span>
          </div>
          <p className="text-[12.5px] text-[#787d90] mt-1">
            Browse videos by filename, title, and metadata, or use Ask AI to discover specific visual scenes.
          </p>
        </div>

        {/* View Mode & Reset Filter Quick Action */}
        <div className="flex items-center gap-2">
          {(metadataQuery || activeFilters.category || activeFilters.duration || activeFilters.resolution) && (
            <button
              onClick={resetAllFilters}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#17141a] border border-[#3b2226] text-rose-400 hover:text-rose-300 text-[11.5px] font-medium transition-colors cursor-pointer"
              title="Reset all filters"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Reset</span>
            </button>
          )}

          <div className="flex items-center p-0.5 rounded-xl bg-[#111218] border border-[#212330]">
            <button
              onClick={() => setViewMode('grid')}
              className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                viewMode === 'grid' ? 'bg-[#20222f] text-white shadow-xs' : 'text-[#6e7284] hover:text-white'
              }`}
              title="Grid View"
            >
              <LayoutGrid className="w-3.5 h-3.5" />
            </button>
            <button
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

      {/* 3.2 Main Search and Action Area: Distinct Metadata Search vs Ask AI */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3">
        {/* Mode A: Primary Metadata Search ("Find a video") */}
        <div className="lg:col-span-8">
          <form onSubmit={handleMetadataSubmit} className="relative w-full">
            <div className="relative flex items-center w-full bg-[#101117] border border-[#252837] hover:border-[#383c50] focus-within:border-[#ff5500]/70 rounded-2xl p-1 shadow-[0_4px_24px_rgba(0,0,0,0.4)] focus-within:shadow-[0_0_24px_rgba(255,85,0,0.14)] transition-all">
              <div className="pl-3.5 pr-2.5 text-[#6f7486]">
                <Search className="w-4 h-4 text-[#8e93a6]" />
              </div>

              <input
                type="text"
                value={metadataQuery}
                onChange={(e) => {
                  setMetadataQuery(e.target.value);
                  executeMetadataSearch(e.target.value);
                }}
                placeholder="Search by filename, title, or video ID (e.g. VID-0087)..."
                className="w-full bg-transparent py-2.5 pr-10 text-[13px] text-white placeholder-[#585d70] focus:outline-none"
              />

              {metadataQuery && (
                <button
                  type="button"
                  onClick={clearMetadataSearch}
                  className="p-1.5 text-[#727685] hover:text-white rounded-lg hover:bg-[#1f212d] transition-colors cursor-pointer mr-1"
                  title="Clear search input"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </form>
        </div>

        {/* Mode B: Distinct Ask AI Action Button ("Ask AI to find a moment") */}
        <div className="lg:col-span-4">
          <button
            type="button"
            onClick={handleOpenAskAI}
            className="w-full h-full min-h-[46px] px-4 py-2.5 rounded-2xl bg-gradient-to-r from-[#17141f] via-[#1a1523] to-[#1e1526] border border-[#ff5500]/30 hover:border-[#ff5500]/60 text-white flex items-center justify-between shadow-[0_4px_20px_rgba(0,0,0,0.3)] hover:shadow-[0_0_24px_rgba(255,85,0,0.22)] transition-all cursor-pointer group"
            title="Open Ask AI to search moments across videos"
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-7 h-7 rounded-lg bg-[#ff5500]/15 border border-[#ff5500]/30 flex items-center justify-center text-[#ff8a24] shrink-0 group-hover:scale-110 transition-transform">
                <Sparkles className="w-3.5 h-3.5" />
              </div>
              <div className="text-left truncate">
                <p className="text-[12px] font-bold text-white tracking-tight">Ask AI to find a moment</p>
                <p className="text-[10px] text-[#8e93a6] truncate">Natural language scene discovery</p>
              </div>
            </div>
            <span className="text-[11px] font-semibold text-[#ff8a24] group-hover:translate-x-0.5 transition-transform shrink-0">
              Ask AI →
            </span>
          </button>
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
                <span className="text-[11.5px] font-semibold text-white font-mono">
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
            <button
              onClick={clearAISearch}
              className="flex items-center gap-1 px-3 py-1 rounded-lg bg-[#1e202c] hover:bg-[#282a3a] text-white text-[11.5px] font-medium transition-colors cursor-pointer"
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
              <button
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
            <button
              onClick={() => {
                setIsDurationOpen(!isDurationOpen);
                setIsResolutionOpen(false);
                setIsSortOpen(false);
              }}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#121319] border text-[11.5px] transition-colors cursor-pointer ${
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
                  <button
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
            <button
              onClick={() => {
                setIsResolutionOpen(!isResolutionOpen);
                setIsDurationOpen(false);
                setIsSortOpen(false);
              }}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#121319] border text-[11.5px] transition-colors cursor-pointer ${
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
                  <button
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
            <button
              onClick={() => {
                setIsSortOpen(!isSortOpen);
                setIsDurationOpen(false);
                setIsResolutionOpen(false);
              }}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#121319] border border-[#212330] hover:border-[#35394d] text-[#8e93a6] hover:text-white text-[11.5px] transition-colors cursor-pointer"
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
                  <button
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