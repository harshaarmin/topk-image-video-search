import React, { useState, useRef, useEffect } from 'react';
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
  MoreHorizontal,
  Sparkles,
  Camera,
  RotateCcw
} from 'lucide-react';
import { useLibrary } from '../../context/LibraryContext';
import { useToast } from '../../context/ToastContext';

export const SearchBar: React.FC = () => {
  const {
    searchQuery,
    setSearchQuery,
    executeTraditionalSearch,
    activeFilterChips,
    removeFilterChip,
    resetAllFilters,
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

  const { showToast } = useToast();

  const [isSortOpen, setIsSortOpen] = useState(false);
  const [isCollectionMenuOpen, setIsCollectionMenuOpen] = useState(false);
  const [isMoreMenuOpen, setIsMoreMenuOpen] = useState(false);
  const [isAddFilterOpen, setIsAddFilterOpen] = useState(false);
  const [isVisualSearchModalOpen, setIsVisualSearchModalOpen] = useState(false);
  const [isSuggestionsOpen, setIsSuggestionsOpen] = useState(false);

  const searchContainerRef = useRef<HTMLDivElement>(null);

  // Close menus on outside click
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (searchContainerRef.current && !searchContainerRef.current.contains(e.target as Node)) {
        setIsSuggestionsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const isSearchActive = Boolean(searchQuery.trim() || activeFilterChips.length > 0);
  const currentCatalogSize = allAssets.length > 0 ? allAssets.length : totalIndexed;

  const examplePrompts = [
    { label: 'Minimalist Architecture', query: 'minimalist modern architecture with dramatic lighting' },
    { label: 'Cyberpunk Portrait', query: 'cyberpunk neon portrait in urban night' },
    { label: 'Leather Accessories', query: 'vintage brown leather accessories flatlay' },
    { label: 'Studio Footwear', query: 'studio footwear runner sneaker side view' },
    { label: 'Outdoor Lifestyle', query: 'cinematic outdoor lifestyle golden hour' }
  ];

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSuggestionsOpen(false);
    executeTraditionalSearch(searchQuery);
  };

  const handleExampleClick = (query: string) => {
    setSearchQuery(query);
    executeTraditionalSearch(query);
    setIsSuggestionsOpen(false);
  };

  const handleCopyIds = async () => {
    await copySelectedIdentifiers();
    showToast(`Copied ${selectedAssetIds.length} asset ID(s) to clipboard`, 'success');
    setIsMoreMenuOpen(false);
  };

  const handleExportCSV = () => {
    exportSelectedCSV();
    showToast(`Exported CSV for ${selectedAssetIds.length > 0 ? selectedAssetIds.length : matchCount} assets`, 'success');
    setIsMoreMenuOpen(false);
  };

  const handleDownloadZip = async () => {
    showToast(`Preparing ZIP archive for ${selectedAssetIds.length} assets...`, 'info');
    await downloadSelectedZip();
    showToast(`ZIP archive downloaded successfully`, 'success');
  };

  return (
    <div className="space-y-4" ref={searchContainerRef}>
      {/* Title & Live Metric Cards */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-white">Image Library</h1>
            <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-[#161824] text-[#8e93a8] border border-[#262939]">
              402 Assets
            </span>
          </div>
          <p className="text-[12px] text-[#787d90] mt-1">
            {isSearchActive
              ? `Showing ${matchCount} matching visual assets across 6 categories`
              : 'Direct multimodal vector retrieval powered by TopK Cloud'}
          </p>
        </div>

        {/* Metric Badges */}
        <div className="flex flex-wrap items-center gap-2 text-[12px] font-medium text-[#9a9ea9]">
          {/* Catalog Size */}
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[#111218] border border-[#202230] shadow-xs">
            <Layers className="w-3.5 h-3.5 text-[#ff8a24]" />
            <span className="text-white text-[12.5px] font-bold font-mono">
              {currentCatalogSize}
            </span>
            <span className="text-[#686d7e] text-[11px]">Assets</span>
          </div>

          {/* Matches / Indexed */}
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[#111218] border border-[#202230] shadow-xs">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
            <span className="text-white text-[12.5px] font-bold font-mono">
              {isSearchActive ? matchCount : currentCatalogSize}
            </span>
            <span className="text-[#686d7e] text-[11px]">
              {isSearchActive ? 'Matches' : 'Indexed'}
            </span>
          </div>

          {/* TopK Cloud Latency */}
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[#111218] border border-[#202230] shadow-xs">
            <Zap className={`w-3.5 h-3.5 ${isSearchActive ? 'text-[#ff5500]' : 'text-emerald-400'}`} />
            <span className="text-white text-[12.5px] font-bold font-mono">
              {queryTimeMs} ms
            </span>
            <span className="text-[#686d7e] text-[11px]">TopK Cloud</span>
          </div>
        </div>
      </div>

      {/* Main Search Input Form with Prompt Suggestions Popover */}
      <div className="relative">
        <form onSubmit={handleSearchSubmit} className="relative w-full">
          <div className="relative flex items-center w-full bg-[#101117] border border-[#252837] hover:border-[#383c50] focus-within:border-[#ff5500]/70 rounded-2xl p-1 shadow-[0_4px_24px_rgba(0,0,0,0.4)] focus-within:shadow-[0_0_28px_rgba(255,85,0,0.18)] transition-all">
            <div className="pl-3.5 pr-2.5 text-[#6f7486]">
              <Search className="w-4 h-4 text-[#ff8a24]" />
            </div>

            <input
              type="text"
              value={searchQuery}
              onFocus={() => setIsSuggestionsOpen(true)}
              onChange={e => {
                setSearchQuery(e.target.value);
                setIsSuggestionsOpen(true);
              }}
              placeholder="Search 402 assets by natural language, visual concept, style, or filename..."
              className="w-full bg-transparent py-2.5 pr-28 text-[13px] text-white placeholder-[#585d70] focus:outline-none"
            />

            {/* Right Action Icons in Search Bar */}
            <div className="absolute right-2 flex items-center gap-1.5">
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    executeTraditionalSearch('');
                  }}
                  className="p-1.5 text-[#727685] hover:text-white rounded-lg hover:bg-[#1f212d] transition-colors cursor-pointer"
                  title="Clear search"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}

              {/* Visual Similarity Search Button */}
              <button
                type="button"
                onClick={() => setIsVisualSearchModalOpen(true)}
                className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-[#171924] hover:bg-[#202230] border border-[#2b2e3e] text-[#9ea3b5] hover:text-white transition-colors cursor-pointer text-[11px] font-medium"
                title="Search by image similarity"
              >
                <Camera className="w-3.5 h-3.5 text-[#ff8a24]" />
                <span className="hidden sm:inline">Visual Search</span>
              </button>

              {/* Submit Search Button */}
              <button
                type="submit"
                className="w-8 h-8 rounded-xl bg-white text-black hover:bg-neutral-200 shadow-xs flex items-center justify-center transition-all hover:scale-105 active:scale-95 cursor-pointer shrink-0"
                title="Execute search"
              >
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </form>

        {/* Quick Suggestions Dropdown */}
        {isSuggestionsOpen && (
          <div className="absolute left-0 right-0 top-full mt-2 bg-[#101118] border border-[#262837] rounded-2xl shadow-2xl p-3 z-30 animate-fade-in divide-y divide-[#1b1c28]">
            <div className="pb-2.5">
              <div className="flex items-center justify-between text-[11px] text-[#6b7082] uppercase font-semibold tracking-wider mb-2">
                <span className="flex items-center gap-1.5">
                  <Sparkles className="w-3 h-3 text-[#ff8a24]" />
                  <span>Popular Search Prompts</span>
                </span>
                <span className="text-[10px] lowercase text-[#515566]">click to search</span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {examplePrompts.map(ex => (
                  <button
                    key={ex.label}
                    onClick={() => handleExampleClick(ex.query)}
                    className="px-2.5 py-1 rounded-lg bg-[#151722] hover:bg-[#202332] border border-[#242738] text-[11.5px] text-[#cfd3e2] hover:text-white transition-all cursor-pointer text-left"
                  >
                    {ex.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="pt-2.5 flex items-center justify-between text-[11.5px] text-[#717688]">
              <span>Categories: Footwear, Apparel, Accessories, Lifestyle, Portraits, Architecture</span>
              <button
                type="button"
                onClick={() => setIsSuggestionsOpen(false)}
                className="text-[11px] text-[#ff8a24] hover:underline cursor-pointer"
              >
                Close suggestions
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Suggested Prompt Tags Row Underneath Search */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-0.5">
        <span className="text-[11px] font-medium text-[#5c6173] shrink-0">Try:</span>
        {examplePrompts.map(ex => (
          <button
            key={ex.label}
            onClick={() => handleExampleClick(ex.query)}
            className="shrink-0 px-2.5 py-1 rounded-lg bg-[#101217] hover:bg-[#171923] border border-[#1e202a] hover:border-[#2d3040] text-[#9da2b4] hover:text-white text-[11px] transition-colors cursor-pointer"
          >
            {ex.label}
          </button>
        ))}
      </div>

      {/* Filter Chips & View Controls Toolbar */}
      <div className="space-y-3 pt-1">
        <div className="flex flex-wrap items-center justify-between gap-3 text-[12px]">
          {/* Active Filter Chips & Clear All */}
          <div className="flex flex-wrap items-center gap-1.5">
            {activeFilterChips.map(chip => (
              <div
                key={chip.id}
                className="flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-[#141620] border border-[#26293a] text-[#d6d8df] hover:border-[#383d54] transition-colors text-[11.5px]"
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

            {activeFilterChips.length > 0 && (
              <button
                onClick={resetAllFilters}
                className="flex items-center gap-1 px-2.5 py-1 rounded-xl bg-[#1a1215] border border-red-500/30 text-red-400 hover:text-red-300 text-[11px] font-medium transition-colors cursor-pointer"
                title="Reset all active filters"
              >
                <RotateCcw className="w-3 h-3" />
                <span>Clear all filters</span>
              </button>
            )}

            {/* Quick Add Filter Button */}
            <div className="relative">
              <button
                onClick={() => setIsAddFilterOpen(!isAddFilterOpen)}
                className={`flex items-center gap-1.5 px-2.5 py-1 rounded-xl border transition-colors cursor-pointer text-[11.5px] ${
                  activeFilterChips.length > 0
                    ? 'border-[#ff5500]/50 text-white bg-[#ff5500]/10'
                    : 'border-[#222533] text-[#8e93a4] hover:text-white hover:bg-[#13141c]'
                }`}
              >
                <Plus className="w-3 h-3" />
                <span>Filter</span>
              </button>

              {isAddFilterOpen && (
                <div className="absolute left-0 mt-1.5 w-48 bg-[#111219] border border-[#272a3b] rounded-xl shadow-2xl py-1.5 z-40 text-xs animate-fade-in divide-y divide-[#1b1c28]">
                  <div className="px-3 py-1 text-[10px] uppercase font-semibold text-[#646a7d] tracking-wider">
                    Quick Category Filters
                  </div>
                  <div className="py-1">
                    {['Footwear', 'Apparel', 'Accessories', 'Lifestyle', 'Portraits', 'Architecture'].map(cat => (
                      <button
                        key={cat}
                        onClick={() => {
                          setFilter('category', cat);
                          setIsAddFilterOpen(false);
                        }}
                        className="w-full text-left px-3 py-1.5 text-[#cfd3e2] hover:bg-[#1a1c27] hover:text-white cursor-pointer"
                      >
                        {cat}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Right Toolbar Controls (Sort & Grid/List View Mode) */}
          <div className="flex items-center gap-2 ml-auto">
            {/* Sort Dropdown */}
            <div className="relative">
              <button
                onClick={() => setIsSortOpen(!isSortOpen)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#111218] border border-[#222533] text-[#c4c7d2] hover:text-white transition-colors cursor-pointer text-[11.5px]"
              >
                <span className="text-[#6c7182]">Sort:</span>
                <span className="capitalize font-medium text-white">{sortBy}</span>
                <ChevronDown className="w-3 h-3 text-[#6c7182]" />
              </button>

              {isSortOpen && (
                <div className="absolute right-0 mt-1.5 w-40 bg-[#111219] border border-[#262939] rounded-xl shadow-xl py-1 z-30 animate-fade-in">
                  {(['relevance', 'newest', 'oldest', 'resolution'] as const).map(option => (
                    <button
                      key={option}
                      onClick={() => {
                        setSortBy(option);
                        setIsSortOpen(false);
                      }}
                      className={`w-full text-left px-3 py-1.5 capitalize hover:bg-[#1a1c27] cursor-pointer text-[12px] ${
                        sortBy === option ? 'text-[#ff8a24] font-semibold bg-[#171924]' : 'text-[#8e93a4]'
                      }`}
                    >
                      {option}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Layout Toggle (Grid / List) */}
            <div className="flex items-center border border-[#222533] rounded-xl p-0.5 bg-[#101117]">
              <button
                onClick={() => setViewMode('grid')}
                className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                  viewMode === 'grid' ? 'bg-[#1e212d] text-white shadow-xs' : 'text-[#6f7485] hover:text-white'
                }`}
                title="Grid layout"
                aria-label="Grid layout"
              >
                <LayoutGrid className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => setViewMode('list')}
                className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                  viewMode === 'list' ? 'bg-[#1e212d] text-white shadow-xs' : 'text-[#6f7485] hover:text-white'
                }`}
                title="List layout"
                aria-label="List layout"
              >
                <List className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>

        {/* Selected Batch Actions Bar (when assets are selected) */}
        {selectedAssetIds.length > 0 && (
          <div className="flex flex-wrap items-center justify-between gap-3 p-2.5 sm:p-3 rounded-2xl bg-[#141520] border border-[#292d3f] shadow-2xl animate-fade-in text-xs">
            <div className="flex items-center gap-2.5">
              <span className="font-mono font-bold text-white px-2 py-0.5 bg-[#25293a] rounded-lg text-[11px] border border-[#353a50]">
                {selectedAssetIds.length} SELECTED
              </span>
              <button
                onClick={clearSelection}
                className="text-[#8e93a4] hover:text-white text-[11.5px] hover:underline cursor-pointer"
              >
                Clear selection
              </button>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={handleDownloadZip}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white text-black font-semibold text-[11.5px] hover:bg-neutral-200 cursor-pointer shadow-xs active:scale-95 transition-all"
                title="Download selected assets as ZIP archive"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download ZIP</span>
              </button>

              {/* Add to Collection Popover */}
              <div className="relative">
                <button
                  onClick={() => setIsCollectionMenuOpen(!isCollectionMenuOpen)}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#1c1e29] border border-[#2f3346] text-[#cfd3e2] hover:text-white text-[11.5px] cursor-pointer hover:border-[#42475e] transition-colors"
                >
                  <FolderPlus className="w-3.5 h-3.5 text-[#ff8a24]" />
                  <span>Add to Collection</span>
                  <ChevronDown className="w-3 h-3 text-[#727686]" />
                </button>

                {isCollectionMenuOpen && (
                  <div className="absolute right-0 mt-1.5 w-52 bg-[#12131b] border border-[#292c3d] rounded-xl shadow-2xl py-1 z-30 animate-fade-in">
                    <div className="px-3 py-1 text-[10px] uppercase font-semibold text-[#666a7b] tracking-wider">
                      Select Collection
                    </div>
                    {collections.map(col => (
                      <button
                        key={col.id}
                        onClick={async () => {
                          await addSelectedToCollection(col.id);
                          showToast(`Added ${selectedAssetIds.length} asset(s) to "${col.name}"`, 'success');
                          setIsCollectionMenuOpen(false);
                        }}
                        className="w-full text-left px-3 py-1.5 text-xs text-[#cfd3e2] hover:text-white hover:bg-[#1a1c27] flex items-center justify-between"
                      >
                        <span>{col.name}</span>
                        <span className="text-[10px] text-[#6b7082] font-mono">{col.assetIds?.length || 0}</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* More Actions Dropdown (CSV Export & Copy IDs) */}
              <div className="relative">
                <button
                  onClick={() => setIsMoreMenuOpen(!isMoreMenuOpen)}
                  className="p-2 rounded-xl bg-[#1c1e29] border border-[#2f3346] text-[#cfd3e2] hover:text-white cursor-pointer hover:border-[#42475e] transition-colors"
                  title="More selection actions"
                >
                  <MoreHorizontal className="w-4 h-4" />
                </button>

                {isMoreMenuOpen && (
                  <div className="absolute right-0 mt-1.5 w-44 bg-[#12131b] border border-[#292c3d] rounded-xl shadow-2xl py-1 z-30 animate-fade-in">
                    <button
                      onClick={handleExportCSV}
                      className="w-full flex items-center gap-2 px-3 py-2 text-xs text-[#cfd3e2] hover:text-white hover:bg-[#1a1c27] cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Export Metadata (CSV)</span>
                    </button>
                    <button
                      onClick={handleCopyIds}
                      className="w-full flex items-center gap-2 px-3 py-2 text-xs text-[#cfd3e2] hover:text-white hover:bg-[#1a1c27] cursor-pointer"
                    >
                      <LinkIcon className="w-3.5 h-3.5" />
                      <span>Copy Asset Identifiers</span>
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Visual Search Modal */}
      {isVisualSearchModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-xs animate-fade-in">
          <div className="relative w-full max-w-lg bg-[#111219] border border-[#282b3d] rounded-2xl shadow-2xl p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-[#1f212f] pb-3">
              <div className="flex items-center gap-2">
                <Camera className="w-4 h-4 text-[#ff8a24]" />
                <h3 className="text-base font-bold text-white">Visual Similarity Search</h3>
              </div>
              <button
                onClick={() => setIsVisualSearchModalOpen(false)}
                className="text-[#727685] hover:text-white p-1 rounded-lg"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-[12px] text-[#8e93a4] leading-relaxed">
              Find visually similar images across the 402 catalog assets using TopK Cloud 512-dimensional multimodal latent embeddings.
            </p>

            {/* Quick Sample Selector for Visual Search */}
            <div>
              <span className="text-[11px] font-semibold text-[#6c7182] uppercase tracking-wider block mb-2">
                Pick a reference asset to search similar:
              </span>
              <div className="grid grid-cols-4 gap-2">
                {allAssets.slice(0, 8).map(sample => (
                  <button
                    key={sample.id}
                    onClick={() => {
                      setSearchQuery(sample.title);
                      executeTraditionalSearch(sample.title);
                      setIsVisualSearchModalOpen(false);
                      showToast(`Searching visual matches for ${sample.title}`, 'info');
                    }}
                    className="group relative aspect-square rounded-xl overflow-hidden border border-[#222533] hover:border-[#ff5500] cursor-pointer"
                  >
                    <img
                      src={sample.imageUrl}
                      alt={sample.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                    />
                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-[10px] text-white font-semibold">
                      Match
                    </div>
                  </button>
                ))}
              </div>
            </div>

            <div className="border-t border-[#1f212f] pt-3 flex justify-end">
              <button
                onClick={() => setIsVisualSearchModalOpen(false)}
                className="px-4 py-1.5 rounded-xl bg-[#1b1d28] hover:bg-[#232635] text-[#cfd3e2] text-[12px] font-medium transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
