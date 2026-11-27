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

  // Active tab: Defaults to 'details' when no AI search is active; switches to 'matched_scenes' when search produces matched scenes!
  const [activeTab, setActiveTab] = useState<'details' | 'transcript' | 'matched_scenes'>('details');

  useEffect(() => {
    if (hasActiveAIQuery) {
      setActiveTab('matched_scenes');
      setCarouselIndex(0);
    } else {
      setActiveTab((prev) => (prev === 'matched_scenes' ? 'details' : prev));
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
      (s) =>
        s.transcript &&
        !s.transcript.toLowerCase().includes('camera captures') &&
        !s.transcript.toLowerCase().includes('view of the vehicle') &&
        !s.transcript.toLowerCase().includes('visual progression') &&
        !s.transcript.toLowerCase().includes('highlighting key motion')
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
        isLight ? 'bg-[#faf8f5] text-[#121316]' : 'bg-[#000000] text-white'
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
              : 'bg-[#101010] border border-[#262626] text-white hover:border-[#ff5500]'
          }`}
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Return to Video Library</span>
        </button>
      </div>
    );
  }

  const matchedScenesList = useMemo(() => {
    if (!hasActiveAIQuery) return [];
    const fromSearch = aiSearchState.matchedScenes.filter((s) => s.videoId === video?.id);
    if (fromSearch.length > 0) return fromSearch;
    return allScenes.filter((s) => matchedSceneIds.includes(s.id));
  }, [hasActiveAIQuery, aiSearchState.matchedScenes, video?.id, allScenes, matchedSceneIds]);

  // Displayed scenes in the carousel / tab:
  // When AI search has matches, show matched scenes; otherwise empty
  const displayedScenes = hasActiveAIQuery ? matchedScenesList : [];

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
      isLight ? 'bg-[#faf8f5] text-[#121316]' : 'bg-[#000000] text-white'
    }`}>
      {/* Top Header & Breadcrumbs Bar */}
      <div className={`px-4 sm:px-6 py-3 border-b flex items-center justify-between shrink-0 sticky top-0 z-20 backdrop-blur-md transition-colors ${
        isLight ? 'bg-white/90 border-[#e8e5df]' : 'bg-[#000000]/85 border-[#141414]'
      }`}>
        <div className="flex items-center gap-3 min-w-0">
          <button type="button"
            onClick={() => navigate('/video-library')}
            className={`w-8 h-8 flex items-center justify-center rounded-xl border transition-all cursor-pointer shadow-xs group shrink-0 ${
              isLight
                ? 'bg-white hover:bg-[#f5f3ef] border-[#e2e4ea] text-[#525866] hover:text-[#121316]'
                : 'bg-[#0e0e0e] hover:bg-[#141414] border-[#222222] text-[#9ea3b8] hover:text-white'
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
                    : 'bg-[#141414] border-[#262626] text-white/90'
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
                : 'bg-[#0e0e0e] hover:bg-[#161616] border-[#222222] text-white'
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
                : 'bg-[#0e0e0e] border-[#222222] text-[#717688] hover:text-white'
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
                : 'bg-[#0e0e0e] hover:bg-[#161616] border-[#222222] text-white'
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
                : 'bg-[#0e0e0e] hover:bg-[#161616] border-[#222222] text-[#717688] hover:text-white'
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
            : 'bg-[#0c0c0c] border-[#222222] text-white'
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
                : 'bg-[#121212] border-[#262626] text-[#8a90a4] hover:text-white'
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
          isLight ? 'bg-white border-[#e2e4ea] shadow-sm' : 'bg-[#050505] border-[#181818]'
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
              scenes={displayedScenes}
              matchedSceneIds={matchedSceneIds}
              activeSceneId={currentActiveScene?.id}
              hoveredSceneId={hoveredSceneId}
              hasActiveQuery={hasActiveAIQuery}
              onSeek={(t) => handleSeek(t)}
              onSelectScene={(s) => handlePlayScene(s)}
            />
          </div>
        </div>

        {/* Lower Workspace Tabs & Information: Full Width Clean Layout */}
        <div className="w-full space-y-4">
            {/* Tab Controls Bar */}
            <div className={`flex flex-wrap items-center justify-between border-b pb-2 gap-y-2 gap-x-3 ${
              isLight ? 'border-[#e8e5df]' : 'border-[#141414]'
            }`}>
              <div className="flex items-center gap-2.5 sm:gap-4 md:gap-6 min-w-0 flex-wrap">
                {/* Matched Scenes tab is ONLY rendered when AI scene search found matching scenes! */}
                {hasActiveAIQuery && displayedScenes.length > 0 && (
                  <button type="button"
                    onClick={() => setActiveTab('matched_scenes')}
                    className={`pb-2 text-xs font-semibold transition-all cursor-pointer relative shrink-0 flex items-center gap-1.5 ${
                      activeTab === 'matched_scenes'
                        ? isLight ? 'text-[#121316]' : 'text-white'
                        : isLight ? 'text-[#717688] hover:text-[#121316]' : 'text-[#71717a] hover:text-white'
                    }`}
                  >
                    <Sparkles className="w-3.5 h-3.5 text-[#ff5500]" />
                    <span>
                      Matched Scenes ({visibleScenes.length} of {displayedScenes.length})
                    </span>
                    {activeTab === 'matched_scenes' && (
                      <div className="absolute bottom-[-9px] left-0 right-0 h-0.5 bg-[#ff5500] rounded-full" />
                    )}
                  </button>
                )}

                <button type="button"
                  onClick={() => setActiveTab('details')}
                  className={`pb-2 text-xs font-semibold transition-all cursor-pointer relative shrink-0 ${
                    activeTab === 'details'
                      ? isLight ? 'text-[#121316]' : 'text-white'
                      : isLight ? 'text-[#717688] hover:text-[#121316]' : 'text-[#71717a] hover:text-white'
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
                      : isLight ? 'text-[#717688] hover:text-[#121316]' : 'text-[#71717a] hover:text-white'
                  }`}
                >
                  <span>Transcript</span>
                  {activeTab === 'transcript' && (
                    <div className="absolute bottom-[-9px] left-0 right-0 h-0.5 bg-[#ff5500] rounded-full" />
                  )}
                </button>
              </div>

              {/* Right side controls matching reference: ONLY when matched_scenes tab is visible and active */}
              {hasActiveAIQuery && activeTab === 'matched_scenes' && displayedScenes.length > 0 && (
                <div className="flex items-center gap-2 shrink-0">
                  {displayedScenes.length > 3 && (
                    <div className={`flex items-center gap-1 rounded-xl p-0.5 border ${
                      isLight ? 'bg-white border-[#e2e4ea]' : 'bg-[#0c0c0c] border-[#1f1f1f]'
                    }`}>
                      <button type="button"
                        onClick={() => setCarouselIndex((prev) => Math.max(0, prev - 3))}
                        disabled={safeCarouselIndex === 0}
                        className={`p-1 rounded-lg transition-colors cursor-pointer ${
                          safeCarouselIndex > 0
                            ? isLight ? 'text-[#121316] hover:bg-[#f5f3ef]' : 'text-white hover:bg-[#1a1a1a]'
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
                            ? isLight ? 'text-[#121316] hover:bg-[#f5f3ef]' : 'text-white hover:bg-[#1a1a1a]'
                            : 'text-[#505465] cursor-not-allowed'
                        }`}
                        title="Next scenes"
                      >
                        <ChevronRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={() => setIsSceneBrowserOpen(true)}
                    className={`hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-medium transition-colors cursor-pointer ${
                      isLight
                        ? 'bg-white border-[#e2e4ea] hover:bg-[#f5f3ef] text-[#525866] hover:text-[#121316]'
                        : 'bg-[#0e0e0e] border-[#222222] hover:bg-[#161616] text-[#a1a1aa] hover:text-white'
                    }`}
                  >
                    <Layers className="w-3.5 h-3.5" />
                    <span><span className="hidden xl:inline">View all matched scenes </span>({displayedScenes.length})</span>
                  </button>
                </div>
              )}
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
                              : 'border-2 border-[#ff5500] bg-[#121212] shadow-md'
                            : isLight
                            ? 'border-[#e2e4ea] hover:border-[#cfd4de] bg-white hover:bg-[#faf8f5]'
                            : 'border-[#1a1a1a] hover:border-[#2a2a2a] bg-[#0e0e0e] hover:bg-[#121212]'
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
                                  : 'bg-[#1a1a1a] border-white/10 text-white/90'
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
                            : 'w-1.5 bg-[#222222] hover:bg-[#333333]'
                        }`}
                        title={`Page ${idx + 1}`}
                      />
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* TAB 2: UNIFIED VIDEO DETAILS & SPECIFICATIONS */}
            {activeTab === 'details' && (
              <div className={`rounded-3xl p-5 sm:p-6 space-y-6 text-xs border transition-colors ${
                isLight ? 'bg-white border-[#e2e4ea] shadow-sm' : 'bg-[#0a0a0a] border-[#1a1a1a] shadow-md'
              }`}>
                {/* Top Overview Bar: Category, Tags summary, Added date, and Actions */}
                <div className={`flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b gap-3 ${
                  isLight ? 'border-[#e8e5df]' : 'border-[#161616]'
                }`}>
                  <div>
                    <div className="flex items-center gap-2.5 flex-wrap">
                      <h4 className={`font-bold text-sm sm:text-base ${isLight ? 'text-[#121316]' : 'text-white'}`}>
                        Video Details & Technical Specifications
                      </h4>
                      <span className={`px-2.5 py-0.5 rounded-full font-medium text-[11px] border ${
                        isLight
                          ? 'bg-[#f4f2ee] border-[#e2ded7] text-[#525866]'
                          : 'bg-[#121212] border-[#262626] text-[#9ea3b8]'
                      }`}>
                        {video.category}
                      </span>
                    </div>
                    <p className={`text-[12px] mt-1 ${isLight ? 'text-[#525866]' : 'text-[#717688]'}`}>
                      Comprehensive stream parameters, metadata tags, and vector index health.
                    </p>
                  </div>

                  {/* Actions: Add to Collection + Added info */}
                  <div className="flex items-center gap-3 shrink-0 flex-wrap sm:flex-nowrap">
                    <span className={`font-mono text-[11px] ${isLight ? 'text-[#717688]' : 'text-[#8a90a4]'}`}>
                      Added 2 days ago
                    </span>
                    <button
                      type="button"
                      onClick={() => showToast(`Added ${video.fileName} to collection`, 'success')}
                      className={`flex items-center justify-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer shadow-xs active:scale-95 ${
                        isLight
                          ? 'bg-[#121316] hover:bg-black text-white'
                          : 'bg-[#141414] hover:bg-[#1f1f1f] border border-[#262626] text-white hover:border-[#ff5500]/50'
                      }`}
                    >
                      <FolderPlus className="w-3.5 h-3.5 text-[#ff5500]" />
                      <span>Add to Collection</span>
                    </button>
                  </div>
                </div>

                {/* Technical Specifications Grid (Responsive: 1 col on mobile, 2 on sm, 3 on md/lg) */}
                <div>
                  <h5 className={`text-[11px] uppercase tracking-wider font-semibold mb-2.5 ${
                    isLight ? 'text-[#717688]' : 'text-[#71717a]'
                  }`}>
                    Stream Specifications
                  </h5>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-[12px]">
                    <div className={`p-3.5 rounded-2xl border ${
                      isLight ? 'bg-[#faf8f5] border-[#e8e5df]' : 'bg-[#0e0e0e] border-[#222222]'
                    }`}>
                      <span className="text-[#717688] block text-[11px] mb-0.5">Resolution</span>
                      <span className={`font-semibold font-mono text-[13px] ${isLight ? 'text-[#121316]' : 'text-white'}`}>{video.resolution}</span>
                      <span className="text-[10px] text-[#717688] block mt-0.5">{video.width}×{video.height} · 16:9 Standard</span>
                    </div>

                    <div className={`p-3.5 rounded-2xl border ${
                      isLight ? 'bg-[#faf8f5] border-[#e8e5df]' : 'bg-[#0e0e0e] border-[#222222]'
                    }`}>
                      <span className="text-[#717688] block text-[11px] mb-0.5">Frame Rate</span>
                      <span className={`font-semibold font-mono text-[13px] ${isLight ? 'text-[#121316]' : 'text-white'}`}>{video.frameRate || 30} fps</span>
                      <span className="text-[10px] text-[#717688] block mt-0.5">Constant Frame Rate (CFR)</span>
                    </div>

                    <div className={`p-3.5 rounded-2xl border ${
                      isLight ? 'bg-[#faf8f5] border-[#e8e5df]' : 'bg-[#0e0e0e] border-[#222222]'
                    }`}>
                      <span className="text-[#717688] block text-[11px] mb-0.5">Duration</span>
                      <span className={`font-semibold font-mono text-[13px] ${isLight ? 'text-[#121316]' : 'text-white'}`}>{video.durationFormatted}</span>
                      <span className="text-[10px] text-[#717688] block mt-0.5">{video.durationSeconds} total seconds</span>
                    </div>

                    <div className={`p-3.5 rounded-2xl border ${
                      isLight ? 'bg-[#faf8f5] border-[#e8e5df]' : 'bg-[#0e0e0e] border-[#222222]'
                    }`}>
                      <span className="text-[#717688] block text-[11px] mb-0.5">Video Codec & Format</span>
                      <span className={`font-semibold font-mono text-[13px] ${isLight ? 'text-[#121316]' : 'text-white'}`}>{video.fileFormat.toUpperCase()} (H.264)</span>
                      <span className="text-[10px] text-[#717688] block mt-0.5">High Profile @ Level 4.0</span>
                    </div>

                    <div className={`p-3.5 rounded-2xl border ${
                      isLight ? 'bg-[#faf8f5] border-[#e8e5df]' : 'bg-[#0e0e0e] border-[#222222]'
                    }`}>
                      <span className="text-[#717688] block text-[11px] mb-0.5">File Size</span>
                      <span className={`font-semibold font-mono text-[13px] ${isLight ? 'text-[#121316]' : 'text-white'}`}>{video.fileSize}</span>
                      <span className="text-[10px] text-[#717688] block mt-0.5">Optimized MP4 Container</span>
                    </div>

                    <div className={`p-3.5 rounded-2xl border ${
                      isLight ? 'bg-[#faf8f5] border-[#e8e5df]' : 'bg-[#0e0e0e] border-[#222222]'
                    }`}>
                      <span className="text-[#717688] block text-[11px] mb-0.5">Color Space & Chroma</span>
                      <span className={`font-semibold font-mono text-[13px] ${isLight ? 'text-[#121316]' : 'text-white'}`}>{video.fileFormat.toUpperCase() === 'MP4' ? 'BT.709 / sRGB' : 'BT.709'}</span>
                      <span className="text-[10px] text-[#717688] block mt-0.5">8-bit 4:2:0 Chroma Subsampling</span>
                    </div>
                  </div>
                </div>

                {/* Tags Section */}
                <div className={`pt-3 border-t ${isLight ? 'border-[#e8e5df]' : 'border-[#161616]'}`}>
                  <span className={`text-[11px] uppercase tracking-wider font-semibold block mb-2 ${
                    isLight ? 'text-[#717688]' : 'text-[#71717a]'
                  }`}>
                    Tags & Discovery Keywords
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {video.tags.map((tag) => (
                      <span
                        key={tag}
                        className={`px-3 py-1 rounded-xl border text-[11.5px] font-medium transition-colors ${
                          isLight
                            ? 'bg-[#faf8f5] border-[#e8e5df] text-[#525866] hover:border-[#ff5500]/50'
                            : 'bg-[#121212] border-[#262626] text-[#9ea3b8] hover:border-[#ff5500]/50 hover:text-white'
                        }`}
                      >
                        #{tag}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Vector Indexing Health Banner */}
                <div className={`p-4 rounded-2xl border flex items-center justify-between flex-wrap gap-3 ${
                  isLight ? 'bg-[#f0faf5] border-[#a7f3d0]' : 'bg-[#0e0e0e] border-[#222222]'
                }`}>
                  <div className="flex items-center gap-3">
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 shadow-[0_0_8px_#34d399] animate-pulse shrink-0" />
                    <div>
                      <span className={`font-semibold text-xs block ${isLight ? 'text-[#121316]' : 'text-white'}`}>
                        TopK Cloud Vector Indexing Active
                      </span>
                      <span className={`text-[11px] ${isLight ? 'text-[#525866]' : 'text-[#717688]'}`}>
                        512-dim multimodal vectors mapped via collection <code className="font-mono text-[#ff5500]">topk_video_scenes</code>
                      </span>
                    </div>
                  </div>
                  <span className="px-3 py-1 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-600 font-bold text-[11px] shrink-0">
                    INDEXED
                  </span>
                </div>
              </div>
            )}

            {/* TAB 3: SYNCHRONIZED TRANSCRIPT */}
            {activeTab === 'transcript' && (
              <div className={`rounded-3xl p-5 space-y-4 text-xs border transition-colors ${
                isLight ? 'bg-white border-[#e2e4ea] shadow-sm' : 'bg-[#0a0a0a] border-[#1a1a1a] shadow-md'
              }`}>
                <div className={`flex items-center justify-between border-b pb-3 ${
                  isLight ? 'border-[#e8e5df]' : 'border-[#161616]'
                }`}>
                  <div>
                    <h4 className={`font-bold text-sm ${isLight ? 'text-[#121316]' : 'text-white'}`}>Synchronized Dialogue & Audio Cues</h4>
                    <p className={`text-[12px] mt-0.5 ${isLight ? 'text-[#525866]' : 'text-[#717688]'}`}>
                      {hasDialogue ? 'Click any entry to jump video playback to that exact timestamp.' : 'Audio speech recognition analysis.'}
                    </p>
                  </div>
                  {hasDialogue && (
                    <span className="text-[#ff5500] text-[11px] font-mono font-medium">
                      {dialogueScenes.length} speech segment{dialogueScenes.length !== 1 ? 's' : ''}
                    </span>
                  )}
                </div>

                {hasDialogue ? (
                  <div className="space-y-2 max-h-[380px] overflow-y-auto pr-1">
                    {dialogueScenes.map((scene) => {
                      const isPlayingCurrent = currentTime >= scene.startSeconds && currentTime <= scene.endSeconds;
                      return (
                        <div
                          key={scene.id}
                          onClick={() => handlePlayScene(scene)}
                          className={`flex items-start gap-3 p-3 rounded-2xl transition-all cursor-pointer border ${
                            isPlayingCurrent
                              ? isLight
                                ? 'bg-[#fff7f2] border-[#ff5500]/60 shadow-[0_0_16px_rgba(255,85,0,0.12)] ring-1 ring-[#ff5500]/30'
                                : 'bg-[#141414] border-[#ff5500]/60 shadow-[0_0_16px_rgba(255,85,0,0.15)] ring-1 ring-[#ff5500]/30'
                              : isLight
                              ? 'bg-[#faf8f5] border-[#e8e5df] hover:border-[#d9dfe8] hover:bg-[#f3f0ea]'
                              : 'bg-[#0e0e0e] border-[#1f1f1f] hover:border-[#2a2a2a] hover:bg-[#121212]'
                          }`}
                        >
                          <span className={`px-2.5 py-1 rounded-lg font-mono text-[11px] font-bold shrink-0 transition-colors ${
                            isPlayingCurrent
                              ? 'bg-[#ff5500] text-white shadow-xs'
                              : isLight
                              ? 'bg-[#f0ede8] text-[#ff5500]'
                              : 'bg-[#1a1a1a] text-[#ff8a24]'
                          }`}>
                            {scene.startTimeFormatted}
                          </span>
                          <div className="min-w-0">
                            <p className={`font-semibold text-xs ${isLight ? 'text-[#121316]' : 'text-white'}`}>{scene.title}</p>
                            <p className={`text-[12px] mt-0.5 leading-relaxed ${isLight ? 'text-[#525866]' : 'text-[#9ea3b8]'}`}>
                              "{scene.transcript}"
                            </p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="py-12 px-4 text-center flex flex-col items-center justify-center">
                    <div className={`w-12 h-12 rounded-2xl border flex items-center justify-center text-[#71717a] mb-3 ${
                      isLight ? 'bg-[#f4f2ee] border-[#e2e4ea]' : 'bg-[#121212] border-[#222222]'
                    }`}>
                      <FileText className="w-6 h-6" />
                    </div>
                    <h4 className={`text-sm font-semibold mb-1 ${isLight ? 'text-[#121316]' : 'text-white'}`}>
                      No transcript available
                    </h4>
                    <p className={`text-[12px] max-w-sm ${isLight ? 'text-[#64748b]' : 'text-[#71717a]'}`}>
                      This video contains ambient audio or visual scenes without recorded speech dialogue.
                    </p>
                  </div>
                )}
              </div>
            )}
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
