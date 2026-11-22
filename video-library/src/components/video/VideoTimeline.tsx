import React, { useState, useRef } from 'react';
import { VideoScene } from '../../types/video';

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
  const timelineRef = useRef<HTMLDivElement>(null);
  const [hoverTime, setHoverTime] = useState<number | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const durationSec = duration || 134;
  const playheadPercent = Math.max(0, Math.min(100, (currentTime / durationSec) * 100));

  const formatTime = (seconds: number) => {
    const s = Math.floor(seconds || 0);
    const m = Math.floor(s / 60);
    const rem = s % 60;
    return `${String(m).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
  };

  // Find currently active scene
  const activeScene =
    scenes.find((s) => s.id === activeSceneId) ||
    scenes.find((s) => currentTime >= s.startSeconds && currentTime <= s.endSeconds) ||
    scenes[0];

  const handleTimelineClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!timelineRef.current) return;
    const rect = timelineRef.current.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const ratio = Math.max(0, Math.min(1, clickX / rect.width));
    const targetTime = ratio * durationSec;

    // Point exactly to where user clicked on the timeline (continuous scrubbing)
    onSeek(targetTime);
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!timelineRef.current) return;
    const rect = timelineRef.current.getBoundingClientRect();
    const mouseX = e.clientX - rect.left;
    const ratio = Math.max(0, Math.min(1, mouseX / rect.width));
    const time = ratio * durationSec;
    setHoverTime(time);

    if (isDragging) {
      // Smooth continuous scrubbing to wherever the user points/drags
      onSeek(time);
    }
  };

  // Filter scenes to highlight: if matchedSceneIds provided, highlight those; otherwise all scenes if query active
  const scenesToHighlight = hasActiveQuery
    ? matchedSceneIds.length > 0
      ? scenes.filter((s) => matchedSceneIds.includes(s.id))
      : scenes.slice(0, 4) // top scenes
    : [];

  return (
    <div className="w-full pt-1 pb-1 select-none space-y-1.5">
      {/* Floating Active Scene Badge (Reference B: "Scene 2 — 00:55 - 01:18") */}
      <div className="relative w-full h-7 pointer-events-none overflow-hidden">
        {hasActiveQuery && activeScene && (
          <div
            style={{
              left: `${Math.max(
                14,
                Math.min(
                  84,
                  ((activeScene.startSeconds + activeScene.durationSeconds / 2) / durationSec) * 100
                )
              )}%`
            }}
            onClick={() => onSeek(activeScene.startSeconds)}
            className="absolute bottom-0 transform -translate-x-1/2 flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#121318] border border-[#FF8A24] text-[11px] font-semibold text-white shadow-[0_0_16px_rgba(255,138,36,0.35)] pointer-events-auto cursor-pointer transition-all hover:scale-105"
          >
            <span className="w-1.5 h-1.5 rounded-full bg-[#FF8A24] animate-pulse" />
            <span>
              Scene {activeScene.sceneNumber} — {activeScene.startTimeFormatted} - {activeScene.endTimeFormatted}
            </span>
          </div>
        )}
      </div>

      {/* Main Slender Timeline Bar with Left & Right Timecodes (Reference B design) */}
      <div className="flex items-center gap-3">
        {/* Left Timecode */}
        <span className="text-[11px] font-mono text-[#8a8e9d] shrink-0 font-medium">
          {formatTime(currentTime)}
        </span>

        {/* Slender Track with generous hit-box */}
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
          {/* Slender Track Bar */}
          <div className="relative w-full h-2 bg-[#353846] group-hover/timeline:bg-[#3d4152] rounded-full overflow-hidden transition-colors pointer-events-none">
            {/* Subtle Progress Fill */}
            <div
              style={{ width: `${playheadPercent}%` }}
              className="absolute top-0 bottom-0 left-0 bg-white/20 rounded-full"
            />
          </div>

          {/* Discrete Orange Matching Scene Dots with generous 24px clickable hit-box */}
          {hasActiveQuery &&
            scenesToHighlight.map((scene) => {
              const leftPct = Math.max(2, Math.min(98, (scene.startSeconds / durationSec) * 100));
              const isActive = scene.id === activeScene?.id;

              return (
                <div
                  key={scene.id}
                  onClick={(e) => {
                    e.stopPropagation();
                    onSeek(scene.startSeconds);
                    if (onSelectScene) onSelectScene(scene);
                  }}
                  style={{ left: `${leftPct}%` }}
                  className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-6 h-6 flex items-center justify-center cursor-pointer z-30 group/dot"
                  title={`Scene ${scene.sceneNumber}: ${scene.title} (${scene.startTimeFormatted} – ${scene.endTimeFormatted})`}
                >
                  <div
                    className={`rounded-full transition-all ${
                      isActive
                        ? 'w-3.5 h-3.5 bg-[#FF8A24] ring-2 ring-white shadow-[0_0_12px_#FF8A24]'
                        : 'w-2.5 h-2.5 bg-[#FF8A24] group-hover/dot:scale-125 shadow-[0_0_6px_#FF8A24]'
                    }`}
                  />
                </div>
              );
            })}

          {/* Circular Playhead Knob */}
          <div
            style={{ left: `${playheadPercent}%` }}
            className="absolute top-1/2 transform -translate-x-1/2 -translate-y-1/2 w-3.5 h-3.5 bg-white rounded-full shadow-[0_0_8px_rgba(255,255,255,0.7)] z-20 pointer-events-none border border-black/20"
          />

          {/* Hover indicator tooltip */}
          {hoverTime !== null && (
            <div
              style={{ left: `${(hoverTime / durationSec) * 100}%` }}
              className="absolute -top-7 transform -translate-x-1/2 px-2 py-0.5 rounded bg-black/90 text-[10px] font-mono text-white pointer-events-none z-40 border border-[#333644]"
            >
              {formatTime(hoverTime)}
            </div>
          )}
        </div>

        {/* Right Duration Timecode */}
        <span className="text-[11px] font-mono text-[#8a8e9d] shrink-0 font-medium">
          {formatTime(durationSec)}
        </span>
      </div>
    </div>
  );
};
