import React from 'react';
import { Play, Heart, Download, Check, Sparkles, Clock, Copy } from '../ui/icons';
import { useNavigate } from 'react-router-dom';
import { VideoAsset } from '../../types/video';
import { useVideoLibrary } from '../../context/VideoLibraryContext';
import { useToast } from '../../context/ToastContext';
import { useTheme } from '../../context/ThemeContext';

interface VideoCardProps {
  video: VideoAsset;
  isBestMatchHero?: boolean;
}

export const VideoCard: React.FC<VideoCardProps> = ({ video }) => {
  const navigate = useNavigate();
  const { selectedVideoIds, toggleSelectVideo, toggleFavoriteVideo, isAISearchActive } = useVideoLibrary();
  const { showToast } = useToast();
  const { theme } = useTheme();
  const isLight = theme === 'light';

  const isSelected = selectedVideoIds.includes(video.id);
  const showAiMatch = isAISearchActive && video.relevanceScore !== undefined;
  const matchedScenesCount = video.matchedScenes?.length || 0;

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
      className={`video-card h-full group relative flex flex-col rounded-[18px] border transition-all duration-200 overflow-hidden cursor-pointer select-none ${
        isSelected
          ? isLight
            ? 'border-[#ff5500] ring-2 ring-[#ff5500]/50 bg-white shadow-[0_4px_24px_rgba(255,85,0,0.18)]'
            : 'border-[#ff5500] ring-1 ring-[#ff5500]/50 bg-[#141414] shadow-[0_0_24px_rgba(255,85,0,0.18)]'
          : isLight
          ? 'border-[#e5e7eb] hover:border-[#ffaa80] bg-white shadow-xs hover:shadow-xl'
          : 'border-[#1a1a1a] hover:border-[#333333] hover:bg-[#141414] hover:shadow-[0_16px_34px_rgba(0,0,0,0.4)]'
      }`}
      onClick={handleCardClick}
    >
      {/* Media Section: Clean 16:9 Aspect Ratio */}
      <div className={`video-card-media relative w-full shrink-0 aspect-video overflow-hidden flex items-center justify-center ${
        isLight ? 'bg-[#f4f2ee]' : 'bg-black'
      }`}>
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

        {/* Quick Action Overlay (desktop hover only) */}
        <div className={`hidden md:flex absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-200 items-center justify-center z-20 pointer-events-none ${
          isLight ? 'bg-black/35' : 'bg-black/55'
        }`}>
          <div
            onClick={e => e.stopPropagation()}
            className={`pointer-events-auto flex items-center gap-1.5 backdrop-blur-xl p-1.5 rounded-2xl shadow-2xl ${
              isLight
                ? 'bg-white/95 border border-[#e2e4ea] shadow-[0_12px_36px_rgba(0,0,0,0.18)]'
                : 'bg-[#101010]/95 border border-[#262626]'
            }`}
          >
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                navigate(`/video-library/${video.id}`);
              }}
              className={`compact-btn p-2 rounded-xl active:scale-95 transition-all cursor-pointer ${
                isLight
                  ? 'text-[#121316] hover:text-[#ff5500] hover:bg-[#f4f2ee]'
                  : 'text-[#a1a1aa] hover:text-white hover:bg-[#1e1e1e]'
              }`}
              title="Play video scene details"
              aria-label="Play video scene details"
            >
              <Play className="w-4 h-4 fill-current" />
            </button>
            <a
              href={video.videoUrl}
              download={video.fileName}
              onClick={handleDownload}
              className="compact-btn p-2 rounded-xl text-white bg-[#ff5500] hover:bg-[#ff661a] active:scale-95 transition-all cursor-pointer shadow-md flex items-center justify-center"
              title="Download video"
              aria-label="Download video"
            >
              <Download className="w-4 h-4" />
            </a>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                navigator.clipboard.writeText(video.id);
                showToast(`Copied ${video.id} to clipboard`, 'info');
              }}
              className={`compact-btn p-2 rounded-xl active:scale-95 transition-all cursor-pointer ${
                isLight
                  ? 'text-[#121316] hover:text-[#ff5500] hover:bg-[#f4f2ee]'
                  : 'text-[#a1a1aa] hover:text-white hover:bg-[#1e1e1e]'
              }`}
              title="Copy Video ID"
              aria-label="Copy Video ID"
            >
              <Copy className="w-4 h-4" />
            </button>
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
                  : isLight
                  ? 'border border-black/25 bg-white/90 backdrop-blur-md hover:border-black/60 text-transparent shadow-xs'
                  : 'bg-black/80 backdrop-blur-md border border-[#262626] hover:border-white text-transparent'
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
            <div className={`pointer-events-auto px-2 py-0.5 rounded-lg backdrop-blur-md border text-[11px] font-mono font-bold shadow-sm ${
              isLight
                ? 'bg-white/90 border-[#e2e4ea] text-[#ff5500]'
                : 'bg-black/90 border-[#ff5500]/40 text-[#ff8a24]'
            }`}>
              <span>{video.relevanceScore}%</span>
            </div>
          )}
        </div>

        {/* Bottom Media Bar Overlay: Duration in bottom-right corner + Matched moment count ONLY when AI search is active */}
        <div className="absolute bottom-2.5 left-2.5 right-2.5 flex items-center justify-between pointer-events-none z-10 text-[11px]">
          {showAiMatch && matchedScenesCount > 0 ? (
            <div className="flex items-center gap-1 px-2 py-0.5 rounded-md backdrop-blur-md font-medium border bg-[#ff5500]/15 text-[#ff8a24] border-[#ff5500]/30 shadow-xs">
              <Sparkles className="w-3 h-3 text-[#ff8a24]" />
              <span>{matchedScenesCount} matched moment{matchedScenesCount !== 1 ? 's' : ''}</span>
            </div>
          ) : (
            <div />
          )}

          <div className="flex items-center gap-1 px-2 py-0.5 rounded-md bg-black/85 backdrop-blur-md text-white font-mono font-medium border border-white/10 shadow-xs ml-auto">
            <Clock className="w-3 h-3 text-[#71717a]" />
            <span>{video.durationFormatted}</span>
          </div>
        </div>
      </div>

      {/* Dynamic Timeline Scrub Track: ONLY pops up when AI scene search finds matched moments */}
      {showAiMatch && video.matchedScenes && video.matchedScenes.length > 0 && (
        <div className={`px-3 pt-2.5 pb-2 border-t transition-colors ${
          isLight ? 'bg-[#faf8f5] border-[#f0ede8]' : 'bg-[#080808] border-[#141414]'
        }`}>
          <div className={`relative w-full h-1.5 rounded-full overflow-hidden flex items-center ${
            isLight ? 'bg-[#e2e4ea]' : 'bg-[#1a1a1a]'
          }`}>
            {video.matchedScenes.map((scene) => {
              const dur = video.durationSeconds || 60;
              const leftPct = Math.max(0, Math.min(96, (scene.startSeconds / dur) * 100));
              const widthPct = Math.max(4, Math.min(100 - leftPct, (((scene.endSeconds || scene.startSeconds + 3) - scene.startSeconds) / dur) * 100));
              return (
                <div
                  key={scene.id}
                  style={{ left: `${leftPct}%`, width: `${widthPct}%` }}
                  className="absolute h-full bg-[#ff5500] rounded-full shadow-[0_0_6px_rgba(255,85,0,0.6)]"
                  title={`${scene.title} (${scene.startTimeFormatted} - ${scene.endTimeFormatted})`}
                />
              );
            })}
          </div>
          <div className="flex items-center justify-between text-[10px] text-[#71717a] font-mono mt-1">
            <span className="text-[#ff5500] font-semibold">
              {video.matchedScenes.length} matched moment{video.matchedScenes.length !== 1 ? 's' : ''}
            </span>
            <span>
              {video.matchedScenes.map(s => s.startTimeFormatted).slice(0, 3).join(', ')}
            </span>
          </div>
        </div>
      )}

      {/* Information Section */}
      <div className={`video-card-info p-3 flex flex-col justify-between flex-1 gap-2 text-[12px] border-t ${
        isLight
          ? 'bg-white border-[#f0ede8]'
          : 'bg-[#080808] border-[#1a1a1a]'
      }`}>
        {/* Top: Dedicated full-width row solely for the video file name and title */}
        <div className="w-full min-w-0">
          <p className={`video-card-file-name font-semibold text-[13px] truncate transition-colors tracking-tight ${
            isLight
              ? 'text-[#121316] group-hover:text-[#ff5500]'
              : 'text-white group-hover:text-[#ff8a24]'
          }`}>
            {video.fileName}
          </p>
          <p className={`video-card-title text-[11.5px] truncate mt-0.5 ${
            isLight ? 'text-[#64748b]' : 'text-[#a1a1aa]'
          }`}>
            {video.title}
          </p>
        </div>

        {/* Bottom: Metadata on left, Heart Icon on right */}
        <div className={`flex items-center justify-between gap-1 pt-1.5 border-t mt-auto ${
          isLight ? 'border-[#f0ede8]' : 'border-[#141414]'
        }`}>
          <div className="video-card-details flex items-center gap-1.5 text-[10.5px] text-[#717688] font-medium min-w-0 flex-1 truncate">
            <span className="truncate">{video.category}</span>
            <span className="text-[#717688]">·</span>
            <span className="font-mono shrink-0">{video.durationFormatted}</span>
            <span className="hidden sm:inline text-[#717688]">·</span>
            <span className="hidden sm:inline shrink-0">{video.resolution}</span>
          </div>

          {/* Action: Heart Icon Only */}
          <div className="asset-card-actions flex items-center shrink-0">
            <button
              type="button"
              onClick={handleToggleFavorite}
              className={`compact-btn w-6 h-6 p-0 rounded-md flex items-center justify-center transition-colors cursor-pointer ${
                video.isFavourite
                  ? 'is-favorite text-red-500'
                  : isLight
                  ? 'text-[#8c92a4] hover:text-[#121316] hover:bg-[#f5f3ef]'
                  : 'text-[#71717a] hover:text-white hover:bg-[#161616]'
              }`}
              title={video.isFavourite ? 'Remove from favorites' : 'Add to favorites'}
            >
              <Heart className={`w-3.5 h-3.5 ${video.isFavourite ? 'fill-current' : ''}`} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
