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
  List,
  Download,
  FolderPlus,
  Link as LinkIcon,
  MoreHorizontal
} from 'lucide-react';
import { useLibrary } from '../../context/LibraryContext';

export const SearchBar: React.FC = () => {
  const {
    searchQuery,
    setSearchQuery,
    executeTraditionalSearch,
    activeFilterChips,
    removeFilterChip,
    setFilter,
    matchCount,
    totalIndexed,
    queryTimeMs,
    selectedAssetIds,
    clearSelection,
    downloadSelectedZip,
    exportSelectedCSV,
    copySelectedIdentifiers,
    viewMode,
    setViewMode,
    sortBy,
    setSortBy,
    collections,
    addSelectedToCollection,
    allAssets
  } = useLibrary();

  const [isSortOpen, setIsSortOpen] = useState(false);
  const [isCollectionMenuOpen, setIsCollectionMenuOpen] = useState(false);
  const [isMoreMenuOpen, setIsMoreMenuOpen] = useState(false);
  const [isAddFilterOpen, setIsAddFilterOpen] = useState(false);

  const isSearchActive = Boolean(searchQuery.trim() || activeFilterChips.length > 0);
  const currentCatalogSize = allAssets.length > 0 ? allAssets.length : totalIndexed;

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    executeTraditionalSearch(searchQuery);
  };

  return (
    <div className="space-y-4">
      {/* Title & Stats Row (Scrolls naturally with content) */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-white">Image Library</h1>
          <p className="text-[11.5px] sm:text-[12px] text-[#787c8a] mt-0.5">
            {isSearchActive
              ? `${matchCount} matching assets out of ${currentCatalogSize}`
              : `${currentCatalogSize} assets in library`}
          </p>
        </div>

        {/* Dynamic Metric Badges */}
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
              selectedAssetIds.length > 0
                ? 'bg-[#181922] border-[#4b5066] text-white shadow-sm'
                : 'bg-[#14151a] border-[#242733] text-[#757988]'
            }`}
          >
            <span className="text-white text-[12px] sm:text-[13px] font-bold tracking-tight">
              {selectedAssetIds.length}
            </span>
            <span className="text-[#686c78] text-[10.5px] sm:text-[11px]">Selected</span>
          </div>

          {/* Real-time Query / pgvector Engine Metric */}
          <div className="flex items-center gap-2 px-3 py-1.5 sm:px-3.5 sm:py-2 rounded-xl bg-[#14151a] border border-[#242733] shadow-xs hover:border-[#333748] transition-all">
            <Zap className={`w-3.5 h-3.5 sm:w-4 sm:h-4 ${isSearchActive ? 'text-[#FF5500]' : 'text-emerald-400'}`} />
            <span className="text-white text-[12px] sm:text-[13px] font-bold tracking-tight">
              {isSearchActive ? `${queryTimeMs} ms` : 'Active'}
            </span>
            <span className="text-[#686c78] text-[10.5px] sm:text-[11px]">
              {isSearchActive ? 'Query time' : 'pgvector'}
            </span>
          </div>
        </div>
      </div>

      {/* Desktop Search Sticky Container */}
      <div className="hidden md:block sticky top-0 z-20 bg-[#0b0c0e]/95 backdrop-blur-md pt-1 pb-2 -mx-3 px-3 sm:-mx-6 sm:px-6 border-b border-[#181920]/80">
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
                  onClick={() => setSearchQuery('')}
                  className="p-1 text-[#727685] hover:text-white rounded-md hover:bg-[#1f2027] transition-colors cursor-pointer"
                  title="Clear search"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}

              <button
                type="button"
                className="p-1 text-[#727685] hover:text-white rounded-md hover:bg-[#1f2027] transition-colors cursor-pointer"
                title="Visual search"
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
                  onClick={() => removeFilterChip(chip.label)}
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
                <div className="absolute left-0 mt-1.5 w-44 bg-[#14151b] border border-[#282a36] rounded-xl shadow-2xl py-1.5 z-40 text-xs">
                  <div className="px-3 py-1 text-[10px] uppercase font-semibold text-[#666a78] tracking-wider">
                    Quick Filter
                  </div>
                  {['Footwear', 'Apparel', 'Accessories', 'Portraits', 'Architecture', 'Landscape', 'Studio'].map(item => (
                    <button
                      key={item}
                      onClick={() => {
                        if (item === 'Landscape') setFilter('orientation', 'landscape');
                        else if (item === 'Studio') setFilter('tags', ['studio']);
                        else setFilter('category', item);
                        setIsAddFilterOpen(false);
                      }}
                      className="w-full text-left px-3 py-1.5 text-[#d0d3dc] hover:bg-[#1f212a] hover:text-white cursor-pointer"
                    >
                      {item}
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
                <span className="text-[#727685]">Sort:</span>
                <span className="capitalize">{sortBy}</span>
                <ChevronDown className="w-3 h-3 text-[#727685]" />
              </button>

              {isSortOpen && (
                <div className="absolute right-0 mt-1 w-36 bg-[#14151b] border border-[#262833] rounded-lg shadow-xl py-1 z-30">
                  {(['relevance', 'newest', 'oldest', 'resolution'] as const).map(option => (
                    <button
                      key={option}
                      onClick={() => {
                        setSortBy(option);
                        setIsSortOpen(false);
                      }}
                      className={`w-full text-left px-3 py-1.5 capitalize hover:bg-[#1f212a] cursor-pointer ${
                        sortBy === option ? 'text-white font-medium bg-[#1a1b22]' : 'text-[#8e929e]'
                      }`}
                    >
                      {option}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Layout Toggle (Grid / List) */}
            <div className="flex items-center border border-[#22242d] rounded-lg p-0.5 bg-[#121317]">
              <button
                onClick={() => setViewMode('grid')}
                className={`p-1 rounded-md transition-colors cursor-pointer ${
                  viewMode === 'grid' ? 'bg-[#22242e] text-white' : 'text-[#707482] hover:text-white'
                }`}
                title="Grid view"
              >
                <LayoutGrid className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => setViewMode('list')}
                className={`p-1 rounded-md transition-colors cursor-pointer ${
                  viewMode === 'list' ? 'bg-[#22242e] text-white' : 'text-[#707482] hover:text-white'
                }`}
                title="List view"
              >
                <List className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>

        {/* Selected Batch Actions Bar (when assets are checked) */}
        {selectedAssetIds.length > 0 && (
          <div className="flex flex-wrap items-center justify-between gap-3 p-2 sm:p-2.5 rounded-xl bg-[#14151d] border border-[#272a39] shadow-lg animate-fade-in text-xs">
            <div className="flex items-center gap-2">
              <span className="font-semibold text-white px-2 py-0.5 bg-[#252837] rounded-md text-[11px]">
                {selectedAssetIds.length} selected
              </span>
              <button
                onClick={clearSelection}
                className="text-[#8a8e9d] hover:text-white text-[11px] underline cursor-pointer"
              >
                Deselect all
              </button>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={downloadSelectedZip}
                className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white text-black font-medium text-[11.5px] hover:bg-neutral-200 cursor-pointer shadow-xs"
                title="Download selected assets as ZIP"
              >
                <Download className="w-3 h-3" />
                <span>Download ZIP</span>
              </button>

              <div className="relative">
                <button
                  onClick={() => setIsCollectionMenuOpen(!isCollectionMenuOpen)}
                  className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#1d1f28] border border-[#303344] text-[#cfd2de] hover:text-white text-[11.5px] cursor-pointer"
                >
                  <FolderPlus className="w-3 h-3" />
                  <span>Add to Collection</span>
                  <ChevronDown className="w-3 h-3" />
                </button>

                {isCollectionMenuOpen && (
                  <div className="absolute right-0 mt-1 w-48 bg-[#181921] border border-[#2b2d3b] rounded-lg shadow-xl py-1 z-30">
                    {collections.map(col => (
                      <button
                        key={col.id}
                        onClick={() => {
                          addSelectedToCollection(col.id);
                          setIsCollectionMenuOpen(false);
                        }}
                        className="w-full text-left px-3 py-1.5 text-xs text-[#b0b3bf] hover:text-white hover:bg-[#222430]"
                      >
                        {col.name} ({col.assetIds?.length || 0})
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <div className="relative">
                <button
                  onClick={() => setIsMoreMenuOpen(!isMoreMenuOpen)}
                  className="p-1 rounded-lg bg-[#1d1f28] border border-[#303344] text-[#cfd2de] hover:text-white cursor-pointer"
                  title="More actions"
                >
                  <MoreHorizontal className="w-3.5 h-3.5" />
                </button>

                {isMoreMenuOpen && (
                  <div className="absolute right-0 mt-1 w-44 bg-[#181921] border border-[#2b2d3b] rounded-lg shadow-xl py-1 z-30">
                    <button
                      onClick={() => {
                        exportSelectedCSV();
                        setIsMoreMenuOpen(false);
                      }}
                      className="w-full flex items-center gap-2 px-3 py-1.5 text-xs text-[#b0b3bf] hover:text-white hover:bg-[#222430]"
                    >
                      <Download className="w-3 h-3" />
                      <span>Export CSV</span>
                    </button>
                    <button
                      onClick={() => {
                        copySelectedIdentifiers();
                        setIsMoreMenuOpen(false);
                      }}
                      className="w-full flex items-center gap-2 px-3 py-1.5 text-xs text-[#b0b3bf] hover:text-white hover:bg-[#222430]"
                    >
                      <LinkIcon className="w-3 h-3" />
                      <span>Copy Asset IDs</span>
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
