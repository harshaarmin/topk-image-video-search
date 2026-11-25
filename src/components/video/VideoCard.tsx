import React from 'react';
import { Play, Heart, Download, Check, Sparkles, Clock, Film } from '../ui/icons';
import { useNavigate } from 'react-router-dom';
import { VideoAsset } from '../../types/video';
import { useVideoLibrary } from '../../context/VideoLibraryContext';
import { useToast } from '../../context/ToastContext';

interface VideoCardProps {
  video: VideoAsset;
  isBestMatchHero?: boolean;
}

export const VideoCard: React.FC<VideoCardProps> = ({ video }) => {
  const navigate = useNavigate();
  const { selectedVideoIds, toggleSelectVideo, toggleFavoriteVideo, isAISearchActive } = useVideoLibrary();
  const { showToast } = useToast();

  const isSelected = selectedVideoIds.includes(video.id);
  const showAiMatch = isAISearchActive && video.relevanceScore !== undefined;
  const matchedScenesCount = video.matchedScenes?.length || 0;
  const totalScenes = video.totalScenesCount || 6;

  const handleCardClick = () => {
    navigate(`/video-library/${video.id}`);
  };

  const handleToggleFavorite = (e: React.MouseEvent) => {
    e.stopPropagation();
    toggleFavoriteVideo(video.id);
    showToast(
      video.isFavourite ? `Removed ${video.fileName} from favorites` : `Added ${video.fileName} to favorites`,
      'success'
    );
  };

  const handleDownload = (e: React.MouseEvent) => {
    e.stopPropagation();
    showToast(`Downloading original video ${video.fileName}`, 'info');
  };

  return (
    <div
      className={`video-card h-full group relative flex flex-col rounded-[18px] bg-[#13151c] border transition-all duration-200 overflow-hidden cursor-pointer select-none ${
        isSelected
          ? 'border-[#ff5500] ring-1 ring-[#ff5500]/50 bg-[#151722] shadow-[0_0_24px_rgba(255,85,0,0.18)]'
        : 'border-[#292d3a] hover:border-[#4a5062] hover:bg-[#191c25] hover:shadow-[0_16px_34px_rgba(0,0,0,0.28)]'
      }`}
      onClick={handleCardClick}
    >
      {/* Media Section: Clean 16:9 Aspect Ratio */}
      <div className="video-card-media relative w-full shrink-0 aspect-video bg-black overflow-hidden flex items-center justify-center">
        <img
          src={video.thumbnailUrl}
          alt={video.title}
          loading="lazy"
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.025]"
          onError={(e) => {
            (e.target as HTMLImageElement).src = '/branding/topk-logo.png';
          }}
        />

        {/* Subtle Dark Gradient Overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/40 pointer-events-none" />

        {/* Center Hover Play Button Affordance */}
        <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
          <div className="w-11 h-11 rounded-full bg-black/75 backdrop-blur-md border border-white/25 flex items-center justify-center text-white shadow-2xl group-hover:scale-110 active:scale-95 transition-transform">
            <Play className="w-4 h-4 fill-white ml-0.5 text-white" />
          </div>
        </div>

        {/* Top Badges: Selection checkbox + optional AI Best Match (ONLY in AI search mode) */}
        <div className="absolute top-2.5 left-2.5 right-2.5 flex items-center justify-between z-10 pointer-events-none">
          <div className="flex items-center gap-1.5 pointer-events-auto">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                toggleSelectVideo(video.id);
              }}
              className={`flex items-center justify-center w-5 h-5 rounded-md transition-all cursor-pointer ${
                isSelected
                  ? 'bg-[#ff5500] text-white shadow-sm'
                  : 'bg-[#0d0e14]/80 backdrop-blur-md border border-[#34384b] hover:border-white text-transparent'
              }`}
              title={isSelected ? 'Deselect video' : 'Select video'}
            >
              <Check className="w-3.5 h-3.5 stroke-[3]" />
            </button>

            {/* STRICT RULE: Only show BEST MATCH badge when AI search actually ran */}
            {showAiMatch && video.isBestMatch && (
              <span className="flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#ff5500] text-white text-[10px] font-extrabold tracking-wider uppercase shadow-md">
                <Sparkles className="w-2.5 h-2.5" />
                <span>BEST MATCH</span>
              </span>
            )}
          </div>

          {/* STRICT RULE: Only show relevance % when AI search actually ran */}
          {showAiMatch && (
            <div className="pointer-events-auto px-2 py-0.5 rounded-lg bg-[#0d0e14]/90 backdrop-blur-md border border-[#ff5500]/40 text-[11px] font-mono font-bold text-[#ff8a24] shadow-sm">
              <span>{video.relevanceScore}%</span>
            </div>
          )}
        </div>

        {/* Bottom Media Bar Overlay: Duration in bottom-right corner + Scene count */}
        <div className="absolute bottom-2.5 left-2.5 right-2.5 flex items-center justify-between pointer-events-none z-10 text-[11px]">
          <div className={`flex items-center gap-1 px-2 py-0.5 rounded-md backdrop-blur-md font-medium border ${
            showAiMatch
              ? 'bg-[#ff5500]/15 text-[#ff8a24] border-[#ff5500]/30'
              : 'bg-black/75 text-[#9ea3b5] border-white/10'
          }`}>
            <Film className={`w-3 h-3 ${showAiMatch ? 'text-[#ff8a24]' : 'text-[#727688]'}`} />
            <span>
              {showAiMatch
                ? `${matchedScenesCount} matched moment${matchedScenesCount !== 1 ? 's' : ''}`
                : `${totalScenes} scenes`}
            </span>
          </div>

          <div className="flex items-center gap-1 px-2 py-0.5 rounded-md bg-black/85 backdrop-blur-md text-white font-mono font-medium border border-white/10 shadow-xs">
            <Clock className="w-3 h-3 text-[#8e93a8]" />
            <span>{video.durationFormatted}</span>
          </div>
        </div>
      </div>

      {/* Information Section */}
      <div className="video-card-info p-3.5 bg-[#101117] flex flex-col gap-1.5 flex-1">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0 flex-1">
            <p className="font-semibold text-white text-[13px] truncate group-hover:text-[#ff8a24] transition-colors tracking-tight">
              {video.fileName}
            </p>
            <p className="text-[12px] text-[#868b9d] truncate mt-0.5">
              {video.title}
            </p>
          </div>

          {/* Quick Action Icons */}
          <div className="flex items-center gap-1 text-[#6e7284] shrink-0">
            <button type="button"
              onClick={handleToggleFavorite}
              className={`p-1.5 rounded-lg hover:bg-[#1c1e29] transition-colors cursor-pointer ${
                video.isFavourite ? 'text-red-500' : 'hover:text-white'
              }`}
              title={video.isFavourite ? 'Remove from favorites' : 'Add to favorites'}
            >
              <Heart className={`w-3.5 h-3.5 ${video.isFavourite ? 'fill-current' : ''}`} />
            </button>

            <a
              href={video.videoUrl}
              download={video.fileName}
              onClick={handleDownload}
              className="p-1.5 rounded-lg hover:bg-[#1c1e29] hover:text-white transition-colors cursor-pointer"
              title="Download original video file"
            >
              <Download className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>

        {/* Structured Media Metadata Badges */}
        <div className="flex items-center gap-1.5 text-[10px] text-[#6e7284] font-medium pt-1 border-t border-[#191b24] mt-auto whitespace-nowrap overflow-hidden">
          <span className="px-1.5 py-0.5 rounded bg-[#161722] text-[#9ea3b5] border border-[#232635]">
            {video.category}
          </span>
          <span>·</span>
          <span>{video.resolution}</span>
          <span>·</span>
          <span className="uppercase">{video.fileFormat}</span>
          <span>·</span>
          <span>{video.fileSize}</span>
        </div>
      </div>
    </div>
  );
};
