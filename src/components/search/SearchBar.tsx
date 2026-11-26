import React, { useState, useRef } from 'react';
import { X, Camera, RotateCcw } from '../ui/icons';
import { useLibrary } from '../../context/LibraryContext';
import { useToast } from '../../context/ToastContext';
import { useTheme } from '../../context/ThemeContext';
import { MediaWorkspaceToolbar } from '../shared/MediaWorkspaceToolbar';

const IMAGE_SORT_OPTIONS = [
  { label: 'Relevance', value: 'relevance' },
  { label: 'Newest', value: 'newest' },
  { label: 'Oldest', value: 'oldest' },
  { label: 'Resolution', value: 'resolution' }
];

export const SearchBar: React.FC = () => {
  const {
    searchQuery,
    setSearchQuery,
    executeTraditionalSearch,
    activeFilterChips,
    removeFilterChip,
    resetAllFilters,
    matchCount,
    totalIndexed,
    queryTimeMs,
    viewMode,
    setViewMode,
    sortBy,
    setSortBy,
    allAssets,
    setIsMobileFilterOpen
  } = useLibrary();

  const { showToast } = useToast();
  const { theme } = useTheme();
  const isLight = theme === 'light';
  const [isVisualSearchModalOpen, setIsVisualSearchModalOpen] = useState(false);

  const searchContainerRef = useRef<HTMLDivElement>(null);

  const isSearchActive = Boolean(searchQuery.trim() || activeFilterChips.length > 0);
  const currentCatalogSize = allAssets.length > 0 ? allAssets.length : totalIndexed;

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    executeTraditionalSearch(searchQuery);
  };

  const visualSearchButton = (
    <button
      type="button"
      onClick={() => setIsVisualSearchModalOpen(true)}
      className={`compact-btn h-[44px] w-[44px] min-h-[44px] min-w-[44px] max-h-[44px] max-w-[44px] p-0 rounded-xl border flex items-center justify-center transition-all active:scale-95 cursor-pointer shrink-0 ${
        isLight
          ? 'bg-white hover:bg-[#f5f3ef] border-[#e2e4ea] text-[#525866] hover:text-[#121316] shadow-xs'
          : 'bg-[#111218] hover:bg-[#181a24] border-[#222533] hover:border-[#383c50] text-[#717688] hover:text-white'
      }`}
      title="Search by image similarity"
      aria-label="Search by image similarity"
    >
      <Camera className="w-4 h-4 text-[#ff5500]" />
    </button>
  );

  const filterChipsSlot = (
    <div className="hidden md:flex flex-wrap items-center gap-1.5">
      {activeFilterChips.map(chip => (
        <div
          key={chip.id}
          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-medium shadow-xs whitespace-nowrap shrink-0 ${
            isLight
              ? 'bg-white border-[#e2e4ea] text-[#121316]'
              : 'bg-[#1e212d] border-[#383d52] text-white'
          }`}
        >
          <span className="text-[#717688]">Filter:</span>
          <span className={`font-semibold ${isLight ? 'text-[#ff5500]' : 'text-white'}`}>{chip.label}</span>
          <button
            type="button"
            onClick={() => removeFilterChip(chip.label)}
            className="text-[#717688] hover:text-[#ff5500] transition-colors cursor-pointer ml-0.5 inline-flex items-center justify-center"
            title={`Remove ${chip.label}`}
          >
            <X className="w-3 h-3 stroke-[1.75]" />
          </button>
        </div>
      ))}

      {activeFilterChips.length > 0 && (
        <button
          type="button"
          onClick={resetAllFilters}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-red-500/10 border border-red-500/30 text-red-500 hover:text-red-400 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0"
          title="Reset all active filters"
        >
          <RotateCcw className="w-3 h-3 stroke-[1.75]" />
          <span>Clear all filters</span>
        </button>
      )}
    </div>
  );

  const visualSearchModal = isVisualSearchModalOpen ? (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-xs animate-fade-in">
      <div className={`relative w-full max-w-lg border rounded-2xl shadow-2xl p-5 space-y-4 ${
        isLight ? 'bg-white border-[#e2e4ea] text-[#121316]' : 'bg-[#111219] border-[#282b3d] text-white'
      }`}>
        <div className={`flex items-center justify-between border-b pb-3 ${
          isLight ? 'border-[#e8e5df]' : 'border-[#1f212f]'
        }`}>
          <div className="flex items-center gap-2">
            <Camera className="w-4 h-4 text-[#ff5500]" />
            <h3 className={`text-base font-bold ${isLight ? 'text-[#121316]' : 'text-white'}`}>Visual Similarity Search</h3>
          </div>
          <button
            type="button"
            onClick={() => setIsVisualSearchModalOpen(false)}
            className={`p-1 rounded-lg ${isLight ? 'text-[#525866] hover:text-[#121316]' : 'text-[#717688] hover:text-white'}`}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <p className={`text-[12px] leading-relaxed ${isLight ? 'text-[#525866]' : 'text-[#717688]'}`}>
          Find visually similar images across the {currentCatalogSize} catalog assets using TopK Cloud 512-dimensional multimodal latent embeddings.
        </p>

        <div>
          <span className="text-[11px] font-semibold text-[#717688] uppercase tracking-wider block mb-2">
            Pick a reference asset to search similar:
          </span>
          <div className="grid grid-cols-4 gap-2">
            {allAssets.slice(0, 8).map(sample => (
              <button
                type="button"
                key={sample.id}
                onClick={() => {
                  setSearchQuery(sample.title);
                  executeTraditionalSearch(sample.title);
                  setIsVisualSearchModalOpen(false);
                  showToast(`Searching visual matches for ${sample.title}`, 'info');
                }}
                className={`group relative aspect-square rounded-xl overflow-hidden border cursor-pointer ${
                  isLight ? 'border-[#e2e4ea] hover:border-[#ff5500]' : 'border-[#222533] hover:border-[#ff5500]'
                }`}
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

        <div className={`border-t pt-3 flex justify-end ${isLight ? 'border-[#e8e5df]' : 'border-[#1f212f]'}`}>
          <button
            type="button"
            onClick={() => setIsVisualSearchModalOpen(false)}
            className={`px-4 py-1.5 rounded-xl text-[12px] font-medium transition-colors cursor-pointer ${
              isLight
                ? 'bg-[#f4f2ee] hover:bg-[#eae7e0] text-[#525866] hover:text-[#121316]'
                : 'bg-[#1b1d28] hover:bg-[#232635] text-[#9ea3b8]'
            }`}
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  ) : null;

  return (
    <MediaWorkspaceToolbar
      eyebrow="Asset intelligence"
      title="Image Library"
      subtitle={
        isSearchActive
          ? `Showing ${matchCount} matching visual assets across 6 categories`
          : 'Direct multimodal vector retrieval powered by TopK Cloud'
      }
      totalCount={currentCatalogSize}
      totalLabel="Assets"
      matchOrIndexedCount={isSearchActive ? matchCount : currentCatalogSize}
      isFilteredOrSearchActive={isSearchActive}
      queryTimeMs={queryTimeMs}
      searchQuery={searchQuery}
      onSearchQueryChange={setSearchQuery}
      onSearchSubmit={handleSearchSubmit}
      onClearSearch={() => {
        setSearchQuery('');
        executeTraditionalSearch('');
      }}
      searchPlaceholder="Search by filename..."
      searchRightAction={visualSearchButton}
      searchInputPaddingClass="pr-20 sm:pr-36"
      containerRef={searchContainerRef}
      leftToolbarSlot={filterChipsSlot}
      sortOptions={IMAGE_SORT_OPTIONS}
      sortBy={sortBy}
      onSortChange={val => setSortBy(val as typeof sortBy)}
      viewMode={viewMode}
      onViewModeChange={setViewMode}
      onOpenMobileFilters={() => setIsMobileFilterOpen(true)}
      mobileFilterCount={activeFilterChips.length}
      modalSlot={visualSearchModal}
    />
  );
};
