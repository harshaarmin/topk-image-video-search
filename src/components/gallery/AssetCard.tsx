import React, { useState } from 'react';
import { Asset } from '../../types';
import { useLibrary } from '../../context/LibraryContext';
import { useToast } from '../../context/ToastContext';
import { Eye, Download, Heart, Check, Copy, Sparkles } from 'lucide-react';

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
    toggleFavourite,
    isAiSearchActive
  } = useLibrary();

  const { showToast } = useToast();
  const [isCopied, setIsCopied] = useState(false);
  const [imageLoaded, setImageLoaded] = useState(false);

  const isSelected = selectedAssetIds.includes(asset.id);

  const handleCopyId = (e: React.MouseEvent) => {
    e.stopPropagation();
    navigator.clipboard.writeText(asset.id);
    setIsCopied(true);
    showToast(`Copied ${asset.id} to clipboard`, 'info');
    setTimeout(() => setIsCopied(false), 2000);
  };

  const handleDownload = (e: React.MouseEvent) => {
    e.stopPropagation();
    downloadSingleAsset(asset);
    showToast(`Downloading ${asset.fileName}`, 'success');
  };

  const handleToggleFavorite = (e: React.MouseEvent) => {
    e.stopPropagation();
    toggleFavourite(asset.id);
    showToast(
      asset.isFavourite ? `Removed ${asset.fileName} from favorites` : `Added ${asset.fileName} to favorites`,
      'success'
    );
  };

  return (
    <div
      onClick={() => setPreviewAsset(asset)}
      className={`group relative flex flex-col bg-[#111218] border rounded-2xl overflow-hidden transition-all duration-200 cursor-pointer select-none ${
        isSelected
          ? 'border-[#ff5500] ring-1 ring-[#ff5500]/60 bg-[#161822] shadow-[0_0_20px_rgba(255,85,0,0.15)]'
          : 'border-[#1e202b] hover:border-[#34384b] hover:bg-[#151720] hover:shadow-lg'
      } ${isFeatured ? 'h-full min-h-[360px] md:min-h-[400px]' : 'h-full'}`}
    >
      {/* Top Floating Badge Bar */}
      <div className="absolute top-2.5 left-2.5 right-2.5 z-20 flex items-center justify-between pointer-events-none">
        {/* Selection Checkbox */}
        <div
          onClick={(e) => {
            e.stopPropagation();
            toggleSelectAsset(asset.id);
          }}
          className="pointer-events-auto flex items-center gap-1.5"
        >
          <div
            className={`w-5 h-5 rounded-md flex items-center justify-center transition-all cursor-pointer ${
              isSelected
                ? 'bg-[#ff5500] text-white shadow-xs'
                : 'border border-[#34384b] bg-[#0d0e14]/80 backdrop-blur-md hover:border-white text-transparent'
            }`}
            title={isSelected ? 'Deselect asset' : 'Select asset'}
          >
            <Check className="w-3.5 h-3.5 stroke-[3]" />
          </div>

          {isAiSearchActive && asset.isBestMatch && asset.relevanceScore !== undefined && (
            <span className="flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#ff5500] text-white text-[9.5px] font-bold tracking-wider uppercase shadow-xs">
              <Sparkles className="w-2.5 h-2.5" />
              <span>BEST MATCH</span>
            </span>
          )}
        </div>

        {/* Relevance Score Badge - Only rendered on genuine AI search match */}
        {isAiSearchActive && asset.relevanceScore !== undefined && (
          <div className="pointer-events-auto px-2 py-0.5 rounded-lg bg-[#0d0e14]/85 backdrop-blur-md border border-[#2b2e3e] text-[11px] font-mono font-semibold text-[#f1f3f8]">
            <span className="text-[#ff8a24]">{asset.relevanceScore}%</span>
          </div>
        )}
      </div>

      {/* Image Viewport */}
      <div
        className={`relative w-full overflow-hidden bg-[#090a0f] flex items-center justify-center ${
          isFeatured ? 'aspect-4/3' : 'aspect-square'
        }`}
      >
        {!imageLoaded && (
          <div className="absolute inset-0 skeleton-shimmer" />
        )}
        <img
          src={asset.imageUrl}
          alt={asset.title}
          loading="lazy"
          onLoad={() => setImageLoaded(true)}
          className={`w-full h-full object-cover transition-transform duration-300 group-hover:scale-105 ${
            imageLoaded ? 'opacity-100' : 'opacity-0'
          }`}
          onError={e => {
            (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600&auto=format&fit=crop&q=80';
            setImageLoaded(true);
          }}
        />

        {/* Hover Quick Action Overlay */}
        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex items-center justify-center gap-2 pointer-events-none">
          <div className="pointer-events-auto flex items-center gap-2 bg-[#0d0e14]/90 backdrop-blur-md border border-[#2a2d3d] p-1.5 rounded-xl shadow-xl">
            <button
              onClick={(e) => {
                e.stopPropagation();
                setPreviewAsset(asset);
              }}
              className="p-1.5 rounded-lg text-[#9ea3b5] hover:text-white hover:bg-[#1e212d] transition-colors"
              title="Preview asset details"
            >
              <Eye className="w-4 h-4" />
            </button>
            <button
              onClick={handleDownload}
              className="p-1.5 rounded-lg text-[#9ea3b5] hover:text-white hover:bg-[#1e212d] transition-colors"
              title="Download image"
            >
              <Download className="w-4 h-4" />
            </button>
            <button
              onClick={handleCopyId}
              className="p-1.5 rounded-lg text-[#9ea3b5] hover:text-white hover:bg-[#1e212d] transition-colors"
              title="Copy Asset ID"
            >
              {isCopied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
            </button>
          </div>
        </div>
      </div>

      {/* Bottom Metadata Hierarchy */}
      <div className="px-3.5 py-2.5 bg-[#0e0f15] border-t border-[#1a1c25] flex items-center justify-between text-[11.5px] shrink-0">
        <div className="min-w-0 pr-2">
          <p className="font-medium text-[#e2e5ee] truncate tracking-tight group-hover:text-white">
            {asset.fileName}
          </p>
          <div className="flex items-center gap-1.5 text-[10px] text-[#6b7082] mt-0.5 truncate">
            <span className="font-medium text-[#9ea3b4]">{asset.category}</span>
            <span>·</span>
            <span>{asset.resolution}</span>
            <span>·</span>
            <span className="uppercase">{asset.fileFormat}</span>
          </div>
        </div>

        {/* Heart Favorite Action */}
        <button
          onClick={handleToggleFavorite}
          className={`p-1.5 rounded-lg hover:bg-[#1a1c26] transition-colors cursor-pointer shrink-0 ${
            asset.isFavourite ? 'text-red-500' : 'text-[#6c7182] hover:text-white'
          }`}
          title={asset.isFavourite ? 'Remove from favorites' : 'Add to favorites'}
        >
          <Heart className={`w-3.5 h-3.5 ${asset.isFavourite ? 'fill-current' : ''}`} />
        </button>
      </div>
    </div>
  );
};
