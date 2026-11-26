import React from 'react';
import { FolderPlus, Link as LinkIcon } from '../ui/icons';
import { useVideoLibrary } from '../../context/VideoLibraryContext';
import { useToast } from '../../context/ToastContext';
import { useTheme } from '../../context/ThemeContext';
import { FloatingSelectionToolbar } from '../shared/FloatingSelectionToolbar';

export const VideoSelectionToolbar: React.FC = () => {
  const {
    selectedVideoIds,
    clearVideoSelection,
    downloadSelectedVideosZip,
    copySelectedVideoLinks
  } = useVideoLibrary();
  const { showToast } = useToast();
  const { theme } = useTheme();
  const isLight = theme === 'light';

  const handleAddToCollection = () => {
    showToast(`Added ${selectedVideoIds.length} video(s) to collection "Video-campaigns"`, 'success');
    clearVideoSelection();
  };

  const actionsSlot = (
    <>
      <button
        type="button"
        onClick={handleAddToCollection}
        className={`flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl border text-[11px] sm:text-[12px] cursor-pointer hover:border-[#ff5500]/50 transition-colors shrink-0 ${
          isLight
            ? 'bg-white border-[#e2e4ea] text-[#525866] hover:text-[#121316] shadow-2xs'
            : 'bg-[#1d1f2a] border-[#2d3040] text-[#9ea3b8] hover:text-white'
        }`}
        title="Add to Collection"
      >
        <FolderPlus className="w-3.5 h-3.5 text-[#ff5500]" />
        <span className="hidden sm:inline">Add to Collection</span>
      </button>

      <button
        type="button"
        onClick={copySelectedVideoLinks}
        className={`flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl border text-[11px] sm:text-[12px] cursor-pointer hover:border-[#ff5500]/50 transition-colors shrink-0 ${
          isLight
            ? 'bg-white border-[#e2e4ea] text-[#525866] hover:text-[#121316] shadow-2xs'
            : 'bg-[#1d1f2a] border-[#2d3040] text-[#9ea3b8] hover:text-white'
        }`}
        title="Copy Links"
      >
        <LinkIcon className="w-3.5 h-3.5" />
        <span className="hidden sm:inline">Copy Links</span>
      </button>
    </>
  );

  return (
    <FloatingSelectionToolbar
      selectedCount={selectedVideoIds.length}
      onClearSelection={clearVideoSelection}
      onDownload={downloadSelectedVideosZip}
      downloadLabel="Download ZIP"
      downloadTitle="Download selected videos ZIP"
      actionsSlot={actionsSlot}
    />
  );
};
