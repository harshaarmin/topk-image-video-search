import React from 'react';
import { Play, Heart, Download, Check, Sparkles } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { VideoAsset } from '../../types/video';
import { useVideoLibrary } from '../../context/VideoLibraryContext';

interface VideoCardProps {
  video: VideoAsset;
  isBestMatchHero?: boolean;
}

export const VideoCard: React.FC<VideoCardProps> = ({ video, isBestMatchHero = false }) => {
  const navigate = useNavigate();
  const { selectedVideoIds, toggleSelectVideo, toggleFavoriteVideo } = useVideoLibrary();

  const isSelected = selectedVideoIds.includes(video.id);
  const isSearchActive = video.relevanceScore !== undefined;
  const hasMatchedScenes = isSearchActive && Boolean(video.matchedScenes && video.matchedScenes.length > 0);
  const matchedScenes = hasMatchedScenes ? video.matchedScenes! : [];
  const durationSec = video.durationSeconds || 134;

  const handleCardClick = () => {
    navigate(`/video-library/${video.id}`);
  };

  return (
    <div
      className={`group relative flex flex-col rounded-2xl bg-[#121317] border transition-all duration-200 overflow-hidden ${
        isSelected
          ? 'border-[#FF8A24] ring-1 ring-[#FF8A24]/40 bg-[#16171f]'
          : 'border-[#22242c] hover:border-[#383b48] hover:bg-[#15161c]'
      } ${isBestMatchHero ? 'col-span-1 md:col-span-2 row-span-2 shadow-2xl' : 'shadow-md'}`}
    >
      {/* Top Media Container */}
      <div
        onClick={handleCardClick}
        className={`relative w-full bg-black cursor-pointer overflow-hidden flex items-center justify-center ${
          isBestMatchHero ? 'aspect-video md:aspect-[16/9.5]' : 'aspect-video'
        }`}
      >
        <img
          src={video.thumbnailUrl}
          alt={video.title}
          loading="lazy"
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
          onError={(e) => {
            (e.target as HTMLImageElement).src = '/branding/topk-logo.png';
          }}
        />

        {/* Dark Gradient Overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/40 pointer-events-none" />

        {/* Center Hover Play Button */}
        <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
          <div className="w-12 h-12 rounded-full bg-black/60 backdrop-blur-md border border-white/20 flex items-center justify-center text-white shadow-xl hover:scale-110 active:scale-95 transition-all">
            <Play className="w-5 h-5 fill-white ml-0.5" />
          </div>
        </div>

        {/* Top Badges Bar */}
        <div className="absolute top-2.5 left-2.5 right-2.5 flex items-center justify-between z-10 pointer-events-none">
          {/* Left: Checkbox + Best Match Tag */}
          <div className="flex items-center gap-1.5 pointer-events-auto">
            <label
              onClick={(e) => e.stopPropagation()}
              className={`flex items-center justify-center w-5 h-5 rounded-md border transition-all cursor-pointer ${
                isSelected
                  ? 'bg-[#FF8A24] border-[#FF8A24] text-white shadow-sm'
                  : 'bg-[#121317]/80 backdrop-blur-xs border-[#3c3f4e] hover:border-white text-transparent'
              }`}
            >
              <input
                type="checkbox"
                checked={isSelected}
                onChange={() => toggleSelectVideo(video.id)}
                className="hidden"
              />
              <Check className="w-3.5 h-3.5 stroke-[3]" />
            </label>

            {video.isBestMatch && video.relevanceScore !== undefined && (
              <span className="flex items-center gap-1 px-2 py-0.5 rounded-md bg-white text-black text-[10px] font-extrabold tracking-wider uppercase shadow-md">
                <Sparkles className="w-3 h-3 text-black fill-black" />
                <span>BEST MATCH</span>
              </span>
            )}
          </div>

          {/* Right: Relevance Score Badge (Shown strictly when search is active) */}
          {video.relevanceScore !== undefined && (
            <div className="pointer-events-auto px-2 py-0.5 rounded-md bg-[#131419]/90 backdrop-blur-xs border border-[#2b2d39] text-[11px] font-bold text-white shadow-sm">
              {video.relevanceScore}%
            </div>
          )}
        </div>

        {/* Bottom Right: Duration Badge */}
        <div className="absolute bottom-2.5 right-2.5 px-2 py-0.5 rounded-md bg-black/75 backdrop-blur-md text-[11px] font-semibold text-white pointer-events-none z-10">
          {video.durationFormatted}
        </div>
      </div>

      {/* TIMELINE MARKERS SECTION */}
      <div className="px-3 pt-2 pb-1.5 bg-[#0e0f13] border-t border-[#1b1c23]">
        {/* Timeline Bar with Scene Markers: Neutral track by default, orange discrete dots ONLY when search matches */}
        <div className="relative w-full h-1.5 bg-[#20222b] rounded-full overflow-hidden flex items-center">
          {hasMatchedScenes &&
            matchedScenes.map((scene) => {
              const leftPct = Math.max(2, Math.min(98, (scene.startSeconds / durationSec) * 100));
              return (
                <div
                  key={scene.id}
                  style={{ left: `${leftPct}%` }}
                  className="absolute top-1/2 transform -translate-y-1/2 -translate-x-1/2 w-2 h-2 rounded-full bg-[#FF8A24] shadow-[0_0_6px_#FF8A24] pointer-events-none"
                  title={`${scene.title} (${scene.startTimeFormatted} - ${scene.endTimeFormatted})`}
                />
              );
            })}
        </div>

        {/* Timestamp Labels: ONLY shown on the Best-Match Hero Card WHEN search is active and scenes are matched */}
        {isBestMatchHero && hasMatchedScenes && (
          <div className="relative w-full h-4 mt-1 text-[10px] text-[#FF8A24] font-mono font-medium overflow-hidden">
            {matchedScenes.slice(0, 3).map((scene) => {
              const leftPct = Math.max(4, Math.min(92, (scene.startSeconds / durationSec) * 100));
              return (
                <span
                  key={scene.id}
                  style={{ left: `${leftPct}%` }}
                  className="absolute transform -translate-x-1/2 whitespace-nowrap"
                >
                  {scene.startTimeFormatted}
                </span>
              );
            })}
          </div>
        )}
      </div>

      {/* Bottom Metadata Bar */}
      <div className="px-3.5 py-2.5 bg-[#101116] border-t border-[#1a1b22] flex items-center justify-between text-[11.5px] mt-auto">
        <div className="min-w-0 pr-2">
          <p className="font-semibold text-white truncate group-hover:text-[#FF8A24] transition-colors">
            {video.fileName}
          </p>
          <p className="text-[10.5px] text-[#717584] truncate mt-0.5">
            {video.resolution} · {video.fileFormat} · {video.category}
          </p>
        </div>

        {/* Right Actions */}
        <div className="flex items-center gap-1.5 text-[#727685] shrink-0">
          <button
            onClick={() => toggleFavoriteVideo(video.id)}
            className={`p-1.5 rounded-lg hover:bg-[#1f2029] cursor-pointer transition-colors ${
              video.isFavourite ? 'text-red-500' : 'hover:text-white'
            }`}
            title="Favorite"
          >
            <Heart className={`w-3.5 h-3.5 ${video.isFavourite ? 'fill-current' : ''}`} />
          </button>

          <a
            href={video.videoUrl}
            download={video.fileName}
            onClick={(e) => e.stopPropagation()}
            className="p-1.5 rounded-lg hover:bg-[#1f2029] hover:text-white cursor-pointer transition-colors"
            title="Download original video"
          >
            <Download className="w-3.5 h-3.5" />
          </a>
        </div>
      </div>
    </div>
  );
};
