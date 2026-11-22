import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import {
  VideoAsset,
  VideoScene,
  VideoSearchFilters,
  VideoQueryAttributes,
  VideoSearchResult
} from '../types/video';
import { AIMessage } from '../types';
import { videoSearchProvider } from '../features/video-search/videoSearchEngine';
import { SEED_VIDEOS } from '../data/seedVideos';
import { SEED_VIDEO_SCENES } from '../data/seedVideoScenes';

interface VideoLibraryContextType {
  allVideos: VideoAsset[];
  displayVideos: VideoAsset[];
  isLoading: boolean;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  sortBy: 'relevance' | 'newest' | 'oldest' | 'duration' | 'resolution';
  setSortBy: (sort: 'relevance' | 'newest' | 'oldest' | 'duration' | 'resolution') => void;
  viewMode: 'grid' | 'list';
  setViewMode: (mode: 'grid' | 'list') => void;
  activeFilters: VideoSearchFilters;
  setFilter: (key: keyof VideoSearchFilters, value: any) => void;
  resetAllFilters: () => void;
  matchCount: number;
  totalScenesMatched: number;
  totalIndexed: number;
  queryTimeMs: number;
  queryExplanation: string;

  // Video Selection
  selectedVideoIds: string[];
  toggleSelectVideo: (id: string) => void;
  selectAllVisibleVideos: () => void;
  clearVideoSelection: () => void;
  downloadSelectedVideosZip: () => Promise<void>;
  copySelectedVideoLinks: () => Promise<void>;

  // Scene Selection (Video Detail)
  selectedSceneIds: string[];
  toggleSelectScene: (id: string) => void;
  selectAllScenes: (sceneIds: string[]) => void;
  clearSceneSelection: () => void;
  exportSelectedScenesCSV: (scenes: VideoScene[], video: VideoAsset) => void;
  exportSelectedScenesJSON: (scenes: VideoScene[], video: VideoAsset) => void;

  // Actions
  toggleFavoriteVideo: (id: string) => Promise<void>;
  executeVideoSearch: (queryText: string, isAI?: boolean) => Promise<void>;
  applyRefinement: (refinementText: string) => Promise<void>;

  // AI Assistant Panel
  isAiPanelOpen: boolean;
  setIsAiPanelOpen: (open: boolean) => void;
  aiMessages: AIMessage[];
  currentInterpretedAttributes: VideoQueryAttributes | null;
  currentRefinements: string[];
  clearAiConversation: () => void;
  refreshVideos: () => Promise<void>;
}

const initialFilters: VideoSearchFilters = {
  category: null,
  duration: null,
  resolution: null,
  addedDate: 'any_time',
  shotType: null,
  tags: []
};

const VideoLibraryContext = createContext<VideoLibraryContextType | undefined>(undefined);

