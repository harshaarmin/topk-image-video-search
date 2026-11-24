import React from 'react';
import { VideoCard } from './VideoCard';
import { useVideoLibrary } from '../../context/VideoLibraryContext';
import { useToast } from '../../context/ToastContext';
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

  // Loading Skeletons
  if (isLoading && displayVideos.length === 0) {
    return (
      <div className="grid grid-cols-[repeat(auto-fill,minmax(280px,1fr))] gap-4 pb-20">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="flex flex-col bg-[#111218] border border-[#1d1f2b] rounded-2xl overflow-hidden animate-pulse">
            <div className="aspect-video skeleton-shimmer" />
            <div className="p-3.5 space-y-2">
              <div className="h-4 bg-[#1e202c] rounded w-3/4" />
              <div className="h-3 bg-[#171924] rounded w-1/2" />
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
        <div className="w-14 h-14 rounded-2xl bg-[#14151e] border border-[#262838] flex items-center justify-center text-[#ff8a24] mb-4 shadow-xl">
          <Film className="w-7 h-7" />
        </div>
        <h3 className="text-base font-bold text-white mb-1.5">No matching video scenes found</h3>
        <p className="text-[12px] text-[#7d8294] leading-relaxed mb-6">
          We couldn't find any video scenes matching your search terms or filter criteria. Try adjusting your query or resetting filters.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-2.5">
          <button type="button"
            onClick={() => {
              resetAllFilters();
              setSearchQuery('');
            }}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white text-black hover:bg-neutral-200 font-semibold text-[12px] transition-colors cursor-pointer shadow-xs"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset All Filters</span>
          </button>
          <button type="button"
            onClick={() => setSearchQuery('sports car')}
            className="px-3.5 py-2 rounded-xl bg-[#14151e] border border-[#252837] hover:border-[#383c50] text-[#c2c5d3] text-[12px] transition-colors cursor-pointer"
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
      <div className="bg-[#101116] border border-[#1d1f2a] rounded-2xl overflow-hidden text-[12px] mb-24 shadow-sm">
        {/* Mobile List View (< md) */}
        <div className="md:hidden divide-y divide-[#171822]">
          {displayVideos.map((video) => {
            const isSelected = selectedVideoIds.includes(video.id);
            return (
              <div
                key={video.id}
                onClick={() => navigate(`/video-library/${video.id}`)}
                className={`p-3 flex items-center gap-3 hover:bg-[#141620] transition-colors cursor-pointer select-none ${
                  isSelected ? 'bg-[#161824]' : ''
                }`}
              >
                {/* Select Checkbox */}
                <div
                  className="shrink-0"
                  onClick={(e) => {
                    e.stopPropagation();
                    toggleSelectVideo(video.id);
                  }}
                >
                  <div
                    className={`w-5 h-5 rounded-md flex items-center justify-center transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-[#ff5500] text-white shadow-xs'
                        : 'border border-[#34384b] bg-transparent text-transparent hover:border-white'
                    }`}
                  >
                    <Check className="w-3.5 h-3.5 stroke-[3]" />
                  </div>
                </div>

                {/* Video Thumbnail */}
                <div className="relative w-14 h-10 rounded-xl bg-black/40 overflow-hidden shrink-0 border border-[#222432]">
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
                    <p className="font-semibold text-white truncate text-[12px]">{video.fileName}</p>
                    {video.relevanceScore !== undefined && (
                      <span className="font-mono font-bold text-[#ff8a24] text-[10px] px-1.5 py-0.5 rounded bg-[#ff5500]/15 shrink-0 border border-[#ff5500]/30">
                        {video.relevanceScore}%
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] text-[#717688] truncate mt-0.5">{video.title}</p>
                  <div className="flex items-center gap-1.5 mt-1 text-[10px] text-[#696e80]">
                    <span className="px-1.5 py-0.2 rounded bg-[#161822] text-[#9ea3b4] font-medium border border-[#232635]">
                      {video.category}
                    </span>
                    <span>·</span>
                    <span className="font-mono">{video.durationFormatted}</span>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex items-center gap-1 text-[#727686] shrink-0">
                  <button type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleFavoriteVideo(video.id);
                      showToast(
                        video.isFavourite ? `Removed ${video.fileName} from favorites` : `Added ${video.fileName} to favorites`,
                        'success'
                      );
                    }}
                    className={`p-2 rounded-lg hover:bg-[#1f212d] transition-colors cursor-pointer ${
                      video.isFavourite ? 'text-red-500' : 'hover:text-white'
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
                    className="p-2 rounded-lg hover:bg-[#1f212d] hover:text-white transition-colors cursor-pointer"
                    title="Download video"
                  >
                    <Download className="w-4 h-4" />
                  </a>
                </div>
              </div>
            );
          })}
        </div>

        {/* Desktop Table View (>= md) with horizontal scroll safety */}
        <div className="hidden md:block overflow-x-auto">
          <div className="min-w-[760px]">
            {/* Table Header */}
            <div className="grid grid-cols-12 px-4 py-3 bg-[#0d0e13] border-b border-[#1b1c25] text-[11px] font-semibold text-[#6f7485] tracking-wider uppercase">
              <div className="col-span-1">Select</div>
              <div className="col-span-4">Video Asset</div>
              <div className="col-span-2">Category</div>
              <div className="col-span-2">Duration & Resolution</div>
              <div className="col-span-1">Relevance</div>
              <div className="col-span-2 text-right">Actions</div>
            </div>

            {/* Table Rows */}
            <div className="divide-y divide-[#171822]">
              {displayVideos.map((video) => {
                const isSelected = selectedVideoIds.includes(video.id);
                return (
                  <div
                    key={video.id}
                    onClick={() => navigate(`/video-library/${video.id}`)}
                    className={`grid grid-cols-12 px-4 py-2.5 items-center hover:bg-[#141620] transition-colors cursor-pointer select-none ${
                      isSelected ? 'bg-[#161824]' : ''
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
                            : 'border border-[#34384b] bg-transparent text-transparent hover:border-white'
                        }`}
                      >
                        <Check className="w-3 h-3 stroke-[3]" />
                      </div>
                    </div>

                    <div className="col-span-4 flex items-center gap-3 min-w-0 pr-3">
                      <div className="relative w-12 h-8 rounded-lg bg-black/40 overflow-hidden shrink-0 border border-[#222432]">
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
                        <p className="font-semibold text-white truncate text-[12px] hover:text-[#ff8a24] transition-colors">
                          {video.fileName}
                        </p>
                        <p className="text-[10px] text-[#696d7d] truncate">{video.title}</p>
                      </div>
                    </div>

                    <div className="col-span-2 text-[#9ea3b4] font-medium truncate">{video.category}</div>

                    <div className="col-span-2 text-[#717686] font-mono text-[12px] truncate">
                      {video.durationFormatted} · {video.resolution}
                    </div>

                    <div className="col-span-1">
                      {video.relevanceScore !== undefined ? (
                        <span className="font-mono font-bold text-[#ff8a24] text-[12px]">
                          {video.relevanceScore}%
                        </span>
                      ) : (
                        <span className="text-[#494c5a] text-xs">—</span>
                      )}
                    </div>

                    <div className="col-span-2 flex items-center justify-end gap-2 text-[#727686]">
                      <button type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleFavoriteVideo(video.id);
                          showToast(
                            video.isFavourite ? `Removed ${video.fileName} from favorites` : `Added ${video.fileName} to favorites`,
                            'success'
                          );
                        }}
                        className={`p-1.5 rounded-lg hover:bg-[#1f212d] transition-colors cursor-pointer ${
                          video.isFavourite ? 'text-red-500' : 'hover:text-white'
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
                        className="p-1.5 rounded-lg hover:bg-[#1f212d] hover:text-white transition-colors cursor-pointer"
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

  // Grid View Mode (Auto-reflows when Ask AI panel opens)
  return (
    <div className="grid grid-cols-[repeat(auto-fill,minmax(280px,1fr))] gap-4 pb-24">
      {displayVideos.map((video) => (
        <VideoCard key={video.id} video={video} />
      ))}
    </div>
  );
};
