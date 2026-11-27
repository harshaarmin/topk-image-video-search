import React, { useState, useRef, useEffect } from 'react';
import { useTheme } from '../../context/ThemeContext';
import {
  Play,
  Pause,
  Volume2,
  VolumeX,
  Maximize,
  Minimize,
  RotateCcw,
  RotateCw,
  Sparkles
} from '../ui/icons';

interface VideoPlayerProps {
  videoUrl: string;
  posterUrl: string;
  currentTime: number;
  duration: number;
  onTimeUpdate: (currentTime: number) => void;
  onLoadedMetadata?: (duration: number) => void;
  seekTime?: number | null;
  seekNonce?: number;
  autoPlayOnSeek?: boolean;
}

export const VideoPlayer: React.FC<VideoPlayerProps> = ({
  videoUrl,
  posterUrl,
  currentTime,
  duration,
  onTimeUpdate,
  onLoadedMetadata,
  seekTime,
  seekNonce,
  autoPlayOnSeek
}) => {
  const { theme } = useTheme();
  const isLight = theme === 'light';

  const videoRef = useRef<HTMLVideoElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const [isPlaying, setIsPlaying] = useState(false);
  const [volume, setVolume] = useState(0.85);
  const [isMuted, setIsMuted] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [playbackRate, setPlaybackRate] = useState(1);
  const [showControls, setShowControls] = useState(true);
  const controlsTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const isSeekingRef = useRef(false);
  const lastPhysicalTimeRef = useRef(0);
  const currentTimeRef = useRef(currentTime);
  currentTimeRef.current = currentTime;

  // Sync external seek requests (e.g. scrubbing timeline or clicking a scene card)
  useEffect(() => {
    if (seekTime !== null && seekTime !== undefined && videoRef.current) {
      isSeekingRef.current = true;
      const rawFileDur = videoRef.current.duration;
      const fileDuration = rawFileDur && !isNaN(rawFileDur) && rawFileDur > 0 ? rawFileDur : 7.38;
      // Proportional seek matching the video position to the virtual timeline position
      const targetPhysical = duration > 0 ? Math.min(fileDuration, Math.max(0, (seekTime / duration) * fileDuration)) : 0;

      videoRef.current.currentTime = targetPhysical;
      lastPhysicalTimeRef.current = targetPhysical;
      currentTimeRef.current = seekTime;
      onTimeUpdate(seekTime);

      if (autoPlayOnSeek || isPlaying) {
        videoRef.current.play().then(() => {
          setIsPlaying(true);
        }).catch(() => {});
      }

      setTimeout(() => {
        isSeekingRef.current = false;
      }, 150);
    }
  }, [seekTime, seekNonce, autoPlayOnSeek]);

  const handleTimeUpdate = () => {
    if (!videoRef.current || isSeekingRef.current) return;
    const physical = videoRef.current.currentTime;
    const dt = physical - lastPhysicalTimeRef.current;
    lastPhysicalTimeRef.current = physical;

    // Normal forward playback delta (e.g. 0.05s to 0.4s)
    if (dt > 0 && dt < 1.0) {
      const nextVirtual = Math.min(duration, currentTimeRef.current + dt);
      currentTimeRef.current = nextVirtual;
      onTimeUpdate(nextVirtual);
    }
  };

  const handleEnded = () => {
    if (!videoRef.current) return;
    if (currentTimeRef.current < duration - 0.5) {
      // Loop physical clip seamlessly to continue full timeline duration playback
      videoRef.current.currentTime = 0;
      lastPhysicalTimeRef.current = 0;
      videoRef.current.play().catch(() => {});
    } else {
      setIsPlaying(false);
      onTimeUpdate(duration);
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

  const skipSeconds = (sec: number) => {
    const newTime = Math.max(0, Math.min(duration, currentTimeRef.current + sec));
    currentTimeRef.current = newTime;
    if (videoRef.current) {
      const rawFileDur = videoRef.current.duration;
      const fileDuration = rawFileDur && !isNaN(rawFileDur) && rawFileDur > 0 ? rawFileDur : 7.38;
      const targetPhysical = duration > 0 ? Math.min(fileDuration, Math.max(0, (newTime / duration) * fileDuration)) : 0;
      videoRef.current.currentTime = targetPhysical;
      lastPhysicalTimeRef.current = targetPhysical;
    }
    onTimeUpdate(newTime);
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

  // Keyboard controls
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (document.activeElement?.tagName === 'INPUT' || document.activeElement?.tagName === 'TEXTAREA') return;
      if (e.code === 'Space') {
        e.preventDefault();
        togglePlay();
      } else if (e.code === 'ArrowRight') {
        e.preventDefault();
        skipSeconds(5);
      } else if (e.code === 'ArrowLeft') {
        e.preventDefault();
        skipSeconds(-5);
      } else if (e.key === 'm' || e.key === 'M') {
        toggleMute();
      } else if (e.key === 'f' || e.key === 'F') {
        toggleFullscreen();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isPlaying, duration, currentTime]);

  const handleMouseMove = () => {
    setShowControls(true);
    if (controlsTimeoutRef.current) clearTimeout(controlsTimeoutRef.current);
    controlsTimeoutRef.current = setTimeout(() => {
      if (isPlaying) setShowControls(false);
    }, 2800);
  };

  return (
    <div
      ref={containerRef}
      onMouseMove={handleMouseMove}
      className={`relative w-full aspect-video bg-black rounded-2xl overflow-hidden shadow-2xl group select-none border ${
        isLight ? 'border-[#e2e4ea]' : 'border-[#1a1a1a]'
      }`}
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

      {/* Center Play Button Overlay when Paused */}
      {!isPlaying && (
        <div
          onClick={togglePlay}
          className="absolute inset-0 flex items-center justify-center bg-black/40 backdrop-blur-xs cursor-pointer transition-all"
        >
          <div className="w-16 h-16 sm:w-18 sm:h-18 rounded-full bg-black/60 hover:bg-black/75 backdrop-blur-md text-white border border-white/20 flex items-center justify-center shadow-2xl hover:scale-105 active:scale-95 transition-all">
            <Play className="w-7 h-7 sm:w-8 sm:h-8 fill-white ml-1 text-white" />
          </div>
        </div>
      )}

      {/* Control Bar Overlay */}
      <div
        className={`absolute bottom-0 left-0 right-0 p-3 sm:p-4 bg-gradient-to-t from-black/95 via-black/70 to-transparent flex flex-col gap-2 transition-opacity duration-300 ${
          showControls || !isPlaying ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
      >
        <div className="flex items-center justify-between text-white text-xs gap-3">
          {/* Left Controls */}
          <div className="flex items-center gap-2 sm:gap-3">
            <button type="button"
              onClick={togglePlay}
              className="p-1.5 rounded-xl hover:bg-white/10 text-white cursor-pointer transition-colors"
              title={isPlaying ? 'Pause (Space)' : 'Play (Space)'}
            >
              {isPlaying ? <Pause className="w-5 h-5 fill-white" /> : <Play className="w-5 h-5 fill-white ml-0.5" />}
            </button>

            {/* Skip 5s Back & Forward */}
            <button type="button"
              onClick={() => skipSeconds(-5)}
              className="p-1.5 rounded-xl hover:bg-white/10 text-[#9ea3b8] hover:text-white cursor-pointer transition-colors"
              title="Skip -5 seconds (Left Arrow)"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
            <button type="button"
              onClick={() => skipSeconds(5)}
              className="p-1.5 rounded-xl hover:bg-white/10 text-[#9ea3b8] hover:text-white cursor-pointer transition-colors"
              title="Skip +5 seconds (Right Arrow)"
            >
              <RotateCw className="w-4 h-4" />
            </button>

            {/* Time Stamp */}
            <span className="font-mono text-[12px] text-[#9ea3b8] shrink-0 font-medium">
              {formatTime(currentTime)} / {formatTime(duration)}
            </span>

            {/* Volume Control */}
            <div className="hidden sm:flex items-center gap-1.5">
              <button type="button"
                onClick={toggleMute}
                className="p-1.5 rounded-xl hover:bg-white/10 text-white cursor-pointer transition-colors"
                title={isMuted ? 'Unmute (M)' : 'Mute (M)'}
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
                className="w-16 h-1 bg-white/20 rounded-full accent-[#ff5500] cursor-pointer"
              />
            </div>
          </div>

          {/* Right Controls */}
          <div className="flex items-center gap-2">
            {/* Playback Speed */}
            <div className="hidden sm:flex items-center bg-black/60 border border-white/15 rounded-xl p-0.5 text-[11px]">
              {[1, 1.25, 1.5, 2].map((rate) => (
                <button type="button"
                  key={rate}
                  onClick={() => handleRateChange(rate)}
                  className={`px-2 py-0.5 rounded-lg transition-colors cursor-pointer ${
                    playbackRate === rate ? 'bg-white text-black font-bold' : 'text-[#717688] hover:text-white'
                  }`}
                >
                  {rate}x
                </button>
              ))}
            </div>

            {/* Fullscreen Button */}
            <button type="button"
              onClick={toggleFullscreen}
              className="p-1.5 rounded-xl hover:bg-white/10 text-white cursor-pointer transition-colors"
              title={isFullscreen ? 'Exit Fullscreen (F)' : 'Fullscreen (F)'}
            >
              {isFullscreen ? <Minimize className="w-4 h-4" /> : <Maximize className="w-4 h-4" />}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
