import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import { Asset, Collection, ActivityItem, SearchFilters, AIMessage, RefinementOption, InterpretedAttributes } from '../types';
import { assetRepository } from '../services/repositories/AssetRepository';
import { searchProvider } from '../features/search/demoSearchEngine';
import { DEMO_CONFIG } from '../data/demoConfig';
import { DEMO_SCENARIOS } from '../features/search/demoQueries';
import JSZip from 'jszip';

interface LibraryContextType {
  // Data
  allAssets: Asset[];
  displayAssets: Asset[];
  favouriteAssets: Asset[];
  collections: Collection[];
  activity: ActivityItem[];
  isLoading: boolean;

  // Search & Filters
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  activeFilters: SearchFilters;
  setFilter: <K extends keyof SearchFilters>(key: K, value: SearchFilters[K]) => void;
  clearFilter: (key: keyof SearchFilters) => void;
  resetAllFilters: () => void;
  removeFilterChip: (label: string) => void;
  activeFilterChips: { id: string; label: string; key: keyof SearchFilters; value?: unknown }[];

  // Traditional & AI Search execution
  executeTraditionalSearch: (queryText?: string) => Promise<void>;
  executeAISearch: (promptText: string) => Promise<void>;
  applyRefinement: (refinement: RefinementOption) => Promise<void>;
  isAiSearchActive: boolean;

  // AI Assistant State
  aiMessages: AIMessage[];
  isAiPanelOpen: boolean;
  setIsAiPanelOpen: (open: boolean) => void;
  currentInterpretedAttributes?: InterpretedAttributes;
  currentRefinements: RefinementOption[];
  clearAiConversation: () => void;

  // Responsive Drawer State
  isSidebarOpen: boolean;
  setIsSidebarOpen: (open: boolean) => void;

  // View & Sort
  viewMode: 'grid' | 'list';
  setViewMode: (mode: 'grid' | 'list') => void;
  sortBy: 'relevance' | 'newest' | 'oldest' | 'resolution';
  setSortBy: (sort: 'relevance' | 'newest' | 'oldest' | 'resolution') => void;

  // Selection & Bulk actions
  selectedAssetIds: string[];
  toggleSelectAsset: (id: string) => void;
  selectAllVisible: () => void;
  clearSelection: () => void;
  downloadSelectedZip: () => Promise<void>;
  downloadSingleAsset: (asset: Asset) => Promise<void>;
  exportSelectedCSV: () => void;
  copySelectedIdentifiers: () => Promise<void>;
  addSelectedToCollection: (collectionId: string) => Promise<void>;

  // Modals & Details
  previewAsset: Asset | null;
  setPreviewAsset: (asset: Asset | null) => void;
  isUploadModalOpen: boolean;
  setIsUploadModalOpen: (open: boolean) => void;
  isMobileFilterOpen: boolean;
  setIsMobileFilterOpen: (open: boolean) => void;

  // Metrics
  totalIndexed: number;
  matchCount: number;
  queryTimeMs: number;

  // Asset Actions
  toggleFavourite: (id: string) => Promise<void>;
  uploadNewAssets: (files: File[], category?: string, tags?: string[]) => Promise<void>;
  refreshLibrary: () => Promise<void>;
}

const LibraryContext = createContext<LibraryContextType | undefined>(undefined);

