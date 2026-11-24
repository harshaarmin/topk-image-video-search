import React from 'react';
import { Play, Check } from 'lucide-react';
import { VideoScene } from '../../types/video';

interface SceneCardProps {
  scene: VideoScene;
  isActive: boolean;
  isSelected: boolean;
  onPlay: (scene: VideoScene) => void;
  onToggleSelect: (sceneId: string) => void;
}

export const SceneCard: React.FC<SceneCardProps> = ({
  scene,
  isActive,
  isSelected,
  onPlay,
  onToggleSelect
}) => {
  return (
    <div
      onClick={() => onPlay(scene)}
      className={`group relative flex-shrink-0 w-64 sm:w-72 bg-[#121318] border rounded-2xl overflow-hidden cursor-pointer transition-all duration-200 ${
        isActive
          ? 'border-[#FF8A24] ring-1 ring-[#FF8A24]/60 bg-[#171822] shadow-[0_0_20px_rgba(255,138,36,0.25)]'
          : isSelected
          ? 'border-[#FF8A24]/80 bg-[#161720]'
          : 'border-[#22242f] hover:border-[#373a4b] hover:bg-[#15161d]'
      }`}
    >
      {/* Thumbnail Container */}
      <div className="relative aspect-video w-full bg-black overflow-hidden">
        <img
          src={scene.thumbnailUrl}
          alt={scene.title}
          loading="lazy"
          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
          onError={(e) => {
            (e.target as HTMLImageElement).src = '/branding/topk-logo.png';
          }}
        />

        {/* Hover / Active Play Icon */}
        <div
          className={`absolute inset-0 flex items-center justify-center transition-opacity ${
            isActive ? 'bg-black/30 opacity-100' : 'bg-black/40 opacity-0 group-hover:opacity-100'
          }`}
        >
          <div className="w-9 h-9 rounded-full bg-[#FF8A24] text-white flex items-center justify-center shadow-lg hover:scale-110 active:scale-95 transition-all">
            <Play className="w-4 h-4 fill-white ml-0.5" />
          </div>
        </div>

        {/* Top Badges: Checkbox & Match % */}
        <div className="absolute top-2 left-2 right-2 flex items-center justify-between z-10 pointer-events-none">
          {/* Select Checkbox */}
          <div
            onClick={(e) => {
              e.stopPropagation();
              onToggleSelect(scene.id);
            }}
            className={`pointer-events-auto flex items-center justify-center w-5 h-5 rounded-md border transition-all cursor-pointer ${
              isSelected
                ? 'bg-[#FF8A24] border-[#FF8A24] text-white'
                : 'bg-[#121317]/80 backdrop-blur-xs border-[#3c3f4e] hover:border-white text-transparent'
            }`}
          >
            <Check className="w-3.5 h-3.5 stroke-[3]" />
          </div>

          {/* Match Score */}
          {scene.relevanceScore !== undefined && (
            <div className="px-2 py-0.5 rounded-md bg-[#131419]/90 backdrop-blur-xs border border-[#2b2d39] text-[10.5px] font-bold text-white shadow-sm">
              {scene.relevanceScore}%
            </div>
          )}
        </div>

        {/* Bottom Time Stamp Pill - Only when match score present */}
        {scene.relevanceScore !== undefined && (
          <div className="absolute bottom-2 right-2 px-2 py-0.5 rounded-md bg-black/80 backdrop-blur-md text-[10.5px] font-mono font-medium text-[#FF8A24]">
            {scene.startTimeFormatted} – {scene.endTimeFormatted}
          </div>
        )}
      </div>

      {/* Scene Metadata Info */}
      <div className="p-3 space-y-1">
        <div className="flex items-center justify-between text-[11px]">
          <span className="font-bold text-[#FF8A24] uppercase tracking-wider text-[10px]">
            Scene {scene.sceneNumber}
          </span>
          {scene.relevanceScore !== undefined && (
            <span className="text-[10px] text-[#6d7180] font-mono">
              {scene.durationSeconds}s
            </span>
          )}
        </div>

        <h4 className="text-xs font-semibold text-white truncate group-hover:text-[#FF8A24] transition-colors">
          {scene.title}
        </h4>

        <p className="text-[11px] text-[#818698] line-clamp-2 leading-relaxed">
          {scene.description}
        </p>
      </div>
    </div>
  );
};
