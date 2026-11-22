import React from 'react';
import { Asset } from '../../types';
import { useLibrary } from '../../context/LibraryContext';
import { Eye, Download, Heart } from 'lucide-react';

interface AssetCardProps {
  asset: Asset;
  isFeatured?: boolean;
}

export const AssetCard: React.FC<AssetCardProps> = ({ asset, isFeatured = false }) => {
  const {
    selectedAssetIds,
    toggleSelectAsset,
    setPreviewAsset,
    downloadSingleAsset,
    toggleFavourite
  } = useLibrary();

  const isSelected = selectedAssetIds.includes(asset.id);

  return (
    <div
      className={`group relative flex flex-col bg-[#131418] border rounded-xl overflow-hidden transition-all duration-200 ${
        isSelected
          ? 'border-white/50 bg-[#16171e]'
          : 'border-[#22242c] hover:border-[#333644] hover:bg-[#16171c]'
      } ${isFeatured ? 'h-full min-h-[340px] md:min-h-[380px]' : 'h-full min-h-[180px]'}`}
    >
      {/* Top Overlays */}
      <div className="absolute top-2.5 left-2.5 right-2.5 z-10 flex items-center justify-between pointer-events-none">
        {/* Left: Checkbox + Best Match Badge */}
        <div className="flex items-center gap-1.5 pointer-events-auto">
          <label className="flex items-center justify-center w-5 h-5 rounded-md border border-[#3c3f4e] bg-[#121317]/85 backdrop-blur-xs hover:border-white transition-colors cursor-pointer">
            <input
              type="checkbox"
              checked={isSelected}
              onChange={() => toggleSelectAsset(asset.id)}
              className="w-3.5 h-3.5 rounded border-0 bg-transparent checked:bg-white checked:border-white focus:ring-0 text-black cursor-pointer"
            />
          </label>

          {asset.isBestMatch && asset.relevanceScore !== undefined && (
            <span className="px-2 py-0.5 rounded bg-white text-black text-[10px] font-bold tracking-wider uppercase shadow-xs">
              BEST MATCH
            </span>
          )}
        </div>

        {/* Right: Relevance Score Badge */}
        {asset.relevanceScore !== undefined && (
          <div className="pointer-events-auto px-2 py-0.5 rounded-md bg-[#131419]/90 backdrop-blur-xs border border-[#2b2d39] text-[11px] font-semibold text-[#e1e4ec]">
            {asset.relevanceScore}%
          </div>
        )}
      </div>

      {/* Image Container */}
      <div
        onClick={() => setPreviewAsset(asset)}
        className={`relative w-full flex-1 overflow-hidden bg-[#0c0d10] cursor-pointer flex items-center justify-center ${
          isFeatured ? 'p-4 min-h-[260px]' : 'p-2 min-h-[130px]'
        }`}
      >
        <img
          src={asset.imageUrl}
          alt={asset.title}
          loading="lazy"
          className="w-full h-full object-contain transition-transform duration-300 group-hover:scale-[1.02]"
          onError={e => {
            // Fallback if image fails to load
            (e.target as HTMLImageElement).src = `https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600&auto=format&fit=crop&q=80`;
          }}
        />
      </div>

      {/* Bottom Metadata Bar */}
      <div className="px-3 py-2 bg-[#101115] border-t border-[#1a1b22] flex items-center justify-between text-[11px] shrink-0">
        <div className="min-w-0 pr-2">
          <p className="font-medium text-[#d4d7e1] truncate">{asset.fileName}</p>
          <p className="text-[10px] text-[#696d7c] truncate mt-0.5">
            {asset.resolution} · {asset.fileFormat}
          </p>
        </div>

        {/* Action Icons */}
        <div className="flex items-center gap-1.5 shrink-0 text-[#737786]">
          <button
            onClick={e => {
              e.stopPropagation();
              toggleFavourite(asset.id);
            }}
            className={`p-1 rounded hover:bg-[#1c1d25] transition-colors cursor-pointer ${
              asset.isFavourite ? 'text-red-500' : 'hover:text-white'
            }`}
            title="Favourite"
          >
            <Heart className={`w-3.5 h-3.5 ${asset.isFavourite ? 'fill-current' : ''}`} />
          </button>

          <button
            onClick={e => {
              e.stopPropagation();
              setPreviewAsset(asset);
            }}
            className="p-1 hover:text-white hover:bg-[#1c1d25] rounded transition-colors cursor-pointer"
            title="Preview"
          >
            <Eye className="w-3.5 h-3.5" />
          </button>

          <button
            onClick={e => {
              e.stopPropagation();
              downloadSingleAsset(asset);
            }}
            className="p-1 hover:text-white hover:bg-[#1c1d25] rounded transition-colors cursor-pointer"
            title="Download"
          >
            <Download className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
};