export const VideoLibraryProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [allVideos, setAllVideos] = useState<VideoAsset[]>(SEED_VIDEOS);
  const [displayVideos, setDisplayVideos] = useState<VideoAsset[]>(SEED_VIDEOS);
  const [isLoading, setIsLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<'relevance' | 'newest' | 'oldest' | 'duration' | 'resolution'>('relevance');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [activeFilters, setActiveFilters] = useState<VideoSearchFilters>(initialFilters);

  const [matchCount, setMatchCount] = useState(SEED_VIDEOS.length);
  const [totalScenesMatched, setTotalScenesMatched] = useState(64);
  const [totalIndexed, setTotalIndexed] = useState(SEED_VIDEOS.length);
  const [queryTimeMs, setQueryTimeMs] = useState(24);
  const [queryExplanation, setQueryExplanation] = useState('9 videos in library. Ready for scene-level search.');

  const [selectedVideoIds, setSelectedVideoIds] = useState<string[]>([]);
  const [selectedSceneIds, setSelectedSceneIds] = useState<string[]>([]);

  // AI Assistant
  const [isAiPanelOpen, setIsAiPanelOpen] = useState(true);
  const [aiMessages, setAiMessages] = useState<AIMessage[]>([]);
  const [currentInterpretedAttributes, setCurrentInterpretedAttributes] = useState<VideoQueryAttributes | null>(null);
  const [currentRefinements, setCurrentRefinements] = useState<string[]>([
    'Only wide shots',
    'Show scenes with the car exterior',
    'Shorter clips (< 1 min)',
    'Show aerial or drone views'
  ]);

  // Execute Search
  const executeSearch = useCallback(
    async (rawText: string, isAI: boolean = false, overrideFilters?: Partial<VideoSearchFilters>) => {
      setIsLoading(true);
      try {
        const filtersToUse = { ...activeFilters, ...(overrideFilters || {}) };
        const result: VideoSearchResult = await videoSearchProvider.search({
          rawText,
          isAI,
          filters: filtersToUse,
          sortBy
        });

        setDisplayVideos(result.videos);
        setMatchCount(result.totalMatches);
        setTotalScenesMatched(result.totalScenesMatched);
        setTotalIndexed(result.totalIndexed);
        setQueryTimeMs(result.searchTimeMs);
        setQueryExplanation(result.queryExplanation);
        setCurrentInterpretedAttributes(result.interpretedAttributes);

        if (result.suggestedRefinements) {
          setCurrentRefinements(result.suggestedRefinements);
        }

        if (isAI && rawText.trim()) {
          // Add AI messages
          const userMsg: AIMessage = {
            id: `msg-user-${Date.now()}`,
            sender: 'user',
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            text: rawText
          };

          const aiMsg: AIMessage = {
            id: `msg-ai-${Date.now() + 1}`,
            sender: 'assistant',
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            text: result.queryExplanation,
            resultCount: result.totalMatches,
            totalIndexed: result.totalIndexed
          };

          setAiMessages((prev) => [...prev, userMsg, aiMsg]);
        }
      } catch (err) {
        console.error('Failed video search:', err);
      } finally {
        setIsLoading(false);
      }
    },
    [activeFilters, sortBy]
  );

  const executeVideoSearch = useCallback(
    async (queryText: string, isAI: boolean = false) => {
      setSearchQuery(queryText);
      await executeSearch(queryText, isAI);
    },
    [executeSearch]
  );

  const applyRefinement = useCallback(
    async (refinementText: string) => {
      let combinedQuery = searchQuery;
      const lower = refinementText.toLowerCase();

      const newFilters: Partial<VideoSearchFilters> = {};
      if (lower.includes('wide')) newFilters.shotType = 'wide';
      if (lower.includes('< 1 min') || lower.includes('shorter')) newFilters.duration = 'short';

      combinedQuery = combinedQuery ? `${combinedQuery}, ${refinementText}` : refinementText;
      setSearchQuery(combinedQuery);
      await executeSearch(combinedQuery, true, newFilters);
    },
    [searchQuery, executeSearch]
  );

  const refreshVideos = useCallback(async () => {
    await executeSearch('', false);
  }, [executeSearch]);

  useEffect(() => {
    refreshVideos();
  }, []);

  const setFilter = useCallback(
    (key: keyof VideoSearchFilters, value: any) => {
      setActiveFilters((prev) => {
        const updated = { ...prev, [key]: value };
        executeSearch(searchQuery, false, updated);
        return updated;
      });
    },
    [searchQuery, executeSearch]
  );

  const resetAllFilters = useCallback(() => {
    setActiveFilters(initialFilters);
    executeSearch(searchQuery, false, initialFilters);
  }, [searchQuery, executeSearch]);

  // Video Selections
  const toggleSelectVideo = useCallback((id: string) => {
    setSelectedVideoIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  }, []);

  const selectAllVisibleVideos = useCallback(() => {
    setSelectedVideoIds(displayVideos.map((v) => v.id));
  }, [displayVideos]);

  const clearVideoSelection = useCallback(() => {
    setSelectedVideoIds([]);
  }, []);

  const downloadSelectedVideosZip = useCallback(async () => {
    alert(`Downloading ${selectedVideoIds.length} video(s)...`);
  }, [selectedVideoIds]);

  const copySelectedVideoLinks = useCallback(async () => {
    const links = selectedVideoIds
      .map((id) => `${window.location.origin}/video-library/${id}`)
      .join('\n');
    await navigator.clipboard.writeText(links);
    alert('Copied video links to clipboard!');
  }, [selectedVideoIds]);

  // Scene Selections
  const toggleSelectScene = useCallback((id: string) => {
    setSelectedSceneIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  }, []);

  const selectAllScenes = useCallback((sceneIds: string[]) => {
    setSelectedSceneIds(sceneIds);
  }, []);

  const clearSceneSelection = useCallback(() => {
    setSelectedSceneIds([]);
  }, []);

  const exportSelectedScenesCSV = useCallback((scenes: VideoScene[], video: VideoAsset) => {
    const selected = scenes.filter((s) => selectedSceneIds.includes(s.id));
    const targetScenes = selected.length > 0 ? selected : scenes;

    const headers = ['videoId', 'fileName', 'sceneId', 'sceneNumber', 'startTime', 'endTime', 'duration', 'description', 'relevanceScore'];
    const rows = targetScenes.map((s) => [
      video.id,
      video.fileName,
      s.id,
      s.sceneNumber,
      s.startTimeFormatted,
      s.endTimeFormatted,
      `${s.durationSeconds}s`,
      `"${s.description.replace(/"/g, '""')}"`,
      s.relevanceScore ? `${s.relevanceScore}%` : 'N/A'
    ]);

    const csvContent = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${video.id}_scenes_export.csv`;
    link.click();
    URL.revokeObjectURL(url);
  }, [selectedSceneIds]);

  const exportSelectedScenesJSON = useCallback((scenes: VideoScene[], video: VideoAsset) => {
    const selected = scenes.filter((s) => selectedSceneIds.includes(s.id));
    const targetScenes = selected.length > 0 ? selected : scenes;

    const data = {
      video: {
        id: video.id,
        fileName: video.fileName,
        title: video.title,
        resolution: video.resolution,
        duration: video.durationFormatted
      },
      exportedAt: new Date().toISOString(),
      scenes: targetScenes.map((s) => ({
        sceneId: s.id,
        sceneNumber: s.sceneNumber,
        startTime: s.startTimeFormatted,
        endTime: s.endTimeFormatted,
        durationSeconds: s.durationSeconds,
        title: s.title,
        description: s.description,
        relevanceScore: s.relevanceScore || null
      }))
    };

    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${video.id}_scenes_export.json`;
    link.click();
    URL.revokeObjectURL(url);
  }, [selectedSceneIds]);

  const toggleFavoriteVideo = useCallback(async (id: string) => {
    setDisplayVideos((prev) =>
      prev.map((v) => (v.id === id ? { ...v, isFavourite: !v.isFavourite } : v))
    );
    try {
      await fetch(`/api/videos/${id}/favorite`, { method: 'POST' }).catch(() =>
        fetch(`http://localhost:3001/api/videos/${id}/favorite`, { method: 'POST' })
      );
    } catch (e) {
      // offline fallback
    }
  }, []);

  const clearAiConversation = useCallback(() => {
    setAiMessages([]);
    setCurrentInterpretedAttributes(null);
  }, []);

  return (
    <VideoLibraryContext.Provider
      value={{
        allVideos,
        displayVideos,
        isLoading,
        searchQuery,
        setSearchQuery,
        sortBy,
        setSortBy,
        viewMode,
        setViewMode,
        activeFilters,
        setFilter,
        resetAllFilters,
        matchCount,
        totalScenesMatched,
        totalIndexed,
        queryTimeMs,
        queryExplanation,

        selectedVideoIds,
        toggleSelectVideo,
        selectAllVisibleVideos,
        clearVideoSelection,
        downloadSelectedVideosZip,
        copySelectedVideoLinks,

        selectedSceneIds,
        toggleSelectScene,
        selectAllScenes,
        clearSceneSelection,
        exportSelectedScenesCSV,
        exportSelectedScenesJSON,

        toggleFavoriteVideo,
        executeVideoSearch,
        applyRefinement,

        isAiPanelOpen,
        setIsAiPanelOpen,
        aiMessages,
        currentInterpretedAttributes,
        currentRefinements,
        clearAiConversation,
        refreshVideos
      }}
    >
      {children}
    </VideoLibraryContext.Provider>
  );
};

export const useVideoLibrary = (): VideoLibraryContextType => {
  const context = useContext(VideoLibraryContext);
  if (!context) {
    throw new Error('useVideoLibrary must be used within a VideoLibraryProvider');
  }
  return context;
};
