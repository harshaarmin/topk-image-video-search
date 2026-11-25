import React from 'react';
import { Download, Copy, FolderPlus, X, FileSpreadsheet, FileCode } from '../ui/icons';
import { VideoScene, VideoAsset } from '../../types/video';
import { useVideoLibrary } from '../../context/VideoLibraryContext';

interface SceneSelectionToolbarProps {
  scenes: VideoScene[];
  video: VideoAsset;
}

export const SceneSelectionToolbar: React.FC<SceneSelectionToolbarProps> = ({ scenes, video }) => {
  const {
    selectedSceneIds,
    clearSceneSelection,
    exportSelectedScenesCSV,
    exportSelectedScenesJSON
  } = useVideoLibrary();

  if (selectedSceneIds.length === 0) return null;

  const handleCopyTimestamps = async () => {
    const selected = scenes.filter((s) => selectedSceneIds.includes(s.id));
    const lines = selected.map((s) => `${s.title}: ${s.startTimeFormatted} - ${s.endTimeFormatted}`);
    await navigator.clipboard.writeText(lines.join('\n'));
    alert(`Copied ${selected.length} scene timestamp(s) to clipboard!`);
  };

  return (
    <div className="fixed bottom-6 left-1/2 transform -translate-x-1/2 z-40 flex items-center gap-3 px-4 py-2.5 rounded-2xl bg-[#14151e]/95 backdrop-blur-md border border-[#2b2e3e] shadow-[0_10px_35px_rgba(0,0,0,0.6)] text-xs animate-slide-up">
      <div className="flex items-center gap-2 pr-3 border-r border-[#262836]">
        <span className="font-bold text-white px-2 py-0.5 bg-[#FF8A24] rounded-md text-[11px]">
          {selectedSceneIds.length} scenes selected
        </span>
      </div>

      <div className="flex items-center gap-2">
        {/* Copy Timestamps */}
        <button type="button"
          onClick={handleCopyTimestamps}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#1d1f2a] border border-[#2d3040] text-[#9ea3b8] hover:text-white hover:border-[#42465c] transition-all cursor-pointer shadow-xs active:scale-95"
          title="Copy Timestamps"
        >
          <Copy className="w-3.5 h-3.5 text-[#FF8A24]" />
          <span>Copy Timestamps</span>
        </button>

        {/* Export CSV */}
        <button type="button"
          onClick={() => exportSelectedScenesCSV(scenes, video)}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#1d1f2a] border border-[#2d3040] text-[#9ea3b8] hover:text-white hover:border-[#42465c] transition-all cursor-pointer shadow-xs active:scale-95"
          title="Export as CSV"
        >
          <FileSpreadsheet className="w-3.5 h-3.5" />
          <span>Export CSV</span>
        </button>

        {/* Export JSON */}
        <button type="button"
          onClick={() => exportSelectedScenesJSON(scenes, video)}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#1d1f2a] border border-[#2d3040] text-[#9ea3b8] hover:text-white hover:border-[#42465c] transition-all cursor-pointer shadow-xs active:scale-95"
          title="Export as JSON"
        >
          <FileCode className="w-3.5 h-3.5" />
          <span>Export JSON</span>
        </button>

        {/* Add Scenes to Collection */}
        <button type="button"
          onClick={() => alert(`Added ${selectedSceneIds.length} scene(s) to collection`)}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#1d1f2a] border border-[#2d3040] text-[#9ea3b8] hover:text-white hover:border-[#42465c] transition-all cursor-pointer shadow-xs active:scale-95"
          title="Add to Collection"
        >
          <FolderPlus className="w-3.5 h-3.5 text-[#FF8A24]" />
          <span>Add to Collection</span>
        </button>

        {/* Clear */}
        <button type="button"
          onClick={clearSceneSelection}
          className="p-1.5 text-[#717688] hover:text-white rounded-lg hover:bg-[#20222e] transition-colors cursor-pointer ml-1"
          title="Clear scene selection"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
