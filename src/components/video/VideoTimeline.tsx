import React, { useState, useRef } from 'react';
import { VideoScene } from '../../types/video';
import { useTheme } from '../../context/ThemeContext';

interface VideoTimelineProps {
  duration: number; // in seconds
  currentTime: number; // in seconds
  scenes: VideoScene[];
  matchedSceneIds?: string[];
  activeSceneId?: string | null;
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

  // Find currently active scene during playback
  const activeScene =
    scenes.find((s) => s.id === activeSceneId) ||
    scenes.find((s) => currentTime >= s.startSeconds && currentTime <= s.endSeconds);

  // Find scene under hover
  const hoverScene = hoverTime !== null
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

  // Displayed scenes on timeline: If AI query is active, highlight matched scenes; otherwise show key video scenes (matches reference Image 2)
  const displayTimelineScenes = hasActiveQuery && matchedSceneIds.length > 0
    ? scenes.filter((s) => matchedSceneIds.includes(s.id))
    : scenes.slice(0, 4);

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
              : 'bg-[#181a24] group-hover/timeline:bg-[#1e202c] border-[#272a3a]'
          }`}>
            {/* Playback progress */}
            <div
              style={{ width: `${playheadPercent}%` }}
              className={`absolute top-0 bottom-0 left-0 rounded-full ${
                isLight ? 'bg-[#121316]/30' : 'bg-white/30'
              }`}
            />

            {/* Interval Regions on Track (Subtle & clean orange segments matching Image 2) */}
            {displayTimelineScenes.map((scene) => {
              const left = Math.max(0, Math.min(100, (scene.startSeconds / durationSec) * 100));
              const width = Math.max(1.2, Math.min(100 - left, (scene.durationSeconds / durationSec) * 100));

              return (
                <div
                  key={`interval-${scene.id}`}
                  style={{ left: `${left}%`, width: `${width}%` }}
                  className="absolute top-0 bottom-0 bg-[#ff5500] rounded-full z-10 opacity-90"
                  title={`Scene ${scene.sceneNumber}: ${scene.title} (${scene.startTimeFormatted} - ${scene.endTimeFormatted})`}
                />
              );
            })}
          </div>

          {/* Active Scene Tooltip Floating above Knob (Clamped to avoid edge clipping) */}
          {activeScene && (
            <div
              style={{ left: `clamp(75px, ${playheadPercent}%, calc(100% - 75px))` }}
              className={`absolute bottom-full mb-1.5 -translate-x-1/2 px-2.5 py-0.5 rounded-lg border text-[11px] font-mono whitespace-nowrap shadow-lg pointer-events-none z-30 transition-all ${
                isLight
                  ? 'bg-white/95 border-[#e2e4ea] text-[#121316]'
                  : 'bg-[#101117]/95 border-[#2b2e3e] text-white'
              }`}
            >
              <span>Scene {activeScene.sceneNumber}</span>
              <span className="text-[#717688] mx-1">·</span>
              <span className={isLight ? 'text-[#525866]' : 'text-[#8a90a4]'}>
                {activeScene.startTimeFormatted} - {activeScene.endTimeFormatted}
              </span>
            </div>
          )}

          {/* Discrete Scene Markers */}
          {displayTimelineScenes.map((scene) => {
            const leftPct = Math.max(1, Math.min(99, (scene.startSeconds / durationSec) * 100));
            const isActive = scene.id === activeScene?.id;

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
                title={`Scene ${scene.sceneNumber}: ${scene.title}`}
              >
                <div
                  className={`rounded-full transition-all ${
                    isActive
                      ? 'w-2.5 h-2.5 bg-white ring-2 ring-[#ff5500]'
                      : 'w-1.5 h-1.5 bg-[#ff5500] group-hover/dot:scale-125'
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
                isLight ? 'bg-white/95 border-[#e2e4ea] text-[#121316]' : 'bg-[#101118]/95 border-[#2b2e3e] text-white'
              }`}
            >
              {hoverScene?.thumbnailUrl && (
                <img
                  src={hoverScene.thumbnailUrl}
                  alt={hoverScene.title}
                  className={`w-24 h-14 object-cover rounded-lg border ${
                    isLight ? 'border-[#e2e4ea]' : 'border-[#232635]'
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