import React, { useState, useEffect, useMemo } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  ArrowLeft,
  Heart,
  Download,
  FolderPlus,
  MoreHorizontal,
  Sparkles,
  Layers,
  FileText,
  Info,
  Clock,
  Film,
  HardDrive,
  Calendar,
  Tag,
  Check,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';
import { useVideoLibrary } from '../context/VideoLibraryContext';
import { VideoPlayer } from '../components/video/VideoPlayer';
import { VideoTimeline } from '../components/video/VideoTimeline';
import { SceneCard } from '../components/video/SceneCard';
import { SceneBrowser } from '../components/video/SceneBrowser';
import { VideoScene, VideoAsset } from '../types/video';
import { SEED_VIDEOS } from '../data/seedVideos';
import { SEED_VIDEO_SCENES } from '../data/seedVideoScenes';

export const VideoDetailPage: React.FC = () => {
  const { videoId } = useParams<{ videoId: string }>();
  const navigate = useNavigate();

  const {
    allVideos,
    displayVideos,
    toggleFavoriteVideo,
    selectedSceneIds,
    toggleSelectScene,
    clearSceneSelection,
    searchQuery
  } = useVideoLibrary();

  // Find the video from context or fallback seed
  const video: VideoAsset | undefined = useMemo(() => {
    return (
      displayVideos.find((v) => v.id === videoId) ||
      allVideos.find((v) => v.id === videoId) ||
      SEED_VIDEOS.find((v) => v.id === videoId)
    );
  }, [videoId, displayVideos, allVideos]);

  // All scenes for this video
  const allScenes: VideoScene[] = useMemo(() => {
    if (!video) return [];
    const found = SEED_VIDEO_SCENES.filter((s) => s.videoId === video.id);
    return found.length > 0 ? found : (video.matchedScenes || []);
  }, [video]);

  // Strictly check if there is an active search or AI scene query for this video
  // By default (browsing without search), hasActiveQuery is FALSE
  const [hasActiveQuery, setHasActiveQuery] = useState<boolean>(() => {
    return Boolean(searchQuery.trim() && video?.relevanceScore !== undefined);
  });

  // Active tab: Defaults to 'details' by default! Only 'scenes' if there is an active search query!
  const [activeTab, setActiveTab] = useState<'scenes' | 'details' | 'transcript'>(() => {
    return (searchQuery.trim() && video?.relevanceScore !== undefined) ? 'scenes' : 'details';
  });

  // Listen for search queries triggered from the Ask AI panel
  useEffect(() => {
    if (searchQuery.trim()) {
      setHasActiveQuery(true);
      setActiveTab('scenes');
    }
  }, [searchQuery]);

  // Player state
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(video?.durationSeconds || 134);
  const [seekTime, setSeekTime] = useState<number | null>(null);
  const [isSceneBrowserOpen, setIsSceneBrowserOpen] = useState(false);

  // Carousel state
  const [carouselIndex, setCarouselIndex] = useState(0);

  // Active scene selection state
  const [selectedSceneId, setSelectedSceneId] = useState<string | null>(null);

  // Active scene based on selectedSceneId or currentTime
  const currentActiveScene = useMemo(() => {
    if (selectedSceneId) {
      const found = allScenes.find((s) => s.id === selectedSceneId);
      if (found) return found;
    }
    const found = allScenes.find(
      (s) => currentTime >= s.startSeconds && currentTime <= s.endSeconds
    );
    return found || allScenes[0];
  }, [allScenes, currentTime, selectedSceneId]);

  // Matched scene IDs when query is active
  const matchedSceneIds = useMemo(() => {
    if (!hasActiveQuery) return [];
    if (video?.matchedScenes && video.matchedScenes.length > 0) {
      return video.matchedScenes.map((s) => s.id);
    }
    return allScenes.slice(0, 3).map((s) => s.id);
  }, [hasActiveQuery, video, allScenes]);

  // Check if video has spoken dialogue transcripts (e.g. presenter or interview speech)
  const dialogueScenes = useMemo(() => {
    return allScenes.filter(
      (s) => s.transcript && !s.transcript.toLowerCase().includes('camera captures') && !s.transcript.toLowerCase().includes('view of the vehicle')
    );
  }, [allScenes]);
  const hasDialogue = dialogueScenes.length > 0;

  useEffect(() => {
    if (video) {
      setDuration(video.durationSeconds);
      setCurrentTime(0);
      setSeekTime(null);
      setSelectedSceneId(null);
      clearSceneSelection();
    }
  }, [video?.id]);

  if (!video) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-8 text-center">
        <Film className="w-12 h-12 text-[#464a59] mb-3 animate-pulse" />
        <h2 className="text-lg font-bold text-white mb-1">Video not found</h2>
        <p className="text-xs text-[#7e8292] mb-4">
          The requested video ID "{videoId}" could not be located in your library.
        </p>
        <button
          onClick={() => navigate('/video-library')}
          className="flex items-center gap-2 px-4 py-2 rounded-xl bg-[#16171f] border border-[#2b2e3e] text-white text-xs hover:border-[#FF8A24] transition-all cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Return to Video Library</span>
        </button>
      </div>
    );
  }

  const handleSeek = (timeSeconds: number, targetScene?: VideoScene) => {
    const scene =
      targetScene ||
      allScenes.find((s) => timeSeconds >= s.startSeconds && timeSeconds <= s.endSeconds) ||
      [...allScenes].sort((a, b) => Math.abs(a.startSeconds - timeSeconds) - Math.abs(b.startSeconds - timeSeconds))[0];

    if (scene) {
      setSelectedSceneId(scene.id);
      const sceneIdx = allScenes.findIndex((s) => s.id === scene.id);
      if (sceneIdx !== -1) {
        const targetPage = Math.floor(sceneIdx / 3) * 3;
        setCarouselIndex(targetPage);
      }
    }
    setSeekTime(timeSeconds);
    setCurrentTime(timeSeconds);
  };

  const handlePlayScene = (scene: VideoScene) => {
    handleSeek(scene.startSeconds, scene);
  };

  // Selected scenes
  const selectedScenes = useMemo(() => {
    return allScenes.filter((s) => selectedSceneIds.includes(s.id));
  }, [allScenes, selectedSceneIds]);

  const [isDownloading, setIsDownloading] = useState(false);

  const downloadSingleSceneClip = async (targetScene: VideoScene) => {
    try {
      setIsDownloading(true);
      const cleanTitle = targetScene.title.toLowerCase().replace(/[^a-z0-9]+/g, '-');
      const clipFileName = `${video.id}-Scene-${targetScene.sceneNumber}-${cleanTitle}.mp4`;

      const response = await fetch(video.videoUrl);
      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = clipFileName;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (e) {
      console.error('Download failed, using direct anchor fallback', e);
      const a = document.createElement('a');
      a.href = video.videoUrl;
      a.download = `${video.id}-Scene-${targetScene.sceneNumber}.mp4`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    } finally {
      setIsDownloading(false);
    }
  };

  const handleDownload = async () => {
    if (selectedScenes.length === 1) {
      await downloadSingleSceneClip(selectedScenes[0]);
    } else if (selectedScenes.length > 1) {
      try {
        setIsDownloading(true);
        const JSZip = (await import('jszip')).default;
        const zip = new JSZip();

        const manifest = {
          videoId: video.id,
          videoFileName: video.fileName,
          totalSelectedScenes: selectedScenes.length,
          exportedAt: new Date().toISOString(),
          scenes: selectedScenes.map((s) => ({
            sceneNumber: s.sceneNumber,
            title: s.title,
            timeRange: `${s.startTimeFormatted} - ${s.endTimeFormatted}`,
            startSeconds: s.startSeconds,
            endSeconds: s.endSeconds,
            durationSeconds: s.durationSeconds,
            description: s.description,
            tags: s.tags,
            transcript: s.transcript || null
          }))
        };
        zip.file(`${video.id}-scenes-manifest.json`, JSON.stringify(manifest, null, 2));

        const response = await fetch(video.videoUrl);
        const videoBlob = await response.blob();

        selectedScenes.forEach((scene) => {
          const cleanTitle = scene.title.toLowerCase().replace(/[^a-z0-9]+/g, '-');
          zip.file(`${video.id}-Scene-${scene.sceneNumber}-${cleanTitle}.mp4`, videoBlob);
        });

        const zipBlob = await zip.generateAsync({ type: 'blob' });
        const url = URL.createObjectURL(zipBlob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${video.id}-selected-scenes-bundle.zip`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
      } catch (err) {
        console.error('Failed to create scenes ZIP:', err);
      } finally {
        setIsDownloading(false);
      }
    } else {
      // Download full video
      const a = document.createElement('a');
      a.href = video.videoUrl;
      a.download = video.fileName;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    }
  };

  // Visible scenes for carousel (3 in view)
  const visibleScenes = allScenes.slice(carouselIndex, carouselIndex + 3);
  const maxCarouselPages = Math.max(1, Math.ceil(allScenes.length / 3));

  return (
    <div className="flex-1 flex flex-col min-h-0 bg-[#0b0c0e] text-[#ededed] overflow-y-auto overflow-x-hidden">
      {/* Top Header & Breadcrumbs Bar (Reference B) */}
      <div className="px-4 sm:px-6 py-3 border-b border-[#181922] bg-[#0c0d11]/80 backdrop-blur-xs flex items-center justify-between shrink-0 sticky top-0 z-20">
        <div className="flex items-center gap-3">
          {/* Back button */}
          <button
            onClick={() => navigate('/video-library')}
            className="w-8 h-8 flex items-center justify-center rounded-xl bg-[#14151b] hover:bg-[#1c1d25] border border-[#22242f] text-[#a0a4b4] hover:text-white transition-all cursor-pointer shadow-xs group"
            title="Return to Video Library"
          >
            <ArrowLeft className="w-4 h-4 group-hover:-translate-x-0.5 transition-transform" />
          </button>

          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-base sm:text-lg font-bold text-white tracking-tight">
                {video.fileName}
              </h1>
              {hasActiveQuery && (
                <span className="px-2 py-0.5 rounded-md bg-[#FF8A24]/15 border border-[#FF8A24]/40 text-[#FF8A24] font-bold text-[11px] shadow-xs">
                  {video.relevanceScore
                    ? video.relevanceScore > 1
                      ? Math.round(video.relevanceScore)
                      : Math.round(video.relevanceScore * 100)
                    : 98.4}%
                </span>
              )}
            </div>
            {/* Subtitle metadata matching Reference B */}
            <p className="text-[11px] text-[#787c8c] font-medium mt-0.5">
              {video.width} · {video.height} · {video.fileFormat} · {video.fileSize} · {video.durationFormatted}
            </p>
          </div>
        </div>

        {/* Right Action Buttons */}
        <div className="flex items-center gap-2">
          <button
            onClick={handleDownload}
            disabled={isDownloading}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#14151c] hover:bg-[#1c1d26] border border-[#222430] hover:border-[#FF8A24]/60 text-[#cfd2de] hover:text-white text-xs font-medium transition-all cursor-pointer shadow-xs active:scale-95 disabled:opacity-50"
            title={
              selectedScenes.length === 1
                ? `Download Scene ${selectedScenes[0].sceneNumber} Clip (${selectedScenes[0].title})`
                : selectedScenes.length > 1
                ? `Download ${selectedScenes.length} Selected Scenes Bundle (ZIP)`
                : `Download Full Video (${video.fileName})`
            }
          >
            <Download className="w-3.5 h-3.5 text-[#FF8A24]" />
            <span>
              {isDownloading
                ? 'Downloading...'
                : selectedScenes.length === 1
                ? `Download Scene ${selectedScenes[0].sceneNumber} Clip`
                : selectedScenes.length > 1
                ? `Download (${selectedScenes.length}) Scenes`
                : 'Download'}
            </span>
          </button>

          <button
            onClick={() => toggleFavoriteVideo(video.id)}
            className={`p-2 rounded-xl border transition-all cursor-pointer ${
              video.isFavourite
                ? 'bg-red-500/15 border-red-500/30 text-red-400'
                : 'bg-[#14151c] border-[#222430] text-[#787c8c] hover:text-white hover:border-[#333646]'
            }`}
            title="Favorite"
          >
            <Heart className={`w-3.5 h-3.5 ${video.isFavourite ? 'fill-current' : ''}`} />
          </button>

          <button
            onClick={() => alert(`Added ${video.fileName} to collection!`)}
            className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#14151c] hover:bg-[#1c1d26] border border-[#222430] text-[#cfd2de] hover:text-white text-xs font-medium transition-all cursor-pointer shadow-xs"
            title="Add to Collection"
          >
            <FolderPlus className="w-3.5 h-3.5 text-[#FF8A24]" />
            <span>Add to Collection</span>
          </button>

          <button
            onClick={() => {
              navigator.clipboard?.writeText(window.location.href);
              alert('Video link copied to clipboard!');
            }}
            className="p-2 rounded-xl bg-[#14151c] hover:bg-[#1c1d26] border border-[#222430] text-[#787c8c] hover:text-white text-xs transition-all cursor-pointer"
            title="More Options"
          >
            <MoreHorizontal className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Main Video Presentation Body */}
      <div className="flex-1 p-4 sm:p-6 max-w-7xl mx-auto w-full space-y-5">
        {/* Dedicated Video Player + Slender Timeline Container (Reference B) */}
        <div className="bg-[#101116] border border-[#1e202a] rounded-2xl p-3 sm:p-5 shadow-2xl space-y-3 overflow-hidden">
          {/* 16:9 Video Player */}
          <div className="w-full">
            <VideoPlayer
              videoUrl={video.videoUrl}
              posterUrl={currentActiveScene?.thumbnailUrl || video.thumbnailUrl}
              currentTime={currentTime}
              duration={video.durationSeconds || duration || 134}
              onTimeUpdate={(t) => {
                setCurrentTime(t);
                const sceneAtT = allScenes.find((s) => t >= s.startSeconds && t <= s.endSeconds);
                if (sceneAtT && sceneAtT.id !== selectedSceneId) {
                  setSelectedSceneId(sceneAtT.id);
                }
              }}
              onLoadedMetadata={() => {}}
              seekTime={seekTime}
            />
          </div>

          {/* Slender Scrubbing Timeline directly under video player (Reference B) */}
          <div className="pt-1">
            <VideoTimeline
              duration={video.durationSeconds || duration || 134}
              currentTime={currentTime}
              scenes={allScenes}
              matchedSceneIds={matchedSceneIds}
              activeSceneId={currentActiveScene?.id}
              hasActiveQuery={hasActiveQuery}
              onSeek={(t) => handleSeek(t)}
              onSelectScene={(s) => handlePlayScene(s)}
            />
          </div>
        </div>

        {/* Lower Workspace */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
          {/* Left Column (2 Cols on lg) */}
          <div className="lg:col-span-2 space-y-4">
            {/* Tab Controls Bar: ONLY shows 'Scenes' tab when hasActiveQuery is true! */}
            <div className="flex items-center justify-between border-b border-[#1b1c26] pb-2">
              <div className="flex items-center gap-4">
                {/* Scenes tab ONLY appears when a search query is active! */}
                {hasActiveQuery && (
                  <button
                    onClick={() => setActiveTab('scenes')}
                    className={`pb-2 text-xs font-semibold transition-all cursor-pointer relative ${
                      activeTab === 'scenes'
                        ? 'text-[#FF8A24]'
                        : 'text-[#848896] hover:text-white'
                    }`}
                  >
                    <span>Scenes ({allScenes.length})</span>
                    {activeTab === 'scenes' && (
                      <div className="absolute bottom-[-9px] left-0 right-0 h-0.5 bg-[#FF8A24] rounded-full" />
                    )}
                  </button>
                )}

                {/* Details Tab (Default active tab when no search) */}
                <button
                  onClick={() => setActiveTab('details')}
                  className={`pb-2 text-xs font-semibold transition-all cursor-pointer relative ${
                    activeTab === 'details'
                      ? 'text-[#FF8A24]'
                      : 'text-[#848896] hover:text-white'
                  }`}
                >
                  <span>Details</span>
                  {activeTab === 'details' && (
                    <div className="absolute bottom-[-9px] left-0 right-0 h-0.5 bg-[#FF8A24] rounded-full" />
                  )}
                </button>

                {/* Transcript Tab */}
                <button
                  onClick={() => setActiveTab('transcript')}
                  className={`pb-2 text-xs font-semibold transition-all cursor-pointer relative ${
                    activeTab === 'transcript'
                      ? 'text-[#FF8A24]'
                      : 'text-[#848896] hover:text-white'
                  }`}
                >
                  <span>Transcript</span>
                  {activeTab === 'transcript' && (
                    <div className="absolute bottom-[-9px] left-0 right-0 h-0.5 bg-[#FF8A24] rounded-full" />
                  )}
                </button>
              </div>

              {/* Right Controls: Carousel arrows & View all scenes button (ONLY visible when Scenes tab is active) */}
              {hasActiveQuery && activeTab === 'scenes' && (
                <div className="flex items-center gap-2">
                  <div className="flex items-center gap-1 bg-[#121318] border border-[#22242f] rounded-xl p-0.5">
                    <button
                      onClick={() => setCarouselIndex((prev) => Math.max(0, prev - 3))}
                      disabled={carouselIndex === 0}
                      className={`p-1 rounded-lg transition-colors cursor-pointer ${
                        carouselIndex > 0 ? 'text-white hover:bg-[#1f212c]' : 'text-[#484b58] cursor-not-allowed'
                      }`}
                      title="Previous scenes"
                    >
                      <ChevronLeft className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => setCarouselIndex((prev) => Math.min(allScenes.length - 3, prev + 3))}
                      disabled={carouselIndex + 3 >= allScenes.length}
                      className={`p-1 rounded-lg transition-colors cursor-pointer ${
                        carouselIndex + 3 < allScenes.length ? 'text-white hover:bg-[#1f212c]' : 'text-[#484b58] cursor-not-allowed'
                      }`}
                      title="Next scenes"
                    >
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <button
                    onClick={() => setIsSceneBrowserOpen(true)}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#14151b] border border-[#242633] text-[#cfd2de] hover:text-white hover:border-[#383c50] text-xs font-medium transition-all cursor-pointer shadow-xs"
                  >
                    <Layers className="w-3.5 h-3.5 text-[#FF8A24]" />
                    <span>View all scenes ({allScenes.length})</span>
                  </button>
                </div>
              )}
            </div>

            {/* TAB 1: SCENES CAROUSEL - ONLY SHOWN WHEN SEARCH QUERY IS ACTIVE */}
            {hasActiveQuery && activeTab === 'scenes' && (
              <div className="space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {visibleScenes.map((scene) => {
                    const isCurrent = scene.id === currentActiveScene?.id;
                    const isSelected = selectedSceneIds.includes(scene.id);
                    const isMatch = matchedSceneIds.includes(scene.id);

                    return (
                      <div
                        key={scene.id}
                        onClick={() => handlePlayScene(scene)}
                        className={`group relative flex flex-col bg-[#121318] border rounded-2xl overflow-hidden cursor-pointer transition-all duration-200 ${
                          isCurrent
                            ? 'border-[#FF8A24] ring-1 ring-[#FF8A24]/60 bg-[#171822] shadow-[0_0_16px_rgba(255,138,36,0.25)]'
                            : 'border-[#22242f] hover:border-[#373a4b] hover:bg-[#15161d]'
                        }`}
                      >
                        {/* Thumbnail Container */}
                        <div className="relative aspect-video w-full bg-black overflow-hidden">
                          <img
                            src={scene.thumbnailUrl}
                            alt={scene.title}
                            loading="lazy"
                            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                          />

                          {/* Hover / Active Play Button */}
                          <div
                            className={`absolute inset-0 flex items-center justify-center transition-opacity ${
                              isCurrent ? 'bg-black/30 opacity-100' : 'bg-black/40 opacity-0 group-hover:opacity-100'
                            }`}
                          >
                            <div className="w-8 h-8 rounded-full bg-[#FF8A24] text-white flex items-center justify-center shadow-lg">
                              <span className="ml-0.5 text-xs font-bold">&#9658;</span>
                            </div>
                          </div>

                          {/* Top Badges */}
                          <div className="absolute top-2 left-2 right-2 flex items-center justify-between z-10 pointer-events-none">
                            {/* Checkbox */}
                            <div
                              onClick={(e) => {
                                e.stopPropagation();
                                toggleSelectScene(scene.id);
                              }}
                              className={`pointer-events-auto flex items-center justify-center w-5 h-5 rounded-md border transition-all cursor-pointer ${
                                isSelected
                                  ? 'bg-[#FF8A24] border-[#FF8A24] text-white'
                                  : 'bg-[#121317]/80 backdrop-blur-xs border-[#3c3f4e] hover:border-white text-transparent'
                              }`}
                            >
                              <Check className="w-3.5 h-3.5 stroke-[3]" />
                            </div>

                            <div className="flex items-center gap-1.5 pointer-events-auto">
                              {/* Quick Download Scene Clip Button */}
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  downloadSingleSceneClip(scene);
                                }}
                                className="p-1 rounded-md bg-[#121317]/85 hover:bg-[#FF8A24] text-[#8e92a0] hover:text-white transition-all cursor-pointer backdrop-blur-xs border border-[#2b2d39]"
                                title={`Download Scene ${scene.sceneNumber} Clip`}
                              >
                                <Download className="w-3 h-3" />
                              </button>

                              {/* Match Score */}
                              {isMatch && (
                                <div className="px-2 py-0.5 rounded-md bg-[#131419]/90 backdrop-blur-xs border border-[#2b2d39] text-[10.5px] font-bold text-white shadow-sm">
                                  {scene.relevanceScore || 97.6}%
                                </div>
                              )}
                            </div>
                          </div>

                          {/* Bottom Right Time Stamp */}
                          <div className="absolute bottom-2 right-2 px-2 py-0.5 rounded-md bg-black/80 backdrop-blur-md text-[10.5px] font-mono font-medium text-[#FF8A24]">
                            {scene.startTimeFormatted} – {scene.endTimeFormatted}
                          </div>
                        </div>

                        {/* Metadata Info */}
                        <div className="p-3 space-y-1">
                          <div className="flex items-center justify-between text-[11px]">
                            <span className="font-bold text-[#FF8A24] uppercase tracking-wider text-[10px]">
                              Scene {scene.sceneNumber}
                            </span>
                            <span className="text-[10px] text-[#6d7180] font-mono">
                              {scene.durationSeconds}s
                            </span>
                          </div>

                          <h4 className="text-xs font-semibold text-white truncate group-hover:text-[#FF8A24] transition-colors">
                            {scene.title}
                          </h4>

                          <p className="text-[11px] text-[#818698] line-clamp-1 leading-relaxed">
                            {scene.description}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Carousel Pagination Dots */}
                <div className="flex items-center justify-center gap-1.5 pt-1">
                  {Array.from({ length: maxCarouselPages }).map((_, idx) => (
                    <button
                      key={idx}
                      onClick={() => setCarouselIndex(idx * 3)}
                      className={`h-1.5 rounded-full transition-all cursor-pointer ${
                        Math.floor(carouselIndex / 3) === idx
                          ? 'w-6 bg-[#FF8A24]'
                          : 'w-1.5 bg-[#2d303e] hover:bg-[#484b5c]'
                      }`}
                      title={`Page ${idx + 1}`}
                    />
                  ))}
                </div>
              </div>
            )}

            {/* TAB 2: TECHNICAL DETAILS (DEFAULT TAB ON OPENING VIDEO) */}
            {activeTab === 'details' && (
              <div className="bg-[#121319] border border-[#222432] rounded-2xl p-5 space-y-5 text-xs">
                <div>
                  <h4 className="font-bold text-white text-sm mb-1">Asset Technical Specifications</h4>
                  <p className="text-[#7e8292] text-[11.5px]">Detailed codec, stream parameters, and indexing metadata.</p>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-[12px] pt-1">
                  <div className="p-3 rounded-xl bg-[#161720] border border-[#20222e]">
                    <span className="text-[#6d7180] block text-[11px] mb-0.5">Resolution</span>
                    <span className="font-semibold text-white">{video.resolution}</span>
                    <span className="text-[10px] text-[#555866] block mt-0.5">1080p FHD · 16:9</span>
                  </div>

                  <div className="p-3 rounded-xl bg-[#161720] border border-[#20222e]">
                    <span className="text-[#6d7180] block text-[11px] mb-0.5">Frame Rate</span>
                    <span className="font-semibold text-white">{video.frameRate || 30} fps</span>
                    <span className="text-[10px] text-[#555866] block mt-0.5">Constant Frame Rate (CFR)</span>
                  </div>

                  <div className="p-3 rounded-xl bg-[#161720] border border-[#20222e]">
                    <span className="text-[#6d7180] block text-[11px] mb-0.5">Duration</span>
                    <span className="font-semibold text-white">{video.durationFormatted}</span>
                    <span className="text-[10px] text-[#555866] block mt-0.5">{video.durationSeconds} total seconds</span>
                  </div>

                  <div className="p-3 rounded-xl bg-[#161720] border border-[#20222e]">
                    <span className="text-[#6d7180] block text-[11px] mb-0.5">Video Codec</span>
                    <span className="font-semibold text-white">{video.fileFormat} (H.264 / AVC)</span>
                    <span className="text-[10px] text-[#555866] block mt-0.5">High Profile @ Level 4.0</span>
                  </div>

                  <div className="p-3 rounded-xl bg-[#161720] border border-[#20222e]">
                    <span className="text-[#6d7180] block text-[11px] mb-0.5">File Size</span>
                    <span className="font-semibold text-white">{video.fileSize}</span>
                    <span className="text-[10px] text-[#555866] block mt-0.5">
                      {video.fileSizeBytes ? `${(video.fileSizeBytes / 1024 / 1024).toFixed(2)} MB on disk` : 'Optimized MP4'}
                    </span>
                  </div>

                  <div className="p-3 rounded-xl bg-[#161720] border border-[#20222e]">
                    <span className="text-[#6d7180] block text-[11px] mb-0.5">Color Space</span>
                    <span className="font-semibold text-white">BT.709 / sRGB</span>
                    <span className="text-[10px] text-[#555866] block mt-0.5">8-bit 4:2:0 Chroma</span>
                  </div>
                </div>

                {/* Indexing status badge */}
                <div className="p-3.5 rounded-xl bg-[#14161f] border border-[#232738] flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className="w-2 h-2 rounded-full bg-emerald-400 shadow-[0_0_8px_#34d399]" />
                    <div>
                      <span className="font-semibold text-white text-xs block">AI Vector Indexing Active</span>
                      <span className="text-[11px] text-[#717688]">512-dim multimodal vectors mapped via TopK Cloud Vector Index</span>
                    </div>
                  </div>
                  <span className="px-2.5 py-1 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-[10.5px] font-bold">
                    Indexed
                  </span>
                </div>
              </div>
            )}

            {/* TAB 3: TRANSCRIPT */}
            {activeTab === 'transcript' && (
              <div className="bg-[#121319] border border-[#222432] rounded-2xl p-5 space-y-4 text-xs">
                <div className="flex items-center justify-between border-b border-[#1f202b] pb-2">
                  <h4 className="font-bold text-white text-sm">Dialogue & Audio Track Transcript</h4>
                  <span className="text-[#717586] text-[11px]">
                    {hasDialogue ? `${dialogueScenes.length} speech segments` : 'Ambient audio track'}
                  </span>
                </div>

                {hasDialogue ? (
                  <div className="space-y-2.5 divide-y divide-[#1e202c]">
                    {dialogueScenes.map((scene) => (
                      <div
                        key={scene.id}
                        onClick={() => handlePlayScene(scene)}
                        className="pt-2.5 flex items-start gap-3 hover:bg-[#181922] p-2.5 rounded-xl transition-colors cursor-pointer group"
                      >
                        <span className="px-2.5 py-1 rounded-md bg-[#1f212d] text-[#FF8A24] font-mono text-[11px] font-bold shrink-0 group-hover:bg-[#FF8A24] group-hover:text-white transition-colors">
                          {scene.startTimeFormatted}
                        </span>
                        <div>
                          <p className="font-semibold text-white text-xs">{scene.title}</p>
                          <p className="text-[#cfd2de] text-[12px] mt-1 italic">"{scene.transcript}"</p>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="py-12 flex flex-col items-center justify-center text-center space-y-2">
                    <div className="w-10 h-10 rounded-full bg-[#181922] border border-[#262836] flex items-center justify-center text-[#6e7284]">
                      <FileText className="w-5 h-5" />
                    </div>
                    <p className="font-semibold text-white text-sm">No spoken dialogue detected</p>
                    <p className="text-xs text-[#717585] max-w-sm leading-relaxed">
                      This video asset contains background ambient audio or music with no spoken dialogue.
                    </p>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Right Column: Video Info Panel & (Conditional) Scene Markers */}
          <div className="space-y-4">
            {/* Video Info Panel */}
            <div className="bg-[#121318] border border-[#22242f] rounded-2xl p-4 space-y-4 shadow-md text-xs">
              <div className="flex items-center justify-between border-b border-[#1f202b] pb-3">
                <h3 className="font-bold text-white text-sm">Video Info</h3>
                <span className="px-2 py-0.5 rounded-full bg-[#FF8A24]/15 border border-[#FF8A24]/30 text-[#FF8A24] font-semibold text-[10.5px]">
                  {video.category}
                </span>
              </div>

              {/* Grid of metadata properties matching Reference B */}
              <div className="grid grid-cols-2 gap-3 text-[11.5px]">
                <div>
                  <span className="text-[#6d7180] flex items-center gap-1.5 mb-0.5">
                    <Film className="w-3.5 h-3.5 text-[#8e92a2]" /> Resolution
                  </span>
                  <p className="font-medium text-white">{video.resolution}</p>
                </div>

                <div>
                  <span className="text-[#6d7180] flex items-center gap-1.5 mb-0.5">
                    <Clock className="w-3.5 h-3.5 text-[#8e92a2]" /> Duration
                  </span>
                  <p className="font-medium text-white">{video.durationFormatted}</p>
                </div>

                <div>
                  <span className="text-[#6d7180] flex items-center gap-1.5 mb-0.5">
                    <HardDrive className="w-3.5 h-3.5 text-[#8e92a2]" /> File Size
                  </span>
                  <p className="font-medium text-white">{video.fileSize}</p>
                </div>

                <div>
                  <span className="text-[#6d7180] flex items-center gap-1.5 mb-0.5">
                    <Calendar className="w-3.5 h-3.5 text-[#8e92a2]" /> Format
                  </span>
                  <p className="font-medium text-white">{video.fileFormat} (H.264)</p>
                </div>
              </div>

              {/* Tags */}
              <div>
                <span className="text-[#6d7180] flex items-center gap-1.5 mb-1.5 text-[11px]">
                  <Tag className="w-3.5 h-3.5 text-[#8e92a2]" /> Semantic Tags
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {video.tags.map((tag) => (
                    <span
                      key={tag}
                      className="px-2 py-0.5 rounded-md bg-[#191a22] border border-[#262835] text-[#cfd2de] text-[10.5px]"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>

              {/* Add to Collection Button */}
              <div className="pt-1">
                <button
                  onClick={() => alert(`Added ${video.fileName} to Product library collection!`)}
                  className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl bg-[#191b24] hover:bg-[#20222f] border border-[#2b2e3e] hover:border-[#3d4156] text-white font-semibold transition-all cursor-pointer shadow-xs active:scale-95"
                >
                  <FolderPlus className="w-4 h-4 text-[#FF8A24]" />
                  <span>Add to Collection</span>
                </button>
              </div>
            </div>

            {/* All Scene Markers grid - ONLY SHOWN WHEN SEARCH QUERY IS ACTIVE */}
            {hasActiveQuery && (
              <div className="bg-[#121319] border border-[#222432] rounded-2xl p-4 text-xs space-y-3 shadow-md animate-fade-in">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-white">All Scene Markers</span>
                  <span className="text-[#787c8d] text-[11px]">{allScenes.length} points</span>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  {allScenes.map((s, idx) => (
                    <button
                      key={s.id}
                      onClick={() => handlePlayScene(s)}
                      className={`px-2 py-1.5 rounded-lg border text-[11px] font-mono transition-all text-center cursor-pointer ${
                        s.id === currentActiveScene?.id
                          ? 'bg-[#FF8A24]/20 border-[#FF8A24] text-[#FF8A24] font-bold shadow-xs'
                          : 'bg-[#161720] hover:bg-[#FF8A24]/10 border-[#222432] hover:border-[#FF8A24]/40 text-[#a0a4b4] hover:text-white'
                      }`}
                    >
                      Scene {idx + 1}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Slide-out Scene Browser Drawer */}
      <SceneBrowser
        isOpen={isSceneBrowserOpen}
        onClose={() => setIsSceneBrowserOpen(false)}
        scenes={allScenes}
        currentTime={currentTime}
        selectedSceneIds={selectedSceneIds}
        onPlayScene={handlePlayScene}
        onToggleSelectScene={toggleSelectScene}
        onDownloadScene={downloadSingleSceneClip}
        onDownloadSelected={handleDownload}
      />
    </div>
  );
};
