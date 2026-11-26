import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import {
  VideoAsset,
  VideoScene,
  VideoSearchFilters,
  VideoQueryAttributes,
  VideoSearchResult,
  VideoAISearchState,
  AISceneMatch
} from '../types/video';
import { AIMessage } from '../types';
import { videoSearchProvider } from '../features/video-search/videoSearchEngine';
import { SEED_VIDEOS } from '../data/seedVideos';
import { SEED_VIDEO_SCENES } from '../data/seedVideoScenes';
import { useToast } from './ToastContext';
import JSZip from 'jszip';

interface VideoLibraryContextType {
  allVideos: VideoAsset[];
  displayVideos: VideoAsset[];
  isLoading: boolean;

  // Mode A: Normal Metadata Search
  metadataQuery: string;
  setMetadataQuery: (query: string) => void;
  executeMetadataSearch: (queryText?: string) => Promise<void>;
  clearMetadataSearch: () => void;

  // Compatibility aliases
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  executeVideoSearch: (queryText: string, isAI?: boolean, targetVideoId?: string) => Promise<void>;

  // Mode B: Ask AI Scene Discovery
  aiSearchState: VideoAISearchState;
  isAISearchActive: boolean;
  executeAISceneSearch: (promptText: string, targetVideoId?: string) => Promise<void>;
  clearAISearch: () => void;

  // Sorting & View
  sortBy: 'relevance' | 'newest' | 'oldest' | 'duration' | 'resolution';
  setSortBy: (sort: 'relevance' | 'newest' | 'oldest' | 'duration' | 'resolution') => void;
  viewMode: 'grid' | 'list';
  setViewMode: (mode: 'grid' | 'list') => void;
  activeFilters: VideoSearchFilters;
  setFilter: (key: keyof VideoSearchFilters, value: any) => void;
  resetAllFilters: () => void;

  // Counts & Explanations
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

  // Video Playback Seek Request (from AI panel or scene markers)
  seekRequest: number | null;
  requestSeek: (timeSeconds: number | null) => void;

  // Actions
  toggleFavoriteVideo: (id: string) => Promise<void>;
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
  categories: [],
  duration: null,
  durations: [],
  resolution: null,
  resolutions: [],
  addedDate: 'any_time',
  shotType: null,
  tags: []
};

const initialAISearchState: VideoAISearchState = {
  isActive: false,
  query: '',
  scope: 'all',
  targetVideoId: undefined,
  matchedVideos: [],
  matchedScenes: [],
  totalMatches: 0,
  totalScenesMatched: 0,
  queryExplanation: '',
  isSearching: false,
  suggestedRefinements: [
    'Find coastal driving shots',
    'Show presenter speaking on stage',
    'Find aerial or drone views',
    'Show close-up product details'
  ]
};

const VideoLibraryContext = createContext<VideoLibraryContextType | undefined>(undefined);

