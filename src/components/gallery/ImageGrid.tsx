import React from 'react';
import { useLibrary } from '../../context/LibraryContext';
import { AssetCard } from './AssetCard';
import { Eye, Download, Heart, CheckCircle2 } from 'lucide-react';

export const ImageGrid: React.FC = () => {
  const {
    displayAssets,
    isLoading,
    viewMode,
    selectedAssetIds,
    toggleSelectAsset,
    setPreviewAsset,
    downloadSingleAsset,
    toggleFavourite
  } = useLibrary();

  if (isLoading && displayAssets.length === 0) {
    return (
      <div className="py-20 flex flex-col items-center justify-center text-[#707482]">
        <div className="w-8 h-8 border-2 border-white/20 border-t-white rounded-full animate-spin mb-3" />
        <p className="text-sm">Retrieving indexed visual assets...</p>
      </div>
    );
  }

  if (displayAssets.length === 0) {
    return (
      <div className="py-20 text-center text-[#707482]">
        <p className="text-base font-medium text-white mb-1">No matching images found</p>
        <p className="text-xs max-w-sm mx-auto">
          Try removing some active filters or modifying your natural language search terms.
        </p>
      </div>
    );
  }

  // List View Mode
  if (viewMode === 'list') {
    return (
      <div className="bg-[#121317] border border-[#20222a] rounded-xl overflow-hidden text-[12px]">
        <div className="grid grid-cols-12 px-4 py-2.5 bg-[#0f1013] border-b border-[#1c1d24] text-[11px] font-medium text-[#737785]">
          <div className="col-span-1">Select</div>
          <div className="col-span-4">Asset</div>
          <div className="col-span-2">Category</div>
          <div className="col-span-2">Resolution</div>
          <div className="col-span-1">Match</div>
          <div className="col-span-2 text-right">Actions</div>
        </div>

        <div className="divide-y divide-[#1a1b22]">
          {displayAssets.map(asset => {
            const isSelected = selectedAssetIds.includes(asset.id);
            return (
              <div
                key={asset.id}
                className={`grid grid-cols-12 px-4 py-2 items-center hover:bg-[#16171d] transition-colors ${
                  isSelected ? 'bg-[#181922]' : ''
                }`}
              >
                <div className="col-span-1">
                  <input
                    type="checkbox"
                    checked={isSelected}
                    onChange={() => toggleSelectAsset(asset.id)}
                    className="w-3.5 h-3.5 rounded border border-[#333644] bg-transparent checked:bg-white checked:border-white focus:ring-0 text-black cursor-pointer"
                  />
                </div>
                <div className="col-span-4 flex items-center gap-3 min-w-0 pr-2">
                  <img
                    src={asset.imageUrl}
                    alt={asset.title}
                    className="w-10 h-8 object-cover rounded bg-black/40 shrink-0"
                  />
                  <div className="truncate">
                    <p className="font-medium text-white truncate">{asset.fileName}</p>
                    <p className="text-[10px] text-[#6a6e7c] truncate">{asset.title}</p>
                  </div>
                </div>
                <div className="col-span-2 text-[#9a9ea9]">{asset.category}</div>
                <div className="col-span-2 text-[#737785]">{asset.resolution} · {asset.fileFormat}</div>
                <div className="col-span-1">
                  {asset.relevanceScore !== undefined ? (
                    <span className="font-semibold text-white">{asset.relevanceScore}%</span>
                  ) : (
                    <span className="text-[#555866] text-xs">—</span>
                  )}
                </div>
                <div className="col-span-2 flex items-center justify-end gap-2 text-[#737785]">
                  <button
                    onClick={() => toggleFavourite(asset.id)}
                    className={`p-1 rounded hover:bg-[#20222b] cursor-pointer ${
                      asset.isFavourite ? 'text-red-500' : 'hover:text-white'
                    }`}
                  >
                    <Heart className={`w-3.5 h-3.5 ${asset.isFavourite ? 'fill-current' : ''}`} />
                  </button>
                  <button
                    onClick={() => setPreviewAsset(asset)}
                    className="p-1 hover:text-white hover:bg-[#20222b] rounded cursor-pointer"
                  >
                    <Eye className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => downloadSingleAsset(asset)}
                    className="p-1 hover:text-white hover:bg-[#20222b] rounded cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  // Grid View Mode: Asymmetric composition matching desktop reference
  const firstAsset = displayAssets[0];
  const nextFourAssets = displayAssets.slice(1, 5);
  const remainingAssets = displayAssets.slice(5);

  return (
    <div className="space-y-3 pb-8">
      {/* Top Section: Asymmetric Featured Card (2x2) + 4 Regular Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {/* Featured Best Match (takes 2 columns and 2 row heights on large screens) */}
        {firstAsset && (
          <div className="sm:col-span-2 sm:row-span-2">
            <AssetCard asset={firstAsset} isFeatured={true} />
          </div>
        )}

        {/* 4 Regular Cards beside featured asset */}
        {nextFourAssets.map(asset => (
          <div key={asset.id} className="h-full">
            <AssetCard asset={asset} isFeatured={false} />
          </div>
        ))}
      </div>

      {/* Bottom Section: 4-column regular cards across */}
      {remainingAssets.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
          {remainingAssets.map(asset => (
            <AssetCard key={asset.id} asset={asset} isFeatured={false} />
          ))}
        </div>
      )}
    </div>
  );
};
