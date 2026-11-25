import React from 'react';
import { FolderPlus, Tag, Calendar, Film, HardDrive, Clock, Check } from '../ui/icons';
import { VideoAsset } from '../../types/video';

interface VideoInfoPanelProps {
  video: VideoAsset;
  onAddToCollection?: () => void;
}

export const VideoInfoPanel: React.FC<VideoInfoPanelProps> = ({ video, onAddToCollection }) => {
  return (
    <div className="bg-[#121318] border border-[#22242f] rounded-2xl p-4 space-y-4 shadow-md text-xs">
      <div className="flex items-center justify-between border-b border-[#1f202b] pb-3">
        <h3 className="font-bold text-white text-sm">Video Information</h3>
        <span className="px-2 py-0.5 rounded-full bg-[#FF8A24]/15 border border-[#FF8A24]/30 text-[#FF8A24] font-semibold text-[10px]">
          {video.category}
        </span>
      </div>

      {/* Grid of metadata properties */}
      <div className="grid grid-cols-2 gap-3 text-[12px]">
        <div>
          <span className="text-[#717688] flex items-center gap-1.5 mb-0.5">
            <Film className="w-3.5 h-3.5 text-[#717688]" /> Resolution
          </span>
          <p className="font-medium text-white">{video.resolution}</p>
        </div>

        <div>
          <span className="text-[#717688] flex items-center gap-1.5 mb-0.5">
            <Clock className="w-3.5 h-3.5 text-[#717688]" /> Duration
          </span>
          <p className="font-medium text-white">{video.durationFormatted}</p>
        </div>

        <div>
          <span className="text-[#717688] flex items-center gap-1.5 mb-0.5">
            <HardDrive className="w-3.5 h-3.5 text-[#717688]" /> File Size
          </span>
          <p className="font-medium text-white">{video.fileSize}</p>
        </div>

        <div>
          <span className="text-[#717688] flex items-center gap-1.5 mb-0.5">
            <Calendar className="w-3.5 h-3.5 text-[#717688]" /> Format
          </span>
          <p className="font-medium text-white">{video.fileFormat} (H.264)</p>
        </div>
      </div>

      {/* Tags */}
      <div>
        <span className="text-[#717688] flex items-center gap-1.5 mb-1.5 text-[11px]">
          <Tag className="w-3.5 h-3.5 text-[#717688]" /> Semantic Tags
        </span>
        <div className="flex flex-wrap gap-1.5">
          {video.tags.map((tag) => (
            <span
              key={tag}
              className="px-2 py-0.5 rounded-md bg-[#191a22] border border-[#262835] text-[#9ea3b8] text-[10px]"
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
          className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl bg-[#191b24] hover:bg-[#20222f] border border-[#2b2e3e] hover:border-[#3d4156] text-white font-semibold transition-all cursor-pointer shadow-xs active:scale-95"
        >
          <FolderPlus className="w-4 h-4 text-[#FF8A24]" />
          <span>Add to Collection</span>
        </button>
      </div>
    </div>
  );
};
