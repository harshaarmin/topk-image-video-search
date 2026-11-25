import React, { useEffect } from 'react';
import { useLibrary } from '../../context/LibraryContext';
import { useToast } from '../../context/ToastContext';
import { X, Download, Heart, Sparkles, Share2, Copy } from '../ui/icons';

export const AssetDetailModal: React.FC = () => {
  const {
    previewAsset,
    setPreviewAsset,
    downloadSingleAsset,
    toggleFavourite,
    isAiSearchActive
  } = useLibrary();

  const { showToast } = useToast();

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

  const handleShare = async () => {
    const shareUrl = `${window.location.origin}/library?asset=${encodeURIComponent(previewAsset.id)}`;
    if (typeof navigator !== 'undefined' && navigator.share) {
      try {
        await navigator.share({
          title: previewAsset.title || previewAsset.fileName,
          text: `Check out ${previewAsset.fileName} on TopK`,
          url: shareUrl,
        });
        showToast('Shared successfully', 'success');
        return;
      } catch (err: any) {
        if (err.name === 'AbortError') return;
      }
    }
    try {
      await navigator.clipboard.writeText(shareUrl);
      showToast('Copied share link to clipboard', 'success');
    } catch {
      showToast('Failed to copy link', 'error');
    }
  };

  const handleCopyId = async () => {
    try {
      await navigator.clipboard.writeText(previewAsset.id);
      showToast(`Copied ID: ${previewAsset.id}`, 'success');
    } catch {
      showToast('Failed to copy ID', 'error');
    }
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
        {/* Close Button: 24px container and inside it the icon */}
        <button
          type="button"
          onClick={() => setPreviewAsset(null)}
          className="compact-btn w-6 h-6 min-w-[24px] max-w-[24px] min-h-[24px] max-h-[24px] p-0 rounded-md bg-[#181923]/90 hover:bg-[#252837] text-[#717688] hover:text-white transition-colors cursor-pointer border border-[#2b2e3e] flex items-center justify-center absolute top-3 right-3 sm:top-4 sm:right-4 z-20"
          title="Close modal (Esc)"
          aria-label="Close modal"
        >
          <X className="w-3.5 h-3.5" />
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
            {/* Title & Heart Action */}
            <div>
              {isAiSearchActive && previewAsset.relevanceScore !== undefined && (
                <div className="mb-2">
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#ff5500]/15 border border-[#ff5500]/30 text-[#ff8a24] text-[11px] font-mono font-bold">
                    <Sparkles className="w-3 h-3" />
                    <span>{previewAsset.relevanceScore}% MATCH</span>
                  </span>
                </div>
              )}

              <div className="flex items-start justify-between gap-3 md:pr-8">
                <h2 className="text-base sm:text-lg font-bold text-white tracking-tight break-all">
                  {previewAsset.fileName}
                </h2>
                <button
                  type="button"
                  onClick={handleToggleFavorite}
                  className={`compact-btn w-6 h-6 min-w-[24px] max-w-[24px] min-h-[24px] max-h-[24px] p-0 rounded-md flex items-center justify-center shrink-0 transition-colors cursor-pointer ${
                    previewAsset.isFavourite
                      ? 'is-favorite text-red-500'
                      : 'text-[#717688] hover:text-white hover:bg-[#1a1c26]'
                  }`}
                  title={previewAsset.isFavourite ? 'Remove from favorites' : 'Add to favorites'}
                  aria-label={previewAsset.isFavourite ? 'Remove from favorites' : 'Add to favorites'}
                >
                  <Heart className={`w-4 h-4 ${previewAsset.isFavourite ? 'fill-current text-red-500' : ''}`} />
                </button>
              </div>
              <p className="text-xs text-[#9ea3b8] mt-1 leading-relaxed">{previewAsset.title}</p>
            </div>

            {/* Technical Specifications Grid */}
            <div className="grid grid-cols-2 gap-2.5 p-3.5 rounded-2xl bg-[#141620] border border-[#232635] text-xs">
              <div>
                <span className="text-[10px] text-[#717688] block uppercase font-semibold">Category</span>
                <span className="text-white font-medium">{previewAsset.category}</span>
              </div>
              <div>
                <span className="text-[10px] text-[#717688] block uppercase font-semibold">Resolution</span>
                <span className="text-white font-mono">{previewAsset.resolution}</span>
              </div>
              <div>
                <span className="text-[10px] text-[#717688] block uppercase font-semibold">File Format</span>
                <span className="text-white uppercase font-mono">{previewAsset.fileFormat}</span>
              </div>
              <div>
                <span className="text-[10px] text-[#717688] block uppercase font-semibold">Size</span>
                <span className="text-white font-mono">{previewAsset.fileSize}</span>
              </div>
              <div>
                <span className="text-[10px] text-[#717688] block uppercase font-semibold">Orientation</span>
                <span className="text-white capitalize">{previewAsset.orientation}</span>
              </div>
              <div>
                <span className="text-[10px] text-[#717688] block uppercase font-semibold">Dominant Color</span>
                <span className="text-white capitalize">{previewAsset.dominantColor}</span>
              </div>
            </div>

            {/* Tags */}
            {previewAsset.tags && previewAsset.tags.length > 0 && (
              <div>
                <span className="text-[10px] uppercase font-semibold text-[#717688] tracking-wider block mb-2">
                  Semantic Attributes
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {previewAsset.tags.map(tag => (
                    <span
                      key={tag}
                      className="px-2.5 py-1 rounded-lg bg-[#161822] border border-[#252837] text-[11px] text-[#9ea3b8]"
                    >
                      #{tag}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Modal Actions: Download button, with Share and Copy icons beside it */}
          <div className="pt-4 border-t border-[#1e202d] mt-4 flex items-center gap-2">
            <button
              type="button"
              onClick={handleDownload}
              className="flex-1 h-[36px] min-h-[36px] max-h-[36px] flex items-center justify-center gap-2 px-4 rounded-xl bg-white text-black font-semibold text-[12px] hover:bg-neutral-200 transition-all cursor-pointer shadow-xs active:scale-98"
              title="Download image"
            >
              <Download className="w-4 h-4" />
              <span>Download</span>
            </button>

            <button
              type="button"
              onClick={handleShare}
              className="compact-btn h-[36px] w-[36px] min-h-[36px] max-h-[36px] min-w-[36px] max-w-[36px] p-0 rounded-xl border border-[#292c3d] bg-[#161823] hover:bg-[#1d202e] text-[#717688] hover:text-white flex items-center justify-center transition-colors cursor-pointer shrink-0"
              title="Share asset link"
              aria-label="Share asset link"
            >
              <Share2 className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={handleCopyId}
              className="compact-btn h-[36px] w-[36px] min-h-[36px] max-h-[36px] min-w-[36px] max-w-[36px] p-0 rounded-xl border border-[#292c3d] bg-[#161823] hover:bg-[#1d202e] text-[#717688] hover:text-white flex items-center justify-center transition-colors cursor-pointer shrink-0"
              title="Copy asset ID"
              aria-label="Copy asset ID"
            >
              <Copy className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
