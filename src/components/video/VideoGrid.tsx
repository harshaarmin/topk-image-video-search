import React from 'react';
import { VideoCard } from './VideoCard';
import { useVideoLibrary } from '../../context/VideoLibraryContext';
import { Film, Heart, Download, Play } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export const VideoGrid: React.FC = () => {
  const {
    displayVideos,
    isLoading,
    viewMode,
    selectedVideoIds,
    toggleSelectVideo,
    toggleFavoriteVideo
  } = useVideoLibrary();
  const navigate = useNavigate();

  if (isLoading && displayVideos.length === 0) {
    return (
      <div className="py-20 flex flex-col items-center justify-center text-[#707482]">
        <div className="w-8 h-8 border-2 border-white/20 border-t-white rounded-full animate-spin mb-3" />
        <p className="text-sm">Retrieving indexed video assets...</p>
      </div>
    );
  }

  if (displayVideos.length === 0) {
    return (
      <div className="py-20 text-center text-[#707482]">
        <p className="text-base font-medium text-white mb-1">No matching videos found</p>
        <p className="text-xs max-w-sm mx-auto">
          Try removing some active filters or modifying your natural language search terms.
        </p>
      </div>
    );
  }

  // List View Mode (Exact styling match with Image Library)
  if (viewMode === 'list') {
    return (
      <div className="bg-[#121317] border border-[#20222a] rounded-xl overflow-hidden text-[12px] mb-24">
        {/* Desktop & Tablet Table Header (>= 768px) */}
        <div className="hidden md:grid grid-cols-12 px-4 py-2.5 bg-[#0f1013] border-b border-[#1c1d24] text-[11px] font-medium text-[#737785]">
          <div className="col-span-1">Select</div>
          <div className="col-span-4">Video Asset</div>
          <div className="col-span-2">Category</div>
          <div className="col-span-2">Duration & Specs</div>
          <div className="col-span-1">Match</div>
          <div className="col-span-2 text-right">Actions</div>
        </div>

        {/* Desktop & Tablet Table Rows (>= 768px) */}
        <div className="hidden md:block divide-y divide-[#1a1b22]">
          {displayVideos.map((video) => {
            const isSelected = selectedVideoIds.includes(video.id);
            return (
              <div
                key={video.id}
                onClick={() => navigate(`/video-library/${video.id}`)}
                className={`grid grid-cols-12 px-4 py-2 items-center hover:bg-[#16171d] transition-colors cursor-pointer ${
                  isSelected ? 'bg-[#181922]' : ''
                }`}
              >
                <div className="col-span-1" onClick={(e) => e.stopPropagation()}>
                  <input
                    type="checkbox"
                    checked={isSelected}
                    onChange={() => toggleSelectVideo(video.id)}
                    className="w-3.5 h-3.5 rounded border border-[#333644] bg-transparent checked:bg-white checked:border-white focus:ring-0 text-black cursor-pointer"
                  />
                </div>
                <div className="col-span-4 flex items-center gap-3 min-w-0 pr-2">
                  <div className="relative w-12 h-8 rounded bg-black/40 overflow-hidden shrink-0">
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
                    <p className="font-medium text-white truncate hover:text-[#FF8A24] transition-colors">
                      {video.fileName}
                    </p>
                    <p className="text-[10px] text-[#6a6e7c] truncate">{video.title}</p>
                  </div>
                </div>
                <div className="col-span-2 text-[#9a9ea9] truncate">{video.category}</div>
                <div className="col-span-2 text-[#737785] truncate">
                  {video.durationFormatted} · {video.resolution}
                </div>
                <div className="col-span-1">
                  {video.relevanceScore !== undefined ? (
                    <span className="font-semibold text-white">{video.relevanceScore}%</span>
                  ) : (
                    <span className="text-[#555866] text-xs">—</span>
                  )}
                </div>
                <div
                  className="col-span-2 flex items-center justify-end gap-2 text-[#737785]"
                  onClick={(e) => e.stopPropagation()}
                >
                  <button
                    onClick={() => toggleFavoriteVideo(video.id)}
                    className={`p-1 rounded hover:bg-[#20222b] cursor-pointer ${
                      video.isFavourite ? 'text-red-500' : 'hover:text-white'
                    }`}
                    title="Favorite"
                  >
                    <Heart className={`w-3.5 h-3.5 ${video.isFavourite ? 'fill-current' : ''}`} />
                  </button>
                  <a
                    href={video.videoUrl}
                    download={video.fileName}
                    className="p-1 hover:text-white hover:bg-[#20222b] rounded cursor-pointer"
                    title="Download"
                  >
                    <Download className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>
            );
          })}
        </div>

        {/* Mobile View Compact Rows (< 768px): Clear hierarchy, zero overlapping, ellipsis truncation */}
        <div className="md:hidden divide-y divide-[#181922]">
          {displayVideos.map((video) => {
            const isSelected = selectedVideoIds.includes(video.id);
            return (
              <div
                key={video.id}
                onClick={() => navigate(`/video-library/${video.id}`)}
                className={`flex items-center gap-2.5 p-2.5 hover:bg-[#16171d] transition-colors cursor-pointer ${
                  isSelected ? 'bg-[#181922]' : ''
                }`}
              >
                {/* Select Checkbox */}
                <div onClick={(e) => e.stopPropagation()} className="shrink-0">
                  <input
                    type="checkbox"
                    checked={isSelected}
                    onChange={() => toggleSelectVideo(video.id)}
                    className="w-4 h-4 rounded border border-[#333644] bg-transparent checked:bg-white checked:border-white focus:ring-0 text-black cursor-pointer"
                  />
                </div>

                {/* Video Thumbnail */}
                <div className="relative w-14 h-9.5 rounded-lg bg-black overflow-hidden shrink-0">
                  <img
                    src={video.thumbnailUrl}
                    alt={video.title}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-black/30 flex items-center justify-center">
                    <Play className="w-3 h-3 fill-white text-white" />
                  </div>
                </div>

                {/* Metadata: Truncate with ellipsis if it exceeds */}
                <div className="min-w-0 flex-1 pr-1.5">
                  <div className="flex items-center gap-1.5 min-w-0">
                    <p className="font-semibold text-white text-[12px] truncate hover:text-[#FF8A24] transition-colors">
                      {video.fileName}
                    </p>
                    {video.relevanceScore !== undefined && (
                      <span className="shrink-0 px-1 py-0.2 rounded bg-[#FF8A24]/15 border border-[#FF8A24]/30 text-[#FF8A24] text-[9.5px] font-bold">
                        {video.relevanceScore}%
                      </span>
                    )}
                  </div>
                  <p className="text-[10.5px] text-[#717584] truncate mt-0.5">
                    {video.durationFormatted} · {video.resolution} · {video.category}
                  </p>
                </div>

                {/* Actions */}
                <div
                  className="flex items-center gap-1 text-[#737785] shrink-0"
                  onClick={(e) => e.stopPropagation()}
                >
                  <button
                    onClick={() => toggleFavoriteVideo(video.id)}
                    className={`p-1.5 rounded-lg hover:bg-[#20222b] cursor-pointer ${
                      video.isFavourite ? 'text-red-500' : 'hover:text-white'
                    }`}
                    title="Favorite"
                  >
                    <Heart className={`w-3.5 h-3.5 ${video.isFavourite ? 'fill-current' : ''}`} />
                  </button>
                  <a
                    href={video.videoUrl}
                    download={video.fileName}
                    className="p-1.5 hover:text-white hover:bg-[#20222b] rounded-lg cursor-pointer"
                    title="Download"
                  >
                    <Download className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  // Grid View Mode
  const isSearchActive = displayVideos.some((v) => v.relevanceScore !== undefined);
  const bestMatchIndex = isSearchActive ? displayVideos.findIndex((v) => v.isBestMatch) : -1;
  const heroVideo = bestMatchIndex !== -1 ? displayVideos[bestMatchIndex] : null;
  const supportingVideos = heroVideo ? displayVideos.filter((v) => v.id !== heroVideo.id) : displayVideos;

  if (heroVideo) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {/* Asymmetric Hero Card for Top Search Result */}
        <VideoCard video={heroVideo} isBestMatchHero={true} />

        {/* Supporting Cards */}
        {supportingVideos.map((video) => (
          <VideoCard key={video.id} video={video} isBestMatchHero={false} />
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
      {displayVideos.map((video) => (
        <VideoCard key={video.id} video={video} isBestMatchHero={false} />
      ))}
    </div>
  );
};
