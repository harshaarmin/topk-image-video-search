export type VideoCategory =
  | 'Product'
  | 'Lifestyle'
  | 'Interview'
  | 'B-roll'
  | 'Campaign'
  | string;

export type VideoDurationFilter = 'any' | 'short' | 'medium' | 'long' | 'under_1_min' | '1_to_3_min' | 'over_3_min';
export type VideoResolutionFilter = 'any' | '4K' | '1080p' | '720p';
export type VideoAddedFilter = 'last_7_days' | 'last_30_days' | 'any_time';

export interface VideoScene {
  id: string;
  videoId: string;
  sceneNumber: number;
  startSeconds: number;
  endSeconds: number;
  startTimeFormatted: string; // e.g. "00:12"
  endTimeFormatted: string;   // e.g. "00:28"
  durationSeconds: number;
  title: string;
  description: string;
  subjects: string[];
  actions: string[];
  locations: string[];
  shotTypes: string[];
  tags: string[];
  thumbnailUrl: string;
  transcript?: string;
  relevanceScore?: number;
}

export interface VideoAsset {
  id: string;
  fileName: string;
  title: string;
  videoUrl: string;
  thumbnailUrl: string;
  category: VideoCategory;
  tags: string[];
  durationSeconds: number;
  durationFormatted: string; // e.g. "02:14"
  width: number;
  height: number;
  resolution: string; // e.g. "1920 × 1080"
  frameRate?: number;
  fileSize: string;   // e.g. "24.5 MB"
  fileSizeBytes?: number;
  fileFormat: string; // e.g. "MP4"
  addedAt: string;
  isFavourite: boolean;
  collectionIds: string[];
  totalScenesCount: number;
  // Dynamic search state
  relevanceScore?: number;
  isBestMatch?: boolean;
  matchedScenes?: VideoScene[];
}

export interface VideoQueryAttributes {
  subjects: string[];
  actions: string[];
  locations: string[];
  shotTypes: string[];
  scenes: string[];
  duration?: string;
  excludePeople?: boolean;
}

export interface VideoSearchFilters {
  category: string | null;
  categories?: string[];
  duration: VideoDurationFilter | null;
  durations?: VideoDurationFilter[];
  resolution: VideoResolutionFilter | null;
  resolutions?: VideoResolutionFilter[];
  addedDate: VideoAddedFilter | string | null;
  shotType?: string | null;
  tags?: string[];
}

export interface VideoSearchQuery {
  rawText: string;
  isAI?: boolean;
  videoId?: string;
  scope?: 'all' | 'current';
  filters?: Partial<VideoSearchFilters>;
  sortBy?: 'relevance' | 'newest' | 'oldest' | 'duration' | 'resolution';
}

export interface VideoSearchItem {
  video: VideoAsset;
  relevanceScore?: number;
  isBestMatch: boolean;
  matchedScenes: VideoScene[];
}

export interface VideoSearchResult {
  videos: VideoAsset[];
  totalMatches: number;
  totalScenesMatched: number;
  totalIndexed: number;
  searchTimeMs: number;
  engine: string;
  interpretedAttributes: VideoQueryAttributes;
  queryExplanation: string;
  suggestedRefinements?: string[];
}

export interface VideoTranscriptItem {
  id: string;
  timestampSeconds: number;
  timestampFormatted: string;
  text: string;
  speaker?: string;
}

export interface AISceneMatch extends VideoScene {
  relevanceScore: number;
}

export interface VideoAISearchState {
  isActive: boolean;
  query: string;
  scope: 'all' | 'current';
  targetVideoId?: string;
  matchedVideos: VideoAsset[];
  matchedScenes: AISceneMatch[];
  totalMatches: number;
  totalScenesMatched: number;
  queryExplanation: string;
  isSearching: boolean;
  suggestedRefinements: string[];
}
