import React, { useEffect } from 'react';
import { useLibrary } from '../../context/LibraryContext';
import { X, Download, Heart, FolderPlus, Tag, Calendar, Layers, Check } from 'lucide-react';

export const AssetDetailModal: React.FC = () => {
  const {
    previewAsset,
    setPreviewAsset,
    downloadSingleAsset,
    toggleFavourite,
    collections,
    addSelectedToCollection,
    toggleSelectAsset,
    selectedAssetIds
  } = useLibrary();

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

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 sm:p-6 md:p-8 animate-fade-in">
      <div
        className="relative w-full max-w-4xl max-h-[90vh] bg-[#121318] border border-[#242632] rounded-2xl shadow-2xl flex flex-col md:flex-row overflow-hidden"
        onClick={e => e.stopPropagation()}
      >
        {/* Close Button */}
        <button
          onClick={() => setPreviewAsset(null)}
          className="absolute top-4 right-4 z-20 p-2 rounded-full bg-[#1c1d25]/80 hover:bg-[#252733] text-[#8e929e] hover:text-white transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Left Side: Large Image Preview */}
        <div className="flex-1 bg-[#090a0d] p-6 flex items-center justify-center min-h-[300px] md:min-h-[500px]">
          <img
            src={previewAsset.imageUrl}
            alt={previewAsset.title}
            className="max-h-[70vh] max-w-full object-contain rounded-lg shadow-lg"
            onError={e => {
              (e.target as HTMLImageElement).src = `https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=1000&auto=format&fit=crop&q=80`;
            }}
          />
        </div>

        {/* Right Side: Metadata Panel */}
        <div className="w-full md:w-80 bg-[#121318] p-6 border-t md:border-t-0 md:border-l border-[#20222a] flex flex-col justify-between overflow-y-auto text-[13px]">
          <div className="space-y-4">
            {/* Header info */}
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="px-2 py-0.5 rounded bg-[#1e202a] border border-[#2d303f] text-[10px] font-mono text-[#9ea2b0]">
                  {previewAsset.id}
                </span>
                {previewAsset.relevanceScore && (
                  <span className="px-2 py-0.5 rounded bg-white text-black text-[10px] font-bold">
                    {previewAsset.relevanceScore}% MATCH
                  </span>
                )}
              </div>
              <h2 className="text-base font-semibold text-white tracking-tight break-all">
                {previewAsset.fileName}
              </h2>
              <p className="text-xs text-[#8e929e] mt-0.5">{previewAsset.title}</p>
            </div>

            {/* Technical Specs Grid */}
            <div className="grid grid-cols-2 gap-2 p-3 rounded-xl bg-[#16171d] border border-[#22242e] text-xs">
              <div>
                <span className="text-[10px] text-[#636775] block uppercase font-medium">Resolution</span>
                <span className="text-white font-medium">{previewAsset.resolution}</span>
              </div>
              <div>
                <span className="text-[10px] text-[#636775] block uppercase font-medium">Format</span>
                <span className="text-white font-medium">{previewAsset.fileFormat}</span>
              </div>
              <div>
                <span className="text-[10px] text-[#636775] block uppercase font-medium">Size</span>
                <span className="text-white font-medium">{previewAsset.fileSize}</span>
              </div>
              <div>
                <span className="text-[10px] text-[#636775] block uppercase font-medium">Orientation</span>
                <span className="text-white font-medium capitalize">{previewAsset.orientation}</span>
              </div>
              <div>
                <span className="text-[10px] text-[#636775] block uppercase font-medium">Category</span>
                <span className="text-white font-medium">{previewAsset.category}</span>
              </div>
              <div>
                <span className="text-[10px] text-[#636775] block uppercase font-medium">Colorway</span>
                <span className="text-white font-medium capitalize">{previewAsset.dominantColor}</span>
              </div>
            </div>

            {/* Tags */}
            <div>
              <div className="flex items-center gap-1.5 text-xs text-[#757989] mb-2 font-medium">
                <Tag className="w-3.5 h-3.5" />
                <span>Indexed Attributes & Tags</span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {previewAsset.tags.map(t => (
                  <span
                    key={t}
                    className="px-2 py-0.5 rounded-md bg-[#181920] border border-[#262833] text-[11px] text-[#c4c7d2]"
                  >
                    {t}
                  </span>
                ))}
              </div>
            </div>

            {/* Photographer & Date */}
            <div className="text-xs text-[#707482] space-y-1">
              {previewAsset.photographer && (
                <p>Photographer: <strong className="text-[#a5a9b7]">{previewAsset.photographer}</strong></p>
              )}
              <p>Added: <strong className="text-[#a5a9b7]">{new Date(previewAsset.addedAt).toLocaleDateString()}</strong></p>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="pt-4 border-t border-[#1e2028] space-y-2 mt-4">
            <div className="flex items-center gap-2">
              <button
                onClick={() => toggleSelectAsset(previewAsset.id)}
                className={`flex-1 py-2 rounded-lg text-xs font-medium border flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
                  isSelected
                    ? 'bg-white text-black border-white'
                    : 'bg-[#181920] text-white border-[#2b2d39] hover:bg-[#20222b]'
                }`}
              >
                {isSelected && <Check className="w-3.5 h-3.5" />}
                <span>{isSelected ? 'Selected' : 'Select asset'}</span>
              </button>

              <button
                onClick={() => toggleFavourite(previewAsset.id)}
                className={`p-2 rounded-lg border border-[#2b2d39] bg-[#181920] transition-colors cursor-pointer ${
                  previewAsset.isFavourite ? 'text-red-500' : 'text-[#8e929e] hover:text-white'
                }`}
                title="Favourite"
              >
                <Heart className={`w-4 h-4 ${previewAsset.isFavourite ? 'fill-current' : ''}`} />
              </button>
            </div>

            <button
              onClick={() => downloadSingleAsset(previewAsset)}
              className="w-full py-2 rounded-lg bg-white text-black font-semibold text-xs hover:bg-neutral-200 transition-colors flex items-center justify-center gap-1.5 cursor-pointer shadow-xs"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download High-Res ({previewAsset.resolution})</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
