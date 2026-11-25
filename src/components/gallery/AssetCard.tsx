import React, { useState } from 'react';
import { Asset } from '../../types';
import { useLibrary } from '../../context/LibraryContext';
import { useToast } from '../../context/ToastContext';
import { Eye, Download, Heart, Check, Copy, Sparkles } from '../ui/icons';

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
      className={`asset-card h-full group relative flex flex-col bg-[#13151c] border rounded-[18px] overflow-hidden transition-all duration-200 cursor-pointer select-none ${
        isSelected
          ? 'border-[#ff5500] ring-1 ring-[#ff5500]/60 bg-[#161822] shadow-[0_0_20px_rgba(255,85,0,0.15)]'
          : 'border-[#292d3a] hover:border-[#4a5062] hover:bg-[#191c25] hover:shadow-[0_16px_34px_rgba(0,0,0,0.28)]'
      }`}
    >
      {/* Top Floating Badge Bar */}
      <div className="asset-card-badgebar absolute top-2.5 left-2.5 right-2.5 z-20 flex items-center justify-between pointer-events-none">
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
            <span className="flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#e94d08] text-white text-[10px] font-bold tracking-wider uppercase shadow-xs">
              <Sparkles className="w-2.5 h-2.5" />
              <span>BEST MATCH</span>
            </span>
          )}
        </div>

        {/* Relevance Score Badge - Only rendered on genuine AI search match */}
        {isAiSearchActive && asset.relevanceScore !== undefined && (
          <div className="pointer-events-auto px-2 py-0.5 rounded-lg bg-[#0d0e14]/90 backdrop-blur-md border border-[#343849] text-[11px] font-mono font-semibold text-[#f1f3f8]">
            <span className="text-[#ff8a24]">{asset.relevanceScore}%</span>
          </div>
        )}
      </div>

      {/* Image Viewport */}
      <div className="asset-card-media relative w-full aspect-square shrink-0 overflow-hidden bg-[#0b0c11] flex items-center justify-center">
        {!imageLoaded && (
          <div className="absolute inset-0 skeleton-shimmer" />
        )}
        <img
          src={asset.imageUrl}
          alt={asset.title}
          loading="lazy"
          onLoad={() => setImageLoaded(true)}
          className={`w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.025] ${
            imageLoaded ? 'opacity-100' : 'opacity-0'
          }`}
          onError={e => {
            (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600&auto=format&fit=crop&q=80';
            setImageLoaded(true);
          }}
        />

        {/* Quick Action Overlay (shows on desktop hover OR when card is selected) */}
        <div
          className={`absolute inset-0 bg-black/55 transition-all duration-200 flex items-center justify-center z-10 ${
            isSelected
              ? 'opacity-100 pointer-events-auto'
              : 'opacity-0 group-hover:opacity-100 pointer-events-none'
          }`}
        >
          <div
            onClick={e => e.stopPropagation()}
            className="pointer-events-auto flex items-center gap-1.5 bg-[#0e1017]/95 backdrop-blur-xl border border-[#2e3244] p-1.5 rounded-2xl shadow-2xl"
          >
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setPreviewAsset(asset);
              }}
              className="compact-btn p-2 rounded-xl text-[#9ea3b5] hover:text-white hover:bg-[#1e212d] active:scale-95 transition-all cursor-pointer"
              title="Preview asset details"
              aria-label="Preview asset details"
            >
              <Eye className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={handleDownload}
              className="compact-btn p-2 rounded-xl text-white bg-[#ff5500] hover:bg-[#ff661a] active:scale-95 transition-all cursor-pointer shadow-md"
              title="Download image"
              aria-label="Download image"
            >
              <Download className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={handleCopyId}
              className="compact-btn p-2 rounded-xl text-[#9ea3b5] hover:text-white hover:bg-[#1e212d] active:scale-95 transition-all cursor-pointer"
              title="Copy Asset ID"
              aria-label="Copy Asset ID"
            >
              {isCopied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
            </button>
          </div>
        </div>
      </div>

      {/* Bottom Metadata Hierarchy */}
      <div className="asset-card-meta p-2 sm:p-3 bg-[#101117] border-t border-[#1d202b] flex flex-col justify-between flex-1 gap-1.5 sm:gap-2 text-[12px] shrink-0">
        {/* Top: Dedicated full-width row solely for the name and title */}
        <div className="w-full min-w-0">
          <p className="asset-card-file-name font-semibold text-white truncate text-[12.5px] sm:text-[13px] tracking-tight group-hover:text-[#ff8a24] transition-colors">
            {asset.fileName}
          </p>
          <p className="asset-card-title text-[11px] sm:text-[11.5px] text-[#717688] truncate mt-0.5">
            {asset.title}
          </p>
        </div>

        {/* Bottom: Metadata on the left, Heart icon on the right */}
        <div className="flex items-center justify-between gap-1 pt-1.5 border-t border-[#181a24] mt-auto">
          <div className="asset-card-details flex items-center gap-1 text-[10px] sm:text-[10.5px] text-[#717688] min-w-0 flex-1 truncate">
            <span className="font-medium shrink-0">{asset.category}</span>
            <span className="shrink-0 text-[#505464]">·</span>
            <span className="font-mono shrink-0">{asset.resolution.replace(/\s*x\s*/i, '×')}</span>
            <span className="hidden sm:inline shrink-0 text-[#505464]">·</span>
            <span className="hidden sm:inline font-mono uppercase shrink-0">{asset.fileFormat}</span>
          </div>

          {/* Action: Heart Icon Only */}
          <div className="asset-card-actions flex items-center shrink-0">
            <button
              type="button"
              onClick={handleToggleFavorite}
              className={`compact-btn w-6 h-6 p-0 rounded-md flex items-center justify-center hover:bg-[#1a1c26] transition-colors cursor-pointer ${
                asset.isFavourite ? 'is-favorite text-red-500' : 'text-[#717688] hover:text-white'
              }`}
              title={asset.isFavourite ? 'Remove from favorites' : 'Add to favorites'}
            >
              <Heart className={`w-3.5 h-3.5 ${asset.isFavourite ? 'fill-current' : ''}`} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
