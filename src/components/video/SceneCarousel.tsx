import React, { useRef, useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight, Layers } from '../ui/icons';
import { VideoScene } from '../../types/video';
import { SceneCard } from './SceneCard';

interface SceneCarouselProps {
  scenes: VideoScene[];
  currentTime: number;
  selectedSceneIds: string[];
  onPlayScene: (scene: VideoScene) => void;
  onToggleSelectScene: (sceneId: string) => void;
  onOpenSceneBrowser: () => void;
}

export const SceneCarousel: React.FC<SceneCarouselProps> = ({
  scenes,
  currentTime,
  selectedSceneIds,
  onPlayScene,
  onToggleSelectScene,
  onOpenSceneBrowser
}) => {
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);
  const [currentPage, setCurrentPage] = useState(0);

  const checkScroll = () => {
    if (!scrollContainerRef.current) return;
    const { scrollLeft, scrollWidth, clientWidth } = scrollContainerRef.current;
    setCanScrollLeft(scrollLeft > 10);
    setCanScrollRight(scrollLeft + clientWidth < scrollWidth - 10);
    const page = Math.round(scrollLeft / (clientWidth * 0.8));
    setCurrentPage(page);
  };

  useEffect(() => {
    checkScroll();
    window.addEventListener('resize', checkScroll);
    return () => window.removeEventListener('resize', checkScroll);
  }, [scenes]);

  const scrollByDirection = (direction: 'left' | 'right') => {
    if (!scrollContainerRef.current) return;
    const offset = direction === 'left' ? -320 : 320;
    scrollContainerRef.current.scrollBy({ left: offset, behavior: 'smooth' });
    setTimeout(checkScroll, 350);
  };

  const visibleCount = Math.min(3, scenes.length);

  return (
    <div className="space-y-3">
      {/* Header Row: Title (3 of 12) + Controls */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <h3 className="text-sm sm:text-base font-bold text-white flex items-center gap-1.5">
            <span>Scenes</span>
            <span className="text-xs font-normal text-[#8a8e9e]">
              ({visibleCount} of {scenes.length})
            </span>
          </h3>
        </div>

        <div className="flex items-center gap-2">
          {/* View All Scenes Button */}
          <button type="button"
            onClick={onOpenSceneBrowser}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#14151b] border border-[#242633] text-[#cfd2de] hover:text-white hover:border-[#383c50] text-xs font-medium transition-all cursor-pointer shadow-xs active:scale-95"
          >
            <Layers className="w-3.5 h-3.5 text-[#FF8A24]" />
            <span>View all scenes ({scenes.length})</span>
          </button>

          {/* Previous / Next Arrow Controls */}
          <div className="flex items-center gap-1 bg-[#121318] border border-[#22242f] rounded-xl p-0.5">
            <button type="button"
              onClick={() => scrollByDirection('left')}
              disabled={!canScrollLeft}
              className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                canScrollLeft ? 'text-white hover:bg-[#1f212c]' : 'text-[#484b58] cursor-not-allowed'
              }`}
              title="Previous scenes"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button type="button"
              onClick={() => scrollByDirection('right')}
              disabled={!canScrollRight}
              className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                canScrollRight ? 'text-white hover:bg-[#1f212c]' : 'text-[#484b58] cursor-not-allowed'
              }`}
              title="Next scenes"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Horizontal Carousel Container */}
      <div
        ref={scrollContainerRef}
        onScroll={checkScroll}
        className="flex items-stretch gap-3 overflow-x-auto pb-2 scrollbar-none scroll-smooth snap-x"
        style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
      >
        {scenes.map((scene) => {
          const isPlayingThisScene = currentTime >= scene.startSeconds && currentTime <= scene.endSeconds;
          return (
            <div key={scene.id} className="snap-start">
              <SceneCard
                scene={scene}
                isActive={isPlayingThisScene}
                isSelected={selectedSceneIds.includes(scene.id)}
                onPlay={onPlayScene}
                onToggleSelect={onToggleSelectScene}
              />
            </div>
          );
        })}
      </div>

      {/* Subtle Pagination Indicators */}
      {scenes.length > 3 && (
        <div className="flex items-center justify-center gap-1.5 pt-1">
          {Array.from({ length: Math.ceil(scenes.length / 3) }).map((_, idx) => (
            <div
              key={idx}
              className={`h-1.5 rounded-full transition-all ${
                currentPage === idx ? 'w-5 bg-[#FF8A24]' : 'w-1.5 bg-[#2b2d3d]'
              }`}
            />
          ))}
        </div>
      )}
    </div>
  );
};
