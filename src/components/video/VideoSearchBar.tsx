import React, { useState } from 'react';
import {
  Search,
  ArrowRight,
  Layers,
  Image as ImageIcon,
  CheckCircle2,
  Zap,
  X,
  Plus,
  ChevronDown,
  LayoutGrid,
  List
} from 'lucide-react';
import { useVideoLibrary } from '../../context/VideoLibraryContext';

export const VideoSearchBar: React.FC = () => {
  const {
    searchQuery,
    setSearchQuery,
    executeVideoSearch,
    activeFilters,
    setFilter,
    resetAllFilters,
    matchCount,
    totalScenesMatched,
    totalIndexed,
    queryTimeMs,
    selectedVideoIds,
    sortBy,
    setSortBy,
    viewMode,
    setViewMode,
    allVideos
  } = useVideoLibrary();

  const [isSortOpen, setIsSortOpen] = useState(false);
  const [isAddFilterOpen, setIsAddFilterOpen] = useState(false);

  const isSearchActive = Boolean(
    searchQuery.trim() ||
    activeFilters.category ||
    activeFilters.duration ||
    activeFilters.resolution
  );

  const currentCatalogSize = allVideos.length > 0 ? allVideos.length : totalIndexed;

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    executeVideoSearch(searchQuery);
  };

  // Derive active filter chips
  const activeFilterChips: { id: string; label: string; type: 'category' | 'duration'; value: any }[] = [];
  if (activeFilters.category) {
    activeFilterChips.push({
      id: `cat-${activeFilters.category}`,
      label: `Category: ${activeFilters.category}`,
      type: 'category',
      value: null
    });
  }
  if (activeFilters.duration) {
    const durLabel =
      activeFilters.duration === 'short'
        ? '< 1 min'
        : activeFilters.duration === 'medium'
        ? '1–5 min'
        : '> 5 min';
    activeFilterChips.push({
      id: `dur-${activeFilters.duration}`,
      label: `Duration: ${durLabel}`,
      type: 'duration',
      value: null
    });
  }

  const removeFilterChip = (type: 'category' | 'duration', value: any) => {
    setFilter(type, value);
  };

  return (
    <div className="space-y-4">
      {/* Title & Stats Row (Scrolls naturally with content - matching Image Library) */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-white">Video Library</h1>
          <p className="text-[11.5px] sm:text-[12px] text-[#787c8a] mt-0.5">
            {isSearchActive
              ? `${matchCount} matching videos (${totalScenesMatched} scenes) out of ${currentCatalogSize}`
              : `${currentCatalogSize} assets in library`}
          </p>
        </div>

        {/* Dynamic Metric Badges - exact 100% match with Image Library */}
        <div className="flex flex-wrap items-center gap-2 text-[12px] font-medium text-[#9a9ea9]">
          {/* Assets Metric */}
          <div className="flex items-center gap-2 px-3 py-1.5 sm:px-3.5 sm:py-2 rounded-xl bg-[#14151a] border border-[#242733] shadow-xs hover:border-[#333748] transition-all">
            <Layers className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#8a8e9d]" />
            <span className="text-white text-[12px] sm:text-[13px] font-bold tracking-tight">
              {currentCatalogSize}
            </span>
            <span className="text-[#686c78] text-[10.5px] sm:text-[11px]">Assets</span>
          </div>

          {/* Indexed Metric */}
          <div className="flex items-center gap-2 px-3 py-1.5 sm:px-3.5 sm:py-2 rounded-xl bg-[#14151a] border border-[#242733] shadow-xs hover:border-[#333748] transition-all">
            <CheckCircle2 className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-emerald-400" />
            <span className="text-white text-[12px] sm:text-[13px] font-bold tracking-tight">
              {isSearchActive ? matchCount : currentCatalogSize}
            </span>
            <span className="text-[#686c78] text-[10.5px] sm:text-[11px]">
              {isSearchActive ? 'Matches' : 'Indexed'}
            </span>
          </div>

          {/* Selected Metric */}
          <div
            className={`flex items-center gap-2 px-3 py-1.5 sm:px-3.5 sm:py-2 rounded-xl border transition-all ${
              selectedVideoIds.length > 0
                ? 'bg-[#181922] border-[#4b5066] text-white shadow-sm'
                : 'bg-[#14151a] border-[#242733] text-[#757988]'
            }`}
          >
            <span className="text-white text-[12px] sm:text-[13px] font-bold tracking-tight">
              {selectedVideoIds.length}
            </span>
            <span className="text-[#686c78] text-[10.5px] sm:text-[11px]">Selected</span>
          </div>

          {/* Real-time Query / TopK Cloud Engine Metric */}
          <div className="flex items-center gap-2 px-3 py-1.5 sm:px-3.5 sm:py-2 rounded-xl bg-[#14151a] border border-[#242733] shadow-xs hover:border-[#333748] transition-all">
            <Zap className={`w-3.5 h-3.5 sm:w-4 sm:h-4 ${isSearchActive ? 'text-[#FF5500]' : 'text-emerald-400'}`} />
            <span className="text-white text-[12px] sm:text-[13px] font-bold tracking-tight">
              {isSearchActive ? `${queryTimeMs} ms` : 'Active'}
            </span>
            <span className="text-[#686c78] text-[10.5px] sm:text-[11px]">
              {isSearchActive ? 'Query time' : 'TopK Cloud'}
            </span>
          </div>
        </div>
      </div>

      {/* Desktop Search Sticky Container */}
      <div className="hidden md:block sticky top-0 z-10 bg-[#0b0c0e]/95 backdrop-blur-md pt-1 pb-2 -mx-3 px-3 sm:-mx-6 sm:px-6 border-b border-[#181920]/80">
        <form onSubmit={handleSearchSubmit} className="relative w-full">
          <div className="relative flex items-center w-full bg-[#121317] border border-[#262835] hover:border-[#383b4b] focus-within:border-[#4d5166] rounded-xl py-0.5 px-1 shadow-[0_0_20px_rgba(255,255,255,0.035),0_2px_8px_rgba(0,0,0,0.5)] focus-within:shadow-[0_0_28px_rgba(255,255,255,0.08)] transition-all">
            <div className="pl-3.5 pr-2 text-[#707482]">
              <Search className="w-4 h-4" />
            </div>

            <input
              type="text"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder="Search by filename, tag or asset ID..."
              className="w-full bg-transparent py-2.5 pr-24 text-[13px] text-white placeholder-[#5a5e6d] focus:outline-none transition-all"
            />

            {/* Right Action Icons in Search Bar */}
            <div className="absolute right-2 flex items-center gap-1">
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    executeVideoSearch('');
                  }}
                  className="p-1 text-[#727685] hover:text-white rounded-md hover:bg-[#1f2027] transition-colors cursor-pointer"
                  title="Clear search"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}

              <button
                type="button"
                className="p-1 text-[#727685] hover:text-white rounded-md hover:bg-[#1f2027] transition-colors cursor-pointer"
                title="Visual / Scene search"
              >
                <ImageIcon className="w-4 h-4" />
              </button>

              <button
                type="submit"
                className="w-7 h-7 rounded-full bg-white text-black hover:bg-neutral-200 shadow-xs flex items-center justify-center transition-all hover:scale-105 cursor-pointer"
                title="Search"
              >
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </form>
      </div>

      {/* Filter Chips & View Controls Row */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2 text-[11.5px] sm:text-[12px]">
          {/* Active Filter Chips & Desktop Add Filter Button */}
          <div className="flex flex-wrap items-center gap-1.5">
            {activeFilterChips.map(chip => (
              <div
                key={chip.id}
                className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#16171d] border border-[#242631] text-[#d6d8df] hover:border-[#333644] transition-colors"
              >
                <span>{chip.label}</span>
                <button
                  onClick={() => removeFilterChip(chip.type, chip.value)}
                  className="text-[#6c707d] hover:text-white transition-colors cursor-pointer p-0.5"
                  title={`Remove ${chip.label}`}
                >
                  <X className="w-3 h-3" />
                </button>
              </div>
            ))}

            {/* Desktop Add Filter Button + Popover */}
            <div className="relative hidden md:block">
              <button
                onClick={() => setIsAddFilterOpen(!isAddFilterOpen)}
                className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg border transition-colors cursor-pointer text-[11.5px] ${
                  activeFilterChips.length > 0
                    ? 'border-[#FF5500]/50 text-white bg-[#FF5500]/10'
                    : 'border-[#22242d] text-[#8e929e] hover:text-white hover:bg-[#14151a]'
                }`}
              >
                <Plus className="w-3 h-3" />
                <span>Add filter</span>
                {activeFilterChips.length > 0 && (
                  <span className="flex items-center justify-center px-1.5 py-0.2 rounded-full bg-[#FF5500] text-white text-[10px] font-bold">
                    {activeFilterChips.length}
                  </span>
                )}
              </button>

              {isAddFilterOpen && (
                <div className="absolute left-0 mt-1.5 w-48 bg-[#14151b] border border-[#282a36] rounded-xl shadow-2xl py-1.5 z-40 text-xs">
                  <div className="px-3 py-1 text-[10px] uppercase font-semibold text-[#666a78] tracking-wider">
                    Categories
                  </div>
                  {['Product', 'Lifestyle', 'Interview', 'B-roll', 'Campaign'].map(cat => (
                    <button
                      key={cat}
                      onClick={() => {
                        setFilter('category', cat);
                        setIsAddFilterOpen(false);
                      }}
                      className="w-full text-left px-3 py-1.5 text-[#d0d3dc] hover:bg-[#1f212a] hover:text-white cursor-pointer"
                    >
                      {cat}
                    </button>
                  ))}
                  <div className="border-t border-[#222430] my-1 pt-1 px-3 py-1 text-[10px] uppercase font-semibold text-[#666a78] tracking-wider">
                    Duration
                  </div>
                  {[
                    { label: '< 1 min', value: 'short' },
                    { label: '1–5 min', value: 'medium' },
                    { label: '> 5 min', value: 'long' }
                  ].map(dur => (
                    <button
                      key={dur.label}
                      onClick={() => {
                        setFilter('duration', dur.value);
                        setIsAddFilterOpen(false);
                      }}
                      className="w-full text-left px-3 py-1.5 text-[#d0d3dc] hover:bg-[#1f212a] hover:text-white cursor-pointer"
                    >
                      {dur.label}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Right Toolbar Controls (Sort & Grid/List Toggle) */}
          <div className="flex items-center gap-2 ml-auto">
            {/* Sort Dropdown */}
            <div className="relative">
              <button
                onClick={() => setIsSortOpen(!isSortOpen)}
                className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1 rounded-lg bg-[#14151a] border border-[#22242d] text-[#c4c7d2] hover:text-white transition-colors cursor-pointer text-[11px] sm:text-[11.5px]"
              >
                <span className="text-[#6d7180]">Sort:</span>
                <span className="capitalize">{sortBy}</span>
                <ChevronDown className="w-3 h-3 text-[#777b8b]" />
              </button>

              {isSortOpen && (
                <div className="absolute right-0 mt-1.5 w-36 bg-[#14151b] border border-[#282a36] rounded-xl shadow-2xl py-1 z-40 text-xs">
                  {[
                    { id: 'relevance', label: 'Relevance' },
                    { id: 'newest', label: 'Newest' },
                    { id: 'oldest', label: 'Oldest' },
                    { id: 'duration', label: 'Duration' }
                  ].map(opt => (
                    <button
                      key={opt.id}
                      onClick={() => {
                        setSortBy(opt.id as any);
                        setIsSortOpen(false);
                      }}
                      className="w-full text-left px-3 py-1.5 text-[#c4c7d2] hover:bg-[#1f212a] hover:text-white cursor-pointer capitalize"
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* View Mode Toggle (Grid vs List) */}
            <div className="flex items-center bg-[#14151a] border border-[#22242d] rounded-lg p-0.5">
              <button
                onClick={() => setViewMode('grid')}
                className={`p-1 rounded cursor-pointer transition-colors ${
                  viewMode === 'grid' ? 'bg-[#242633] text-white' : 'text-[#6b6f7e] hover:text-[#c4c7d2]'
                }`}
                title="Grid View"
              >
                <LayoutGrid className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => setViewMode('list')}
                className={`p-1 rounded cursor-pointer transition-colors ${
                  viewMode === 'list' ? 'bg-[#242633] text-white' : 'text-[#6b6f7e] hover:text-[#c4c7d2]'
                }`}
                title="List View"
              >
                <List className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
