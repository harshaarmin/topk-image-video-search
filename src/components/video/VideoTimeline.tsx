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

  // Matched scenes when AI query is actually active
  const matchedScenes = hasActiveQuery
    ? scenes.filter((s) => matchedSceneIds.includes(s.id))
    : [];

  return (
    <div className="w-full pt-1 pb-1 select-none space-y-1.5">
      {/* Top Moment Match Info: Rendered ONLY when an AI Moment Query is active */}
      {hasActiveQuery && matchedScenes.length > 0 && (
        <div className="flex items-center justify-between text-xs px-1">
          <div className="flex items-center gap-2 min-w-0">
            {activeScene && matchedSceneIds.includes(activeScene.id) && (
              <button
                type="button"
                onClick={() => onSeek(activeScene.startSeconds)}
                className={`flex items-center gap-2 px-3 py-1 rounded-xl text-[12px] font-semibold shadow-xs cursor-pointer transition-all truncate border ${
                  isLight
                    ? 'bg-white border-[#ffd7bd] text-[#121316] hover:border-[#ff5500]'
                    : 'bg-[#141620] border-[#ff5500]/40 text-white hover:border-[#ff5500]'
                }`}
              >
                <span className="w-2 h-2 rounded-full bg-[#ff5500] shadow-[0_0_8px_#ff5500] animate-pulse" />
                <span className="text-[#ff5500]">
                  Scene {activeScene.sceneNumber}
                </span>
                <span className="text-[#717688]">·</span>
                <span className={`truncate max-w-[200px] sm:max-w-xs ${isLight ? 'text-[#525866]' : 'text-[#9ea3b8]'}`}>{activeScene.title}</span>
                <span className="text-[#ff5500] font-mono text-[10px]">
                  ({activeScene.startTimeFormatted} – {activeScene.endTimeFormatted})
                </span>
              </button>
            )}
          </div>

          <div className="flex items-center gap-2 text-[11px] shrink-0 font-medium">
            <span className={`px-2 py-0.5 rounded-md font-semibold font-mono border ${
              isLight
                ? 'bg-[#fff4ec] text-[#ff5500] border-[#ffd7bd]'
                : 'bg-[#ff5500]/15 text-[#ff8a24] border-[#ff5500]/30'
            }`}>
              {matchedScenes.length} matched moment{matchedScenes.length > 1 ? 's' : ''}
            </span>
          </div>
        </div>
      )}

      {/* Main Interactive Timeline Scrubber */}
      <div className="flex items-center gap-3">
        {/* Left Current Timecode */}
        <span className={`text-[12px] font-mono shrink-0 font-medium ${
          isLight ? 'text-[#525866]' : 'text-[#9ea3b8]'
        }`}>
          {formatTime(currentTime)}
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
          className="relative flex-1 py-3 cursor-pointer group/timeline flex items-center"
        >
          {/* Main Track Bar */}
          <div className={`relative w-full h-2.5 rounded-full overflow-hidden transition-colors pointer-events-none border ${
            isLight
              ? 'bg-[#e8e5df] group-hover/timeline:bg-[#ddd9d0] border-[#d8d5ce]'
              : 'bg-[#171924] group-hover/timeline:bg-[#1f2130] border-[#272a3b]'
          }`}>
            {/* Neutral playback progress */}
            <div
              style={{ width: `${playheadPercent}%` }}
              className={`absolute top-0 bottom-0 left-0 rounded-full ${
                isLight ? 'bg-[#121316]/40' : 'bg-[#d8dbe5]/40'
              }`}
            />

            {/* AI Result State: Actual Matched Interval Regions on Track */}
            {hasActiveQuery &&
              matchedScenes.map((scene) => {
                const left = Math.max(0, Math.min(100, (scene.startSeconds / durationSec) * 100));
                const width = Math.max(1, Math.min(100 - left, (scene.durationSeconds / durationSec) * 100));

                return (
                  <div
                    key={`interval-${scene.id}`}
                    style={{ left: `${left}%`, width: `${width}%` }}
                    className="absolute top-0 bottom-0 bg-[#ff5500]/80 border-x border-[#ff5500] shadow-[0_0_8px_rgba(255,85,0,0.5)] z-10"
                    title={`AI Match: ${scene.title} (${scene.startTimeFormatted} - ${scene.endTimeFormatted})`}
                  />
                );
              })}
          </div>

          {/* AI Result Markers (ONLY visible when AI query is active) */}
          {hasActiveQuery &&
            matchedScenes.map((scene) => {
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
                  className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-4 h-4 flex items-center justify-center cursor-pointer z-30 group/dot"
                  title={`Jump to Scene ${scene.sceneNumber}: ${scene.title}`}
                >
                  <div
                    className={`rounded-full transition-all ${
                      isActive
                        ? 'w-3 h-3 bg-white ring-2 ring-[#ff5500] shadow-[0_0_12px_#ff5500]'
                        : 'w-2 h-2 bg-[#ff5500] group-hover/dot:scale-150 group-hover/dot:bg-white shadow-[0_0_6px_#ff5500]'
                    }`}
                  />
                </div>
              );
            })}

          {/* Circular Playhead Knob */}
          <div
            style={{ left: `${playheadPercent}%` }}
            className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 w-4 h-4 bg-white rounded-full shadow-[0_0_12px_rgba(255,85,0,0.5)] z-20 pointer-events-none border-2 border-[#ff5500]"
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