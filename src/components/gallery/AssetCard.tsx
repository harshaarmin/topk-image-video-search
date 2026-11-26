import React, { useState } from 'react';
import { Asset } from '../../types';
import { useLibrary } from '../../context/LibraryContext';
import { useToast } from '../../context/ToastContext';
import { useTheme } from '../../context/ThemeContext';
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
  const { theme } = useTheme();
  const isLight = theme === 'light';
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
      className={`asset-card h-full group relative flex flex-col border rounded-[18px] overflow-hidden transition-all duration-200 cursor-pointer select-none ${
        isSelected
          ? isLight
            ? 'border-[#ff5500] ring-2 ring-[#ff5500]/50 bg-white shadow-[0_4px_24px_rgba(255,85,0,0.18)]'
            : 'border-[#ff5500] ring-1 ring-[#ff5500]/60 bg-[#161822] shadow-[0_0_20px_rgba(255,85,0,0.15)]'
          : isLight
          ? 'border-[#e5e7eb] hover:border-[#ffaa80] bg-white shadow-xs hover:shadow-xl'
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
                : isLight
                ? 'border border-black/25 bg-white/90 backdrop-blur-md hover:border-black/60 text-transparent shadow-xs'
                : 'border border-[#34384b] bg-[#0d0e14]/80 backdrop-blur-md hover:border-white text-transparent'
            }`}
            title={isSelected ? 'Deselect asset' : 'Select asset'}
          >
            <Check className="w-3.5 h-3.5 stroke-[3]" />
          </div>

          {isAiSearchActive && asset.isBestMatch && asset.relevanceScore !== undefined && (
            <span className="flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#ff5500] text-white text-[10px] font-bold tracking-wider uppercase shadow-xs">
              <Sparkles className="w-2.5 h-2.5" />
              <span>BEST MATCH</span>
            </span>
          )}
        </div>

        {/* Relevance Score Badge - Only rendered on genuine AI search match */}
        {isAiSearchActive && asset.relevanceScore !== undefined && (
          <div className={`pointer-events-auto px-2 py-0.5 rounded-lg backdrop-blur-md border text-[11px] font-mono font-semibold ${
            isLight
              ? 'bg-white/90 border-[#e2e4ea] text-[#ff5500] shadow-xs'
              : 'bg-[#0d0e14]/90 border-[#343849] text-white'
          }`}>
            <span className={isLight ? 'text-[#ff5500]' : 'text-[#ff8a24]'}>{asset.relevanceScore}%</span>
          </div>
        )}
      </div>

      {/* Image Viewport */}
      <div className={`asset-card-media relative w-full aspect-square shrink-0 overflow-hidden flex items-center justify-center ${
        isLight ? 'bg-[#f4f2ee]' : 'bg-[#0b0c11]'
      }`}>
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

        {/* Quick Action Overlay (desktop hover only) */}
        <div className={`hidden md:flex absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-200 items-center justify-center z-10 pointer-events-none ${
          isLight ? 'bg-black/35' : 'bg-black/55'
        }`}>
          <div
            onClick={e => e.stopPropagation()}
            className={`pointer-events-auto flex items-center gap-1.5 backdrop-blur-xl p-1.5 rounded-2xl shadow-2xl ${
              isLight
                ? 'bg-white/95 border border-[#e2e4ea] shadow-[0_12px_36px_rgba(0,0,0,0.18)]'
                : 'bg-[#0e1017]/95 border border-[#2e3244]'
            }`}
          >
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setPreviewAsset(asset);
              }}
              className={`compact-btn p-2 rounded-xl active:scale-95 transition-all cursor-pointer ${
                isLight
                  ? 'text-[#121316] hover:text-[#ff5500] hover:bg-[#f4f2ee]'
                  : 'text-[#9ea3b8] hover:text-white hover:bg-[#1e212d]'
              }`}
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
              className={`compact-btn p-2 rounded-xl active:scale-95 transition-all cursor-pointer ${
                isLight
                  ? 'text-[#121316] hover:text-[#ff5500] hover:bg-[#f4f2ee]'
                  : 'text-[#9ea3b8] hover:text-white hover:bg-[#1e212d]'
              }`}
              title="Copy Asset ID"
              aria-label="Copy Asset ID"
            >
              {isCopied ? <Check className="w-4 h-4 text-emerald-500" /> : <Copy className="w-4 h-4" />}
            </button>
          </div>
        </div>
      </div>

      {/* Bottom Metadata Hierarchy */}
      <div className={`asset-card-meta p-2 sm:p-3 border-t flex flex-col justify-between flex-1 gap-1.5 sm:gap-2 text-[12px] shrink-0 ${
        isLight
          ? 'bg-white border-[#f0ede8]'
          : 'bg-[#101117] border-[#1d202b]'
      }`}>
        {/* Top: Dedicated full-width row solely for the name and title */}
        <div className="w-full min-w-0">
          <p className={`asset-card-file-name font-semibold truncate text-[12.5px] sm:text-[13px] tracking-tight transition-colors ${
            isLight
              ? 'text-[#121316] group-hover:text-[#ff5500]'
              : 'text-white group-hover:text-[#ff8a24]'
          }`}>
            {asset.fileName}
          </p>
          <p className={`asset-card-title text-[11px] sm:text-[11.5px] truncate mt-0.5 ${
            isLight ? 'text-[#64748b]' : 'text-[#9ea3b8]'
          }`}>
            {asset.title}
          </p>
        </div>

        {/* Bottom: Metadata on the left, Heart icon on the right */}
        <div className={`flex items-center justify-between gap-1 pt-1.5 border-t mt-auto ${
          isLight ? 'border-[#f0ede8]' : 'border-[#181a24]'
        }`}>
          <div className="asset-card-details flex items-center gap-1 text-[10px] sm:text-[10.5px] text-[#717688] min-w-0 flex-1 truncate">
            <span className="font-medium shrink-0">{asset.category}</span>
            <span className="shrink-0 text-[#717688]">·</span>
            <span className="font-mono shrink-0">{asset.resolution.replace(/\s*x\s*/i, '×')}</span>
            <span className="hidden sm:inline shrink-0 text-[#717688]">·</span>
            <span className="hidden sm:inline font-mono uppercase shrink-0">{asset.fileFormat}</span>
          </div>

          {/* Action: Heart Icon Only */}
          <div className="asset-card-actions flex items-center shrink-0">
            <button
              type="button"
              onClick={handleToggleFavorite}
              className={`compact-btn w-6 h-6 p-0 rounded-md flex items-center justify-center transition-colors cursor-pointer ${
                asset.isFavourite
                  ? 'is-favorite text-red-500'
                  : isLight
                  ? 'text-[#8c92a4] hover:text-[#121316] hover:bg-[#f5f3ef]'
                  : 'text-[#717688] hover:text-white hover:bg-[#1a1c26]'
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
