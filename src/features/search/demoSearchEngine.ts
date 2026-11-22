import { Asset, SearchQuery, SearchResult, SearchFilters, RefinementOption } from '../../types';
import {
  extractQueryAttributes,
  assetMatchesColor,
  assetMatchesCategory
} from './queryParser';
import { calculateRelevance, normalizeRelevanceScore } from './relevanceScoring';
import { DEMO_SCENARIOS } from './demoQueries';
import { DEMO_CONFIG } from '../../data/demoConfig';

export interface SearchProvider {
  search(query: SearchQuery, allAssets: Asset[]): Promise<SearchResult>;
}

export class PgVectorHybridSearchProvider implements SearchProvider {
  private fallbackProvider = new DemoSearchProvider();

  async search(query: SearchQuery, allAssets: Asset[]): Promise<SearchResult> {
    const rawText = query.rawText?.trim() || '';
    const isAI = query.isAI ?? false;

    // Attempt live pgvector API server first
    try {
      const response = await fetch('/api/search', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          rawText,
          isAI,
          filters: query.filters || {},
          sortBy: query.sortBy || 'relevance'
        })
      }).catch(() => fetch('http://localhost:3001/api/search', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          rawText,
          isAI,
          filters: query.filters || {},
          sortBy: query.sortBy || 'relevance'
        })
      }));

      if (response.ok) {
        const data = await response.json();
        // If results returned from pgvector, return them directly
        if (data && Array.isArray(data.assets)) {
          return {
            assets: data.assets,
            totalMatches: data.totalMatches,
            totalIndexed: DEMO_CONFIG.simulatedTotalIndexedAssets,
            searchTimeMs: data.searchTimeMs,
            interpretedAttributes: data.interpretedAttributes,
            queryExplanation: data.queryExplanation,
            suggestedRefinements: [
              {
                id: 'ref-landscape',
                label: 'Only landscape images',
                iconName: 'image' as const,
                apply: { orientation: 'landscape' },
                aiPrompt: 'Show only landscape orientation images'
              },
              {
                id: 'ref-no-people',
                label: 'Exclude images with people',
                iconName: 'user-x' as const,
                apply: { excludePeople: true },
                aiPrompt: 'Exclude images with people'
              },
              {
                id: 'ref-recent-30',
                label: 'Added in the last 30 days',
                iconName: 'calendar' as const,
                apply: { addedDate: 'last_30_days' },
                aiPrompt: 'Added in the last 30 days'
              }
            ]
          };
        }
      }
    } catch {
      // Backend not running or offline: seamless zero-downtime fallback
    }

    // Fallback to client-side deterministic search engine
    return this.fallbackProvider.search(query, allAssets);
  }
}

