import React from 'react';
import { useLibrary } from '../../context/LibraryContext';
import { useToast } from '../../context/ToastContext';
import { AssetCard } from './AssetCard';
import { Eye, Download, Heart, Check, Sparkles, RotateCcw, Image as ImageIcon } from 'lucide-react';

export const ImageGrid: React.FC = () => {
  const {
    displayAssets,
    isLoading,
    viewMode,
    selectedAssetIds,
    toggleSelectAsset,
    setPreviewAsset,
    downloadSingleAsset,
    toggleFavourite,
    resetAllFilters,
    setSearchQuery,
    isAiSearchActive
  } = useLibrary();

  const { showToast } = useToast();

  // Loading Skeletons
  if (isLoading && displayAssets.length === 0) {
    return (
      <div className="grid grid-cols-[repeat(auto-fill,minmax(210px,1fr))] gap-3.5 pb-20">
        {Array.from({ length: 12 }).map((_, i) => (
          <div key={i} className="flex flex-col bg-[#111218] border border-[#1d1f2b] rounded-2xl overflow-hidden animate-pulse">
            <div className="aspect-square skeleton-shimmer" />
            <div className="p-3 space-y-2">
              <div className="h-3.5 bg-[#1e202c] rounded w-3/4" />
              <div className="h-2.5 bg-[#171924] rounded w-1/2" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  // Empty State with Actionable Guidance
  if (displayAssets.length === 0) {
    return (
      <div className="py-24 px-4 text-center flex flex-col items-center justify-center max-w-md mx-auto">
        <div className="w-14 h-14 rounded-2xl bg-[#14151e] border border-[#262838] flex items-center justify-center text-[#ff8a24] mb-4 shadow-xl">
          <ImageIcon className="w-7 h-7" />
        </div>
        <h3 className="text-base font-bold text-white mb-1.5">No matching visual assets found</h3>
        <p className="text-[12.5px] text-[#7d8294] leading-relaxed mb-6">
          We couldn't find any images matching your current search terms and filter criteria. Try adjusting your query or resetting filters.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-2.5">
          <button
            onClick={() => {
              resetAllFilters();
              setSearchQuery('');
            }}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white text-black hover:bg-neutral-200 font-semibold text-[12px] transition-colors cursor-pointer shadow-xs"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset All Filters</span>
          </button>
          <button
            onClick={() => setSearchQuery('minimalist architecture')}
            className="px-3.5 py-2 rounded-xl bg-[#14151e] border border-[#252837] hover:border-[#383c50] text-[#c2c5d3] text-[12px] transition-colors cursor-pointer"
          >
            Try "minimalist architecture"
          </button>
        </div>
      </div>
    );
  }

  // List View Mode
  if (viewMode === 'list') {
    return (
      <div className="bg-[#101116] border border-[#1d1f2a] rounded-2xl overflow-hidden text-[12.5px] mb-24 shadow-sm">
        {/* Table Header */}
        <div className="grid grid-cols-12 px-4 py-3 bg-[#0d0e13] border-b border-[#1b1c25] text-[11px] font-semibold text-[#6f7485] tracking-wider uppercase">
          <div className="col-span-1">Select</div>
          <div className="col-span-4">Asset Details</div>
          <div className="col-span-2">Category</div>
          <div className="col-span-2">Resolution</div>
          <div className="col-span-1">Relevance</div>
          <div className="col-span-2 text-right">Actions</div>
        </div>

        {/* Table Rows */}
        <div className="divide-y divide-[#171822]">
          {displayAssets.map(asset => {
            const isSelected = selectedAssetIds.includes(asset.id);
            return (
              <div
                key={asset.id}
                onClick={() => setPreviewAsset(asset)}
                className={`grid grid-cols-12 px-4 py-2.5 items-center hover:bg-[#141620] transition-colors cursor-pointer ${
                  isSelected ? 'bg-[#161824]' : ''
                }`}
              >
                <div
                  className="col-span-1"
                  onClick={e => {
                    e.stopPropagation();
                    toggleSelectAsset(asset.id);
                  }}
                >
                  <div
                    className={`w-4 h-4 rounded flex items-center justify-center transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-[#ff5500] text-white shadow-xs'
                        : 'border border-[#34384b] bg-transparent text-transparent hover:border-white'
                    }`}
                  >
                    <Check className="w-3 h-3 stroke-[3]" />
                  </div>
                </div>

                <div className="col-span-4 flex items-center gap-3 min-w-0 pr-3">
                  <img
                    src={asset.imageUrl}
                    alt={asset.title}
                    className="w-10 h-10 object-cover rounded-lg bg-black/40 shrink-0 border border-[#222432]"
                  />
                  <div className="truncate">
                    <p className="font-semibold text-white truncate text-[12.5px]">{asset.fileName}</p>
                    <p className="text-[10.5px] text-[#696d7d] truncate">{asset.title}</p>
                  </div>
                </div>

                <div className="col-span-2 text-[#9ea3b4] font-medium">{asset.category}</div>

                <div className="col-span-2 text-[#717686] font-mono text-[11.5px]">
                  {asset.resolution} · {asset.fileFormat.toUpperCase()}
                </div>

                <div className="col-span-1">
                  {isAiSearchActive && asset.relevanceScore !== undefined ? (
                    <span className="font-mono font-bold text-[#ff8a24] text-[12px]">
                      {asset.relevanceScore}%
                    </span>
                  ) : (
                    <span className="text-[#494c5a] text-xs">—</span>
                  )}
                </div>

                <div className="col-span-2 flex items-center justify-end gap-2 text-[#727686]">
                  <button
                    onClick={e => {
                      e.stopPropagation();
                      toggleFavourite(asset.id);
                      showToast(
                        asset.isFavourite ? `Removed ${asset.fileName} from favorites` : `Added ${asset.fileName} to favorites`,
                        'success'
                      );
                    }}
                    className={`p-1.5 rounded-lg hover:bg-[#1f212d] transition-colors cursor-pointer ${
                      asset.isFavourite ? 'text-red-500' : 'hover:text-white'
                    }`}
                    title="Toggle Favorite"
                  >
                    <Heart className={`w-3.5 h-3.5 ${asset.isFavourite ? 'fill-current' : ''}`} />
                  </button>
                  <button
                    onClick={e => {
                      e.stopPropagation();
                      downloadSingleAsset(asset);
                      showToast(`Downloading ${asset.fileName}`, 'success');
                    }}
                    className="p-1.5 rounded-lg hover:bg-[#1f212d] hover:text-white transition-colors cursor-pointer"
                    title="Download asset"
                  >
                    <Download className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={e => {
                      e.stopPropagation();
                      setPreviewAsset(asset);
                    }}
                    className="p-1.5 rounded-lg hover:bg-[#1f212d] hover:text-white transition-colors cursor-pointer"
                    title="Preview asset details"
                  >
                    <Eye className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  // Standard Responsive Grid Mode (Auto-reflows when Ask AI panel opens)
  return (
    <div className="grid grid-cols-[repeat(auto-fill,minmax(210px,1fr))] gap-3 sm:gap-4 pb-24">
      {displayAssets.map(asset => (
        <AssetCard key={asset.id} asset={asset} />
      ))}
    </div>
  );
};
