import React, { useEffect, useState } from 'react';
import { useLibrary } from '../../context/LibraryContext';
import { useToast } from '../../context/ToastContext';
import { X, Download, Heart, FolderPlus, Tag, Calendar, Layers, Check, Copy, Sparkles } from '../ui/icons';

export const AssetDetailModal: React.FC = () => {
  const {
    previewAsset,
    setPreviewAsset,
    downloadSingleAsset,
    toggleFavourite,
    collections,
    addSelectedToCollection,
    toggleSelectAsset,
    selectedAssetIds,
    isAiSearchActive
  } = useLibrary();

  const { showToast } = useToast();
  const [isCopied, setIsCopied] = useState(false);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setPreviewAsset(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [setPreviewAsset]);

  if (!previewAsset) return null;

  const isSelected = selectedAssetIds.includes(previewAsset.id);

  const handleCopyId = () => {
    navigator.clipboard.writeText(previewAsset.id);
    setIsCopied(true);
    showToast(`Copied ${previewAsset.id} to clipboard`, 'info');
    setTimeout(() => setIsCopied(false), 2000);
  };

  const handleDownload = () => {
    downloadSingleAsset(previewAsset);
    showToast(`Downloading ${previewAsset.fileName}`, 'success');
  };

  const handleToggleFavorite = () => {
    toggleFavourite(previewAsset.id);
    showToast(
      previewAsset.isFavourite ? `Removed from favorites` : `Added to favorites`,
      'success'
    );
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-md p-4 sm:p-6 md:p-8 animate-fade-in"
      onClick={() => setPreviewAsset(null)}
    >
      <div
        className="relative w-full max-w-4xl max-h-[92vh] bg-[#111218] border border-[#262838] rounded-3xl shadow-2xl flex flex-col md:flex-row overflow-hidden"
        onClick={e => e.stopPropagation()}
      >
        {/* Close Button */}
        <button type="button"
          onClick={() => setPreviewAsset(null)}
          className="absolute top-4 right-4 z-20 p-2 rounded-xl bg-[#181923]/90 hover:bg-[#252837] text-[#8e93a4] hover:text-white transition-colors cursor-pointer border border-[#2b2e3e]"
          title="Close modal (Esc)"
          aria-label="Close modal"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Left: High-Resolution Viewport */}
        <div className="flex-1 bg-[#090a0f] p-6 flex items-center justify-center min-h-[300px] md:min-h-[520px] relative">
          <img
            src={previewAsset.imageUrl}
            alt={previewAsset.title}
            className="max-h-[72vh] max-w-full object-contain rounded-2xl shadow-2xl"
            onError={e => {
              (e.target as HTMLImageElement).src = `https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=1000&auto=format&fit=crop&q=80`;
            }}
          />
        </div>

        {/* Right: Technical Metadata Panel */}
        <div className="w-full md:w-88 bg-[#111218] p-6 border-t md:border-t-0 md:border-l border-[#20222f] flex flex-col justify-between overflow-y-auto text-[13px]">
          <div className="space-y-5">
            {/* Asset Identifier & Match Score */}
            <div>
              <div className="flex items-center gap-2 mb-2">
                <button type="button"
                  onClick={handleCopyId}
                  className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#181a24] border border-[#2a2d3d] text-[10px] font-mono text-[#9ea3b5] hover:text-white transition-colors cursor-pointer"
                  title="Click to copy Asset ID"
                >
                  {isCopied ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                  <span>{previewAsset.id}</span>
                </button>

                {isAiSearchActive && previewAsset.relevanceScore !== undefined && (
                  <span className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#ff5500]/15 border border-[#ff5500]/30 text-[#ff8a24] text-[11px] font-mono font-bold">
                    <Sparkles className="w-3 h-3" />
                    <span>{previewAsset.relevanceScore}% MATCH</span>
                  </span>
                )}
              </div>

              <h2 className="text-lg font-bold text-white tracking-tight break-all">
                {previewAsset.fileName}
              </h2>
              <p className="text-xs text-[#8e93a4] mt-1 leading-relaxed">{previewAsset.title}</p>
            </div>

            {/* Technical Specifications Grid */}
            <div className="grid grid-cols-2 gap-2.5 p-3.5 rounded-2xl bg-[#141620] border border-[#232635] text-xs">
              <div>
                <span className="text-[10px] text-[#656a7d] block uppercase font-semibold">Category</span>
                <span className="text-white font-medium">{previewAsset.category}</span>
              </div>
              <div>
                <span className="text-[10px] text-[#656a7d] block uppercase font-semibold">Resolution</span>
                <span className="text-white font-mono">{previewAsset.resolution}</span>
              </div>
              <div>
                <span className="text-[10px] text-[#656a7d] block uppercase font-semibold">File Format</span>
                <span className="text-white uppercase font-mono">{previewAsset.fileFormat}</span>
              </div>
              <div>
                <span className="text-[10px] text-[#656a7d] block uppercase font-semibold">Size</span>
                <span className="text-white font-mono">{previewAsset.fileSize}</span>
              </div>
              <div>
                <span className="text-[10px] text-[#656a7d] block uppercase font-semibold">Orientation</span>
                <span className="text-white capitalize">{previewAsset.orientation}</span>
              </div>
              <div>
                <span className="text-[10px] text-[#656a7d] block uppercase font-semibold">Dominant Color</span>
                <span className="text-white capitalize">{previewAsset.dominantColor}</span>
              </div>
            </div>

            {/* Tags */}
            {previewAsset.tags && previewAsset.tags.length > 0 && (
              <div>
                <span className="text-[10px] uppercase font-semibold text-[#666b7d] tracking-wider block mb-2">
                  Semantic Attributes
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {previewAsset.tags.map(tag => (
                    <span
                      key={tag}
                      className="px-2.5 py-1 rounded-lg bg-[#161822] border border-[#252837] text-[11px] text-[#c2c6d6]"
                    >
                      #{tag}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Modal Actions */}
          <div className="pt-6 border-t border-[#1e202d] space-y-2 mt-6">
            <button type="button"
              onClick={handleDownload}
              className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-white text-black font-semibold text-[12px] hover:bg-neutral-200 transition-all cursor-pointer shadow-xs active:scale-98"
            >
              <Download className="w-4 h-4" />
              <span>Download Image</span>
            </button>

            <div className="grid grid-cols-2 gap-2">
              <button type="button"
                onClick={handleToggleFavorite}
                className={`flex items-center justify-center gap-2 px-3 py-2 rounded-xl border text-[12px] font-medium transition-colors cursor-pointer ${
                  previewAsset.isFavourite
                    ? 'bg-red-500/10 border-red-500/30 text-red-400'
                    : 'bg-[#161823] border-[#292c3d] text-[#c4c8d8] hover:text-white hover:bg-[#1d202e]'
                }`}
              >
                <Heart className={`w-3.5 h-3.5 ${previewAsset.isFavourite ? 'fill-current text-red-500' : ''}`} />
                <span>{previewAsset.isFavourite ? 'Favorited' : 'Favorite'}</span>
              </button>

              <button type="button"
                onClick={() => {
                  toggleSelectAsset(previewAsset.id);
                  showToast(isSelected ? 'Deselected asset' : 'Selected asset', 'info');
                }}
                className={`flex items-center justify-center gap-2 px-3 py-2 rounded-xl border text-[12px] font-medium transition-colors cursor-pointer ${
                  isSelected
                    ? 'bg-[#ff5500]/15 border-[#ff5500]/40 text-[#ff8a24]'
                    : 'bg-[#161823] border-[#292c3d] text-[#c4c8d8] hover:text-white hover:bg-[#1d202e]'
                }`}
              >
                <Check className={`w-3.5 h-3.5 ${isSelected ? 'stroke-[3]' : 'opacity-50'}`} />
                <span>{isSelected ? 'Selected' : 'Select'}</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
