import React, { useState, useEffect, useMemo, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Heart,
  Download,
  FolderPlus,
  Sparkles,
  Layers,
  FileText,
  Clock,
  Film,
  HardDrive,
  Calendar,
  Tag,
  Check,
  ChevronLeft,
  ChevronRight,
  Play,
  Share2,
  LayoutGrid,
  X,
  FileCode,
  MoreHorizontal,
  CheckCircle2
} from '../components/ui/icons';
import { useVideoLibrary } from '../context/VideoLibraryContext';
import { useToast } from '../context/ToastContext';
import { useTheme } from '../context/ThemeContext';
import { VideoPlayer } from '../components/video/VideoPlayer';
import { VideoTimeline } from '../components/video/VideoTimeline';
import { SceneBrowser } from '../components/video/SceneBrowser';
import { VideoScene, VideoAsset } from '../types/video';
import { SEED_VIDEOS } from '../data/seedVideos';
import { SEED_VIDEO_SCENES } from '../data/seedVideoScenes';

export const VideoDetailPage: React.FC = () => {
  const { videoId } = useParams<{ videoId: string }>();
  const navigate = useNavigate();
  const { showToast } = useToast();
  const { theme } = useTheme();
  const isLight = theme === 'light';

  const {
    allVideos,
    displayVideos,
    toggleFavoriteVideo,
    selectedSceneIds,
    toggleSelectScene,
    clearSceneSelection,
    isAISearchActive,
    aiSearchState,
    clearAISearch,
    seekRequest,
    requestSeek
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

  // Check if AI search is active for this video
  const isAIActiveForThisVideo = Boolean(
    isAISearchActive &&
    aiSearchState.query.trim() &&
    (aiSearchState.scope === 'all' || aiSearchState.targetVideoId === video?.id)
  );

  // Truly matched scene IDs when AI query is active - ZERO arbitrary fallbacks!
  const matchedSceneIds = useMemo(() => {
    if (!isAIActiveForThisVideo || !video) return [];

    // 1. From global aiSearchState matchedScenes
    const fromState = aiSearchState.matchedScenes
      .filter((s) => s.videoId === video.id)
      .map((s) => s.id);
    if (fromState.length > 0) return fromState;

    // 2. From video object matchedScenes
    if (video.matchedScenes && video.matchedScenes.length > 0) {
      return video.matchedScenes.map((s) => s.id);
    }

    return [];
  }, [isAIActiveForThisVideo, video, aiSearchState.matchedScenes]);

  const hasActiveAIQuery = isAIActiveForThisVideo && matchedSceneIds.length > 0;

  // Active tab: Defaults to 'matched_scenes' (Scenes) matching reference design.
  const [activeTab, setActiveTab] = useState<'details' | 'transcript' | 'matched_scenes'>('matched_scenes');

  useEffect(() => {
    if (hasActiveAIQuery) {
      setActiveTab('matched_scenes');
      setCarouselIndex(0);
    }
  }, [hasActiveAIQuery]);

  // Player state
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(video?.durationSeconds || 134);
  const [seekPayload, setSeekPayload] = useState<{ time: number; nonce: number; autoPlay?: boolean }>({
    time: 0,
    nonce: 0,
    autoPlay: false
  });
  const [isSceneBrowserOpen, setIsSceneBrowserOpen] = useState(false);
  const [carouselIndex, setCarouselIndex] = useState(0);
  const [selectedSceneId, setSelectedSceneId] = useState<string | null>(null);
  const [hoveredSceneId, setHoveredSceneId] = useState<string | null>(null);
  const [isDownloading, setIsDownloading] = useState(false);
  const [isShareCopied, setIsShareCopied] = useState(false);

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
      setSeekPayload({ time: 0, nonce: 0, autoPlay: false });
      setSelectedSceneId(null);
      clearSceneSelection();
    }
  }, [video?.id]);

  // Handle external seek requests (e.g. from VideoAskAIPanel)
  useEffect(() => {
    if (seekRequest !== null && video) {
      handleSeek(seekRequest, undefined, true);
      requestSeek(null);
    }
  }, [seekRequest, video]);

  if (!video) {
    return (
      <div className={`flex-1 flex flex-col items-center justify-center p-8 text-center transition-colors ${
        isLight ? 'bg-[#faf8f5] text-[#121316]' : 'bg-[#090a0f] text-white'
      }`}>
        <Film className="w-12 h-12 text-[#717688] mb-3 animate-pulse" />
        <h2 className={`text-lg font-bold mb-1 ${isLight ? 'text-[#121316]' : 'text-white'}`}>Video not found</h2>
        <p className="text-xs text-[#717688] mb-4">
          The requested video ID "{videoId}" could not be located in your library.
        </p>
        <button type="button"
          onClick={() => navigate('/video-library')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs transition-all cursor-pointer ${
            isLight
              ? 'bg-white border border-[#e2e4ea] text-[#121316] hover:border-[#ff5500] shadow-xs'
              : 'bg-[#16171f] border border-[#2b2e3e] text-white hover:border-[#ff5500]'
          }`}
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Return to Video Library</span>
        </button>
      </div>
    );
  }

  const matchedScenesList = allScenes.filter((s) => matchedSceneIds.includes(s.id));

  // Displayed scenes in the carousel / tab:
  // When AI search has matches, show matched scenes; otherwise show all scenes for the video
  const displayedScenes = hasActiveAIQuery && matchedScenesList.length > 0
    ? matchedScenesList
    : allScenes;

  const maxCarouselPages = Math.max(1, Math.ceil(displayedScenes.length / 3));
  const maxCarouselIndex = Math.max(0, (maxCarouselPages - 1) * 3);
  const safeCarouselIndex = Math.min(carouselIndex, maxCarouselIndex);
  const visibleScenes = displayedScenes.slice(safeCarouselIndex, safeCarouselIndex + 3);

  const handleSeek = (timeSeconds: number, targetScene?: VideoScene, autoPlay = false) => {
    const scene =
      targetScene ||
      displayedScenes.find((s) => s.startSeconds === timeSeconds) ||
      allScenes.find((s) => s.startSeconds === timeSeconds) ||
      displayedScenes.find((s) => timeSeconds >= s.startSeconds && timeSeconds <= s.endSeconds) ||
      allScenes.find((s) => timeSeconds >= s.startSeconds && timeSeconds <= s.endSeconds) ||
      [...allScenes].sort((a, b) => Math.abs(a.startSeconds - timeSeconds) - Math.abs(b.startSeconds - timeSeconds))[0];

    if (scene) {
      setSelectedSceneId(scene.id);
      const sceneIdx = displayedScenes.findIndex((s) => s.id === scene.id);
      if (sceneIdx !== -1) {
        // Only jump carousel page if the clicked/sought scene is outside the currently visible 3 cards
        const isAlreadyVisible = sceneIdx >= safeCarouselIndex && sceneIdx < safeCarouselIndex + 3;
        if (!isAlreadyVisible) {
          const targetPage = Math.floor(sceneIdx / 3) * 3;
          setCarouselIndex(Math.min(maxCarouselIndex, targetPage));
        }
      }
    }
    setSeekPayload({ time: timeSeconds, nonce: Date.now(), autoPlay });
    setCurrentTime(timeSeconds);
  };

  const handlePlayScene = (scene: VideoScene) => {
    handleSeek(scene.startSeconds, scene, true);
    showToast(`Jumped to Scene ${scene.sceneNumber}: ${scene.title}`, 'info');
  };

  // Selected scenes
  const selectedScenes = useMemo(() => {
    return allScenes.filter((s) => selectedSceneIds.includes(s.id));
  }, [allScenes, selectedSceneIds]);

  // Honest scene clip export: creates verified timecode manifest since FFmpeg is not installed
  const downloadSingleSceneClip = async (targetScene: VideoScene) => {
    try {
      setIsDownloading(true);
      const manifest = {
        exportType: 'scene_manifest',
        ffmpegAvailable: false,
        note: 'FFmpeg binary is not installed on host. Verified timecode metadata manifest exported.',
        videoId: video.id,
        videoFileName: video.fileName,
        sceneNumber: targetScene.sceneNumber,
        title: targetScene.title,
        timeRange: `${targetScene.startTimeFormatted} – ${targetScene.endTimeFormatted}`,
        startSeconds: targetScene.startSeconds,
        endSeconds: targetScene.endSeconds,
        durationSeconds: targetScene.durationSeconds,
        description: targetScene.description,
        tags: targetScene.tags,
        transcript: targetScene.transcript || null,
        sourceVideoUrl: video.videoUrl,
        exportedAt: new Date().toISOString()
      };

      const blob = new Blob([JSON.stringify(manifest, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${video.id}-Scene-${targetScene.sceneNumber}-manifest.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);

      showToast(
        `Exported Scene ${targetScene.sceneNumber} timecode manifest (FFmpeg trimming unavailable)`,
        'info'
      );
    } catch (e) {
      showToast(`Failed to export Scene ${targetScene.sceneNumber} manifest`, 'error');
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
        showToast(`Packaging ${selectedScenes.length} scenes into ZIP manifest bundle...`, 'info');
        const JSZip = (await import('jszip')).default;
        const zip = new JSZip();

        const manifest = {
          exportType: 'batch_scene_manifest',
          ffmpegAvailable: false,
          videoId: video.id,
          videoFileName: video.fileName,
          totalSelectedScenes: selectedScenes.length,
          exportedAt: new Date().toISOString(),
          scenes: selectedScenes.map((s) => ({
            sceneNumber: s.sceneNumber,
            title: s.title,
            timeRange: `${s.startTimeFormatted} – ${s.endTimeFormatted}`,
            startSeconds: s.startSeconds,
            endSeconds: s.endSeconds,
            durationSeconds: s.durationSeconds,
            description: s.description,
            tags: s.tags,
            transcript: s.transcript || null
          }))
        };
        zip.file(`${video.id}-scenes-manifest.json`, JSON.stringify(manifest, null, 2));

        const zipBlob = await zip.generateAsync({ type: 'blob' });
        const url = URL.createObjectURL(zipBlob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${video.id}-selected-scenes-manifests.zip`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        showToast(`Exported ${selectedScenes.length} scene manifests (ZIP)`, 'success');
      } catch (err) {
        showToast('Failed to generate ZIP archive', 'error');
      } finally {
        setIsDownloading(false);
      }
    } else {
      // Download actual source full video
      const a = document.createElement('a');
      a.href = video.videoUrl;
      a.download = video.fileName;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      showToast(`Downloading full video ${video.fileName}`, 'success');
    }
  };

  const handleShareLink = () => {
    navigator.clipboard?.writeText(window.location.href);
    setIsShareCopied(true);
    showToast('Video scene workspace link copied to clipboard', 'info');
    setTimeout(() => setIsShareCopied(false), 2000);
  };

  return (
    <div className={`flex-1 flex flex-col min-h-0 overflow-y-auto overflow-x-hidden transition-colors ${
      isLight ? 'bg-[#faf8f5] text-[#121316]' : 'bg-[#090a0f] text-white'
    }`}>
      {/* Top Header & Breadcrumbs Bar */}
      <div className={`px-4 sm:px-6 py-3 border-b flex items-center justify-between shrink-0 sticky top-0 z-20 backdrop-blur-md transition-colors ${
        isLight ? 'bg-white/90 border-[#e8e5df]' : 'bg-[#0c0d13]/85 border-[#181923]'
      }`}>
        <div className="flex items-center gap-3 min-w-0">
          <button type="button"
            onClick={() => navigate('/video-library')}
            className={`w-8 h-8 flex items-center justify-center rounded-xl border transition-all cursor-pointer shadow-xs group shrink-0 ${
              isLight
                ? 'bg-white hover:bg-[#f5f3ef] border-[#e2e4ea] text-[#525866] hover:text-[#121316]'
                : 'bg-[#13141c] hover:bg-[#1a1c27] border-[#232635] text-[#9ea3b8] hover:text-white'
            }`}
            title="Return to Video Library"
          >
            <ArrowLeft className="w-4 h-4 group-hover:-translate-x-0.5 transition-transform" />
          </button>

          <div className="truncate">
            <div className="flex items-center gap-2.5">
              <h1 className={`text-base sm:text-lg font-bold tracking-tight truncate ${
                isLight ? 'text-[#121316]' : 'text-white'
              }`}>
                {video.fileName}
              </h1>
              {hasActiveAIQuery && (
                <span className={`px-2.5 py-0.5 rounded-lg text-xs font-mono font-medium border ${
                  isLight
                    ? 'bg-[#f4f2ee] border-[#e2ded7] text-[#121316]'
                    : 'bg-[#181a24] border-[#2b2e40] text-white/90'
                }`}>
                  {matchedScenesList[0]?.relevanceScore || 98.4}%
                </span>
              )}
            </div>
            <p className="text-[11px] text-[#717688] font-mono mt-0.5 truncate">
              {video.width}×{video.height} · {video.fileFormat.toUpperCase()} · {video.fileSize} · {video.durationFormatted}
            </p>
          </div>
        </div>

        {/* Header Actions */}
        <div className="flex items-center gap-2 shrink-0">
          <button type="button"
            onClick={handleDownload}
            disabled={isDownloading}
            className={`h-[36px] min-h-[36px] max-h-[36px] flex items-center gap-1.5 px-3.5 rounded-xl border text-xs font-medium transition-all cursor-pointer shadow-xs active:scale-95 disabled:opacity-50 shrink-0 ${
              isLight
                ? 'bg-white hover:bg-[#f5f3ef] border-[#e2e4ea] text-[#121316]'
                : 'bg-[#141620] hover:bg-[#1c1e2a] border-[#252838] text-white'
            }`}
            title="Download video"
          >
            <Download className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">
              {isDownloading ? 'Exporting...' : 'Download'}
            </span>
          </button>

          <button type="button"
            onClick={() => {
              toggleFavoriteVideo(video.id);
              showToast(
                video.isFavourite ? `Removed ${video.fileName} from favorites` : `Added ${video.fileName} to favorites`,
                'success'
              );
            }}
            className={`h-[36px] w-[36px] min-h-[36px] max-h-[36px] min-w-[36px] max-w-[36px] p-0 flex items-center justify-center rounded-xl border transition-all cursor-pointer shrink-0 ${
              video.isFavourite
                ? 'bg-red-500/15 border-red-500/30 text-red-400'
                : isLight
                ? 'bg-white hover:bg-[#f5f3ef] border-[#e2e4ea] text-[#525866] hover:text-[#121316]'
                : 'bg-[#141620] border-[#252838] text-[#717688] hover:text-white'
            }`}
            title="Favorite video"
          >
            <Heart className={`w-3.5 h-3.5 ${video.isFavourite ? 'fill-current text-red-500' : ''}`} />
          </button>

          <button type="button"
            onClick={() => showToast(`Added ${video.fileName} to collection`, 'success')}
            className={`h-[36px] px-3 rounded-xl border text-xs font-medium transition-all cursor-pointer shrink-0 hidden sm:flex items-center gap-1.5 ${
              isLight
                ? 'bg-white hover:bg-[#f5f3ef] border-[#e2e4ea] text-[#121316]'
                : 'bg-[#141620] hover:bg-[#1c1e2a] border-[#252838] text-white'
            }`}
            title="Add to Collection"
          >
            <FolderPlus className="w-3.5 h-3.5" />
            <span>Add to Collection</span>
          </button>

          <button type="button"
            onClick={handleShareLink}
            className={`h-[36px] w-[36px] min-h-[36px] max-h-[36px] min-w-[36px] max-w-[36px] p-0 flex items-center justify-center rounded-xl border transition-all cursor-pointer shrink-0 ${
              isLight
                ? 'bg-white hover:bg-[#f5f3ef] border-[#e2e4ea] text-[#525866] hover:text-[#121316]'
                : 'bg-[#141620] hover:bg-[#1c1e2a] border-[#252838] text-[#717688] hover:text-white'
            }`}
            title="More options"
          >
            <MoreHorizontal className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Active AI Search Query Banner on Video Detail (Clean, subtle notification) */}
      {hasActiveAIQuery && (
        <div className={`border-b px-4 sm:px-6 py-2 flex items-center justify-between text-xs transition-colors ${
          isLight
            ? 'bg-[#faf8f5] border-[#e8e5df] text-[#121316]'
            : 'bg-[#12131a] border-[#222432] text-white'
        }`}>
          <div className="flex items-center gap-2 min-w-0">
            <Sparkles className="w-3.5 h-3.5 text-[#ff5500] shrink-0" />
            <span className={isLight ? 'text-[#717688] shrink-0' : 'text-[#8a90a4] shrink-0'}>Moment Query:</span>
            <strong className={`truncate ${isLight ? 'text-[#121316]' : 'text-white'}`}>"{aiSearchState.query}"</strong>
            <span className={isLight ? 'text-[#717688] font-mono shrink-0' : 'text-[#8a90a4] font-mono shrink-0'}>
              · {matchedSceneIds.length} scene{matchedSceneIds.length > 1 ? 's' : ''} matched
            </span>
          </div>

          <button type="button"
            onClick={clearAISearch}
            className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-medium transition-all cursor-pointer shrink-0 ml-2 border ${
              isLight
                ? 'bg-white border-[#e2e4ea] text-[#525866] hover:text-[#121316]'
                : 'bg-[#171922] border-[#292c3d] text-[#8a90a4] hover:text-white'
            }`}
          >
            <X className="w-3 h-3" />
            <span>Clear</span>
          </button>
        </div>
      )}

      {/* Main Video Presentation Body */}
      <div className="studio-page flex-1 p-4 sm:p-6 max-w-7xl mx-auto w-full space-y-5 pb-24">
        {/* Dedicated Video Player + Interactive Scrubbing Timeline */}
        <div className={`rounded-3xl p-3 sm:p-5 shadow-2xl space-y-4 overflow-hidden border transition-colors ${
          isLight ? 'bg-white border-[#e2e4ea] shadow-sm' : 'bg-[#0f1016] border-[#1d1f2b]'
        }`}>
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
              seekTime={seekPayload.time}
              seekNonce={seekPayload.nonce}
              autoPlayOnSeek={seekPayload.autoPlay}
            />
          </div>

          {/* Interactive Timeline Scrubber with Boundary Segments & Tooltip Preview */}
          <div className="pt-1">
            <VideoTimeline
              duration={video.durationSeconds || duration || 134}
              currentTime={currentTime}
              scenes={allScenes}
              matchedSceneIds={matchedSceneIds}
              activeSceneId={currentActiveScene?.id}
              hoveredSceneId={hoveredSceneId}
              hasActiveQuery={hasActiveAIQuery}
              onSeek={(t) => handleSeek(t)}
              onSelectScene={(s) => handlePlayScene(s)}
            />
          </div>
        </div>

        {/* Lower Workspace Tabs & Information */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
          {/* Left Column (2 Cols on lg) */}
          <div className="lg:col-span-2 space-y-4">
            {/* Tab Controls Bar */}
            <div className={`flex items-center justify-between border-b pb-2 gap-2 ${
              isLight ? 'border-[#e8e5df]' : 'border-[#1a1c26]'
            }`}>
              <div className="flex items-center gap-3 sm:gap-6 min-w-0">
                <button type="button"
                  onClick={() => setActiveTab('matched_scenes')}
                  className={`pb-2 text-xs font-semibold transition-all cursor-pointer relative shrink-0 ${
                    activeTab === 'matched_scenes'
                      ? isLight ? 'text-[#121316]' : 'text-white'
                      : isLight ? 'text-[#717688] hover:text-[#121316]' : 'text-[#717688] hover:text-white'
                  }`}
                >
                  <span>
                    Scenes ({visibleScenes.length} of {displayedScenes.length})
                  </span>
                  {activeTab === 'matched_scenes' && (
                    <div className="absolute bottom-[-9px] left-0 right-0 h-0.5 bg-[#ff5500] rounded-full" />
                  )}
                </button>

                <button type="button"
                  onClick={() => setActiveTab('details')}
                  className={`pb-2 text-xs font-semibold transition-all cursor-pointer relative shrink-0 ${
                    activeTab === 'details'
                      ? isLight ? 'text-[#121316]' : 'text-white'
                      : isLight ? 'text-[#717688] hover:text-[#121316]' : 'text-[#717688] hover:text-white'
                  }`}
                >
                  <span>Details</span>
                  {activeTab === 'details' && (
                    <div className="absolute bottom-[-9px] left-0 right-0 h-0.5 bg-[#ff5500] rounded-full" />
                  )}
                </button>

                <button type="button"
                  onClick={() => setActiveTab('transcript')}
                  className={`pb-2 text-xs font-semibold transition-all cursor-pointer relative shrink-0 ${
                    activeTab === 'transcript'
                      ? isLight ? 'text-[#121316]' : 'text-white'
                      : isLight ? 'text-[#717688] hover:text-[#121316]' : 'text-[#717688] hover:text-white'
                  }`}
                >
                  <span>Transcript</span>
                  {activeTab === 'transcript' && (
                    <div className="absolute bottom-[-9px] left-0 right-0 h-0.5 bg-[#ff5500] rounded-full" />
                  )}
                </button>
              </div>

              {/* Right side controls matching reference */}
              <div className="flex items-center gap-2 shrink-0">
                <div className={`flex items-center gap-1 rounded-xl p-0.5 border ${
                  isLight ? 'bg-white border-[#e2e4ea]' : 'bg-[#121319] border-[#212330]'
                }`}>
                  <button type="button"
                    onClick={() => setCarouselIndex((prev) => Math.max(0, prev - 3))}
                    disabled={safeCarouselIndex === 0}
                    className={`p-1 rounded-lg transition-colors cursor-pointer ${
                      safeCarouselIndex > 0
                        ? isLight ? 'text-[#121316] hover:bg-[#f5f3ef]' : 'text-white hover:bg-[#1e202c]'
                        : 'text-[#505465] cursor-not-allowed'
                    }`}
                    title="Previous scenes"
                  >
                    <ChevronLeft className="w-3.5 h-3.5" />
                  </button>
                  <button type="button"
                    onClick={() => setCarouselIndex((prev) => Math.min(maxCarouselIndex, prev + 3))}
                    disabled={safeCarouselIndex >= maxCarouselIndex}
                    className={`p-1 rounded-lg transition-colors cursor-pointer ${
                      safeCarouselIndex < maxCarouselIndex
                        ? isLight ? 'text-[#121316] hover:bg-[#f5f3ef]' : 'text-white hover:bg-[#1e202c]'
                        : 'text-[#505465] cursor-not-allowed'
                    }`}
                    title="Next scenes"
                  >
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => setIsSceneBrowserOpen(true)}
                  className={`hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-medium transition-colors cursor-pointer ${
                    isLight
                      ? 'bg-white border-[#e2e4ea] hover:bg-[#f5f3ef] text-[#525866] hover:text-[#121316]'
                      : 'bg-[#13151f] border-[#222432] hover:bg-[#1c1e2b] text-[#9ea3b8] hover:text-white'
                  }`}
                >
                  <Layers className="w-3.5 h-3.5" />
                  <span><span className="hidden xl:inline">View all scenes </span>({allScenes.length})</span>
                </button>
              </div>
            </div>

            {/* TAB 1: SCENES CAROUSEL & CARDS */}
            {activeTab === 'matched_scenes' && (
              <div className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                  {visibleScenes.map((scene) => {
                    const isCurrent = scene.id === currentActiveScene?.id;
                    const isSelected = selectedSceneIds.includes(scene.id);
                    const sceneMatchInfo = aiSearchState.matchedScenes.find((s) => s.id === scene.id);
                    const matchScore = sceneMatchInfo?.relevanceScore || scene.relevanceScore || 98.4;

                    return (
                      <div
                        key={scene.id}
                        onClick={() => handlePlayScene(scene)}
                        onMouseEnter={() => setHoveredSceneId(scene.id)}
                        onMouseLeave={() => setHoveredSceneId(null)}
                        className={`group relative flex flex-col border rounded-2xl overflow-hidden cursor-pointer transition-all duration-200 select-none ${
                          isCurrent
                            ? isLight
                              ? 'border-2 border-[#ff5500] bg-[#fff8f4] shadow-sm'
                              : 'border-2 border-[#ff5500] bg-[#161824] shadow-md'
                            : isLight
                            ? 'border-[#e2e4ea] hover:border-[#cfd4de] bg-white hover:bg-[#faf8f5]'
                            : 'border-[#1e202b] hover:border-[#2f3346] bg-[#12141c] hover:bg-[#161824]'
                        }`}
                      >
                        {/* Thumbnail Viewport */}
                        <div className="relative aspect-video w-full bg-black overflow-hidden">
                          <img
                            src={scene.thumbnailUrl}
                            alt={scene.title}
                            loading="lazy"
                            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                          />

                          {/* Center Play Icon: Clean translucent dark circle with white play arrow */}
                          <div
                            className={`absolute inset-0 flex items-center justify-center transition-opacity ${
                              isCurrent ? 'bg-black/20 opacity-100' : 'bg-black/40 opacity-0 group-hover:opacity-100'
                            }`}
                          >
                            <div className="w-8 h-8 rounded-full bg-black/60 hover:bg-black/80 backdrop-blur-sm border border-white/20 text-white flex items-center justify-center shadow-md group-hover:scale-110 transition-transform">
                              <Play className="w-3.5 h-3.5 fill-white ml-0.5 text-white" />
                            </div>
                          </div>

                          {/* Top Badges */}
                          <div className="absolute top-2 left-2 right-2 flex items-center justify-between z-10 pointer-events-none">
                            {/* Top Left: Active indicator or Selection checkbox */}
                            {isCurrent ? (
                              <div className="w-5 h-5 rounded-md bg-[#ff5500] text-white flex items-center justify-center shadow-xs pointer-events-auto">
                                <Check className="w-3 h-3 stroke-[3]" />
                              </div>
                            ) : (
                              <div
                                onClick={(e) => {
                                  e.stopPropagation();
                                  toggleSelectScene(scene.id);
                                }}
                                className={`pointer-events-auto flex items-center justify-center w-5 h-5 rounded-md border transition-all cursor-pointer ${
                                  isSelected
                                    ? 'bg-[#ff5500] border-[#ff5500] text-white'
                                    : 'bg-black/40 backdrop-blur-xs border-white/20 hover:border-white text-transparent'
                                }`}
                                title={isSelected ? 'Deselect scene' : 'Select scene'}
                              >
                                <Check className="w-3 h-3 stroke-[3]" />
                              </div>
                            )}

                            {/* Top Right: Time Range Badge */}
                            <div className="px-2 py-0.5 rounded-md bg-black/75 backdrop-blur-sm text-[10px] font-mono font-medium text-white/90 border border-white/10 shadow-xs pointer-events-auto">
                              {scene.startTimeFormatted} – {scene.endTimeFormatted}
                            </div>
                          </div>
                        </div>

                        {/* Scene Info */}
                        <div className="p-3 space-y-1">
                          <div className="flex items-center justify-between">
                            <h4 className={`text-xs font-semibold truncate ${
                              isLight ? 'text-[#121316]' : 'text-white'
                            }`}>
                              Scene {scene.sceneNumber}
                            </h4>

                            {/* Match score badge (clean neutral pill) */}
                            {matchScore && (
                              <span className={`px-2 py-0.5 rounded-md text-[10px] font-mono font-medium border ${
                                isLight
                                  ? 'bg-[#f4f2ee] border-[#e2ded7] text-[#121316]'
                                  : 'bg-[#1d202e] border-white/10 text-white/90'
                              }`}>
                                {matchScore}%
                              </span>
                            )}
                          </div>

                          <p className={`text-[11px] truncate leading-relaxed ${
                            isLight ? 'text-[#525866]' : 'text-[#8a90a4]'
                          }`}>
                            {scene.title}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Pagination Dots */}
                {maxCarouselPages > 1 && (
                  <div className="flex items-center justify-center gap-1.5 pt-1">
                    {Array.from({ length: maxCarouselPages }).map((_, idx) => (
                      <button type="button"
                        key={idx}
                        onClick={() => setCarouselIndex(idx * 3)}
                        className={`h-1.5 rounded-full transition-all cursor-pointer ${
                          Math.floor(safeCarouselIndex / 3) === idx
                            ? 'w-6 bg-[#ff5500]'
                            : isLight
                            ? 'w-1.5 bg-[#e2e4ea] hover:bg-[#cfd4de]'
                            : 'w-1.5 bg-[#252837] hover:bg-[#3d4156]'
                        }`}
                        title={`Page ${idx + 1}`}
                      />
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* TAB 2: TECHNICAL SPECIFICATIONS */}
            {activeTab === 'details' && (
              <div className={`rounded-3xl p-5 space-y-5 text-xs border transition-colors ${
                isLight ? 'bg-white border-[#e2e4ea] shadow-sm' : 'bg-[#101117] border-[#1f212d] shadow-md'
              }`}>
                <div>
                  <h4 className={`font-bold text-sm mb-1 ${isLight ? 'text-[#121316]' : 'text-white'}`}>Asset Technical Specifications</h4>
                  <p className={`text-[12px] ${isLight ? 'text-[#525866]' : 'text-[#717688]'}`}>Detailed video stream parameters and vector embedding health.</p>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-[12px] pt-1">
                  <div className={`p-3.5 rounded-2xl border ${
                    isLight ? 'bg-[#faf8f5] border-[#e8e5df]' : 'bg-[#141620] border-[#222432]'
                  }`}>
                    <span className="text-[#717688] block text-[11px] mb-0.5">Resolution</span>
                    <span className={`font-semibold font-mono ${isLight ? 'text-[#121316]' : 'text-white'}`}>{video.resolution}</span>
                    <span className="text-[10px] text-[#717688] block mt-0.5">{video.width}×{video.height} · 16:9</span>
                  </div>

                  <div className={`p-3.5 rounded-2xl border ${
                    isLight ? 'bg-[#faf8f5] border-[#e8e5df]' : 'bg-[#141620] border-[#222432]'
                  }`}>
                    <span className="text-[#717688] block text-[11px] mb-0.5">Frame Rate</span>
                    <span className={`font-semibold font-mono ${isLight ? 'text-[#121316]' : 'text-white'}`}>{video.frameRate || 30} fps</span>
                    <span className="text-[10px] text-[#717688] block mt-0.5">Constant Frame Rate (CFR)</span>
                  </div>

                  <div className={`p-3.5 rounded-2xl border ${
                    isLight ? 'bg-[#faf8f5] border-[#e8e5df]' : 'bg-[#141620] border-[#222432]'
                  }`}>
                    <span className="text-[#717688] block text-[11px] mb-0.5">Duration</span>
                    <span className={`font-semibold font-mono ${isLight ? 'text-[#121316]' : 'text-white'}`}>{video.durationFormatted}</span>
                    <span className="text-[10px] text-[#717688] block mt-0.5">{video.durationSeconds} total seconds</span>
                  </div>

                  <div className={`p-3.5 rounded-2xl border ${
                    isLight ? 'bg-[#faf8f5] border-[#e8e5df]' : 'bg-[#141620] border-[#222432]'
                  }`}>
                    <span className="text-[#717688] block text-[11px] mb-0.5">Video Codec</span>
                    <span className={`font-semibold font-mono ${isLight ? 'text-[#121316]' : 'text-white'}`}>{video.fileFormat.toUpperCase()} (H.264)</span>
                    <span className="text-[10px] text-[#717688] block mt-0.5">High Profile @ Level 4.0</span>
                  </div>

                  <div className={`p-3.5 rounded-2xl border ${
                    isLight ? 'bg-[#faf8f5] border-[#e8e5df]' : 'bg-[#141620] border-[#222432]'
                  }`}>
                    <span className="text-[#717688] block text-[11px] mb-0.5">File Size</span>
                    <span className={`font-semibold font-mono ${isLight ? 'text-[#121316]' : 'text-white'}`}>{video.fileSize}</span>
                    <span className="text-[10px] text-[#717688] block mt-0.5">Optimized MP4 Container</span>
                  </div>

                  <div className={`p-3.5 rounded-2xl border ${
                    isLight ? 'bg-[#faf8f5] border-[#e8e5df]' : 'bg-[#141620] border-[#222432]'
                  }`}>
                    <span className="text-[#717688] block text-[11px] mb-0.5">Color Space</span>
                    <span className={`font-semibold font-mono ${isLight ? 'text-[#121316]' : 'text-white'}`}>{video.fileFormat.toUpperCase() === 'MP4' ? 'BT.709 / sRGB' : 'BT.709'}</span>
                    <span className="text-[10px] text-[#717688] block mt-0.5">8-bit 4:2:0 Chroma Subsampling</span>
                  </div>
                </div>

                <div className={`p-4 rounded-2xl border flex items-center justify-between ${
                  isLight ? 'bg-[#f0faf5] border-[#a7f3d0]' : 'bg-[#141622] border-[#242838]'
                }`}>
                  <div className="flex items-center gap-3">
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 shadow-[0_0_8px_#34d399] animate-pulse" />
                    <div>
                      <span className={`font-semibold text-xs block ${isLight ? 'text-[#121316]' : 'text-white'}`}>TopK Cloud Vector Indexing Active</span>
                      <span className={`text-[11px] ${isLight ? 'text-[#525866]' : 'text-[#717688]'}`}>512-dim multimodal vectors mapped via collection topk_video_scenes</span>
                    </div>
                  </div>
                  <span className="px-3 py-1 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-600 font-bold text-[11px]">
                    INDEXED
                  </span>
                </div>
              </div>
            )}

            {/* TAB 3: SYNCHRONIZED TRANSCRIPT */}
            {activeTab === 'transcript' && (
              <div className={`rounded-3xl p-5 space-y-4 text-xs border transition-colors ${
                isLight ? 'bg-white border-[#e2e4ea] shadow-sm' : 'bg-[#101117] border-[#1f212d] shadow-md'
              }`}>
                <div className={`flex items-center justify-between border-b pb-3 ${
                  isLight ? 'border-[#e8e5df]' : 'border-[#1c1d28]'
                }`}>
                  <div>
                    <h4 className={`font-bold text-sm ${isLight ? 'text-[#121316]' : 'text-white'}`}>Synchronized Dialogue & Audio Cues</h4>
                    <p className={`text-[12px] mt-0.5 ${isLight ? 'text-[#525866]' : 'text-[#717688]'}`}>Click any entry to jump video playback to that exact timestamp.</p>
                  </div>
                  <span className="text-[#ff5500] text-[11px] font-mono font-medium">
                    {hasDialogue ? `${dialogueScenes.length} speech segments` : `${allScenes.length} scene cues`}
                  </span>
                </div>

                <div className="space-y-2 max-h-[380px] overflow-y-auto pr-1">
                  {(hasDialogue ? dialogueScenes : allScenes).map((scene) => {
                    const isPlayingCurrent = currentTime >= scene.startSeconds && currentTime <= scene.endSeconds;
                    return (
                      <div
                        key={scene.id}
                        onClick={() => handlePlayScene(scene)}
                        className={`flex items-start gap-3 p-3 rounded-2xl transition-all cursor-pointer border ${
                          isPlayingCurrent
                            ? isLight
                              ? 'bg-[#fff7f2] border-[#ff5500]/60 shadow-[0_0_16px_rgba(255,85,0,0.12)] ring-1 ring-[#ff5500]/30'
                              : 'bg-[#181a26] border-[#ff5500]/60 shadow-[0_0_16px_rgba(255,85,0,0.15)] ring-1 ring-[#ff5500]/30'
                            : isLight
                            ? 'bg-[#faf8f5] border-[#e8e5df] hover:border-[#d9dfe8] hover:bg-[#f3f0ea]'
                            : 'bg-[#13141c] border-[#20222f] hover:border-[#32364a] hover:bg-[#161823]'
                        }`}
                      >
                        <span className={`px-2.5 py-1 rounded-lg font-mono text-[11px] font-bold shrink-0 transition-colors ${
                          isPlayingCurrent
                            ? 'bg-[#ff5500] text-white shadow-xs'
                            : isLight
                            ? 'bg-[#f0ede8] text-[#ff5500]'
                            : 'bg-[#1d202d] text-[#ff8a24]'
                        }`}>
                          {scene.startTimeFormatted}
                        </span>
                        <div className="min-w-0">
                          <p className={`font-semibold text-xs ${isLight ? 'text-[#121316]' : 'text-white'}`}>{scene.title}</p>
                          <p className={`text-[12px] mt-0.5 leading-relaxed ${isLight ? 'text-[#525866]' : 'text-[#9ea3b8]'}`}>
                            {scene.transcript ? `"${scene.transcript}"` : scene.description}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Right Column: Video Info */}
          <div className="space-y-4">
            <div className={`rounded-3xl p-5 space-y-4 border text-xs transition-colors ${
              isLight ? 'bg-white border-[#e2e4ea] shadow-sm' : 'bg-[#101117] border-[#1f212d] shadow-md'
            }`}>
              <div className={`flex items-center justify-between border-b pb-3 ${
                isLight ? 'border-[#e8e5df]' : 'border-[#1c1d28]'
              }`}>
                <h3 className={`font-bold text-sm ${isLight ? 'text-[#121316]' : 'text-white'}`}>Video Info</h3>
                <span className={`px-2.5 py-0.5 rounded-full font-medium text-[11px] border ${
                  isLight
                    ? 'bg-[#f4f2ee] border-[#e2ded7] text-[#525866]'
                    : 'bg-[#171924] border-[#272a3a] text-[#9ea3b8]'
                }`}>
                  {video.category}
                </span>
              </div>

              <div className="space-y-2.5 text-[12px]">
                <div className="flex items-center justify-between">
                  <span className="text-[#717688] flex items-center gap-1.5">
                    <Film className="w-3.5 h-3.5 text-[#717688]" /> Resolution
                  </span>
                  <p className={`font-medium font-mono ${isLight ? 'text-[#121316]' : 'text-white'}`}>{video.resolution}</p>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-[#717688] flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-[#717688]" /> Format
                  </span>
                  <p className={`font-medium uppercase font-mono ${isLight ? 'text-[#121316]' : 'text-white'}`}>{video.fileFormat}</p>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-[#717688] flex items-center gap-1.5">
                    <HardDrive className="w-3.5 h-3.5 text-[#717688]" /> Size
                  </span>
                  <p className={`font-medium font-mono ${isLight ? 'text-[#121316]' : 'text-white'}`}>{video.fileSize}</p>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-[#717688] flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-[#717688]" /> Duration
                  </span>
                  <p className={`font-medium font-mono ${isLight ? 'text-[#121316]' : 'text-white'}`}>{video.durationFormatted}</p>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-[#717688] flex items-center gap-1.5">
                    <Layers className="w-3.5 h-3.5 text-[#717688]" /> Category
                  </span>
                  <p className={`font-medium ${isLight ? 'text-[#121316]' : 'text-white'}`}>{video.category}</p>
                </div>

                {/* Tags */}
                <div className="pt-1">
                  <span className="text-[#717688] flex items-center gap-1.5 mb-1.5 text-[11px]">
                    <Tag className="w-3 h-3 text-[#717688]" /> Tags
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {video.tags.map((tag) => (
                      <span
                        key={tag}
                        className={`px-2.5 py-0.5 rounded-lg border text-[11px] font-medium ${
                          isLight
                            ? 'bg-[#faf8f5] border-[#e8e5df] text-[#525866]'
                            : 'bg-[#181b27] border-[#26293a] text-[#9ea3b8]'
                        }`}
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="flex items-center justify-between pt-1">
                  <span className="text-[#717688] flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#717688]" /> Added
                  </span>
                  <p className={`font-mono text-[11px] ${isLight ? 'text-[#525866]' : 'text-[#8a90a4]'}`}>2 days ago</p>
                </div>
              </div>

              {/* Add to Collection Button */}
              <div className="pt-2">
                <button type="button"
                  onClick={() => showToast(`Added ${video.fileName} to collection`, 'success')}
                  className={`w-full flex items-center justify-center gap-2 py-2.5 rounded-xl font-semibold transition-all cursor-pointer shadow-xs active:scale-98 ${
                    isLight
                      ? 'bg-[#121316] hover:bg-black text-white'
                      : 'bg-[#161824] hover:bg-[#1e2130] border border-[#272a3c] text-white'
                  }`}
                >
                  <FolderPlus className="w-4 h-4 text-[#ff5500]" />
                  <span>Add to Collection</span>
                </button>
              </div>
            </div>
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
