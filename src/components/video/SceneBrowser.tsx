import React, { useState } from 'react';
import { X, Search, Check, Play, ArrowUpDown, Download } from '../ui/icons';
import { VideoScene } from '../../types/video';

interface SceneBrowserProps {
  isOpen: boolean;
  onClose: () => void;
  scenes: VideoScene[];
  currentTime: number;
  selectedSceneIds: string[];
  onPlayScene: (scene: VideoScene) => void;
  onToggleSelectScene: (sceneId: string) => void;
  onDownloadScene?: (scene: VideoScene) => void;
  onDownloadSelected?: () => void;
}

export const SceneBrowser: React.FC<SceneBrowserProps> = ({
  isOpen,
  onClose,
  scenes,
  currentTime,
  selectedSceneIds,
  onPlayScene,
  onToggleSelectScene,
  onDownloadScene,
  onDownloadSelected
}) => {
  const [filterQuery, setFilterQuery] = useState('');
  const [sortOrder, setSortOrder] = useState<'time' | 'relevance'>('time');

  if (!isOpen) return null;

  const filtered = scenes.filter(
    (s) =>
      s.title.toLowerCase().includes(filterQuery.toLowerCase()) ||
      s.description.toLowerCase().includes(filterQuery.toLowerCase()) ||
      s.tags.some((t) => t.toLowerCase().includes(filterQuery.toLowerCase()))
  );

  const sorted = [...filtered].sort((a, b) => {
    if (sortOrder === 'relevance') {
      return (b.relevanceScore || 0) - (a.relevanceScore || 0);
    }
    return a.startSeconds - b.startSeconds;
  });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-end bg-black/75 backdrop-blur-xs animate-fade-in">
      {/* Backdrop click */}
      <div className="flex-1 h-full" onClick={onClose} />

      {/* Slide-in Drawer Container */}
      <div className="relative w-full max-w-xl h-full bg-[#0d0e12] border-l border-[#22242f] flex flex-col shadow-2xl animate-slide-left overflow-hidden">
        {/* Header */}
        <div className="p-4 border-b border-[#1c1d26] flex items-center justify-between">
          <div>
            <h2 className="text-base font-bold text-white flex items-center gap-2">
              <span>All Detected Scenes</span>
              <span className="text-xs px-2 py-0.5 rounded-full bg-[#FF8A24]/15 text-[#FF8A24] font-semibold border border-[#FF8A24]/30">
                {scenes.length} Scenes
              </span>
            </h2>
            <p className="text-xs text-[#717688] mt-0.5">
              Explore, preview, and select segmented temporal intervals.
            </p>
          </div>

          <button type="button"
            onClick={onClose}
            className="p-2 rounded-xl bg-[#161720] hover:bg-[#20222f] text-[#717688] hover:text-white transition-colors cursor-pointer"
            title="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Search & Sort Controls */}
        <div className="p-3 border-b border-[#191a24] flex items-center gap-2 text-xs">
          <div className="relative flex-1 flex items-center bg-[#13141a] border border-[#242633] rounded-xl px-3 py-1.5">
            <Search className="w-3.5 h-3.5 text-[#717688] mr-2" />
            <input
              type="text"
              value={filterQuery}
              onChange={(e) => setFilterQuery(e.target.value)}
              placeholder="Search scenes by description or tag..."
              className="w-full bg-transparent text-white placeholder-[#717688] focus:outline-none"
            />
          </div>

          <div className="flex items-center gap-1 bg-[#13141a] border border-[#242633] rounded-xl p-0.5">
            <button type="button"
              onClick={() => setSortOrder('time')}
              className={`px-2.5 py-1 rounded-lg cursor-pointer transition-colors ${
                sortOrder === 'time' ? 'bg-[#FF8A24] text-white font-bold' : 'text-[#717688] hover:text-white'
              }`}
            >
              Time
            </button>
            <button type="button"
              onClick={() => setSortOrder('relevance')}
              className={`px-2.5 py-1 rounded-lg cursor-pointer transition-colors ${
                sortOrder === 'relevance' ? 'bg-[#FF8A24] text-white font-bold' : 'text-[#717688] hover:text-white'
              }`}
            >
              Match %
            </button>
          </div>
        </div>

        {/* Scene List */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {sorted.map((scene) => {
            const isPlayingThis = currentTime >= scene.startSeconds && currentTime <= scene.endSeconds;
            const isSelected = selectedSceneIds.includes(scene.id);

            return (
              <div
                key={scene.id}
                onClick={() => {
                  onPlayScene(scene);
                  onClose();
                }}
                className={`group flex items-center gap-3 p-2.5 rounded-xl border transition-all cursor-pointer ${
                  isPlayingThis
                    ? 'bg-[#181925] border-[#FF8A24] shadow-md'
                    : isSelected
                    ? 'bg-[#151620] border-[#FF8A24]/70'
                    : 'bg-[#121319] border-[#20222e] hover:border-[#373a4c] hover:bg-[#161722]'
                }`}
              >
                {/* Checkbox */}
                <div
                  onClick={(e) => {
                    e.stopPropagation();
                    onToggleSelectScene(scene.id);
                  }}
                  className={`flex items-center justify-center w-5 h-5 rounded-md border transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-[#FF8A24] border-[#FF8A24] text-white'
                      : 'border-[#3c3f4e] hover:border-white text-transparent'
                  }`}
                >
                  <Check className="w-3.5 h-3.5 stroke-[3]" />
                </div>

                {/* Thumbnail */}
                <div className="relative w-24 h-15 rounded-lg overflow-hidden bg-black shrink-0">
                  <img
                    src={scene.thumbnailUrl}
                    alt={scene.title}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-black/30 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                    <Play className="w-4 h-4 fill-white text-white" />
                  </div>
                </div>

                {/* Details */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold text-[#FF8A24] uppercase">
                      Scene {scene.sceneNumber}
                    </span>
                    {scene.relevanceScore !== undefined && (
                      <span className="text-[10px] font-mono text-[#717688]">
                        {scene.startTimeFormatted} – {scene.endTimeFormatted}
                      </span>
                    )}
                  </div>
                  <h4 className="text-xs font-semibold text-white truncate mt-0.5">
                    {scene.title}
                  </h4>
                  <p className="text-[11px] text-[#717688] line-clamp-1 mt-0.5">
                    {scene.description}
                  </p>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  {onDownloadScene && (
                    <button type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onDownloadScene(scene);
                      }}
                      className="p-1.5 rounded-lg bg-[#181922] hover:bg-[#FF8A24] text-[#717688] hover:text-white transition-all cursor-pointer"
                      title={`Download Scene ${scene.sceneNumber} clip`}
                    >
                      <Download className="w-3.5 h-3.5" />
                    </button>
                  )}

                  {/* Score */}
                  {scene.relevanceScore !== undefined && (
                    <div className="px-2 py-0.5 rounded bg-[#181922] border border-[#272938] text-[11px] font-bold text-white shrink-0">
                      {scene.relevanceScore}%
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Bottom Selected Actions Bar */}
        {selectedSceneIds.length > 0 && onDownloadSelected && (
          <div className="p-3 border-t border-[#1c1d28] bg-[#101117] flex items-center justify-between">
            <span className="text-xs text-[#9ea3b8]">
              <strong className="text-white">{selectedSceneIds.length}</strong> scenes selected
            </span>
            <button type="button"
              onClick={onDownloadSelected}
              className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-[#FF8A24] hover:bg-[#ff983d] text-white text-xs font-bold transition-all cursor-pointer shadow-md"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download Selected ({selectedSceneIds.length})</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
