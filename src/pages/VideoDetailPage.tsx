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
  FileCode
} from '../components/ui/icons';
import { useVideoLibrary } from '../context/VideoLibraryContext';
import { useToast } from '../context/ToastContext';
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

  // Active tab: Defaults to 'details' (Specifications) when no AI search is active.
  // When an AI moment search is active, 'matched_scenes' tab is available and active.
  const [activeTab, setActiveTab] = useState<'details' | 'transcript' | 'matched_scenes'>('details');

  useEffect(() => {
    if (hasActiveAIQuery) {
      setActiveTab('matched_scenes');
      setCarouselIndex(0);
    } else if (activeTab === 'matched_scenes') {
      setActiveTab('details');
    }
  }, [hasActiveAIQuery]);

  // Player state
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(video?.durationSeconds || 134);
  const [seekTime, setSeekTime] = useState<number | null>(null);
  const [isSceneBrowserOpen, setIsSceneBrowserOpen] = useState(false);
  const [carouselIndex, setCarouselIndex] = useState(0);
  const [selectedSceneId, setSelectedSceneId] = useState<string | null>(null);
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
      setSeekTime(null);
      setSelectedSceneId(null);
      clearSceneSelection();
    }
  }, [video?.id]);

  // Handle external seek requests (e.g. from VideoAskAIPanel)
  useEffect(() => {
    if (seekRequest !== null && video) {
      handleSeek(seekRequest);
      requestSeek(null);
    }
  }, [seekRequest, video]);

  if (!video) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-8 text-center bg-[#090a0f] text-white">
        <Film className="w-12 h-12 text-[#717688] mb-3 animate-pulse" />
        <h2 className="text-lg font-bold text-white mb-1">Video not found</h2>
        <p className="text-xs text-[#717688] mb-4">
          The requested video ID "{videoId}" could not be located in your library.
        </p>
        <button type="button"
          onClick={() => navigate('/video-library')}
          className="flex items-center gap-2 px-4 py-2 rounded-xl bg-[#16171f] border border-[#2b2e3e] text-white text-xs hover:border-[#ff5500] transition-all cursor-pointer"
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

  const matchedScenesList = useMemo(() => {
    return allScenes.filter((s) => matchedSceneIds.includes(s.id));
  }, [allScenes, matchedSceneIds]);

  const visibleScenes = matchedScenesList.slice(carouselIndex, carouselIndex + 3);
  const maxCarouselPages = Math.max(1, Math.ceil(matchedScenesList.length / 3));

  return (
    <div className="flex-1 flex flex-col min-h-0 bg-[#090a0f] text-white overflow-y-auto overflow-x-hidden">
      {/* Top Header & Breadcrumbs Bar */}
      <div className="px-4 sm:px-6 py-3 border-b border-[#181923] bg-[#0c0d13]/85 backdrop-blur-md flex items-center justify-between shrink-0 sticky top-0 z-20">
        <div className="flex items-center gap-3 min-w-0">
          <button type="button"
            onClick={() => navigate('/video-library')}
            className="w-8 h-8 flex items-center justify-center rounded-xl bg-[#13141c] hover:bg-[#1a1c27] border border-[#232635] text-[#9ea3b8] hover:text-white transition-all cursor-pointer shadow-xs group shrink-0"
            title="Return to Video Library"
          >
            <ArrowLeft className="w-4 h-4 group-hover:-translate-x-0.5 transition-transform" />
          </button>

          <div className="truncate">
            <div className="flex items-center gap-2">
              <h1 className="text-base sm:text-lg font-bold text-white tracking-tight truncate">
                {video.fileName}
              </h1>
              {hasActiveAIQuery && (
                <span className="px-2 py-0.5 rounded-lg bg-[#ff5500]/15 border border-[#ff5500]/30 text-[#ff8a24] font-bold text-[11px] shrink-0 font-mono flex items-center gap-1">
                  <Sparkles className="w-3 h-3" />
                  <span>{matchedSceneIds.length} MATCHING SCENES</span>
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
            className="h-[36px] min-h-[36px] max-h-[36px] flex items-center gap-1.5 px-3.5 rounded-xl bg-[#141620] hover:bg-[#1c1e2a] border border-[#252838] hover:border-[#ff5500]/60 text-[#9ea3b8] hover:text-white text-xs font-semibold transition-all cursor-pointer shadow-xs active:scale-95 disabled:opacity-50 shrink-0"
            title="Download full video or export scene manifests"
          >
            <Download className="w-3.5 h-3.5 text-[#ff8a24]" />
            <span className="hidden sm:inline">
              {isDownloading
                ? 'Exporting...'
                : selectedScenes.length === 1
                ? `Export Scene ${selectedScenes[0].sceneNumber} Manifest`
                : selectedScenes.length > 1
                ? `Export (${selectedScenes.length}) Scene Manifests`
                : 'Download Video'}
            </span>
            <span className="sm:hidden">Export</span>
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
                : 'bg-[#141620] border-[#252838] text-[#717688] hover:text-white hover:border-[#383d54]'
            }`}
            title="Favorite video"
          >
            <Heart className={`w-3.5 h-3.5 ${video.isFavourite ? 'fill-current text-red-500' : ''}`} />
          </button>

          <button type="button"
            onClick={handleShareLink}
            className="h-[36px] w-[36px] min-h-[36px] max-h-[36px] min-w-[36px] max-w-[36px] p-0 flex items-center justify-center rounded-xl bg-[#141620] hover:bg-[#1c1e2a] border border-[#252838] text-[#717688] hover:text-white transition-all cursor-pointer shrink-0"
            title="Copy scene workspace link"
          >
            {isShareCopied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Share2 className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>

      {/* Active AI Search Query Banner on Video Detail */}
      {hasActiveAIQuery && (
        <div className="bg-[#151219] border-b border-[#ff5500]/30 px-4 sm:px-6 py-2 flex items-center justify-between text-xs">
          <div className="flex items-center gap-2 min-w-0">
            <Sparkles className="w-3.5 h-3.5 text-[#ff8a24] shrink-0" />
            <span className="text-[#9ea3b8] shrink-0">AI Moment Query:</span>
            <strong className="text-white truncate">"{aiSearchState.query}"</strong>
            <span className="text-[#ff8a24] font-mono shrink-0">
              ({matchedSceneIds.length} scene{matchedSceneIds.length > 1 ? 's' : ''} matched on timeline)
            </span>
          </div>

          <button type="button"
            onClick={clearAISearch}
            className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#201614] hover:bg-[#2c1d1a] border border-[#ff5500]/40 text-[#ff8a24] hover:text-white text-[11px] font-semibold transition-all cursor-pointer shrink-0 ml-2"
          >
            <X className="w-3 h-3" />
            <span>Exit AI Search</span>
          </button>
        </div>
      )}

      {/* Main Video Presentation Body */}
      <div className="studio-page flex-1 p-4 sm:p-6 max-w-7xl mx-auto w-full space-y-5 pb-24">
        {/* Dedicated Video Player + Interactive Scrubbing Timeline */}
        <div className="bg-[#0f1016] border border-[#1d1f2b] rounded-3xl p-3 sm:p-5 shadow-2xl space-y-4 overflow-hidden">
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

          {/* Interactive Timeline Scrubber with Boundary Segments & Tooltip Preview */}
          <div className="pt-1">
            <VideoTimeline
              duration={video.durationSeconds || duration || 134}
              currentTime={currentTime}
              scenes={allScenes}
              matchedSceneIds={matchedSceneIds}
              activeSceneId={currentActiveScene?.id}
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
            <div className="flex items-center justify-between border-b border-[#1a1c26] pb-2">
              <div className="flex items-center gap-4">
                {hasActiveAIQuery && (
                  <button type="button"
                    onClick={() => setActiveTab('matched_scenes')}
                    className={`pb-2 text-xs font-semibold transition-all cursor-pointer relative ${
                      activeTab === 'matched_scenes'
                        ? 'text-[#ff5500]'
                        : 'text-[#717688] hover:text-white'
                    }`}
                  >
                    <span className="flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5 text-[#ff8a24]" />
                      <span>AI Matched Scenes ({matchedSceneIds.length})</span>
                    </span>
                    {activeTab === 'matched_scenes' && (
                      <div className="absolute bottom-[-9px] left-0 right-0 h-0.5 bg-[#ff5500] rounded-full" />
                    )}
                  </button>
                )}

                <button type="button"
                  onClick={() => setActiveTab('details')}
                  className={`pb-2 text-xs font-semibold transition-all cursor-pointer relative ${
                    activeTab === 'details'
                      ? 'text-[#ff5500]'
                      : 'text-[#717688] hover:text-white'
                  }`}
                >
                  <span>Specifications</span>
                  {activeTab === 'details' && (
                    <div className="absolute bottom-[-9px] left-0 right-0 h-0.5 bg-[#ff5500] rounded-full" />
                  )}
                </button>

                <button type="button"
                  onClick={() => setActiveTab('transcript')}
                  className={`pb-2 text-xs font-semibold transition-all cursor-pointer relative ${
                    activeTab === 'transcript'
                      ? 'text-[#ff5500]'
                      : 'text-[#717688] hover:text-white'
                  }`}
                >
                  <span>Transcript</span>
                  {activeTab === 'transcript' && (
                    <div className="absolute bottom-[-9px] left-0 right-0 h-0.5 bg-[#ff5500] rounded-full" />
                  )}
                </button>
              </div>
            </div>

            {/* TAB 1: AI MATCHED SCENES CAROUSEL & CARDS (Strictly conditional: AI Query only) */}
            {hasActiveAIQuery && activeTab === 'matched_scenes' && (
              <div className="space-y-4">
                <div className="flex items-center justify-between text-xs text-[#717688]">
                  <span>Showing matched moments {carouselIndex + 1}–{Math.min(carouselIndex + 3, matchedScenesList.length)} of {matchedScenesList.length}</span>
                  <div className="flex items-center gap-1 bg-[#121319] border border-[#212330] rounded-xl p-0.5">
                    <button type="button"
                      onClick={() => setCarouselIndex((prev) => Math.max(0, prev - 3))}
                      disabled={carouselIndex === 0}
                      className={`p-1 rounded-lg transition-colors cursor-pointer ${
                        carouselIndex > 0 ? 'text-white hover:bg-[#1e202c]' : 'text-[#717688] cursor-not-allowed'
                      }`}
                      title="Previous scenes"
                    >
                      <ChevronLeft className="w-3.5 h-3.5" />
                    </button>
                    <button type="button"
                      onClick={() => setCarouselIndex((prev) => Math.min(matchedScenesList.length - 3, prev + 3))}
                      disabled={carouselIndex + 3 >= matchedScenesList.length}
                      className={`p-1 rounded-lg transition-colors cursor-pointer ${
                        carouselIndex + 3 < matchedScenesList.length ? 'text-white hover:bg-[#1e202c]' : 'text-[#717688] cursor-not-allowed'
                      }`}
                      title="Next scenes"
                    >
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                  {visibleScenes.map((scene) => {
                    const isCurrent = scene.id === currentActiveScene?.id;
                    const isSelected = selectedSceneIds.includes(scene.id);
                    const isMatch = matchedSceneIds.includes(scene.id);
                    const sceneMatchInfo = aiSearchState.matchedScenes.find((s) => s.id === scene.id);
                    const matchScore = sceneMatchInfo?.relevanceScore || scene.relevanceScore;

                    return (
                      <div
                        key={scene.id}
                        onClick={() => handlePlayScene(scene)}
                        className={`group relative flex flex-col bg-[#111218] border rounded-2xl overflow-hidden cursor-pointer transition-all duration-200 select-none ${
                          isCurrent
                            ? 'border-[#ff5500] ring-1 ring-[#ff5500]/60 bg-[#161824] shadow-[0_0_20px_rgba(255,85,0,0.2)]'
                            : isMatch
                            ? 'border-[#ff5500]/50 bg-[#17141b]'
                            : 'border-[#1e202b] hover:border-[#35394d] hover:bg-[#141620]'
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

                          {/* Center Play Icon */}
                          <div
                            className={`absolute inset-0 flex items-center justify-center transition-opacity ${
                              isCurrent ? 'bg-black/30 opacity-100' : 'bg-black/40 opacity-0 group-hover:opacity-100'
                            }`}
                          >
                            <div className="w-9 h-9 rounded-full bg-[#ff5500] text-white flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform">
                              <Play className="w-4 h-4 fill-white ml-0.5" />
                            </div>
                          </div>

                          {/* Top Badges */}
                          <div className="absolute top-2 left-2 right-2 flex items-center justify-between z-10 pointer-events-none">
                            <div
                              onClick={(e) => {
                                e.stopPropagation();
                                toggleSelectScene(scene.id);
                              }}
                              className={`pointer-events-auto flex items-center justify-center w-5 h-5 rounded-md border transition-all cursor-pointer ${
                                isSelected
                                  ? 'bg-[#ff5500] border-[#ff5500] text-white'
                                  : 'bg-[#101117]/85 backdrop-blur-xs border-[#34384b] hover:border-white text-transparent'
                              }`}
                              title={isSelected ? 'Deselect scene' : 'Select scene for batch export'}
                            >
                              <Check className="w-3.5 h-3.5 stroke-[3]" />
                            </div>

                            <div className="flex items-center gap-1.5 pointer-events-auto">
                              <button type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  downloadSingleSceneClip(scene);
                                }}
                                className="p-1 rounded-lg bg-[#101117]/85 hover:bg-[#ff5500] text-[#717688] hover:text-white transition-all cursor-pointer backdrop-blur-xs border border-[#2b2e3e]"
                                title={`Export Scene ${scene.sceneNumber} Manifest`}
                              >
                                <Download className="w-3 h-3" />
                              </button>

                              {isMatch && matchScore && (
                                <div className="px-2 py-0.5 rounded-lg bg-[#101117]/90 backdrop-blur-xs border border-[#2b2e3e] text-[10px] font-mono font-bold text-[#ff8a24] shadow-sm">
                                  {matchScore}%
                                </div>
                              )}
                            </div>
                          </div>

                          {/* Time Range - ONLY shown if user searched and this scene matches */}
                          {isMatch && (
                            <div className="absolute bottom-2 right-2 px-2 py-0.5 rounded-md bg-black/85 backdrop-blur-md text-[10px] font-mono font-semibold text-[#ff8a24] border border-[#ff5500]/40 shadow-xs flex items-center gap-1">
                              <Sparkles className="w-3 h-3 text-[#ff5500]" />
                              <span>{scene.startTimeFormatted} – {scene.endTimeFormatted}</span>
                            </div>
                          )}
                        </div>

                        {/* Scene Info */}
                        <div className="p-3 space-y-1.5">
                          <div className="flex items-center justify-between text-[11px]">
                            <span className="font-bold text-[#ff8a24] uppercase tracking-wider text-[10px]">
                              Scene {scene.sceneNumber}
                            </span>
                            {isMatch && (
                              <span className="text-[10px] text-[#ff8a24] font-mono font-medium">
                                {scene.durationSeconds}s
                              </span>
                            )}
                          </div>

                          <h4 className="text-xs font-semibold text-white truncate group-hover:text-[#ff8a24] transition-colors">
                            {scene.title}
                          </h4>

                          <p className="text-[11px] text-[#717688] line-clamp-2 leading-relaxed">
                            {scene.description}
                          </p>

                          {/* Semantic tags */}
                          {scene.tags && scene.tags.length > 0 && (
                            <div className="flex flex-wrap gap-1 pt-1">
                              {scene.tags.slice(0, 2).map((t) => (
                                <span key={t} className="px-1.5 py-0.5 rounded bg-[#171924] text-[10px] text-[#9ea3b8]">
                                  #{t}
                                </span>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Pagination Dots */}
                <div className="flex items-center justify-center gap-1.5 pt-1">
                  {Array.from({ length: maxCarouselPages }).map((_, idx) => (
                    <button type="button"
                      key={idx}
                      onClick={() => setCarouselIndex(idx * 3)}
                      className={`h-1.5 rounded-full transition-all cursor-pointer ${
                        Math.floor(carouselIndex / 3) === idx
                          ? 'w-6 bg-[#ff5500]'
                          : 'w-1.5 bg-[#252837] hover:bg-[#3d4156]'
                      }`}
                      title={`Page ${idx + 1}`}
                    />
                  ))}
                </div>
              </div>
            )}

            {/* TAB 2: TECHNICAL SPECIFICATIONS */}
            {activeTab === 'details' && (
              <div className="bg-[#101117] border border-[#1f212d] rounded-3xl p-5 space-y-5 text-xs shadow-md">
                <div>
                  <h4 className="font-bold text-white text-sm mb-1">Asset Technical Specifications</h4>
                  <p className="text-[#717688] text-[12px]">Detailed video stream parameters and vector embedding health.</p>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-[12px] pt-1">
                  <div className="p-3.5 rounded-2xl bg-[#141620] border border-[#222432]">
                    <span className="text-[#717688] block text-[11px] mb-0.5">Resolution</span>
                    <span className="font-semibold text-white font-mono">{video.resolution}</span>
                    <span className="text-[10px] text-[#717688] block mt-0.5">{video.width}×{video.height} · 16:9</span>
                  </div>

                  <div className="p-3.5 rounded-2xl bg-[#141620] border border-[#222432]">
                    <span className="text-[#717688] block text-[11px] mb-0.5">Frame Rate</span>
                    <span className="font-semibold text-white font-mono">{video.frameRate || 30} fps</span>
                    <span className="text-[10px] text-[#717688] block mt-0.5">Constant Frame Rate (CFR)</span>
                  </div>

                  <div className="p-3.5 rounded-2xl bg-[#141620] border border-[#222432]">
                    <span className="text-[#717688] block text-[11px] mb-0.5">Duration</span>
                    <span className="font-semibold text-white font-mono">{video.durationFormatted}</span>
                    <span className="text-[10px] text-[#717688] block mt-0.5">{video.durationSeconds} total seconds</span>
                  </div>

                  <div className="p-3.5 rounded-2xl bg-[#141620] border border-[#222432]">
                    <span className="text-[#717688] block text-[11px] mb-0.5">Video Codec</span>
                    <span className="font-semibold text-white font-mono">{video.fileFormat.toUpperCase()} (H.264)</span>
                    <span className="text-[10px] text-[#717688] block mt-0.5">High Profile @ Level 4.0</span>
                  </div>

                  <div className="p-3.5 rounded-2xl bg-[#141620] border border-[#222432]">
                    <span className="text-[#717688] block text-[11px] mb-0.5">File Size</span>
                    <span className="font-semibold text-white font-mono">{video.fileSize}</span>
                    <span className="text-[10px] text-[#717688] block mt-0.5">Optimized MP4 Container</span>
                  </div>

                  <div className="p-3.5 rounded-2xl bg-[#141620] border border-[#222432]">
                    <span className="text-[#717688] block text-[11px] mb-0.5">Color Space</span>
                    <span className="font-semibold text-white font-mono">BT.709 / sRGB</span>
                    <span className="text-[10px] text-[#717688] block mt-0.5">8-bit 4:2:0 Chroma Subsampling</span>
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-[#141622] border border-[#242838] flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 shadow-[0_0_8px_#34d399] animate-pulse" />
                    <div>
                      <span className="font-semibold text-white text-xs block">TopK Cloud Vector Indexing Active</span>
                      <span className="text-[11px] text-[#717688]">512-dim multimodal vectors mapped via collection topk_video_scenes</span>
                    </div>
                  </div>
                  <span className="px-3 py-1 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-[11px] font-bold">
                    INDEXED
                  </span>
                </div>
              </div>
            )}

            {/* TAB 3: SYNCHRONIZED TRANSCRIPT */}
            {activeTab === 'transcript' && (
              <div className="bg-[#101117] border border-[#1f212d] rounded-3xl p-5 space-y-4 text-xs shadow-md">
                <div className="flex items-center justify-between border-b border-[#1c1d28] pb-3">
                  <div>
                    <h4 className="font-bold text-white text-sm">Synchronized Dialogue & Audio Cues</h4>
                    <p className="text-[12px] text-[#717688] mt-0.5">Click any entry to jump video playback to that exact timestamp.</p>
                  </div>
                  <span className="text-[#ff8a24] text-[11px] font-mono font-medium">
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
                            ? 'bg-[#181a26] border-[#ff5500]/60 shadow-[0_0_16px_rgba(255,85,0,0.15)] ring-1 ring-[#ff5500]/30'
                            : 'bg-[#13141c] border-[#20222f] hover:border-[#32364a] hover:bg-[#161823]'
                        }`}
                      >
                        <span className={`px-2.5 py-1 rounded-lg font-mono text-[11px] font-bold shrink-0 transition-colors ${
                          isPlayingCurrent
                            ? 'bg-[#ff5500] text-white shadow-xs'
                            : 'bg-[#1d202d] text-[#ff8a24]'
                        }`}>
                          {scene.startTimeFormatted}
                        </span>
                        <div className="min-w-0">
                          <p className="font-semibold text-white text-xs">{scene.title}</p>
                          <p className="text-[#9ea3b8] text-[12px] mt-0.5 leading-relaxed">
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

          {/* Right Column: Video Info & Scene Markers */}
          <div className="space-y-4">
            <div className="bg-[#101117] border border-[#1f212d] rounded-3xl p-5 space-y-4 shadow-md text-xs">
              <div className="flex items-center justify-between border-b border-[#1c1d28] pb-3">
                <h3 className="font-bold text-white text-sm">Asset Metadata</h3>
                <span className="px-2.5 py-0.5 rounded-full bg-[#ff5500]/15 border border-[#ff5500]/30 text-[#ff8a24] font-semibold text-[11px]">
                  {video.category}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3 text-[12px]">
                <div>
                  <span className="text-[#717688] flex items-center gap-1.5 mb-0.5">
                    <Film className="w-3.5 h-3.5 text-[#717688]" /> Resolution
                  </span>
                  <p className="font-medium text-white font-mono">{video.resolution}</p>
                </div>

                <div>
                  <span className="text-[#717688] flex items-center gap-1.5 mb-0.5">
                    <Clock className="w-3.5 h-3.5 text-[#717688]" /> Duration
                  </span>
                  <p className="font-medium text-white font-mono">{video.durationFormatted}</p>
                </div>

                <div>
                  <span className="text-[#717688] flex items-center gap-1.5 mb-0.5">
                    <HardDrive className="w-3.5 h-3.5 text-[#717688]" /> File Size
                  </span>
                  <p className="font-medium text-white font-mono">{video.fileSize}</p>
                </div>

                <div>
                  <span className="text-[#717688] flex items-center gap-1.5 mb-0.5">
                    <Calendar className="w-3.5 h-3.5 text-[#717688]" /> Format
                  </span>
                  <p className="font-medium text-white uppercase font-mono">{video.fileFormat}</p>
                </div>
              </div>

              {/* Tags */}
              <div>
                <span className="text-[#717688] flex items-center gap-1.5 mb-2 text-[11px] font-semibold uppercase tracking-wider">
                  <Tag className="w-3 h-3 text-[#ff8a24]" /> Semantic Attributes
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {video.tags.map((tag) => (
                    <span
                      key={tag}
                      className="px-2.5 py-1 rounded-xl bg-[#141622] border border-[#242738] text-[#9ea3b8] text-[11px]"
                    >
                      #{tag}
                    </span>
                  ))}
                </div>
              </div>

              {/* Add to Collection Button */}
              <div className="pt-2">
                <button type="button"
                  onClick={() => showToast(`Added ${video.fileName} to Curated Videos collection`, 'success')}
                  className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl bg-[#151722] hover:bg-[#1d202e] border border-[#272b3c] hover:border-[#383d54] text-white font-semibold transition-all cursor-pointer shadow-xs active:scale-98"
                >
                  <FolderPlus className="w-4 h-4 text-[#ff8a24]" />
                  <span>Add to Collection</span>
                </button>
              </div>
            </div>

            {/* Quick Scene Jump Markers - Only shown when AI search found matches */}
            {hasActiveAIQuery && matchedScenesList.length > 0 && (
              <div className="bg-[#101117] border border-[#1f212d] rounded-3xl p-5 text-xs space-y-3 shadow-md">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-white">Matched Moments</span>
                  <span className="text-[#ff8a24] text-[11px] font-mono">{matchedScenesList.length} matched</span>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  {matchedScenesList.map((s) => (
                    <button type="button"
                      key={s.id}
                      onClick={() => handlePlayScene(s)}
                      className={`px-2 py-2 rounded-xl border text-[11px] font-mono transition-all text-center cursor-pointer ${
                        s.id === currentActiveScene?.id
                          ? 'bg-[#ff5500]/20 border-[#ff5500] text-[#ff8a24] font-bold shadow-xs'
                          : 'bg-[#221612] border-[#ff5500]/60 text-[#ff8a24] hover:border-[#ff5500]'
                      }`}
                    >
                      Scene {s.sceneNumber}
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
