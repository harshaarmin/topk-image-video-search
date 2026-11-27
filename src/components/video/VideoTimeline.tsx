import React, { useState, useRef } from 'react';
import { VideoScene } from '../../types/video';
import { useTheme } from '../../context/ThemeContext';

interface VideoTimelineProps {
  duration: number; // in seconds
  currentTime: number; // in seconds
  scenes: VideoScene[];
  matchedSceneIds?: string[];
  activeSceneId?: string | null;
  hoveredSceneId?: string | null;
  hasActiveQuery?: boolean;
  onSeek: (timeSeconds: number) => void;
  onSelectScene?: (scene: VideoScene) => void;
}

export const VideoTimeline: React.FC<VideoTimelineProps> = ({
  duration,
  currentTime,
  scenes,
  matchedSceneIds = [],
  activeSceneId,
  hoveredSceneId,
  hasActiveQuery = false,
  onSeek,
  onSelectScene
}) => {
  const { theme } = useTheme();
  const isLight = theme === 'light';
  const timelineRef = useRef<HTMLDivElement>(null);
  const [hoverTime, setHoverTime] = useState<number | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const durationSec = Math.max(1, duration || 134);
  const playheadPercent = Math.max(0, Math.min(100, (currentTime / durationSec) * 100));

  // Global window listeners for continuous scrubbing
  React.useEffect(() => {
    if (!isDragging) return;

    const handleWindowMouseMove = (e: MouseEvent) => {
      if (!timelineRef.current) return;
      const rect = timelineRef.current.getBoundingClientRect();
      const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
      const targetTime = ratio * durationSec;
      setHoverTime(targetTime);
      onSeek(targetTime);
    };

    const handleWindowMouseUp = () => {
      setIsDragging(false);
    };

    window.addEventListener('mousemove', handleWindowMouseMove);
    window.addEventListener('mouseup', handleWindowMouseUp);
    return () => {
      window.removeEventListener('mousemove', handleWindowMouseMove);
      window.removeEventListener('mouseup', handleWindowMouseUp);
    };
  }, [isDragging, durationSec, onSeek]);

  const formatTime = (seconds: number) => {
    const s = Math.floor(seconds || 0);
    const m = Math.floor(s / 60);
    const rem = s % 60;
    return `${String(m).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
  };

  // Find currently active scene during playback (ONLY when active query)
  const activeScene = hasActiveQuery
    ? scenes.find((s) => s.id === activeSceneId) ||
      scenes.find((s) => currentTime >= s.startSeconds && currentTime <= s.endSeconds)
    : null;

  // Find scene under hover from bottom cards (ONLY when active query)
  const hoveredScene = hasActiveQuery ? scenes.find((s) => s.id === hoveredSceneId) : null;

  // Find scene under hover
  const hoverScene = hasActiveQuery && hoverTime !== null
    ? scenes.find((s) => hoverTime >= s.startSeconds && hoverTime <= s.endSeconds)
    : null;

  const handleSeekInternal = (ratio: number) => {
    const targetTime = Math.max(0, Math.min(durationSec, ratio * durationSec));
    onSeek(targetTime);
  };

  const handleTimelineClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!timelineRef.current) return;
    const rect = timelineRef.current.getBoundingClientRect();
    const ratio = (e.clientX - rect.left) / rect.width;
    handleSeekInternal(ratio);
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!timelineRef.current) return;
    const rect = timelineRef.current.getBoundingClientRect();
    const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    const time = ratio * durationSec;
    setHoverTime(time);

    if (isDragging) {
      handleSeekInternal(ratio);
    }
  };

  return (
    <div className="w-full pt-1 pb-1 select-none space-y-1">
      {/* Main Interactive Timeline Scrubber */}
      <div className="flex items-center gap-3">
        {/* Left Track Origin Timecode */}
        <span className={`text-[12px] font-mono shrink-0 font-medium ${
          isLight ? 'text-[#525866]' : 'text-[#8a90a4]'
        }`}>
          00:00
        </span>

        {/* Clean Slender Track Area */}
        <div
          ref={timelineRef}
          onClick={handleTimelineClick}
          onMouseMove={handleMouseMove}
          onMouseLeave={() => {
            setHoverTime(null);
            setIsDragging(false);
          }}
          onMouseDown={() => setIsDragging(true)}
          onMouseUp={() => setIsDragging(false)}
          className="relative flex-1 py-4 cursor-pointer group/timeline flex items-center"
        >
          {/* Main Track Rail */}
          <div className={`relative w-full h-1.5 sm:h-2 rounded-full overflow-hidden transition-colors pointer-events-none border ${
            isLight
              ? 'bg-[#e8e5df] group-hover/timeline:bg-[#ddd9d0] border-[#d8d5ce]'
              : 'bg-[#141414] group-hover/timeline:bg-[#1a1a1a] border-[#262626]'
          }`}>
            {/* Playback progress background */}
            <div
              style={{ width: `${playheadPercent}%` }}
              className={`absolute top-0 bottom-0 left-0 rounded-full transition-[width] duration-75 ${
                hasActiveQuery
                  ? isLight ? 'bg-[#121316]/20' : 'bg-white/20'
                  : 'bg-[#ff5500]'
              }`}
            />

            {/* Matched Scene Intervals on Track: ONLY rendered when AI scene search is active! */}
            {hasActiveQuery && scenes.map((scene) => {
              const left = Math.max(0, Math.min(100, (scene.startSeconds / durationSec) * 100));
              const width = Math.max(0.8, Math.min(100 - left, (scene.durationSeconds / durationSec) * 100));
              const isPlayingThisScene = currentTime >= scene.startSeconds && currentTime <= scene.endSeconds;
              const isSceneActive = scene.id === activeSceneId || isPlayingThisScene;
              const isSceneHovered = scene.id === hoveredSceneId || scene.id === hoverScene?.id;

              return (
                <div
                  key={`interval-${scene.id}`}
                  style={{ left: `${left}%`, width: `${width}%` }}
                  className={`absolute top-0 bottom-0 z-10 transition-all duration-150 border-r ${
                    isLight ? 'border-white/50' : 'border-black/50'
                  } ${
                    isSceneActive || isSceneHovered
                      ? 'bg-[#ff5500] opacity-100 shadow-[0_0_8px_rgba(255,85,0,0.7)] z-20'
                      : isLight
                      ? 'bg-[#ff5500]/30 hover:bg-[#ff5500]/55 opacity-90'
                      : 'bg-[#ff5500]/35 hover:bg-[#ff5500]/55 opacity-90'
                  }`}
                  title={`Scene ${scene.sceneNumber}: ${scene.title} (${scene.startTimeFormatted} - ${scene.endTimeFormatted})`}
                />
              );
            })}
          </div>

          {/* Active Scene Tooltip Floating above Knob (ONLY when active query) */}
          {hasActiveQuery && activeScene && (
            <div
              style={{ left: `clamp(75px, ${playheadPercent}%, calc(100% - 75px))` }}
              className={`absolute bottom-full mb-1.5 -translate-x-1/2 px-2.5 py-0.5 rounded-lg border text-[11px] font-mono whitespace-nowrap shadow-lg pointer-events-none z-30 transition-all ${
                isLight
                  ? 'bg-white/95 border-[#e2e4ea] text-[#121316]'
                  : 'bg-[#0a0a0a]/95 border-[#262626] text-white'
              }`}
            >
              <span>Scene {activeScene.sceneNumber}</span>
              <span className="text-[#717688] mx-1">·</span>
              <span className={isLight ? 'text-[#525866]' : 'text-[#8a90a4]'}>
                {activeScene.startTimeFormatted} - {activeScene.endTimeFormatted}
              </span>
            </div>
          )}

          {/* Hovered Scene Tooltip from bottom card hover (ONLY when active query) */}
          {hasActiveQuery && hoveredScene && hoveredScene.id !== activeScene?.id && (
            <div
              style={{
                left: `clamp(75px, ${((hoveredScene.startSeconds + hoveredScene.durationSeconds / 2) / durationSec) * 100}%, calc(100% - 75px))`
              }}
              className={`absolute bottom-full mb-1.5 -translate-x-1/2 px-2.5 py-0.5 rounded-lg border text-[11px] font-mono whitespace-nowrap shadow-xl pointer-events-none z-30 transition-all animate-fade-in ${
                isLight
                  ? 'bg-white/95 border-[#ff5500] text-[#121316] ring-1 ring-[#ff5500]/40'
                  : 'bg-[#0a0a0a]/95 border-[#ff5500] text-white ring-1 ring-[#ff5500]/40'
              }`}
            >
              <span className="font-semibold text-[#ff5500]">Scene {hoveredScene.sceneNumber}</span>
              <span className="text-[#717688] mx-1">·</span>
              <span className={isLight ? 'text-[#525866]' : 'text-[#8a90a4]'}>
                {hoveredScene.startTimeFormatted} - {hoveredScene.endTimeFormatted}
              </span>
            </div>
          )}

          {/* Discrete Scene Markers (ONLY when active query) */}
          {hasActiveQuery && scenes.map((scene) => {
            const leftPct = Math.max(1, Math.min(99, (scene.startSeconds / durationSec) * 100));
            const isPlayingThisScene = currentTime >= scene.startSeconds && currentTime <= scene.endSeconds;
            const isActive = scene.id === activeScene?.id || isPlayingThisScene;
            const isHovered = scene.id === hoveredSceneId;

            return (
              <div
                key={`marker-${scene.id}`}
                onClick={(e) => {
                  e.stopPropagation();
                  onSeek(scene.startSeconds);
                  if (onSelectScene) onSelectScene(scene);
                }}
                style={{ left: `${leftPct}%` }}
                className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-3.5 h-3.5 flex items-center justify-center cursor-pointer z-25 group/dot"
                title={`Scene ${scene.sceneNumber}: ${scene.title} (${scene.startTimeFormatted} - ${scene.endTimeFormatted})`}
              >
                <div
                  className={`rounded-full transition-all ${
                    isActive || isHovered
                      ? 'w-2.5 h-2.5 bg-white ring-2 ring-[#ff5500] scale-125'
                      : 'w-1 h-1 bg-[#ff5500]/70 group-hover/dot:scale-150'
                  }`}
                />
              </div>
            );
          })}

          {/* Circular Playhead Knob */}
          <div
            style={{ left: `${playheadPercent}%` }}
            className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 w-3.5 h-3.5 bg-white rounded-full shadow-sm z-20 pointer-events-none border-2 border-[#ff5500]"
          />

          {/* Hover Tooltip Preview */}
          {hoverTime !== null && (
            <div
              style={{
                left: `${Math.max(15, Math.min(85, (hoverTime / durationSec) * 100))}%`
              }}
              className={`absolute bottom-full mb-3 -translate-x-1/2 p-1.5 rounded-xl border shadow-2xl pointer-events-none z-40 flex flex-col items-center gap-1 animate-scale-in ${
                isLight ? 'bg-white/95 border-[#e2e4ea] text-[#121316]' : 'bg-[#0a0a0a]/95 border-[#262626] text-white'
              }`}
            >
              {hoverScene?.thumbnailUrl && (
                <img
                  src={hoverScene.thumbnailUrl}
                  alt={hoverScene.title}
                  className={`w-24 h-14 object-cover rounded-lg border ${
                    isLight ? 'border-[#e2e4ea]' : 'border-[#222222]'
                  }`}
                />
              )}
              <div className={`flex items-center gap-1.5 text-[10px] font-mono px-1 ${
                isLight ? 'text-[#121316]' : 'text-white'
              }`}>
                <span className="text-[#ff5500] font-semibold">{formatTime(hoverTime)}</span>
                {hoverScene && (
                  <span className="text-[#717688] truncate max-w-[120px]">· Scene {hoverScene.sceneNumber}</span>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Right Total Duration Timecode */}
        <span className={`text-[12px] font-mono shrink-0 font-medium ${
          isLight ? 'text-[#525866]' : 'text-[#9ea3b8]'
        }`}>
          {formatTime(durationSec)}
        </span>
      </div>
    </div>
  );
};