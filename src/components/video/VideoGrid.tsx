import React from 'react';
import { VideoCard } from './VideoCard';
import { useVideoLibrary } from '../../context/VideoLibraryContext';
import { useToast } from '../../context/ToastContext';
import { useTheme } from '../../context/ThemeContext';
import { Film, Heart, Download, Play, Check, RotateCcw } from '../ui/icons';
import { useNavigate } from 'react-router-dom';

export const VideoGrid: React.FC = () => {
  const {
    displayVideos,
    isLoading,
    viewMode,
    selectedVideoIds,
    toggleSelectVideo,
    toggleFavoriteVideo,
    resetAllFilters,
    setSearchQuery
  } = useVideoLibrary();
  const navigate = useNavigate();
  const { showToast } = useToast();
  const { theme } = useTheme();
  const isLight = theme === 'light';

  // Loading Skeletons
  if (isLoading && displayVideos.length === 0) {
    return (
      <div className="grid grid-cols-[repeat(auto-fill,minmax(280px,1fr))] gap-4 pb-20">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className={`flex flex-col border rounded-2xl overflow-hidden animate-pulse ${
            isLight ? 'bg-white border-[#e2e4ea]' : 'bg-[#111218] border-[#1d1f2b]'
          }`}>
            <div className={`aspect-video ${isLight ? 'bg-[#f0ede8]' : 'skeleton-shimmer'}`} />
            <div className="p-3.5 space-y-2">
              <div className={`h-4 rounded w-3/4 ${isLight ? 'bg-[#e8e5df]' : 'bg-[#1e202c]'}`} />
              <div className={`h-3 rounded w-1/2 ${isLight ? 'bg-[#f0ede8]' : 'bg-[#171924]'}`} />
            </div>
          </div>
        ))}
      </div>
    );
  }

  // Empty State with Actionable Guidance
  if (displayVideos.length === 0) {
    return (
      <div className="py-24 px-4 text-center flex flex-col items-center justify-center max-w-md mx-auto">
        <div className={`w-14 h-14 rounded-2xl border flex items-center justify-center text-[#ff5500] mb-4 shadow-xl ${
          isLight ? 'bg-white border-[#e2e4ea]' : 'bg-[#14151e] border-[#262838]'
        }`}>
          <Film className="w-7 h-7" />
        </div>
        <h3 className={`text-base font-bold mb-1.5 ${isLight ? 'text-[#121316]' : 'text-white'}`}>No matching video scenes found</h3>
        <p className={`text-[12px] leading-relaxed mb-6 ${isLight ? 'text-[#525866]' : 'text-[#717688]'}`}>
          We couldn't find any video scenes matching your search terms or filter criteria. Try adjusting your query or resetting filters.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-2.5">
          <button type="button"
            onClick={() => {
              resetAllFilters();
              setSearchQuery('');
            }}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl font-semibold text-[12px] transition-colors cursor-pointer shadow-xs ${
              isLight
                ? 'bg-[#121316] text-white hover:bg-black'
                : 'bg-white text-black hover:bg-neutral-200'
            }`}
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset All Filters</span>
          </button>
          <button type="button"
            onClick={() => setSearchQuery('sports car')}
            className={`px-3.5 py-2 rounded-xl border text-[12px] transition-colors cursor-pointer ${
              isLight
                ? 'bg-white border-[#e2e4ea] text-[#525866] hover:text-[#121316] hover:border-[#ff5500]/50'
                : 'bg-[#14151e] border-[#252837] hover:border-[#383c50] text-[#9ea3b8]'
            }`}
          >
            Try "sports car"
          </button>
        </div>
      </div>
    );
  }

  // List View Mode
  if (viewMode === 'list') {
    return (
      <div className="mb-24">
        {/* Mobile Sleek List View (< md) */}
        <div className={`md:hidden divide-y ${isLight ? 'divide-[#f0ede8]' : 'divide-[#181a26]'}`}>
          {displayVideos.map((video) => (
            <div
              key={video.id}
              onClick={() => navigate(`/video-library/${video.id}`)}
              className={`py-3 px-1 flex items-center gap-3.5 transition-colors cursor-pointer select-none ${
                isLight ? 'hover:bg-[#f5f3ef]/80' : 'hover:bg-[#141620]/60'
              }`}
            >
              {/* Video Thumbnail */}
              <div className={`relative w-14 h-10 rounded-xl bg-black/40 overflow-hidden shrink-0 border ${
                isLight ? 'border-[#e2e4ea]' : 'border-[#222432]'
              }`}>
                <img
                  src={video.thumbnailUrl}
                  alt={video.title}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-black/30 flex items-center justify-center">
                  <Play className="w-3.5 h-3.5 fill-white text-white" />
                </div>
              </div>

              {/* Info Column */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-1.5">
                  <p className={`font-semibold truncate text-[13px] ${isLight ? 'text-[#121316]' : 'text-white'}`}>{video.fileName}</p>
                  {video.relevanceScore !== undefined && (
                    <span className="font-mono font-bold text-[#ff5500] text-[10px] px-1.5 py-0.5 rounded bg-[#ff5500]/15 shrink-0 border border-[#ff5500]/30">
                      {video.relevanceScore}%
                    </span>
                  )}
                </div>
                <p className={`text-[11.5px] truncate mt-0.5 ${isLight ? 'text-[#525866]' : 'text-[#717688]'}`}>{video.title}</p>
                <div className="flex items-center gap-2 mt-1 text-[11px] text-[#717688]">
                  <span className={`px-2 py-0.5 rounded-md font-medium border text-[10.5px] ${
                    isLight ? 'bg-[#f4f2ee] text-[#525866] border-[#e2e4ea]' : 'bg-[#161824] text-[#717688] border-[#262939]'
                  }`}>
                    {video.category}
                  </span>
                  <span className="font-mono text-[#717688]">{video.durationFormatted}</span>
                </div>
              </div>

              {/* Actions */}
              <div className="flex items-center gap-1 text-[#717688] shrink-0">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    toggleFavoriteVideo(video.id);
                    showToast(
                      video.isFavourite ? `Removed ${video.fileName} from favorites` : `Added ${video.fileName} to favorites`,
                      'success'
                    );
                  }}
                  className={`p-2 rounded-lg transition-colors cursor-pointer ${
                    video.isFavourite
                      ? 'text-red-500'
                      : isLight
                      ? 'text-[#717688] hover:text-[#121316] hover:bg-[#f0ede8]'
                      : 'text-[#717688] hover:text-white hover:bg-[#1f212d]'
                  }`}
                  title="Toggle Favorite"
                >
                  <Heart className={`w-4 h-4 ${video.isFavourite ? 'fill-current' : ''}`} />
                </button>
                <a
                  href={video.videoUrl}
                  download={video.fileName}
                  onClick={(e) => {
                    e.stopPropagation();
                    showToast(`Downloading ${video.fileName}`, 'info');
                  }}
                  className={`p-2 rounded-lg transition-colors cursor-pointer ${
                    isLight
                      ? 'text-[#717688] hover:text-[#121316] hover:bg-[#f0ede8]'
                      : 'text-[#717688] hover:text-white hover:bg-[#1f212d]'
                  }`}
                  title="Download video"
                >
                  <Download className="w-4 h-4" />
                </a>
              </div>
            </div>
          ))}
        </div>

        {/* Desktop Table View (>= md) with horizontal scroll safety */}
        <div className={`hidden md:block rounded-2xl overflow-hidden text-[12px] shadow-sm border transition-colors ${
          isLight ? 'bg-white border-[#e2e4ea]' : 'bg-[#101116] border-[#1d1f2a]'
        }`}>
          <div className="min-w-[760px]">
            {/* Table Header */}
            <div className={`grid grid-cols-12 px-4 py-3 border-b text-[11px] font-semibold tracking-wider uppercase ${
              isLight ? 'bg-[#f8f6f2] border-[#e8e5df] text-[#525866]' : 'bg-[#0d0e13] border-[#1b1c25] text-[#717688]'
            }`}>
              <div className="col-span-1">Select</div>
              <div className="col-span-4">Video Asset</div>
              <div className="col-span-2">Category</div>
              <div className="col-span-2">Duration & Resolution</div>
              <div className="col-span-1">Relevance</div>
              <div className="col-span-2 text-right">Actions</div>
            </div>

            {/* Table Rows */}
            <div className={`divide-y ${isLight ? 'divide-[#f0ede8]' : 'divide-[#171822]'}`}>
              {displayVideos.map((video) => {
                const isSelected = selectedVideoIds.includes(video.id);
                return (
                  <div
                    key={video.id}
                    onClick={() => navigate(`/video-library/${video.id}`)}
                    className={`grid grid-cols-12 px-4 py-2.5 items-center transition-colors cursor-pointer select-none ${
                      isSelected
                        ? isLight
                          ? 'bg-[#fff8f4]'
                          : 'bg-[#161824]'
                        : isLight
                        ? 'hover:bg-[#faf8f5]'
                        : 'hover:bg-[#141620]'
                    }`}
                  >
                    <div
                      className="col-span-1"
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleSelectVideo(video.id);
                      }}
                    >
                      <div
                        className={`w-4 h-4 rounded flex items-center justify-center transition-all cursor-pointer ${
                          isSelected
                            ? 'bg-[#ff5500] text-white shadow-xs'
                            : isLight
                            ? 'border border-[#c0c5d0] bg-white text-transparent hover:border-[#121316]'
                            : 'border border-[#34384b] bg-transparent text-transparent hover:border-white'
                        }`}
                      >
                        <Check className="w-3 h-3 stroke-[3]" />
                      </div>
                    </div>

                    <div className="col-span-4 flex items-center gap-3 min-w-0 pr-3">
                      <div className={`relative w-12 h-8 rounded-lg bg-black/40 overflow-hidden shrink-0 border ${
                        isLight ? 'border-[#e2e4ea]' : 'border-[#222432]'
                      }`}>
                        <img
                          src={video.thumbnailUrl}
                          alt={video.title}
                          className="w-full h-full object-cover"
                        />
                        <div className="absolute inset-0 bg-black/30 flex items-center justify-center">
                          <Play className="w-3 h-3 fill-white text-white" />
                        </div>
                      </div>
                      <div className="truncate min-w-0">
                        <p className={`font-semibold truncate text-[12px] transition-colors group-hover:text-[#ff5500] ${
                          isLight ? 'text-[#121316]' : 'text-white'
                        }`}>
                          {video.fileName}
                        </p>
                        <p className={`text-[10px] truncate ${isLight ? 'text-[#525866]' : 'text-[#717688]'}`}>{video.title}</p>
                      </div>
                    </div>

                    <div className={`col-span-2 font-medium truncate ${isLight ? 'text-[#525866]' : 'text-[#717688]'}`}>{video.category}</div>

                    <div className={`col-span-2 font-mono text-[12px] truncate ${isLight ? 'text-[#525866]' : 'text-[#717688]'}`}>
                      {video.durationFormatted} · {video.resolution}
                    </div>

                    <div className="col-span-1">
                      {video.relevanceScore !== undefined ? (
                        <span className="font-mono font-bold text-[#ff5500] text-[12px]">
                          {video.relevanceScore}%
                        </span>
                      ) : (
                        <span className="text-[#717688] text-xs">—</span>
                      )}
                    </div>

                    <div className="col-span-2 flex items-center justify-end gap-2 text-[#717688]">
                      <button type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleFavoriteVideo(video.id);
                          showToast(
                            video.isFavourite ? `Removed ${video.fileName} from favorites` : `Added ${video.fileName} to favorites`,
                            'success'
                          );
                        }}
                        className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                          video.isFavourite
                            ? 'text-red-500'
                            : isLight
                            ? 'hover:text-[#121316] hover:bg-[#f0ede8]'
                            : 'hover:text-white hover:bg-[#1f212d]'
                        }`}
                        title="Toggle Favorite"
                      >
                        <Heart className={`w-3.5 h-3.5 ${video.isFavourite ? 'fill-current' : ''}`} />
                      </button>
                      <a
                        href={video.videoUrl}
                        download={video.fileName}
                        onClick={(e) => {
                          e.stopPropagation();
                          showToast(`Downloading ${video.fileName}`, 'info');
                        }}
                        className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                          isLight
                            ? 'hover:text-[#121316] hover:bg-[#f0ede8]'
                            : 'hover:text-white hover:bg-[#1f212d]'
                        }`}
                        title="Download video"
                      >
                        <Download className="w-3.5 h-3.5" />
                      </a>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Grid View Mode (1-column on mobile, auto-fill on tablet/desktop)
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-[repeat(auto-fill,minmax(280px,1fr))] gap-3.5 sm:gap-4 pb-24">
      {displayVideos.map((video) => (
        <VideoCard key={video.id} video={video} />
      ))}
    </div>
  );
};
