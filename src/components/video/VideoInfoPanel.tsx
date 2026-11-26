import React from 'react';
import { FolderPlus, Tag, Calendar, Film, HardDrive, Clock } from '../ui/icons';
import { VideoAsset } from '../../types/video';
import { useTheme } from '../../context/ThemeContext';

interface VideoInfoPanelProps {
  video: VideoAsset;
  onAddToCollection?: () => void;
}

export const VideoInfoPanel: React.FC<VideoInfoPanelProps> = ({ video, onAddToCollection }) => {
  const { theme } = useTheme();
  const isLight = theme === 'light';

  return (
    <div className={`rounded-2xl p-4 space-y-4 text-xs border transition-colors ${
      isLight ? 'bg-white border-[#e2e4ea] shadow-sm' : 'bg-[#121318] border-[#22242f] shadow-md'
    }`}>
      <div className={`flex items-center justify-between border-b pb-3 ${
        isLight ? 'border-[#e8e5df]' : 'border-[#1f202b]'
      }`}>
        <h3 className={`font-bold text-sm ${isLight ? 'text-[#121316]' : 'text-white'}`}>Video Information</h3>
        <span className={`px-2 py-0.5 rounded-full font-semibold text-[10px] border ${
          isLight
            ? 'bg-[#fff4ec] border-[#ffd7bd] text-[#ff5500]'
            : 'bg-[#ff5500]/15 border-[#ff5500]/30 text-[#ff8a24]'
        }`}>
          {video.category}
        </span>
      </div>

      {/* Grid of metadata properties */}
      <div className="grid grid-cols-2 gap-3 text-[12px]">
        <div>
          <span className="text-[#717688] flex items-center gap-1.5 mb-0.5">
            <Film className="w-3.5 h-3.5 text-[#717688]" /> Resolution
          </span>
          <p className={`font-medium font-mono ${isLight ? 'text-[#121316]' : 'text-white'}`}>{video.resolution}</p>
        </div>

        <div>
          <span className="text-[#717688] flex items-center gap-1.5 mb-0.5">
            <Clock className="w-3.5 h-3.5 text-[#717688]" /> Duration
          </span>
          <p className={`font-medium font-mono ${isLight ? 'text-[#121316]' : 'text-white'}`}>{video.durationFormatted}</p>
        </div>

        <div>
          <span className="text-[#717688] flex items-center gap-1.5 mb-0.5">
            <HardDrive className="w-3.5 h-3.5 text-[#717688]" /> File Size
          </span>
          <p className={`font-medium font-mono ${isLight ? 'text-[#121316]' : 'text-white'}`}>{video.fileSize}</p>
        </div>

        <div>
          <span className="text-[#717688] flex items-center gap-1.5 mb-0.5">
            <Calendar className="w-3.5 h-3.5 text-[#717688]" /> Format
          </span>
          <p className={`font-medium uppercase font-mono ${isLight ? 'text-[#121316]' : 'text-white'}`}>{video.fileFormat} (H.264)</p>
        </div>
      </div>

      {/* Tags */}
      <div>
        <span className="text-[#717688] flex items-center gap-1.5 mb-1.5 text-[11px]">
          <Tag className="w-3.5 h-3.5 text-[#ff5500]" /> Semantic Tags
        </span>
        <div className="flex flex-wrap gap-1.5">
          {video.tags.map((tag) => (
            <span
              key={tag}
              className={`px-2 py-0.5 rounded-md border text-[10px] ${
                isLight
                  ? 'bg-[#faf8f5] border-[#e8e5df] text-[#525866]'
                  : 'bg-[#191a22] border-[#262835] text-[#9ea3b8]'
              }`}
            >
              {tag}
            </span>
          ))}
        </div>
      </div>

      {/* Action: Add to Collection */}
      <div className="pt-2">
        <button type="button"
          onClick={onAddToCollection || (() => alert(`Added ${video.fileName} to Product library collection`))}
          className={`w-full flex items-center justify-center gap-2 py-2.5 rounded-xl font-semibold transition-all cursor-pointer shadow-xs active:scale-95 ${
            isLight
              ? 'bg-[#121316] hover:bg-black text-white'
              : 'bg-[#191b24] hover:bg-[#20222f] border border-[#2b2e3e] hover:border-[#3d4156] text-white'
          }`}
        >
          <FolderPlus className="w-4 h-4 text-[#ff5500]" />
          <span>Add to Collection</span>
        </button>
      </div>
    </div>
  );
};