export class DemoSearchProvider implements SearchProvider {
  async search(query: SearchQuery, allAssets: Asset[]): Promise<SearchResult> {
    const startTime = performance.now();
    const rawText = query.rawText?.trim() || '';
    const isAI = query.isAI ?? false;
    let appliedFilters: SearchFilters = { ...(query.filters || {}) };

    let interpretedAttributes = undefined;
    let queryExplanation: string | undefined = undefined;
    let suggestedRefinements: RefinementOption[] | undefined = undefined;

    // Parse the query string into structured attributes
    const parsed = extractQueryAttributes(rawText);

    // 1. Natural Language / AI Search branch
    if (isAI && rawText) {
      const lowerText = rawText.toLowerCase().trim();

      // Check for matching predefined demo scenario
      let matchedScenario = undefined;
      if (
        (lowerText.includes('sneaker') || lowerText.includes('shoe')) &&
        (lowerText.includes('white background') || lowerText.includes('red') || lowerText.includes('studio'))
      ) {
        matchedScenario = DEMO_SCENARIOS.sneakers;
      } else if (
        lowerText.includes('jacket') ||
        (lowerText.includes('apparel') && lowerText.includes('black'))
      ) {
        matchedScenario = DEMO_SCENARIOS.jackets;
      } else if (
        lowerText.includes('handbag') ||
        lowerText.includes('leather bag') ||
        (lowerText.includes('accessories') && lowerText.includes('bag'))
      ) {
        matchedScenario = DEMO_SCENARIOS.handbags;
      } else if (
        lowerText.includes('portrait') ||
        lowerText.includes('window light') ||
        lowerText.includes('face')
      ) {
        matchedScenario = DEMO_SCENARIOS.portraits;
      } else if (
        lowerText.includes('architecture') ||
        lowerText.includes('coastal') ||
        lowerText.includes('building')
      ) {
        matchedScenario = DEMO_SCENARIOS.architecture;
      }

      if (matchedScenario) {
        interpretedAttributes = matchedScenario.interpreted;
        queryExplanation = matchedScenario.explanation;
        suggestedRefinements = matchedScenario.refinements;
        appliedFilters = {
          ...matchedScenario.filters,
          ...appliedFilters // user explicit overrides
        };
      } else {
        // Dynamic AI query parsing
        interpretedAttributes = parsed.interpreted;
        appliedFilters = {
          ...parsed.filters,
          ...appliedFilters
        };
        suggestedRefinements = [
          {
            id: 'ref-landscape',
            label: 'Only landscape images',
            iconName: 'image' as const,
            apply: { orientation: 'landscape' },
            aiPrompt: 'Show only landscape orientation images'
          },
          {
            id: 'ref-no-people',
            label: 'Exclude images with people',
            iconName: 'user-x' as const,
            apply: { excludePeople: true },
            aiPrompt: 'Exclude images with people'
          },
          {
            id: 'ref-recent-30',
            label: 'Added in the last 30 days',
            iconName: 'calendar' as const,
            apply: { addedDate: 'last_30_days' },
            aiPrompt: 'Added in the last 30 days'
          }
        ];
      }
    } else if (rawText) {
      // Traditional Search with rawText: provide interpreted attributes for UI reflection
      if (parsed.detectedCategory || parsed.detectedColor || parsed.detectedBackground) {
        interpretedAttributes = parsed.interpreted;
      }
    }

    // Determine target constraints from appliedFilters and parsed attributes
    const targetCategory = appliedFilters.category || (!isAI && parsed.detectedCategory ? parsed.detectedCategory : null);
    const targetColor = appliedFilters.dominantColor || (!isAI && parsed.detectedColor ? parsed.detectedColor : null);
    const targetBackground = appliedFilters.background || (!isAI && parsed.detectedBackground ? parsed.detectedBackground : null);
    const targetOrientation =
      appliedFilters.orientation && appliedFilters.orientation !== 'any'
        ? appliedFilters.orientation
        : !isAI && parsed.detectedOrientation
        ? parsed.detectedOrientation
        : null;
    const shouldExcludePeople = appliedFilters.excludePeople || (!isAI && parsed.excludePeople);

    // 2. Strict Filter Dataset
    const filtered = allAssets.filter(asset => {
      // Exact ID / Filename match bypasses general keyword matching
      const lowerRaw = rawText.toLowerCase();
      if (asset.id.toLowerCase() === lowerRaw || asset.fileName.toLowerCase() === lowerRaw) {
        return true;
      }

      // Category constraint
      if (targetCategory) {
        if (!assetMatchesCategory(asset, targetCategory)) {
          return false;
        }
      }

      // Dominant color constraint - strictly enforced
      if (targetColor) {
        if (!assetMatchesColor(asset, targetColor)) {
          return false;
        }
      }

      // Background constraint
      if (targetBackground) {
        if (asset.background.toLowerCase() !== targetBackground.toLowerCase()) {
          return false;
        }
      }

      // Orientation constraint
      if (targetOrientation && targetOrientation !== 'any') {
        if (asset.orientation !== targetOrientation) {
          return false;
        }
      }

      // People exclusion
      if (shouldExcludePeople) {
        if (asset.hasPeople) {
          return false;
        }
      }

      // Added date filter
      if (appliedFilters.addedDate && appliedFilters.addedDate !== 'any_time') {
        const assetDate = new Date(asset.addedAt).getTime();
        const now = new Date('2026-10-18T12:00:00Z').getTime(); // Anchored demo date
        const daysAgo = (now - assetDate) / (1000 * 60 * 60 * 24);
        if (appliedFilters.addedDate === 'last_7_days' && daysAgo > 7) return false;
        if (appliedFilters.addedDate === 'last_30_days' && daysAgo > 30) return false;
      }

      // Explicit tags filter
      if (appliedFilters.tags && appliedFilters.tags.length > 0) {
        const matchesTags = appliedFilters.tags.some(reqTag => {
          const lowerReq = reqTag.toLowerCase();
          return (
            asset.tags.some(t => t.toLowerCase().includes(lowerReq)) ||
            asset.style.some(s => s.toLowerCase().includes(lowerReq)) ||
            asset.background.toLowerCase().includes(lowerReq)
          );
        });
        if (!matchesTags) return false;
      }

      // In traditional search: match any remaining specific content keywords (e.g. "nike", "retro", "runner")
      if (!isAI && parsed.contentKeywords.length > 0) {
        for (const kw of parsed.contentKeywords) {
          const kwRegex = new RegExp(`\\b${kw}`, 'i');
          const inTitle = kwRegex.test(asset.title);
          const inTags = asset.tags.some(t => kwRegex.test(t));
          const inStyle = asset.style.some(s => kwRegex.test(s));
          const inId = asset.id.toLowerCase().includes(kw);
          const inFileName = asset.fileName.toLowerCase().includes(kw);

          if (!inTitle && !inTags && !inStyle && !inId && !inFileName) {
            return false;
          }
        }
      }

      return true;
    });

    // 3. Relevance Scoring & Sorting
    const isSneakerScenario =
      (targetColor === 'red' || (parsed.detectedColor === 'red')) &&
      (targetCategory === 'Footwear' || (parsed.detectedCategory === 'Footwear'));

    const scored = filtered.map(asset => {
      const rawScore = calculateRelevance(asset, rawText, appliedFilters, interpretedAttributes);
      return { asset, rawScore };
    });

    // Sort order
    if (query.sortBy === 'newest') {
      scored.sort((a, b) => new Date(b.asset.addedAt).getTime() - new Date(a.asset.addedAt).getTime());
    } else if (query.sortBy === 'oldest') {
      scored.sort((a, b) => new Date(a.asset.addedAt).getTime() - new Date(b.asset.addedAt).getTime());
    } else if (query.sortBy === 'resolution') {
      scored.sort((a, b) => b.asset.resolution.localeCompare(a.asset.resolution));
    } else {
      // Relevance sort (default)
      scored.sort((a, b) => {
        // Preferred ranking for red sneakers on white background
        if (isSneakerScenario) {
          const redSneakerOrder = [
            'SNK-0412', 'SNK-0087', 'SNK-0733', 'SNK-0215',
            'SNK-0345', 'SNK-0456', 'SNK-0904'
          ];
          const indexA = redSneakerOrder.indexOf(a.asset.id);
          const indexB = redSneakerOrder.indexOf(b.asset.id);
          if (indexA !== -1 && indexB !== -1) return indexA - indexB;
          if (indexA !== -1) return -1;
          if (indexB !== -1) return 1;
        }
        if (b.rawScore !== a.rawScore) {
          return b.rawScore - a.rawScore;
        }
        return a.asset.id.localeCompare(b.asset.id); // Deterministic tie-breaker
      });
    }

    const hasActiveSearch = Boolean(
      rawText ||
      isAI ||
      targetCategory ||
      targetColor ||
      (targetOrientation && targetOrientation !== 'any') ||
      (appliedFilters.tags && appliedFilters.tags.length > 0)
    );

    // Attach normalized scores & best match indicator
    const resultAssets = scored.map((item, index) => {
      const pct = normalizeRelevanceScore(
        item.rawScore,
        index,
        scored.length,
        isSneakerScenario,
        item.asset.id
      );

      return {
        ...item.asset,
        relevanceScore: hasActiveSearch ? pct : undefined,
        isBestMatch: hasActiveSearch && index === 0 && (isAI || item.rawScore > 30)
      };
    });

    const elapsed = Math.round(performance.now() - startTime) || DEMO_CONFIG.defaultQueryTimeMs;

    if (!queryExplanation) {
      if (resultAssets.length > 0) {
        queryExplanation = `Found ${resultAssets.length} matching image${resultAssets.length > 1 ? 's' : ''} in your library. Ranked by visual relevance.`;
      } else {
        queryExplanation = 'No images matched your query and filter criteria. Try broadening your attributes.';
      }
    }

    return {
      assets: resultAssets,
      totalMatches: resultAssets.length,
      totalIndexed: DEMO_CONFIG.simulatedTotalIndexedAssets,
      searchTimeMs: Math.max(elapsed, DEMO_CONFIG.defaultQueryTimeMs),
      interpretedAttributes,
      queryExplanation,
      suggestedRefinements
    };
  }
}

export const searchProvider: SearchProvider = new PgVectorHybridSearchProvider();
