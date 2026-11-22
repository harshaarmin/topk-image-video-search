import React, { useState, useRef, useEffect } from 'react';
import {
  Play,
  Pause,
  Volume2,
  VolumeX,
  Maximize,
  Minimize,
  Settings
} from 'lucide-react';

interface VideoPlayerProps {
  videoUrl: string;
  posterUrl: string;
  currentTime: number;
  duration: number;
  onTimeUpdate: (currentTime: number) => void;
  onLoadedMetadata?: (duration: number) => void;
  seekTime?: number | null;
}

export const VideoPlayer: React.FC<VideoPlayerProps> = ({
  videoUrl,
  posterUrl,
  currentTime,
  duration,
  onTimeUpdate,
  onLoadedMetadata,
  seekTime
}) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const [isPlaying, setIsPlaying] = useState(false);
  const [volume, setVolume] = useState(0.85);
  const [isMuted, setIsMuted] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [playbackRate, setPlaybackRate] = useState(1);
  const [showControls, setShowControls] = useState(true);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const controlsTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const isSeekingRef = useRef(false);
  const lastPhysicalTimeRef = useRef(0);
  const currentTimeRef = useRef(currentTime);
  currentTimeRef.current = currentTime;

  // Sync external seek requests (e.g. clicking a scene card or timeline segment)
  useEffect(() => {
    if (seekTime !== null && seekTime !== undefined && videoRef.current) {
      isSeekingRef.current = true;
      const fileDuration = videoRef.current.duration || 7.2;
      const targetPhysical = fileDuration > 0 ? (seekTime % fileDuration) : 0;

      videoRef.current.currentTime = targetPhysical;
      lastPhysicalTimeRef.current = targetPhysical;

      if (!isPlaying) {
        videoRef.current.play().then(() => setIsPlaying(true)).catch(() => {});
      }

      setTimeout(() => {
        isSeekingRef.current = false;
      }, 300);
    }
  }, [seekTime]);

  const handleTimeUpdate = () => {
    if (!videoRef.current || isSeekingRef.current) return;
    const physical = videoRef.current.currentTime;
    const dt = physical - lastPhysicalTimeRef.current;
    lastPhysicalTimeRef.current = physical;

    // Normal forward playback delta (e.g. 0.05s to 0.4s)
    if (dt > 0 && dt < 0.6) {
      const nextVirtual = Math.min(duration, currentTimeRef.current + dt);
      onTimeUpdate(nextVirtual);
    }
  };

  const handleEnded = () => {
    if (!videoRef.current) return;
    if (currentTimeRef.current < duration - 1) {
      // Loop physical clip to continue virtual playback
      videoRef.current.currentTime = 0;
      lastPhysicalTimeRef.current = 0;
      videoRef.current.play().catch(() => {});
    } else {
      setIsPlaying(false);
    }
  };

  const togglePlay = () => {
    if (!videoRef.current) return;
    if (isPlaying) {
      videoRef.current.pause();
      setIsPlaying(false);
    } else {
      videoRef.current.play().then(() => setIsPlaying(true)).catch(() => {});
    }
  };

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const v = parseFloat(e.target.value);
    setVolume(v);
    setIsMuted(v === 0);
    if (videoRef.current) {
      videoRef.current.volume = v;
      videoRef.current.muted = v === 0;
    }
  };

  const toggleMute = () => {
    if (!videoRef.current) return;
    const newMuted = !isMuted;
    setIsMuted(newMuted);
    videoRef.current.muted = newMuted;
  };

  const toggleFullscreen = () => {
    if (!containerRef.current) return;
    if (!document.fullscreenElement) {
      containerRef.current.requestFullscreen().then(() => setIsFullscreen(true)).catch(() => {});
    } else {
      document.exitFullscreen().then(() => setIsFullscreen(false)).catch(() => {});
    }
  };

  const handleRateChange = (rate: number) => {
    setPlaybackRate(rate);
    if (videoRef.current) {
      videoRef.current.playbackRate = rate;
    }
  };

  const formatTime = (seconds: number) => {
    const s = Math.floor(seconds || 0);
    const m = Math.floor(s / 60);
    const rem = s % 60;
    return `${String(m).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
  };

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (document.activeElement?.tagName === 'INPUT' || document.activeElement?.tagName === 'TEXTAREA') return;
      if (e.code === 'Space') {
        e.preventDefault();
        togglePlay();
      } else if (e.code === 'ArrowRight' && videoRef.current) {
        videoRef.current.currentTime = Math.min(duration, videoRef.current.currentTime + 5);
      } else if (e.code === 'ArrowLeft' && videoRef.current) {
        videoRef.current.currentTime = Math.max(0, videoRef.current.currentTime - 5);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isPlaying, duration]);

  const handleMouseMove = () => {
    setShowControls(true);
    if (controlsTimeoutRef.current) clearTimeout(controlsTimeoutRef.current);
    controlsTimeoutRef.current = setTimeout(() => {
      if (isPlaying) setShowControls(false);
    }, 2500);
  };

  return (
    <div
      ref={containerRef}
      onMouseMove={handleMouseMove}
      className="relative w-full aspect-video bg-black rounded-2xl overflow-hidden shadow-2xl group border border-[#20222b]"
    >
      <video
        ref={videoRef}
        src={videoUrl}
        poster={posterUrl}
        playsInline
        className="w-full h-full object-contain cursor-pointer"
        onClick={togglePlay}
        onTimeUpdate={handleTimeUpdate}
        onLoadedMetadata={() => {
          if (videoRef.current && onLoadedMetadata) {
            onLoadedMetadata(videoRef.current.duration);
          }
        }}
        onEnded={handleEnded}
      />

      {/* Big Center Play Button when Paused */}
      {!isPlaying && (
        <div
          onClick={togglePlay}
          className="absolute inset-0 flex items-center justify-center bg-black/40 backdrop-blur-[2px] cursor-pointer transition-all"
        >
          <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-[#FF8A24] hover:bg-[#ff9a3d] text-white flex items-center justify-center shadow-[0_0_35px_rgba(255,138,36,0.6)] hover:scale-105 active:scale-95 transition-all">
            <Play className="w-7 h-7 sm:w-9 sm:h-9 fill-white ml-1" />
          </div>
        </div>
      )}

      {/* Control Bar Overlay */}
      <div
        className={`absolute bottom-0 left-0 right-0 p-3 sm:p-4 bg-gradient-to-t from-black/95 via-black/70 to-transparent flex flex-col gap-2 transition-opacity duration-300 ${
          showControls || !isPlaying ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
      >
        {/* Controls Row */}
        <div className="flex items-center justify-between text-white text-xs gap-2 sm:gap-3">
          <div className="flex items-center gap-2 sm:gap-3">
            {/* Play/Pause Button */}
            <button
              onClick={togglePlay}
              className="p-1 sm:p-1.5 rounded-lg hover:bg-white/10 text-white cursor-pointer transition-colors outline-none focus:outline-none ring-0 focus:ring-0"
              title={isPlaying ? 'Pause (Space)' : 'Play (Space)'}
            >
              {isPlaying ? <Pause className="w-4 h-4 sm:w-5 sm:h-5 fill-white" /> : <Play className="w-4 h-4 sm:w-5 sm:h-5 fill-white ml-0.5" />}
            </button>

            {/* Time Stamp */}
            <span className="font-mono text-[11px] sm:text-[11.5px] text-[#cfd2de] shrink-0 font-medium whitespace-nowrap">
              {formatTime(currentTime)} / {formatTime(duration)}
            </span>

            {/* Volume Control - Desktop & Tablet */}
            <div className="hidden sm:flex items-center gap-1.5 group/vol">
              <button
                onClick={toggleMute}
                className="p-1.5 rounded-lg hover:bg-white/10 text-white cursor-pointer transition-colors"
                title={isMuted ? 'Unmute' : 'Mute'}
              >
                {isMuted || volume === 0 ? <VolumeX className="w-4 h-4 text-red-400" /> : <Volume2 className="w-4 h-4" />}
              </button>
              <input
                type="range"
                min="0"
                max="1"
                step="0.05"
                value={isMuted ? 0 : volume}
                onChange={handleVolumeChange}
                className="w-14 sm:w-18 h-1 bg-white/20 rounded-full accent-[#FF8A24] cursor-pointer"
              />
            </div>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2">
            {/* Playback Rate Selector - Desktop/Tablet */}
            <div className="hidden sm:flex items-center bg-black/60 border border-white/10 rounded-lg p-0.5 text-[11px]">
              {[1, 1.25, 1.5].map((rate) => (
                <button
                  key={rate}
                  onClick={() => handleRateChange(rate)}
                  className={`px-1.5 py-0.5 rounded cursor-pointer transition-colors ${
                    playbackRate === rate ? 'bg-[#FF8A24] text-white font-bold' : 'text-[#8e929e] hover:text-white'
                  }`}
                >
                  {rate}x
                </button>
              ))}
            </div>

            {/* Mobile YouTube-style Settings Menu Popover (< sm) */}
            <div className="relative sm:hidden">
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setIsSettingsOpen(!isSettingsOpen);
                }}
                className="p-1 rounded-lg hover:bg-white/10 text-[#cfd2de] hover:text-white cursor-pointer transition-colors"
                title="Playback settings"
              >
                <Settings className="w-4 h-4" />
              </button>

              {isSettingsOpen && (
                <div
                  onClick={(e) => e.stopPropagation()}
                  className="absolute bottom-full right-0 mb-2 w-44 bg-[#14151b] border border-[#2b2e3e] rounded-xl shadow-2xl py-1.5 z-50 text-[11.5px]"
                >
                  <div className="px-3 py-1 text-[10px] font-semibold text-[#6f7382] uppercase tracking-wider">
                    Playback Speed
                  </div>
                  {[0.75, 1, 1.25, 1.5, 2].map((rate) => (
                    <button
                      key={rate}
                      onClick={() => {
                        handleRateChange(rate);
                        setIsSettingsOpen(false);
                      }}
                      className={`w-full flex items-center justify-between px-3 py-1.5 text-left hover:bg-[#1f212c] cursor-pointer ${
                        playbackRate === rate ? 'text-[#FF8A24] font-bold' : 'text-[#d0d3de]'
                      }`}
                    >
                      <span>{rate}x {rate === 1 ? '(Normal)' : ''}</span>
                      {playbackRate === rate && <span className="text-[#FF8A24]">✓</span>}
                    </button>
                  ))}
                  <div className="my-1 border-t border-[#20222e]" />
                  <button
                    onClick={() => {
                      toggleMute();
                      setIsSettingsOpen(false);
                    }}
                    className="w-full flex items-center justify-between px-3 py-1.5 text-left text-[#d0d3de] hover:bg-[#1f212c] cursor-pointer"
                  >
                    <span>{isMuted ? 'Unmute Audio' : 'Mute Audio'}</span>
                    {isMuted ? <VolumeX className="w-3.5 h-3.5 text-red-400" /> : <Volume2 className="w-3.5 h-3.5" />}
                  </button>
                </div>
              )}
            </div>

            {/* Fullscreen Toggle */}
            <button
              onClick={toggleFullscreen}
              className="p-1 sm:p-1.5 rounded-lg hover:bg-white/10 text-white cursor-pointer transition-colors"
              title="Fullscreen"
            >
              {isFullscreen ? <Minimize className="w-4 h-4" /> : <Maximize className="w-4 h-4" />}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
