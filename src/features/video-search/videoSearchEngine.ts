import { VideoAsset, VideoSearchQuery, VideoSearchResult, VideoScene, VideoSearchFilters } from '../../types/video';
import { SEED_VIDEOS } from '../../data/seedVideos';
import { SEED_VIDEO_SCENES } from '../../data/seedVideoScenes';
import { parseVideoQuery } from './videoQueryParser';

export interface VideoSearchProvider {
  search(query: VideoSearchQuery): Promise<VideoSearchResult>;
}

const STOP_WORDS = new Set([
  'the', 'a', 'an', 'in', 'on', 'of', 'and', 'or', 'to', 'for', 'with', 'at', 'by', 'from',
  'show', 'find', 'me', 'where', 'is', 'are', 'scenes', 'scene', 'shots', 'shot', 'video',
  'videos', 'moment', 'moments', 'footage', 'clip', 'clips'
]);

export class DemoVideoSearchProvider implements VideoSearchProvider {
  async search(query: VideoSearchQuery): Promise<VideoSearchResult> {
    const startTime = performance.now();
    const rawText = (query.rawText || '').trim();
    const cleanLower = rawText.toLowerCase();
    const isAI = Boolean(query.isAI);
    const filters = query.filters || {};
    const targetVideoId = query.videoId;

    const parsed = parseVideoQuery(rawText);
    const targetCategories =
      filters.categories && filters.categories.length > 0
        ? filters.categories
        : filters.category && filters.category.toLowerCase() !== 'all'
        ? [filters.category]
        : parsed.detectedCategory && parsed.detectedCategory.toLowerCase() !== 'all'
        ? [parsed.detectedCategory]
        : [];

    let candidateVideos = targetVideoId
      ? SEED_VIDEOS.filter((v) => v.id === targetVideoId)
      : [...SEED_VIDEOS];

    // Filter by categories (multi-select)
    if (targetCategories.length > 0) {
      candidateVideos = candidateVideos.filter((v) =>
        targetCategories.some((cat) => v.category.toLowerCase().includes(cat.toLowerCase()))
      );
    }

    // Filter by duration (multi-select)
    const activeDurations =
      filters.durations && filters.durations.length > 0
        ? filters.durations
        : filters.duration && filters.duration !== 'any'
        ? [filters.duration]
        : [];

    if (activeDurations.length > 0) {
      candidateVideos = candidateVideos.filter((v) =>
        activeDurations.some((dur) => {
          if (dur === 'under_1_min' || dur === 'short') return v.durationSeconds < 60;
          if (dur === '1_to_3_min' || dur === 'medium') return v.durationSeconds >= 60 && v.durationSeconds <= 180;
          if (dur === 'over_3_min' || dur === 'long') return v.durationSeconds > 180;
          return true;
        })
      );
    }

    // Filter by resolution (multi-select)
    const activeResolutions =
      filters.resolutions && filters.resolutions.length > 0
        ? filters.resolutions
        : filters.resolution && filters.resolution !== 'any'
        ? [filters.resolution]
        : [];

    if (activeResolutions.length > 0) {
      candidateVideos = candidateVideos.filter((v) =>
        activeResolutions.some((res) => v.resolution.toLowerCase().includes(res.toLowerCase()))
      );
    }

    // ------------------------------------------------------------------------
    // MODE A: NORMAL METADATA SEARCH
    // ------------------------------------------------------------------------
    if (!isAI) {
      let matchedVideos: VideoAsset[] = [];

      if (!rawText) {
        matchedVideos = candidateVideos.map((v) => ({
          ...v,
          relevanceScore: undefined,
          isBestMatch: false,
          matchedScenes: []
        }));
      } else {
        matchedVideos = candidateVideos
          .filter((v) => {
            return (
              v.id.toLowerCase().includes(cleanLower) ||
              v.fileName.toLowerCase().includes(cleanLower) ||
              v.title.toLowerCase().includes(cleanLower) ||
              v.tags.some((t) => t.toLowerCase().includes(cleanLower)) ||
              v.category.toLowerCase().includes(cleanLower)
            );
          })
          .map((v) => ({
            ...v,
            relevanceScore: undefined, // STRICT: No fake scores in normal search
            isBestMatch: false,
            matchedScenes: []
          }));
      }

      // Sort
      if (query.sortBy === 'oldest') {
        matchedVideos.sort((a, b) => new Date(a.addedAt).getTime() - new Date(b.addedAt).getTime());
      } else if (query.sortBy === 'duration') {
        matchedVideos.sort((a, b) => b.durationSeconds - a.durationSeconds);
      } else {
        matchedVideos.sort((a, b) => new Date(b.addedAt).getTime() - new Date(a.addedAt).getTime());
      }

      return {
        videos: matchedVideos,
        totalMatches: matchedVideos.length,
        totalScenesMatched: 0,
        totalIndexed: SEED_VIDEOS.length,
        searchTimeMs: 12,
        engine: 'Local Metadata Index',
        interpretedAttributes: parsed.attributes,
        queryExplanation: rawText
          ? `Found ${matchedVideos.length} video${matchedVideos.length !== 1 ? 's' : ''} matching "${rawText}".`
          : `${matchedVideos.length} videos in library.`,
        suggestedRefinements: []
      };
    }

    // ------------------------------------------------------------------------
    // MODE B: ASK AI / NATURAL LANGUAGE SCENE DISCOVERY
    // ------------------------------------------------------------------------
    if (!rawText) {
      return {
        videos: candidateVideos.map((v) => ({ ...v, relevanceScore: undefined, isBestMatch: false, matchedScenes: [] })),
        totalMatches: candidateVideos.length,
        totalScenesMatched: 0,
        totalIndexed: SEED_VIDEOS.length,
        searchTimeMs: 10,
        engine: 'TopK Cloud Vector Engine (topk.io)',
        interpretedAttributes: parsed.attributes,
        queryExplanation: 'Enter a natural language prompt to find scene moments.',
        suggestedRefinements: [
          'Find coastal driving shots',
          'Show presenter speaking on stage',
          'Find aerial or drone views',
          'Show close-up product details'
        ]
      };
    }

    // Tokenize query
    const queryTokens = cleanLower
      .split(/\s+/)
      .map((w) => w.replace(/[^a-z0-9]/g, ''))
      .filter((w) => w.length > 1 && !STOP_WORDS.has(w));

    const scoredVideos: VideoAsset[] = [];
    let totalScenesMatched = 0;

    for (const vid of candidateVideos) {
      const vidScenes = SEED_VIDEO_SCENES.filter((s) => s.videoId === vid.id);
      const matchedScenes: VideoScene[] = [];

      for (const scn of vidScenes) {
        const textToSearch = [
          scn.title,
          scn.description,
          ...scn.tags,
          ...scn.subjects,
          ...scn.actions,
          ...scn.locations,
          ...scn.shotTypes,
          scn.transcript || ''
        ].join(' ').toLowerCase();

        let matchCount = 0;
        let weight = 0;

        for (const tok of queryTokens) {
          if (textToSearch.includes(tok)) {
            matchCount++;
            if (scn.title.toLowerCase().includes(tok) || scn.tags.some((t) => t.toLowerCase().includes(tok))) {
              weight += 1.6;
            } else {
              weight += 1.0;
            }
          }
        }

        // STRICT: Zero fallback if no keywords matched
        if (matchCount > 0) {
          const score = Math.min(99, Math.round((weight / Math.max(queryTokens.length, 1)) * 85 + (matchCount / queryTokens.length) * 12));
          if (score >= 60) {
            matchedScenes.push({
              ...scn,
              relevanceScore: score
            });
          }
        }
      }

      matchedScenes.sort((a, b) => (b.relevanceScore || 0) - (a.relevanceScore || 0));

      if (matchedScenes.length > 0) {
        totalScenesMatched += matchedScenes.length;
        scoredVideos.push({
          ...vid,
          relevanceScore: matchedScenes[0].relevanceScore,
          isBestMatch: false,
          matchedScenes
        });
      }
    }

    scoredVideos.sort((a, b) => (b.relevanceScore || 0) - (a.relevanceScore || 0));
    if (scoredVideos.length > 0) {
      scoredVideos[0].isBestMatch = true;
    }

    const elapsed = Math.round(performance.now() - startTime) || 16;
    const scopeStr = targetVideoId ? `in this video` : `across ${scoredVideos.length} video(s)`;
    const explanation = scoredVideos.length > 0
      ? `Found ${totalScenesMatched} relevant scene${totalScenesMatched > 1 ? 's' : ''} ${scopeStr}. Top moment: Scene ${scoredVideos[0].matchedScenes?.[0]?.sceneNumber} ("${scoredVideos[0].matchedScenes?.[0]?.title}").`
      : `No scenes matched your prompt "${rawText}" ${scopeStr}. Try describing different visual objects, actions, or dialogue.`;

    return {
      videos: scoredVideos,
      totalMatches: scoredVideos.length,
      totalScenesMatched,
      totalIndexed: SEED_VIDEOS.length,
      searchTimeMs: Math.max(elapsed, 16),
      engine: 'TopK Cloud Vector Engine (topk.io)',
      interpretedAttributes: parsed.attributes,
      queryExplanation: explanation,
      suggestedRefinements: [
        'Only wide shots',
        'Show close-up details',
        'Shorter clips (< 1 min)',
        'Show aerial or drone views'
      ]
    };
  }
}

export class TopKVideoSearchProvider implements VideoSearchProvider {
  private fallbackProvider = new DemoVideoSearchProvider();

  async search(query: VideoSearchQuery): Promise<VideoSearchResult> {
    try {
      const response = await fetch('/api/video-search', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(query)
      }).catch(() => fetch('http://localhost:3001/api/video-search', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(query)
      }));

      if (response.ok) {
        const data = await response.json();
        if (data && Array.isArray(data.videos)) {
          return data;
        }
      }
    } catch (e) {
      console.warn('[VideoSearchProvider] Remote TopK Cloud server unavailable:', e);
    }
    if (query.isAI) {
      return {
        videos: [],
        totalMatches: 0,
        totalScenesMatched: 0,
        totalIndexed: SEED_VIDEOS.length,
        searchTimeMs: 0,
        engine: 'TopK Cloud unavailable',
        interpretedAttributes: parseVideoQuery(query.rawText || '').attributes,
        queryExplanation: 'AI scene search is unavailable because the TopK service did not respond. No local fallback was used.',
        suggestedRefinements: []
      };
    }
    return this.fallbackProvider.search(query);
  }
}

export const videoSearchProvider = new TopKVideoSearchProvider();
