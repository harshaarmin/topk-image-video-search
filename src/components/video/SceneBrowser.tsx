import React, { useState } from 'react';
import { X, Search, Check, Play, ArrowUpDown, Download } from '../ui/icons';
import { VideoScene } from '../../types/video';
import { useTheme } from '../../context/ThemeContext';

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
  const { theme } = useTheme();
  const isLight = theme === 'light';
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
      <div className={`relative w-full max-w-xl h-full border-l flex flex-col shadow-2xl animate-slide-left overflow-hidden transition-colors ${
        isLight ? 'bg-white border-[#e2e4ea]' : 'bg-[#080808] border-[#222222]'
      }`}>
        {/* Header */}
        <div className={`p-4 border-b flex items-center justify-between ${
          isLight ? 'border-[#e8e5df]' : 'border-[#161616]'
        }`}>
          <div>
            <h2 className={`text-base font-bold flex items-center gap-2 ${
              isLight ? 'text-[#121316]' : 'text-white'
            }`}>
              <span>All Detected Scenes</span>
              <span className={`text-xs px-2 py-0.5 rounded-full font-semibold border ${
                isLight
                  ? 'bg-[#fff4ec] text-[#ff5500] border-[#ffd7bd]'
                  : 'bg-[#ff5500]/15 text-[#ff8a24] border-[#ff5500]/30'
              }`}>
                {scenes.length} Scenes
              </span>
            </h2>
            <p className={`text-xs mt-0.5 ${isLight ? 'text-[#525866]' : 'text-[#717688]'}`}>
              Explore, preview, and select segmented temporal intervals.
            </p>
          </div>

          <button type="button"
            onClick={onClose}
            className={`p-2 rounded-xl transition-colors cursor-pointer ${
              isLight
                ? 'bg-[#f4f2ee] hover:bg-[#eae7e0] text-[#525866] hover:text-[#121316]'
                : 'bg-[#101010] hover:bg-[#1f1f1f] text-[#717688] hover:text-white'
            }`}
            title="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Search & Sort Controls */}
        <div className={`p-3 border-b flex items-center gap-2 text-xs ${
          isLight ? 'border-[#e8e5df]' : 'border-[#141414]'
        }`}>
          <div className={`relative flex-1 flex items-center border rounded-xl px-3 py-1.5 ${
            isLight
              ? 'bg-[#f8f6f2] border-[#e2e4ea] text-[#121316]'
              : 'bg-[#0e0e0e] border-[#222222] text-white'
          }`}>
            <Search className={`w-3.5 h-3.5 mr-2 ${isLight ? 'text-[#8d95a5]' : 'text-[#717688]'}`} />
            <input
              type="text"
              value={filterQuery}
              onChange={(e) => setFilterQuery(e.target.value)}
              placeholder="Search scenes by description or tag..."
              className={`w-full bg-transparent focus:outline-none ${
                isLight ? 'text-[#121316] placeholder-[#8d95a5]' : 'text-white placeholder-[#717688]'
              }`}
            />
          </div>

          <div className={`flex items-center gap-1 border rounded-xl p-0.5 ${
            isLight ? 'bg-[#f4f2ee] border-[#e2e4ea]' : 'bg-[#0e0e0e] border-[#222222]'
          }`}>
            <button type="button"
              onClick={() => setSortOrder('time')}
              className={`px-2.5 py-1 rounded-lg cursor-pointer transition-colors ${
                sortOrder === 'time'
                  ? 'bg-[#ff5500] text-white font-bold'
                  : isLight
                  ? 'text-[#525866] hover:text-[#121316]'
                  : 'text-[#717688] hover:text-white'
              }`}
            >
              Time
            </button>
            <button type="button"
              onClick={() => setSortOrder('relevance')}
              className={`px-2.5 py-1 rounded-lg cursor-pointer transition-colors ${
                sortOrder === 'relevance'
                  ? 'bg-[#ff5500] text-white font-bold'
                  : isLight
                  ? 'text-[#525866] hover:text-[#121316]'
                  : 'text-[#717688] hover:text-white'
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
                    ? isLight
                      ? 'bg-[#fff4ec] border-[#ff5500] shadow-sm'
                      : 'bg-[#141414] border-[#FF8A24] shadow-md'
                    : isSelected
                    ? isLight
                      ? 'bg-[#fff8f4] border-[#ff5500]/70'
                      : 'bg-[#0e0e0e] border-[#FF8A24]/70'
                    : isLight
                    ? 'bg-white border-[#e2e4ea] hover:border-[#ff5500]/50 hover:bg-[#faf8f5]'
                    : 'bg-[#0c0c0c] border-[#1f1f1f] hover:border-[#333333] hover:bg-[#121212]'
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
                      ? 'bg-[#ff5500] border-[#ff5500] text-white'
                      : isLight
                      ? 'border-[#c0c5d0] bg-white hover:border-[#121316] text-transparent'
                      : 'border-[#333333] hover:border-white text-transparent'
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
                    <span className="text-[10px] font-bold text-[#ff5500] uppercase">
                      Scene {scene.sceneNumber}
                    </span>
                    {scene.relevanceScore !== undefined && (
                      <span className="text-[10px] font-mono text-[#717688]">
                        {scene.startTimeFormatted} – {scene.endTimeFormatted}
                      </span>
                    )}
                  </div>
                  <h4 className={`text-xs font-semibold truncate mt-0.5 ${
                    isLight ? 'text-[#121316]' : 'text-white'
                  }`}>
                    {scene.title}
                  </h4>
                  <p className={`text-[11px] line-clamp-1 mt-0.5 ${
                    isLight ? 'text-[#525866]' : 'text-[#717688]'
                  }`}>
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
                      className={`p-1.5 rounded-lg transition-all cursor-pointer ${
                        isLight
                          ? 'bg-[#f4f2ee] hover:bg-[#ff5500] text-[#525866] hover:text-white'
                          : 'bg-[#141414] hover:bg-[#FF8A24] text-[#717688] hover:text-white'
                      }`}
                      title={`Download Scene ${scene.sceneNumber} clip`}
                    >
                      <Download className="w-3.5 h-3.5" />
                    </button>
                  )}

                  {/* Score */}
                  {scene.relevanceScore !== undefined && (
                    <div className={`px-2 py-0.5 rounded border text-[11px] font-bold shrink-0 ${
                      isLight
                        ? 'bg-[#fff4ec] border-[#ffd7bd] text-[#ff5500]'
                        : 'bg-[#141414] border-[#262626] text-white'
                    }`}>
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
          <div className={`p-3 border-t flex items-center justify-between ${
            isLight ? 'border-[#e8e5df] bg-[#faf8f5]' : 'border-[#161616] bg-[#0a0a0a]'
          }`}>
            <span className={`text-xs ${isLight ? 'text-[#525866]' : 'text-[#9ea3b8]'}`}>
              <strong className={isLight ? 'text-[#121316]' : 'text-white'}>{selectedSceneIds.length}</strong> scenes selected
            </span>
            <button type="button"
              onClick={onDownloadSelected}
              className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer shadow-md ${
                isLight
                  ? 'bg-[#121316] hover:bg-black text-white'
                  : 'bg-[#FF8A24] hover:bg-[#ff983d] text-white'
              }`}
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
