import React, { useState, useEffect, useRef } from 'react';
import { useLibrary } from '../../context/LibraryContext';
import { useToast } from '../../context/ToastContext';
import { useTheme } from '../../context/ThemeContext';
import {
  X,
  Download,
  Heart,
  Sparkles,
  Share2,
  Copy,
  Maximize2,
  ZoomIn,
  ZoomOut
} from '../ui/icons';

export const AssetDetailModal: React.FC = () => {
  const {
    previewAsset,
    setPreviewAsset,
    downloadSingleAsset,
    toggleFavourite,
    isAiSearchActive
  } = useLibrary();

  const { showToast } = useToast();
  const { theme } = useTheme();
  const isLight = theme === 'light';

  // Fullscreen Zoom Lightbox states
  const [isFullscreenZoom, setIsFullscreenZoom] = useState(false);
  const [zoomLevel, setZoomLevel] = useState(1);
  const [panOffset, setPanOffset] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const dragStartRef = useRef({ x: 0, y: 0 });
  const hasDraggedRef = useRef(false);

  // Reset zoom & pan when modal or asset changes
  useEffect(() => {
    setIsFullscreenZoom(false);
    setZoomLevel(1);
    setPanOffset({ x: 0, y: 0 });
  }, [previewAsset]);

  // Keyboard navigation for modal & fullscreen lightbox
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (isFullscreenZoom) {
          setIsFullscreenZoom(false);
          setZoomLevel(1);
          setPanOffset({ x: 0, y: 0 });
        } else {
          setPreviewAsset(null);
        }
      } else if (isFullscreenZoom) {
        if (e.key === '+' || e.key === '=') {
          setZoomLevel(prev => Math.min(prev + 0.5, 3));
        } else if (e.key === '-' || e.key === '_') {
          setZoomLevel(prev => {
            const next = Math.max(prev - 0.5, 1);
            if (next === 1) setPanOffset({ x: 0, y: 0 });
            return next;
          });
        } else if (e.key === '0') {
          setZoomLevel(1);
          setPanOffset({ x: 0, y: 0 });
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isFullscreenZoom, setPreviewAsset]);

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

  // Zoom handlers
  const handleZoomIn = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    setZoomLevel(prev => Math.min(prev + 0.5, 3));
  };

  const handleZoomOut = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    setZoomLevel(prev => {
      const next = Math.max(prev - 0.5, 1);
      if (next === 1) setPanOffset({ x: 0, y: 0 });
      return next;
    });
  };

  const handleResetZoom = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    setZoomLevel(1);
    setPanOffset({ x: 0, y: 0 });
  };

  const handleCanvasMouseDown = (e: React.MouseEvent) => {
    if (zoomLevel <= 1) return;
    setIsDragging(true);
    hasDraggedRef.current = false;
    dragStartRef.current = {
      x: e.clientX - panOffset.x,
      y: e.clientY - panOffset.y,
    };
  };

  const handleCanvasMouseMove = (e: React.MouseEvent) => {
    if (!isDragging || zoomLevel <= 1) return;
    const dx = e.clientX - dragStartRef.current.x;
    const dy = e.clientY - dragStartRef.current.y;
    if (Math.abs(dx - panOffset.x) > 4 || Math.abs(dy - panOffset.y) > 4) {
      hasDraggedRef.current = true;
    }
    setPanOffset({ x: dx, y: dy });
  };

  const handleCanvasMouseUp = () => {
    setIsDragging(false);
  };

  const handleCanvasClick = () => {
    if (hasDraggedRef.current) {
      hasDraggedRef.current = false;
      return;
    }
    if (zoomLevel === 1) {
      setZoomLevel(2);
    } else {
      setZoomLevel(1);
      setPanOffset({ x: 0, y: 0 });
    }
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    if (e.touches.length === 1 && zoomLevel > 1) {
      setIsDragging(true);
      hasDraggedRef.current = false;
      dragStartRef.current = {
        x: e.touches[0].clientX - panOffset.x,
        y: e.touches[0].clientY - panOffset.y,
      };
    }
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (!isDragging || zoomLevel <= 1 || e.touches.length !== 1) return;
    const dx = e.touches[0].clientX - dragStartRef.current.x;
    const dy = e.touches[0].clientY - dragStartRef.current.y;
    if (Math.abs(dx - panOffset.x) > 4 || Math.abs(dy - panOffset.y) > 4) {
      hasDraggedRef.current = true;
    }
    setPanOffset({ x: dx, y: dy });
  };

  const handleTouchEnd = () => {
    setIsDragging(false);
  };

  return (
    <>
      <div
        className={`fixed inset-0 z-50 flex items-center justify-center backdrop-blur-md p-4 sm:p-6 md:p-8 animate-fade-in ${
          isLight ? 'bg-black/60' : 'bg-black/85'
        }`}
        onClick={() => setPreviewAsset(null)}
      >
        <div
          className={`relative w-full max-w-4xl max-h-[90vh] md:max-h-[92vh] border rounded-3xl shadow-2xl flex flex-col md:flex-row overflow-hidden transition-colors ${
            isLight
              ? 'bg-white border-[#e5e7eb] shadow-[0_24px_60px_rgba(0,0,0,0.18)]'
              : 'bg-[#111218] border-[#262838]'
          }`}
          onClick={e => e.stopPropagation()}
        >
          {/* Mobile Close Button */}
          <button
            type="button"
            onClick={() => setPreviewAsset(null)}
            className={`md:hidden compact-btn w-6 h-6 min-w-[24px] max-w-[24px] min-h-[24px] max-h-[24px] p-0 rounded-md transition-colors cursor-pointer border flex items-center justify-center absolute top-3 right-3 z-20 ${
              isLight
                ? 'bg-[#f4f2ee] hover:bg-[#ebe7e0] text-[#525866] hover:text-[#121316] border-[#e2ded7]'
                : 'bg-[#181923]/90 hover:bg-[#252837] text-[#717688] hover:text-white border-[#2b2e3e]'
            }`}
            title="Close modal (Esc)"
            aria-label="Close modal"
          >
            <X className="w-3.5 h-3.5" />
          </button>

          {/* Left: High-Resolution Viewport with Zoom Trigger */}
          <div className={`h-[260px] sm:h-[280px] md:h-auto md:min-h-[520px] md:flex-1 shrink-0 p-3.5 sm:p-5 md:p-6 flex items-center justify-center relative overflow-hidden transition-colors ${
            isLight ? 'bg-[#f8f6f2]' : 'bg-[#090a0f]'
          }`}>
            <div
              onClick={() => setIsFullscreenZoom(true)}
              className="w-full h-full flex items-center justify-center cursor-zoom-in group select-none"
              title="Click to view fullscreen & zoom"
            >
              <img
                src={previewAsset.imageUrl}
                alt={previewAsset.title}
                className="h-full w-full max-h-full max-w-full object-contain rounded-2xl shadow-2xl transition-transform duration-200 group-hover:scale-[1.01]"
                onError={e => {
                  (e.target as HTMLImageElement).src = `https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=1000&auto=format&fit=crop&q=80`;
                }}
              />
            </div>

            {/* Fullscreen Zoom Trigger Pill */}
            <button
              type="button"
              onClick={() => setIsFullscreenZoom(true)}
              className={`absolute bottom-3 right-3 sm:bottom-4 sm:right-4 z-10 flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border backdrop-blur-md shadow-md text-[11px] font-medium transition-all active:scale-95 cursor-pointer ${
                isLight
                  ? 'bg-white/90 hover:bg-white text-[#121316] border-[#e2e4ea]'
                  : 'bg-[#181923]/90 hover:bg-[#252837] text-white border-[#2b2e3e]'
              }`}
              title="Open Fullscreen Zoom"
              aria-label="Open Fullscreen Zoom"
            >
              <Maximize2 className="w-3.5 h-3.5 text-[#ff5500]" />
              <span className="font-semibold text-[10.5px]">Zoom</span>
            </button>
          </div>

          {/* Right: Technical Metadata Panel */}
          <div className={`w-full md:w-88 p-5 sm:p-6 border-t md:border-t-0 md:border-l flex flex-col justify-between overflow-y-auto text-[13px] flex-1 min-h-0 transition-colors ${
            isLight
              ? 'bg-white border-[#e8e5df] text-[#121316]'
              : 'bg-[#111218] border-[#20222f] text-white'
          }`}>
            <div className="space-y-5">
            {/* Title & Heart Action */}
            <div>
              {isAiSearchActive && previewAsset.relevanceScore !== undefined && (
                <div className="mb-2">
                  <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-mono font-bold ${
                    isLight
                      ? 'bg-[#fff4ec] border border-[#ffd7bd] text-[#ff5500]'
                      : 'bg-[#ff5500]/15 border border-[#ff5500]/30 text-[#ff8a24]'
                  }`}>
                    <Sparkles className="w-3 h-3" />
                    <span>{previewAsset.relevanceScore}% MATCH</span>
                  </span>
                </div>
              )}

              <div className="flex items-start justify-between gap-3">
                <h2 className={`text-base sm:text-lg font-bold tracking-tight break-all ${
                  isLight ? 'text-[#121316]' : 'text-white'
                }`}>
                  {previewAsset.fileName}
                </h2>
                <div className="flex items-center gap-1.5 shrink-0 pt-0.5">
                  <button
                    type="button"
                    onClick={handleToggleFavorite}
                    className={`compact-btn w-6 h-6 min-w-[24px] max-w-[24px] min-h-[24px] max-h-[24px] p-0 rounded-md flex items-center justify-center shrink-0 transition-colors cursor-pointer border ${
                      previewAsset.isFavourite
                        ? 'is-favorite text-red-500 border-red-500/30 bg-red-500/10'
                        : isLight
                        ? 'border-[#e2ded7] bg-[#f4f2ee] hover:bg-[#ebe7e0] text-[#525866] hover:text-[#121316]'
                        : 'border-[#2b2e3e] bg-[#181923]/90 hover:bg-[#252837] text-[#717688] hover:text-white'
                    }`}
                    title={previewAsset.isFavourite ? 'Remove from favorites' : 'Add to favorites'}
                    aria-label={previewAsset.isFavourite ? 'Remove from favorites' : 'Add to favorites'}
                  >
                    <Heart className={`w-3.5 h-3.5 ${previewAsset.isFavourite ? 'fill-current text-red-500' : ''}`} />
                  </button>
                  <button
                    type="button"
                    onClick={() => setPreviewAsset(null)}
                    className={`hidden md:flex compact-btn w-6 h-6 min-w-[24px] max-w-[24px] min-h-[24px] max-h-[24px] p-0 rounded-md transition-colors cursor-pointer border items-center justify-center shrink-0 ${
                      isLight
                        ? 'bg-[#f4f2ee] hover:bg-[#ebe7e0] text-[#525866] hover:text-[#121316] border-[#e2ded7]'
                        : 'bg-[#181923]/90 hover:bg-[#252837] text-[#717688] hover:text-white border-[#2b2e3e]'
                    }`}
                    title="Close modal (Esc)"
                    aria-label="Close modal"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
              <p className={`text-xs mt-1 leading-relaxed ${
                isLight ? 'text-[#525866]' : 'text-[#9ea3b8]'
              }`}>
                {previewAsset.title}
              </p>
            </div>

            {/* Technical Specifications Grid */}
            <div className={`grid grid-cols-2 gap-2.5 p-3.5 rounded-2xl border text-xs ${
              isLight
                ? 'bg-[#faf8f5] border-[#e8e5df]'
                : 'bg-[#141620] border-[#232635]'
            }`}>
              <div>
                <span className={`text-[10px] block uppercase font-semibold ${isLight ? 'text-[#64748b]' : 'text-[#717688]'}`}>Category</span>
                <span className={`font-medium ${isLight ? 'text-[#121316]' : 'text-white'}`}>{previewAsset.category}</span>
              </div>
              <div>
                <span className={`text-[10px] block uppercase font-semibold ${isLight ? 'text-[#64748b]' : 'text-[#717688]'}`}>Resolution</span>
                <span className={`font-mono ${isLight ? 'text-[#121316]' : 'text-white'}`}>{previewAsset.resolution}</span>
              </div>
              <div>
                <span className={`text-[10px] block uppercase font-semibold ${isLight ? 'text-[#64748b]' : 'text-[#717688]'}`}>File Format</span>
                <span className={`uppercase font-mono ${isLight ? 'text-[#121316]' : 'text-white'}`}>{previewAsset.fileFormat}</span>
              </div>
              <div>
                <span className={`text-[10px] block uppercase font-semibold ${isLight ? 'text-[#64748b]' : 'text-[#717688]'}`}>Size</span>
                <span className={`font-mono ${isLight ? 'text-[#121316]' : 'text-white'}`}>{previewAsset.fileSize}</span>
              </div>
              <div>
                <span className={`text-[10px] block uppercase font-semibold ${isLight ? 'text-[#64748b]' : 'text-[#717688]'}`}>Orientation</span>
                <span className={`capitalize ${isLight ? 'text-[#121316]' : 'text-white'}`}>{previewAsset.orientation}</span>
              </div>
              <div>
                <span className={`text-[10px] block uppercase font-semibold ${isLight ? 'text-[#64748b]' : 'text-[#717688]'}`}>Dominant Color</span>
                <span className={`capitalize ${isLight ? 'text-[#121316]' : 'text-white'}`}>{previewAsset.dominantColor}</span>
              </div>
            </div>

            {/* Tags */}
            {previewAsset.tags && previewAsset.tags.length > 0 && (
              <div>
                <span className={`text-[10px] uppercase font-semibold tracking-wider block mb-2 ${
                  isLight ? 'text-[#64748b]' : 'text-[#717688]'
                }`}>
                  Semantic Attributes
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {previewAsset.tags.map(tag => (
                    <span
                      key={tag}
                      className={`px-2.5 py-1 rounded-lg border text-[11px] ${
                        isLight
                          ? 'bg-[#f4f2ee] border-[#e2ded7] text-[#525866]'
                          : 'bg-[#161822] border-[#252837] text-[#9ea3b8]'
                      }`}
                    >
                      #{tag}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Modal Actions: Download button, with Share and Copy icons beside it */}
          <div className={`pt-3.5 sm:pt-4 border-t mt-3 sm:mt-4 flex items-center gap-2 shrink-0 sticky bottom-0 z-10 ${
            isLight ? 'bg-white border-[#f0ede8]' : 'bg-[#111218] border-[#1e202d]'
          }`}>
            <button
              type="button"
              onClick={handleDownload}
              className={`flex-1 h-[36px] min-h-[36px] max-h-[36px] flex items-center justify-center gap-2 px-4 rounded-xl font-semibold text-[12px] transition-all cursor-pointer shadow-xs active:scale-98 ${
                isLight
                  ? 'bg-[#121316] text-white hover:bg-black'
                  : 'bg-white text-black hover:bg-neutral-200'
              }`}
              title="Download image"
            >
              <Download className="w-4 h-4" />
              <span>Download</span>
            </button>

            <button
              type="button"
              onClick={handleShare}
              className={`compact-btn h-[36px] w-[36px] min-h-[36px] max-h-[36px] min-w-[36px] max-w-[36px] p-0 rounded-xl border flex items-center justify-center transition-colors cursor-pointer shrink-0 shadow-xs ${
                isLight
                  ? 'border-[#e2e4ea] bg-white hover:bg-[#f5f3ef] text-[#525866] hover:text-[#121316]'
                  : 'border-[#292c3d] bg-[#161823] hover:bg-[#1d202e] text-[#717688] hover:text-white'
              }`}
              title="Share asset link"
              aria-label="Share asset link"
            >
              <Share2 className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={handleCopyId}
              className={`compact-btn h-[36px] w-[36px] min-h-[36px] max-h-[36px] min-w-[36px] max-w-[36px] p-0 rounded-xl border flex items-center justify-center transition-colors cursor-pointer shrink-0 shadow-xs ${
                isLight
                  ? 'border-[#e2e4ea] bg-white hover:bg-[#f5f3ef] text-[#525866] hover:text-[#121316]'
                  : 'border-[#292c3d] bg-[#161823] hover:bg-[#1d202e] text-[#717688] hover:text-white'
              }`}
              title="Copy asset ID"
              aria-label="Copy asset ID"
            >
              <Copy className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>

    {/* Fullscreen Zoom Lightbox */}
    {isFullscreenZoom && (
      <div
        className="fixed inset-0 z-[100] bg-black/95 backdrop-blur-2xl flex flex-col select-none animate-fade-in"
        onClick={e => {
          if (e.target === e.currentTarget) setIsFullscreenZoom(false);
        }}
      >
        {/* Top Bar */}
        <div className="h-14 px-4 sm:px-6 border-b border-white/10 flex items-center justify-between shrink-0 bg-black/60 backdrop-blur-md z-30">
          {/* Left: Asset File Name & Dimensions */}
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="font-semibold text-sm text-white truncate max-w-[170px] sm:max-w-md">
              {previewAsset.fileName}
            </span>
            <span className="hidden sm:inline-flex text-[11px] font-mono text-[#9ea3b8] px-2 py-0.5 rounded-md bg-white/5 border border-white/10">
              {previewAsset.resolution}
            </span>
          </div>

          {/* Right: Zoom Controls */}
          <div className="flex items-center gap-1.5 sm:gap-2">
            {/* Zoom Percentage */}
            <span className="font-mono text-[11px] font-medium text-[#9ea3b8] px-2 py-1 rounded-lg bg-white/5 border border-white/10 tabular-nums">
              {Math.round(zoomLevel * 100)}%
            </span>

            {/* Zoom Out Button */}
            <button
              type="button"
              onClick={handleZoomOut}
              disabled={zoomLevel <= 1}
              className="w-8 h-8 rounded-lg border border-white/10 bg-white/5 hover:bg-white/10 text-white disabled:opacity-30 disabled:cursor-not-allowed flex items-center justify-center transition-colors cursor-pointer"
              title="Zoom Out (-)"
              aria-label="Zoom Out"
            >
              <ZoomOut className="w-4 h-4" />
            </button>

            {/* Reset Zoom Button */}
            <button
              type="button"
              onClick={handleResetZoom}
              className="px-2.5 h-8 rounded-lg border border-white/10 bg-white/5 hover:bg-white/10 text-white text-[11px] font-mono flex items-center justify-center transition-colors cursor-pointer"
              title="Reset to Fit (0)"
              aria-label="Reset Zoom"
            >
              Fit
            </button>

            {/* Zoom In Button */}
            <button
              type="button"
              onClick={handleZoomIn}
              disabled={zoomLevel >= 3}
              className="w-8 h-8 rounded-lg border border-white/10 bg-white/5 hover:bg-white/10 text-white disabled:opacity-30 disabled:cursor-not-allowed flex items-center justify-center transition-colors cursor-pointer"
              title="Zoom In (+)"
              aria-label="Zoom In"
            >
              <ZoomIn className="w-4 h-4" />
            </button>

            <div className="w-[1px] h-5 bg-white/10 mx-1" />

            {/* Close Fullscreen Button */}
            <button
              type="button"
              onClick={() => setIsFullscreenZoom(false)}
              className="w-8 h-8 rounded-lg border border-white/15 bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors cursor-pointer active:scale-95"
              title="Close Fullscreen (Esc)"
              aria-label="Close Fullscreen"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Viewport Canvas */}
        <div
          className={`flex-1 relative overflow-hidden flex items-center justify-center p-4 sm:p-8 ${
            zoomLevel > 1 ? (isDragging ? 'cursor-grabbing' : 'cursor-grab') : 'cursor-zoom-in'
          }`}
          onMouseDown={handleCanvasMouseDown}
          onMouseMove={handleCanvasMouseMove}
          onMouseUp={handleCanvasMouseUp}
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
          onClick={handleCanvasClick}
        >
          <div
            style={{
              transform: `translate(${panOffset.x}px, ${panOffset.y}px) scale(${zoomLevel})`,
              transition: isDragging ? 'none' : 'transform 0.2s cubic-bezier(0.16, 1, 0.3, 1)',
              transformOrigin: 'center center'
            }}
            className="max-h-full max-w-full flex items-center justify-center"
          >
            <img
              src={previewAsset.imageUrl}
              alt={previewAsset.title}
              draggable={false}
              className="max-h-[82vh] max-w-[90vw] object-contain rounded-xl shadow-2xl pointer-events-none"
              onError={e => {
                (e.target as HTMLImageElement).src = `https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=1000&auto=format&fit=crop&q=80`;
              }}
            />
          </div>
        </div>

        {/* Bottom Hint */}
        <div className="h-9 px-4 border-t border-white/10 flex items-center justify-center text-[11px] text-[#717688] shrink-0 bg-black/60">
          <span>Tap/click to {zoomLevel > 1 ? 'reset' : 'zoom'} · Drag to pan · Esc to close</span>
        </div>
      </div>
    )}
  </>
  );
};