export const LibraryProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [allAssets, setAllAssets] = useState<Asset[]>([]);
  const [displayAssets, setDisplayAssets] = useState<Asset[]>([]);
  const [collections, setCollections] = useState<Collection[]>([]);
  const [activity, setActivity] = useState<ActivityItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Search state - clean on start
  const [searchQuery, setSearchQuery] = useState('');
  const [isAiSearchActive, setIsAiSearchActive] = useState(false);
  const [activeFilters, setActiveFilters] = useState<SearchFilters>({
    category: null,
    categories: [],
    dominantColor: null,
    background: null,
    orientation: 'any',
    addedDate: 'any_time',
    tags: [],
    excludePeople: false
  });

  // Selection starts empty
  const [selectedAssetIds, setSelectedAssetIds] = useState<string[]>([]);

  // AI Assistant Messages starts EMPTY with no pre-existing chat
  const [aiMessages, setAiMessages] = useState<AIMessage[]>([]);
  const [currentInterpretedAttributes, setCurrentInterpretedAttributes] = useState<InterpretedAttributes | undefined>(undefined);
  const [currentRefinements, setCurrentRefinements] = useState<RefinementOption[]>([]);

  // UI state
  const [isAiPanelOpen, setIsAiPanelOpen] = useState(true);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isMobileFilterOpen, setIsMobileFilterOpen] = useState(false);
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
  const [previewAsset, setPreviewAsset] = useState<Asset | null>(null);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [sortBy, setSortBy] = useState<'relevance' | 'newest' | 'oldest' | 'resolution'>('newest');

  // Stats
  const [matchCount, setMatchCount] = useState(0);
  const [queryTimeMs, setQueryTimeMs] = useState(DEMO_CONFIG.defaultQueryTimeMs);
  const totalIndexed = allAssets.length > 0 ? allAssets.length : 402;

  const favouriteAssets = useMemo(() => {
    return allAssets.filter(a => a.isFavourite);
  }, [allAssets]);

  // Initial Data Load: Load all assets, no pre-applied search, newest first
  const refreshLibrary = useCallback(async () => {
    setIsLoading(true);
    try {
      const assets = await assetRepository.getAssets();
      const cols = await assetRepository.getCollections();
      const acts = await assetRepository.getActivity();
      setAllAssets(assets);
      setCollections(cols);
      setActivity(acts);

      // Perform initial clean load: show all assets sorted by newest
      const res = await searchProvider.search(
        {
          rawText: '',
          isAI: false,
          filters: {
            category: null,
            categories: [],
            dominantColor: null,
            background: null,
            orientation: 'any',
            addedDate: 'any_time',
            tags: [],
            excludePeople: false
          },
          sortBy: 'newest'
        },
        assets
      );

      setDisplayAssets(res.assets);
      setMatchCount(res.totalMatches);
      setQueryTimeMs(res.searchTimeMs);
      setIsAiSearchActive(false);
    } catch (err) {
      console.error('Failed to load library:', err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshLibrary();
  }, [refreshLibrary]);

  // Execute Traditional Keyword Search
  const executeTraditionalSearch = useCallback(
    async (queryText?: string) => {
      const q = queryText !== undefined ? queryText : searchQuery;
      setIsLoading(true);
      try {
        const res = await searchProvider.search(
          {
            rawText: q,
            isAI: false,
            filters: activeFilters,
            sortBy: q ? 'relevance' : sortBy
          },
          allAssets
        );

        // Sync interpreted attributes if keyword query detected any
        if (res.interpretedAttributes) {
          setCurrentInterpretedAttributes(res.interpretedAttributes);
          if (q.trim()) {
            setActiveFilters(prev => ({
              ...prev,
              category: res.interpretedAttributes?.category || prev.category,
              dominantColor: res.interpretedAttributes?.dominantColor?.[0]?.toLowerCase() || prev.dominantColor,
              background: res.interpretedAttributes?.background?.[0]?.toLowerCase() || prev.background
            }));
          }
        } else if (!q.trim()) {
          setCurrentInterpretedAttributes(undefined);
        }

        setDisplayAssets(res.assets);
        setMatchCount(res.totalMatches);
        setQueryTimeMs(res.searchTimeMs);
        setIsAiSearchActive(false);

        if (q.trim()) {
          await assetRepository.logActivity({
            type: 'search',
            title: `Keyword search: "${q}"`,
            description: `Retrieved ${res.totalMatches} matches`,
            matchCount: res.totalMatches,
            metadata: { query: q, filters: activeFilters }
          });
          const acts = await assetRepository.getActivity();
          setActivity(acts);
        }
      } finally {
        setIsLoading(false);
      }
    },
    [allAssets, searchQuery, activeFilters, sortBy]
  );

  // Debounced real-time search as user types
  useEffect(() => {
    if (allAssets.length === 0) return;

    const timer = setTimeout(() => {
      executeTraditionalSearch(searchQuery);
    }, 150);

    return () => clearTimeout(timer);
  }, [searchQuery, allAssets.length]);

  // Execute Natural Language AI Search
  const executeAISearch = useCallback(
    async (promptText: string) => {
      if (!promptText.trim()) return;

      const userTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      const userMsg: AIMessage = {
        id: `msg-u-${Date.now()}`,
        sender: 'user',
        timestamp: userTime,
        text: promptText
      };

      setAiMessages(prev => [...prev, userMsg]);
      setIsLoading(true);

      try {
        const res = await searchProvider.search(
          {
            rawText: promptText,
            isAI: true,
            filters: {}, // Let AI parser derive fresh intent
            sortBy: 'relevance'
          },
          allAssets
        );

        // Sync active filters to AI interpreted filters
        if (res.interpretedAttributes) {
          setCurrentInterpretedAttributes(res.interpretedAttributes);
          const newFilters: SearchFilters = {
            category: res.interpretedAttributes.category || null,
            dominantColor: res.interpretedAttributes.dominantColor?.[0] || null,
            background: res.interpretedAttributes.background?.[0] || null,
            orientation: (res.interpretedAttributes.orientation as any) || 'any',
            tags: [
              ...(res.interpretedAttributes.photographyStyle || []),
              ...(res.interpretedAttributes.subject || [])
            ],
            excludePeople: res.interpretedAttributes.excludePeople || false
          };
          setActiveFilters(newFilters);
        }

        if (res.suggestedRefinements) {
          setCurrentRefinements(res.suggestedRefinements);
        }

        setDisplayAssets(res.assets);
        setMatchCount(res.totalMatches);
        setQueryTimeMs(res.searchTimeMs);
        setIsAiSearchActive(true);

        const assistantMsg: AIMessage = {
          id: `msg-a-${Date.now()}`,
          sender: 'assistant',
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          text: res.queryExplanation || `I found ${res.totalMatches} images out of ${totalIndexed} matching your description. The best match is highlighted.`,
          resultCount: res.totalMatches,
          totalIndexed: res.totalIndexed,
          interpretedAttributes: res.interpretedAttributes,
          suggestedRefinements: res.suggestedRefinements
        };

        setAiMessages(prev => [...prev, assistantMsg]);

        await assetRepository.logActivity({
          type: 'ai_query',
          title: `AI Search: "${promptText}"`,
          description: res.queryExplanation || `Matched ${res.totalMatches} assets`,
          matchCount: res.totalMatches,
          metadata: { query: promptText }
        });
        const acts = await assetRepository.getActivity();
        setActivity(acts);
      } finally {
        setIsLoading(false);
      }
    },
    [allAssets]
  );

  // Apply Search Refinement
  const applyRefinement = useCallback(
    async (refinement: RefinementOption) => {
      const newFilters = { ...activeFilters, ...refinement.apply };
      setActiveFilters(newFilters);

      const userTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      const userMsg: AIMessage = {
        id: `msg-u-${Date.now()}`,
        sender: 'user',
        timestamp: userTime,
        text: refinement.aiPrompt || refinement.label
      };
      setAiMessages(prev => [...prev, userMsg]);

      setIsLoading(true);
      try {
        const res = await searchProvider.search(
          {
            rawText: searchQuery || DEMO_CONFIG.initialQuery,
            isAI: true,
            filters: newFilters,
            sortBy: 'relevance'
          },
          allAssets
        );

        setDisplayAssets(res.assets);
        setMatchCount(res.totalMatches);
        setQueryTimeMs(res.searchTimeMs);
        setIsAiSearchActive(true);

        const assistantMsg: AIMessage = {
          id: `msg-a-${Date.now()}`,
          sender: 'assistant',
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          text: `Applied refinement: "${refinement.label}". Results updated to ${res.totalMatches} matches.`,
          resultCount: res.totalMatches,
          totalIndexed: res.totalIndexed
        };
        setAiMessages(prev => [...prev, assistantMsg]);

        await assetRepository.logActivity({
          type: 'refinement',
          title: `Refined: ${refinement.label}`,
          description: `Updated search results to ${res.totalMatches} images`,
          matchCount: res.totalMatches,
          metadata: { filters: newFilters }
        });
        const acts = await assetRepository.getActivity();
        setActivity(acts);
      } finally {
        setIsLoading(false);
      }
    },
    [activeFilters, searchQuery, allAssets]
  );

  // Set single filter & re-run search cleanly
  const setFilter = useCallback(
    async <K extends keyof SearchFilters>(key: K, value: SearchFilters[K]) => {
      const updated: SearchFilters = { ...activeFilters, [key]: value };

      // Synchronize category <-> categories
      if (key === 'categories') {
        const cats = (value as string[]) || [];
        updated.category = cats.length === 1 ? cats[0] : null;
      } else if (key === 'category') {
        const cat = value as string | null;
        updated.categories = cat ? [cat] : [];
      }

      // If user is selecting a category or color directly, clear residual search-specific tags
      if (key === 'category' || key === 'categories' || key === 'dominantColor') {
        updated.tags = [];
      }

      setActiveFilters(updated);

      setIsLoading(true);
      try {
        const res = await searchProvider.search(
          {
            rawText: searchQuery,
            isAI: false,
            filters: updated,
            sortBy
          },
          allAssets
        );
        setDisplayAssets(res.assets);
        setMatchCount(res.totalMatches);
        setQueryTimeMs(res.searchTimeMs);
        setIsAiSearchActive(false);
      } finally {
        setIsLoading(false);
      }
    },
    [activeFilters, searchQuery, sortBy, allAssets]
  );

  const clearFilter = useCallback(
    async (key: keyof SearchFilters) => {
      const updated: SearchFilters = { ...activeFilters, [key]: null };
      if (key === 'category' || key === 'categories') {
        updated.category = null;
        updated.categories = [];
      }
      if (key === 'orientation') updated.orientation = 'any';
      if (key === 'addedDate') updated.addedDate = 'any_time';
      if (key === 'tags') updated.tags = [];
      if (key === 'excludePeople') updated.excludePeople = false;

      setActiveFilters(updated);

      setIsLoading(true);
      try {
        const res = await searchProvider.search(
          {
            rawText: searchQuery,
            isAI: false,
            filters: updated,
            sortBy
          },
          allAssets
        );
        setDisplayAssets(res.assets);
        setMatchCount(res.totalMatches);
        setQueryTimeMs(res.searchTimeMs);
        setIsAiSearchActive(false);
      } finally {
        setIsLoading(false);
      }
    },
    [activeFilters, searchQuery, sortBy, allAssets]
  );

  const resetAllFilters = useCallback(async () => {
    const blankFilters: SearchFilters = {
      category: null,
      categories: [],
      dominantColor: null,
      background: null,
      orientation: 'any',
      addedDate: 'any_time',
      tags: [],
      excludePeople: false
    };
    setActiveFilters(blankFilters);
    setSearchQuery('');
    setCurrentInterpretedAttributes(undefined);
    setCurrentRefinements([]);

    setIsLoading(true);
    try {
      const res = await searchProvider.search(
        {
          rawText: '',
          isAI: false,
          filters: blankFilters,
          sortBy: 'newest'
        },
        allAssets
      );
      setDisplayAssets(res.assets);
      setMatchCount(res.totalMatches);
      setQueryTimeMs(res.searchTimeMs);
      setIsAiSearchActive(false);
    } finally {
      setIsLoading(false);
    }
  }, [allAssets]);

  // Remove specific filter chip
  const removeFilterChip = useCallback(
    (label: string) => {
      const l = label.toLowerCase();
      if (activeFilters.categories && activeFilters.categories.some(c => c.toLowerCase() === l)) {
        const next = activeFilters.categories.filter(c => c.toLowerCase() !== l);
        setFilter('categories', next);
        setFilter('category', next.length === 1 ? next[0] : null);
      } else if (activeFilters.category?.toLowerCase() === l) {
        clearFilter('category');
      } else if (activeFilters.dominantColor?.toLowerCase() === l) {
        clearFilter('dominantColor');
      } else if (activeFilters.background?.toLowerCase() === l || l === 'white background') {
        clearFilter('background');
      } else if (activeFilters.tags?.some(t => t.toLowerCase() === l)) {
        const newTags = activeFilters.tags.filter(t => t.toLowerCase() !== l);
        setFilter('tags', newTags);
      } else if (l === 'exclude people' || l === 'no people') {
        clearFilter('excludePeople');
      }
    },
    [activeFilters, clearFilter, setFilter]
  );

  // Compute active chips for the top bar
  const activeFilterChips = useMemo(() => {
    const chips: { id: string; label: string; key: keyof SearchFilters; value?: unknown }[] = [];
    const seen = new Set<string>();
    const addChip = (chip: { id: string; label: string; key: keyof SearchFilters; value?: unknown }) => {
      const norm = chip.label.trim().toLowerCase();
      if (!norm || seen.has(norm)) return;
      seen.add(norm);
      chips.push(chip);
    };

    if (activeFilters.categories && activeFilters.categories.length > 0) {
      for (const cat of activeFilters.categories) {
        addChip({ id: `f-cat-${cat}`, label: cat, key: 'categories', value: cat });
      }
    } else if (activeFilters.category) {
      addChip({ id: 'f-cat', label: activeFilters.category, key: 'category' });
    }
    if (activeFilters.dominantColor) {
      const c = activeFilters.dominantColor.trim();
      addChip({ id: 'f-color', label: c.charAt(0).toUpperCase() + c.slice(1), key: 'dominantColor' });
    }
    if (activeFilters.background) {
      const bg = activeFilters.background.trim();
      const formattedBg = bg.toLowerCase().endsWith('background') ? bg : `${bg} background`;
      addChip({
        id: 'f-bg',
        label: formattedBg.charAt(0).toUpperCase() + formattedBg.slice(1),
        key: 'background'
      });
    }
    if (activeFilters.tags && activeFilters.tags.length > 0) {
      for (const t of activeFilters.tags) {
        if (t !== 'white background') {
          addChip({ id: `f-tag-${t}`, label: t, key: 'tags' });
        }
      }
    }
    if (activeFilters.excludePeople) {
      addChip({ id: 'f-people', label: 'No people', key: 'excludePeople' });
    }
    return chips;
  }, [activeFilters]);

  // Selection
  const toggleSelectAsset = useCallback((id: string) => {
    setSelectedAssetIds(prev =>
      prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id]
    );
  }, []);

  const selectAllVisible = useCallback(() => {
    setSelectedAssetIds(displayAssets.map(a => a.id));
  }, [displayAssets]);

  const clearSelection = useCallback(() => {
    setSelectedAssetIds([]);
  }, []);

  // Download Single Asset
  const downloadSingleAsset = useCallback(async (asset: Asset) => {
    try {
      const response = await fetch(asset.imageUrl);
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = asset.fileName;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);

      await assetRepository.logActivity({
        type: 'download',
        title: `Downloaded ${asset.fileName}`,
        description: `Saved single asset (${asset.resolution})`,
        metadata: { assetIds: [asset.id] }
      });
      const acts = await assetRepository.getActivity();
      setActivity(acts);
    } catch (err) {
      console.error('Download failed:', err);
    }
  }, []);

  // Download Selected Assets as ZIP
  const downloadSelectedZip = useCallback(async () => {
    if (selectedAssetIds.length === 0) return;

    try {
      const zip = new JSZip();
      const selectedAssets = allAssets.filter(a => selectedAssetIds.includes(a.id));

      for (const asset of selectedAssets) {
        try {
          const res = await fetch(asset.imageUrl);
          const blob = await res.blob();
          zip.file(asset.fileName, blob);
        } catch {
          // Fallback if needed
        }
      }

      const content = await zip.generateAsync({ type: 'blob' });
      const url = window.URL.createObjectURL(content);
      const a = document.createElement('a');
      a.href = url;
      a.download = `topk-export-${Date.now()}.zip`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);

      await assetRepository.logActivity({
        type: 'download',
        title: `Downloaded ${selectedAssets.length} selected assets`,
        description: `Exported ZIP archive containing ${selectedAssets.map(a => a.fileName).join(', ')}`,
        matchCount: selectedAssets.length,
        metadata: { assetIds: selectedAssetIds }
      });
      const acts = await assetRepository.getActivity();
      setActivity(acts);
    } catch (err) {
      console.error('ZIP download error:', err);
    }
  }, [selectedAssetIds, allAssets]);

  // Export CSV
  const exportSelectedCSV = useCallback(() => {
    const assetsToExport = selectedAssetIds.length > 0
      ? allAssets.filter(a => selectedAssetIds.includes(a.id))
      : displayAssets;

    const headers = ['ID', 'Filename', 'Title', 'Category', 'Dominant Color', 'Resolution', 'Format', 'File Size', 'Photographer', 'Tags'];
    const rows = assetsToExport.map(a => [
      a.id,
      `"${a.fileName}"`,
      `"${a.title}"`,
      `"${a.category}"`,
      a.dominantColor,
      `"${a.resolution}"`,
      a.fileFormat,
      a.fileSize,
      `"${a.photographer || ''}"`,
      `"${a.tags.join(', ')}"`
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `topk-assets-${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }, [selectedAssetIds, allAssets, displayAssets]);

  // Copy Identifiers
  const copySelectedIdentifiers = useCallback(async () => {
    const ids = selectedAssetIds.join(', ');
    await navigator.clipboard.writeText(ids);
  }, [selectedAssetIds]);

  // Add to collection
  const addSelectedToCollection = useCallback(async (collectionId: string) => {
    if (selectedAssetIds.length === 0) return;
    await assetRepository.addAssetsToCollection(collectionId, selectedAssetIds);
    const updatedCols = await assetRepository.getCollections();
    const updatedAssets = await assetRepository.getAssets();
    const acts = await assetRepository.getActivity();
    setCollections(updatedCols);
    setAllAssets(updatedAssets);
    setActivity(acts);
  }, [selectedAssetIds]);

  // Toggle Favourite
  const toggleFavourite = useCallback(async (id: string) => {
    const isFav = await assetRepository.toggleFavourite(id);
    setAllAssets(prev => prev.map(a => a.id === id ? { ...a, isFavourite: isFav } : a));
    setDisplayAssets(prev => prev.map(a => a.id === id ? { ...a, isFavourite: isFav } : a));
    setPreviewAsset(prev => prev && prev.id === id ? { ...prev, isFavourite: isFav } : prev);
  }, []);

  // Upload Assets
  const uploadNewAssets = useCallback(async (files: File[], category = 'Footwear', tags: string[] = []) => {
    const newAssets = await assetRepository.uploadAssets(files, category, tags);
    const refreshed = await assetRepository.getAssets();
    const acts = await assetRepository.getActivity();
    setAllAssets(refreshed);
    setActivity(acts);
    // Put new uploaded assets at the top
    setDisplayAssets(prev => [...newAssets, ...prev]);
    setMatchCount(prev => prev + newAssets.length);
  }, []);

  const clearAiConversation = useCallback(() => {
    setAiMessages([]);
    setCurrentInterpretedAttributes(undefined);
    setCurrentRefinements([]);
    setIsAiSearchActive(false);
    resetAllFilters();
  }, [resetAllFilters]);

  return (
    <LibraryContext.Provider
      value={{
        allAssets,
        displayAssets,
        favouriteAssets,
        collections,
        activity,
        isLoading,
        searchQuery,
        setSearchQuery,
        activeFilters,
        setFilter,
        clearFilter,
        resetAllFilters,
        removeFilterChip,
        activeFilterChips,
        executeTraditionalSearch,
        executeAISearch,
        applyRefinement,
        isAiSearchActive,
        aiMessages,
        isAiPanelOpen,
        setIsAiPanelOpen,
        isSidebarOpen,
        setIsSidebarOpen,
        currentInterpretedAttributes,
        currentRefinements,
        clearAiConversation,
        viewMode,
        setViewMode,
        sortBy,
        setSortBy,
        selectedAssetIds,
        toggleSelectAsset,
        selectAllVisible,
        clearSelection,
        downloadSelectedZip,
        downloadSingleAsset,
        exportSelectedCSV,
        copySelectedIdentifiers,
        addSelectedToCollection,
        previewAsset,
        setPreviewAsset,
        isUploadModalOpen,
        setIsUploadModalOpen,
        isMobileFilterOpen,
        setIsMobileFilterOpen,
        totalIndexed,
        matchCount,
        queryTimeMs,
        toggleFavourite,
        uploadNewAssets,
        refreshLibrary
      }}
    >
      {children}
    </LibraryContext.Provider>
  );
};

export const useLibrary = (): LibraryContextType => {
  const context = useContext(LibraryContext);
  if (!context) {
    throw new Error('useLibrary must be used within a LibraryProvider');
  }
  return context;
};