export const VideoLibraryProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { showToast } = useToast();
  const [allVideos, setAllVideos] = useState<VideoAsset[]>(SEED_VIDEOS);
  const [isLoading, setIsLoading] = useState(false);

  // Mode A: Normal Metadata Search Query
  const [metadataQuery, setMetadataQuery] = useState('');

  // Mode B: AI Scene Search State
  const [aiSearchState, setAiSearchState] = useState<VideoAISearchState>(initialAISearchState);

  // Sorting & Filtering
  const [sortBy, setSortBy] = useState<'relevance' | 'newest' | 'oldest' | 'duration' | 'resolution'>('newest');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [activeFilters, setActiveFilters] = useState<VideoSearchFilters>(initialFilters);

  // Stats
  const [queryTimeMs, setQueryTimeMs] = useState(12);
  const [queryExplanation, setQueryExplanation] = useState('9 videos in library.');

  // Selections
  const [selectedVideoIds, setSelectedVideoIds] = useState<string[]>([]);
  const [selectedSceneIds, setSelectedSceneIds] = useState<string[]>([]);

  // Seek Request for detail player
  const [seekRequest, setSeekRequest] = useState<number | null>(null);
  const requestSeek = useCallback((timeSeconds: number | null) => {
    setSeekRequest(timeSeconds);
  }, []);

  // AI Assistant Messages
  const [isAiPanelOpen, setIsAiPanelOpen] = useState(true);
  const [aiMessages, setAiMessages] = useState<AIMessage[]>([]);
  const [currentInterpretedAttributes, setCurrentInterpretedAttributes] = useState<VideoQueryAttributes | null>(null);
  const [currentRefinements, setCurrentRefinements] = useState<string[]>(initialAISearchState.suggestedRefinements);

  // Normal filtered catalog videos based on metadataQuery and activeFilters
  const metadataFilteredVideos = useMemo(() => {
    let result = [...allVideos];
    const q = metadataQuery.trim().toLowerCase();

    // 1. Text filter (filename, ID, title, tags)
    if (q) {
      result = result.filter(
        (v) =>
          v.id.toLowerCase().includes(q) ||
          v.fileName.toLowerCase().includes(q) ||
          v.title.toLowerCase().includes(q) ||
          v.tags.some((t) => t.toLowerCase().includes(q)) ||
          v.category.toLowerCase().includes(q)
      );
    }

    // 2. Category filter (supports multi-select)
    const targetCats =
      activeFilters.categories && activeFilters.categories.length > 0
        ? activeFilters.categories
        : activeFilters.category && activeFilters.category.toLowerCase() !== 'all'
        ? [activeFilters.category]
        : [];
    if (targetCats.length > 0) {
      result = result.filter((v) =>
        targetCats.some((cat) => v.category.toLowerCase().includes(cat.toLowerCase()))
      );
    }

    // 3. Duration filter (supports multi-select)
    const activeDurs =
      activeFilters.durations && activeFilters.durations.length > 0
        ? activeFilters.durations
        : activeFilters.duration && activeFilters.duration !== 'any'
        ? [activeFilters.duration]
        : [];
    if (activeDurs.length > 0) {
      result = result.filter((v) =>
        activeDurs.some((dur) => {
          if (dur === 'under_1_min' || dur === 'short') return v.durationSeconds < 60;
          if (dur === '1_to_3_min' || dur === 'medium') return v.durationSeconds >= 60 && v.durationSeconds <= 180;
          if (dur === 'over_3_min' || dur === 'long') return v.durationSeconds > 180;
          return true;
        })
      );
    }

    // 4. Resolution filter (supports multi-select)
    const activeRes =
      activeFilters.resolutions && activeFilters.resolutions.length > 0
        ? activeFilters.resolutions
        : activeFilters.resolution && activeFilters.resolution !== 'any'
        ? [activeFilters.resolution]
        : [];
    if (activeRes.length > 0) {
      result = result.filter((v) =>
        activeRes.some((r) => v.resolution.toLowerCase().includes(r.toLowerCase()))
      );
    }

    // 5. Sorting
    if (sortBy === 'oldest') {
      result.sort((a, b) => new Date(a.addedAt).getTime() - new Date(b.addedAt).getTime());
    } else if (sortBy === 'duration') {
      result.sort((a, b) => b.durationSeconds - a.durationSeconds);
    } else {
      result.sort((a, b) => new Date(b.addedAt).getTime() - new Date(a.addedAt).getTime());
    }

    // Clean neutral state: NO fake score, NO Best Match badge, NO fake matched scenes
    return result.map((v) => ({
      ...v,
      relevanceScore: undefined,
      isBestMatch: false,
      matchedScenes: []
    }));
  }, [allVideos, metadataQuery, activeFilters, sortBy]);

  // Actual displayVideos: AI results when AI is active, otherwise metadataFilteredVideos
  const displayVideos = useMemo(() => {
    if (aiSearchState.isActive) {
      return aiSearchState.matchedVideos;
    }
    return metadataFilteredVideos;
  }, [aiSearchState.isActive, aiSearchState.matchedVideos, metadataFilteredVideos]);

  const matchCount = displayVideos.length;
  const totalScenesMatched = aiSearchState.isActive ? aiSearchState.totalScenesMatched : 0;
  const totalIndexed = allVideos.length;

  // -------------------------------------------------------------
  // MODE A: Execute Normal Metadata Search
  // -------------------------------------------------------------
  const executeMetadataSearch = useCallback(async (queryText?: string) => {
    const text = queryText !== undefined ? queryText : metadataQuery;
    setMetadataQuery(text);
    // If user executes a normal search, reset AI results so they see exact metadata matches
    setAiSearchState(initialAISearchState);
  }, [metadataQuery]);

  const clearMetadataSearch = useCallback(() => {
    setMetadataQuery('');
  }, []);

  // -------------------------------------------------------------
  // MODE B: Execute Ask AI Natural Language Scene Discovery
  // -------------------------------------------------------------
  const executeAISceneSearch = useCallback(
    async (promptText: string, targetVideoId?: string) => {
      const cleanPrompt = promptText.trim();
      if (!cleanPrompt) {
        setAiSearchState(initialAISearchState);
        return;
      }

      setIsLoading(true);
      setAiSearchState((prev) => ({ ...prev, isSearching: true, query: cleanPrompt }));

      try {
        const result: VideoSearchResult = await videoSearchProvider.search({
          rawText: cleanPrompt,
          isAI: true,
          videoId: targetVideoId,
          scope: targetVideoId ? 'current' : 'all',
          filters: activeFilters,
          sortBy: 'relevance'
        });

        // Collect all matched scenes
        const allMatchedScenes: AISceneMatch[] = [];
        result.videos.forEach((v) => {
          if (v.matchedScenes) {
            v.matchedScenes.forEach((s) => {
              allMatchedScenes.push(s as AISceneMatch);
            });
          }
        });

        const newAiState: VideoAISearchState = {
          isActive: true,
          query: cleanPrompt,
          scope: targetVideoId ? 'current' : 'all',
          targetVideoId,
          matchedVideos: result.videos,
          matchedScenes: allMatchedScenes,
          totalMatches: result.totalMatches,
          totalScenesMatched: result.totalScenesMatched,
          queryExplanation: result.queryExplanation,
          isSearching: false,
          suggestedRefinements: result.suggestedRefinements || initialAISearchState.suggestedRefinements
        };

        setAiSearchState(newAiState);
        setQueryTimeMs(result.searchTimeMs);
        setQueryExplanation(result.queryExplanation);
        setCurrentInterpretedAttributes(result.interpretedAttributes);

        if (result.suggestedRefinements) {
          setCurrentRefinements(result.suggestedRefinements);
        }

        // Add to AI conversation
        const userMsg: AIMessage = {
          id: `msg-user-${Date.now()}`,
          sender: 'user',
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          text: cleanPrompt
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
      } catch (err) {
        console.error('Failed AI scene search:', err);
        showToast('AI search encountered an error. Please try again.', 'error');
        setAiSearchState((prev) => ({ ...prev, isSearching: false }));
      } finally {
        setIsLoading(false);
      }
    },
    [activeFilters, showToast]
  );

  const clearAISearch = useCallback(() => {
    setAiSearchState(initialAISearchState);
    showToast('Cleared AI scene search results', 'info');
  }, [showToast]);

  const clearAiConversation = useCallback(() => {
    setAiMessages([]);
    setCurrentInterpretedAttributes(null);
    setAiSearchState(initialAISearchState);
    showToast('Reset AI assistant conversation and timeline markers', 'info');
  }, [showToast]);

  // Compatibility Router for executeVideoSearch
  const executeVideoSearch = useCallback(
    async (queryText: string, isAI: boolean = false, targetVideoId?: string) => {
      if (isAI) {
        await executeAISceneSearch(queryText, targetVideoId);
      } else {
        await executeMetadataSearch(queryText);
      }
    },
    [executeAISceneSearch, executeMetadataSearch]
  );

  // Conversational Refinement
  const applyRefinement = useCallback(
    async (refinementText: string) => {
      const currentQuery = aiSearchState.query;
      const combined = currentQuery ? `${currentQuery}, ${refinementText}` : refinementText;
      await executeAISceneSearch(combined, aiSearchState.targetVideoId);
    },
    [aiSearchState.query, aiSearchState.targetVideoId, executeAISceneSearch]
  );

  // Refresh
  const refreshVideos = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/videos');
      if (res.ok) {
        const data = await res.json();
        if (data && Array.isArray(data.videos)) {
          setAllVideos(data.videos);
        }
      }
    } catch {
      setAllVideos(SEED_VIDEOS);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshVideos();
  }, [refreshVideos]);

  const setFilter = useCallback((key: keyof VideoSearchFilters, value: any) => {
    setActiveFilters((prev) => {
      const updated = { ...prev, [key]: value };
      if (key === 'categories') {
        const cats = (value as string[]) || [];
        updated.category = cats.length === 1 ? cats[0] : null;
      } else if (key === 'category') {
        const cat = value as string | null;
        updated.categories = cat && cat.toLowerCase() !== 'all' ? [cat] : [];
      } else if (key === 'durations') {
        const durs = (value as any[]) || [];
        updated.duration = durs.length === 1 ? durs[0] : null;
      } else if (key === 'duration') {
        const dur = value;
        updated.durations = dur && dur !== 'any' ? [dur] : [];
      } else if (key === 'resolutions') {
        const res = (value as any[]) || [];
        updated.resolution = res.length === 1 ? res[0] : null;
      } else if (key === 'resolution') {
        const r = value;
        updated.resolutions = r && r !== 'any' ? [r] : [];
      }
      return updated;
    });
  }, []);

  const resetAllFilters = useCallback(() => {
    setActiveFilters(initialFilters);
    setMetadataQuery('');
    setAiSearchState(initialAISearchState);
    showToast('Reset all video filters and search criteria', 'info');
  }, [showToast]);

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
    if (selectedVideoIds.length === 0) return;
    try {
      showToast(`Bundling ${selectedVideoIds.length} video(s) into ZIP...`, 'info');
      const zip = new JSZip();
      const selected = allVideos.filter((v) => selectedVideoIds.includes(v.id));

      const manifest = {
        totalExported: selected.length,
        exportedAt: new Date().toISOString(),
        videos: selected.map((v) => ({
          id: v.id,
          fileName: v.fileName,
          title: v.title,
          category: v.category,
          duration: v.durationFormatted,
          resolution: v.resolution
        }))
      };
      zip.file('videos-export-manifest.json', JSON.stringify(manifest, null, 2));

      for (const v of selected) {
        try {
          const res = await fetch(v.videoUrl);
          const blob = await res.blob();
          zip.file(v.fileName, blob);
        } catch {
          // ignore individual fetch errors
        }
      }

      const zipBlob = await zip.generateAsync({ type: 'blob' });
      const url = URL.createObjectURL(zipBlob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `topk-videos-${Date.now()}.zip`;
      a.click();
      URL.revokeObjectURL(url);
      showToast(`Exported ${selected.length} video(s) successfully`, 'success');
    } catch {
      showToast('Failed to export selected videos bundle', 'error');
    }
  }, [selectedVideoIds, allVideos, showToast]);

  const copySelectedVideoLinks = useCallback(async () => {
    if (selectedVideoIds.length === 0) return;
    const links = selectedVideoIds
      .map((id) => `${window.location.origin}/video-library/${id}`)
      .join('\n');
    await navigator.clipboard.writeText(links);
    showToast(`Copied ${selectedVideoIds.length} video link(s) to clipboard`, 'success');
  }, [selectedVideoIds, showToast]);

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
    showToast(`Exported CSV manifest for ${targetScenes.length} scenes`, 'success');
  }, [selectedSceneIds, showToast]);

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
    link.download = `${video.id}_scenes_manifest.json`;
    link.click();
    URL.revokeObjectURL(url);
    showToast(`Exported JSON manifest for ${targetScenes.length} scenes`, 'success');
  }, [selectedSceneIds, showToast]);

  const toggleFavoriteVideo = useCallback(async (id: string) => {
    setAllVideos((prev) =>
      prev.map((v) => (v.id === id ? { ...v, isFavourite: !v.isFavourite } : v))
    );
    try {
      await fetch(`/api/videos/${id}/favorite`, { method: 'POST' }).catch(() =>
        fetch(`http://localhost:3001/api/videos/${id}/favorite`, { method: 'POST' })
      );
    } catch {
      // offline fallback
    }
  }, []);

  return (
    <VideoLibraryContext.Provider
      value={{
        allVideos,
        displayVideos,
        isLoading,

        // Mode A
        metadataQuery,
        setMetadataQuery,
        executeMetadataSearch,
        clearMetadataSearch,

        // Compatibility
        searchQuery: metadataQuery,
        setSearchQuery: setMetadataQuery,
        executeVideoSearch,

        // Mode B
        aiSearchState,
        isAISearchActive: aiSearchState.isActive,
        executeAISceneSearch,
        clearAISearch,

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

        seekRequest,
        requestSeek,

        toggleFavoriteVideo,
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

