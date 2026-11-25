import React, { useState, useRef, useEffect } from 'react';
import { X, Plus, Camera, RotateCcw } from '../ui/icons';
import { useLibrary } from '../../context/LibraryContext';
import { useToast } from '../../context/ToastContext';
import { MediaWorkspaceToolbar } from '../shared/MediaWorkspaceToolbar';

const IMAGE_SORT_OPTIONS = [
  { label: 'Relevance', value: 'relevance' },
  { label: 'Newest', value: 'newest' },
  { label: 'Oldest', value: 'oldest' },
  { label: 'Resolution', value: 'resolution' }
];

const QUICK_CATEGORIES = [
  'Footwear',
  'Apparel',
  'Accessories',
  'Lifestyle',
  'Portraits',
  'Architecture'
];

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
    viewMode,
    setViewMode,
    sortBy,
    setSortBy,
    allAssets
  } = useLibrary();

  const { showToast } = useToast();
  const [isAddFilterOpen, setIsAddFilterOpen] = useState(false);
  const [isVisualSearchModalOpen, setIsVisualSearchModalOpen] = useState(false);

  const searchContainerRef = useRef<HTMLDivElement>(null);
  const filterMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (filterMenuRef.current && !filterMenuRef.current.contains(e.target as Node)) {
        setIsAddFilterOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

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
      className="compact-btn flex items-center gap-1.5 px-2.5 h-[34px] min-h-[34px] max-h-[34px] rounded-lg bg-[#171924] hover:bg-[#202230] border border-[#2b2e3e] text-[#9ea3b5] hover:text-white transition-colors cursor-pointer text-[11px] font-medium"
      title="Search by image similarity"
    >
      <Camera className="w-3.5 h-3.5 text-[#ff8a24]" />
      <span className="hidden sm:inline">Visual Search</span>
    </button>
  );

  const filterChipsSlot = (
    <>
      {activeFilterChips.map(chip => (
        <div
          key={chip.id}
          className="h-[36px] min-h-[36px] max-h-[36px] flex items-center gap-1.5 px-3 rounded-xl bg-[#141620] border border-[#26293a] text-[#d6d8df] hover:border-[#383d54] transition-colors text-[12px] whitespace-nowrap"
        >
          <span>{chip.label}</span>
          <button
            type="button"
            onClick={() => removeFilterChip(chip.label)}
            className="compact-btn w-6 h-6 flex items-center justify-center rounded-md text-[#6c707d] hover:text-white hover:bg-[#1f2230] transition-colors cursor-pointer shrink-0"
            title={`Remove ${chip.label}`}
          >
            <X className="w-3 h-3" />
          </button>
        </div>
      ))}

      {activeFilterChips.length > 0 && (
        <button
          type="button"
          onClick={resetAllFilters}
          className="compact-btn h-[36px] min-h-[36px] max-h-[36px] flex items-center gap-1.5 px-3 rounded-xl bg-[#1a1215] border border-red-500/30 text-red-400 hover:text-red-300 text-[12px] font-medium transition-colors cursor-pointer whitespace-nowrap"
          title="Reset all active filters"
        >
          <RotateCcw className="w-3 h-3" />
          <span>Clear all filters</span>
        </button>
      )}

      <div className="relative" ref={filterMenuRef}>
        <button
          type="button"
          onClick={() => setIsAddFilterOpen(prev => !prev)}
          className={`compact-btn h-[36px] min-h-[36px] max-h-[36px] flex items-center gap-1.5 px-3 rounded-xl border transition-colors cursor-pointer text-[12px] whitespace-nowrap ${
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
              {QUICK_CATEGORIES.map(cat => (
                <button
                  type="button"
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
    </>
  );

  const visualSearchModal = isVisualSearchModalOpen ? (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-xs animate-fade-in">
      <div className="relative w-full max-w-lg bg-[#111219] border border-[#282b3d] rounded-2xl shadow-2xl p-5 space-y-4">
        <div className="flex items-center justify-between border-b border-[#1f212f] pb-3">
          <div className="flex items-center gap-2">
            <Camera className="w-4 h-4 text-[#ff8a24]" />
            <h3 className="text-base font-bold text-white">Visual Similarity Search</h3>
          </div>
          <button
            type="button"
            onClick={() => setIsVisualSearchModalOpen(false)}
            className="text-[#727685] hover:text-white p-1 rounded-lg"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <p className="text-[12px] text-[#8e93a4] leading-relaxed">
          Find visually similar images across the {currentCatalogSize} catalog assets using TopK Cloud 512-dimensional multimodal latent embeddings.
        </p>

        <div>
          <span className="text-[11px] font-semibold text-[#6c7182] uppercase tracking-wider block mb-2">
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
            type="button"
            onClick={() => setIsVisualSearchModalOpen(false)}
            className="px-4 py-1.5 rounded-xl bg-[#1b1d28] hover:bg-[#232635] text-[#cfd3e2] text-[12px] font-medium transition-colors"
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
      searchInputPaddingClass="pr-36"
      containerRef={searchContainerRef}
      leftToolbarSlot={filterChipsSlot}
      sortOptions={IMAGE_SORT_OPTIONS}
      sortBy={sortBy}
      onSortChange={val => setSortBy(val as typeof sortBy)}
      viewMode={viewMode}
      onViewModeChange={setViewMode}
      modalSlot={visualSearchModal}
    />
  );
};
