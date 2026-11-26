import React from 'react';
import { Play, Check } from '../ui/icons';
import { VideoScene } from '../../types/video';
import { useTheme } from '../../context/ThemeContext';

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
  const { theme } = useTheme();
  const isLight = theme === 'light';

  return (
    <div
      onClick={() => onPlay(scene)}
      className={`group relative flex-shrink-0 w-64 sm:w-72 border rounded-2xl overflow-hidden cursor-pointer transition-all duration-200 ${
        isActive
          ? isLight
            ? 'border-[#ff5500] ring-1 ring-[#ff5500]/60 bg-[#fff8f4] shadow-[0_0_20px_rgba(255,85,0,0.12)]'
            : 'border-[#ff5500] ring-1 ring-[#ff5500]/60 bg-[#171822] shadow-[0_0_20px_rgba(255,138,36,0.25)]'
          : isSelected
          ? isLight
            ? 'border-[#ff5500]/80 bg-[#fff8f4]'
            : 'border-[#ff5500]/80 bg-[#161720]'
          : isLight
          ? 'border-[#e2e4ea] hover:border-[#ff5500]/50 bg-white hover:bg-[#faf8f5]'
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
          <div className="w-9 h-9 rounded-full bg-[#ff5500] text-white flex items-center justify-center shadow-lg hover:scale-110 active:scale-95 transition-all">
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
                ? 'bg-[#ff5500] border-[#ff5500] text-white'
                : isLight
                ? 'bg-white/90 backdrop-blur-xs border-black/25 hover:border-black/50 text-transparent'
                : 'bg-[#121317]/80 backdrop-blur-xs border-[#3c3f4e] hover:border-white text-transparent'
            }`}
          >
            <Check className="w-3.5 h-3.5 stroke-[3]" />
          </div>

          {/* Match Score */}
          {scene.relevanceScore !== undefined && (
            <div className={`px-2 py-0.5 rounded-md backdrop-blur-xs border text-[10px] font-bold shadow-sm ${
              isLight
                ? 'bg-white/95 border-[#ffd7bd] text-[#ff5500]'
                : 'bg-[#131419]/90 border-[#2b2d39] text-white'
            }`}>
              {scene.relevanceScore}%
            </div>
          )}
        </div>

        {/* Bottom Time Stamp Pill - Only when match score present */}
        {scene.relevanceScore !== undefined && (
          <div className="absolute bottom-2 right-2 px-2 py-0.5 rounded-md bg-black/80 backdrop-blur-md text-[10px] font-mono font-medium text-[#ff5500]">
            {scene.startTimeFormatted} – {scene.endTimeFormatted}
          </div>
        )}
      </div>

      {/* Scene Metadata Info */}
      <div className="p-3 space-y-1">
        <div className="flex items-center justify-between text-[11px]">
          <span className="font-bold text-[#ff5500] uppercase tracking-wider text-[10px]">
            Scene {scene.sceneNumber}
          </span>
          {scene.relevanceScore !== undefined && (
            <span className="text-[10px] text-[#717688] font-mono">
              {scene.durationSeconds}s
            </span>
          )}
        </div>

        <h4 className={`text-xs font-semibold truncate transition-colors group-hover:text-[#ff5500] ${
          isLight ? 'text-[#121316]' : 'text-white'
        }`}>
          {scene.title}
        </h4>

        <p className={`text-[11px] line-clamp-2 leading-relaxed ${
          isLight ? 'text-[#525866]' : 'text-[#717688]'
        }`}>
          {scene.description}
        </p>
      </div>
    </div>
  );
};
