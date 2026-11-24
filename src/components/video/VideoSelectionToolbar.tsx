import React from 'react';
import { Download, FolderPlus, Link as LinkIcon, X } from '../ui/icons';
import { useVideoLibrary } from '../../context/VideoLibraryContext';
import { useToast } from '../../context/ToastContext';

export const VideoSelectionToolbar: React.FC = () => {
  const {
    selectedVideoIds,
    clearVideoSelection,
    downloadSelectedVideosZip,
    copySelectedVideoLinks
  } = useVideoLibrary();
  const { showToast } = useToast();

  if (selectedVideoIds.length === 0) return null;

  const handleAddToCollection = () => {
    showToast(`Added ${selectedVideoIds.length} video(s) to collection "Video-campaigns"`, 'success');
    clearVideoSelection();
  };

  return (
    <div className="fixed bottom-6 left-1/2 transform -translate-x-1/2 z-40 flex items-center gap-3 px-4 py-2.5 rounded-2xl bg-[#14151e]/95 backdrop-blur-md border border-[#2b2e3e] shadow-[0_10px_35px_rgba(0,0,0,0.6)] text-xs animate-slide-up">
      <div className="flex items-center gap-2 pr-3 border-r border-[#262836]">
        <span className="font-bold text-white px-2 py-0.5 bg-[#ff5500] rounded-md text-[11px]">
          {selectedVideoIds.length} selected
        </span>
      </div>

      <div className="flex items-center gap-2">
        <button type="button"
          onClick={downloadSelectedVideosZip}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white text-black font-semibold hover:bg-neutral-200 transition-all cursor-pointer shadow-xs active:scale-95"
          title="Download selected videos ZIP"
        >
          <Download className="w-3.5 h-3.5" />
          <span>Download</span>
        </button>

        <button type="button"
          onClick={handleAddToCollection}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#1d1f2a] border border-[#2d3040] text-[#d0d3de] hover:text-white hover:border-[#ff5500]/50 transition-all cursor-pointer"
          title="Add to Collection"
        >
          <FolderPlus className="w-3.5 h-3.5 text-[#ff8a24]" />
          <span>Add to Collection</span>
        </button>

        <button type="button"
          onClick={copySelectedVideoLinks}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#1d1f2a] border border-[#2d3040] text-[#d0d3de] hover:text-white hover:border-[#ff5500]/50 transition-all cursor-pointer"
          title="Copy Links"
        >
          <LinkIcon className="w-3.5 h-3.5" />
          <span>Copy Links</span>
        </button>

        <button type="button"
          onClick={clearVideoSelection}
          className="p-1.5 text-[#727685] hover:text-white rounded-lg hover:bg-[#20222e] transition-colors cursor-pointer ml-1"
          title="Clear selection"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
