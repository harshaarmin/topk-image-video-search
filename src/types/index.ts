export type Orientation = 'any' | 'landscape' | 'portrait' | 'square';

export type DominantColor =
  | 'red'
  | 'orange'
  | 'yellow'
  | 'green'
  | 'blue'
  | 'black'
  | 'white'
  | 'neutral'
  | 'brown';

export type Category =
  | 'Footwear'
  | 'Apparel'
  | 'Accessories'
  | 'Lifestyle'
  | 'Campaign'
  | 'Architecture'
  | 'Portraits'
  | 'Documents & Bills'
  | 'Electronics'
  | 'Culinary'
  | string;

export interface Asset {
  id: string;
  fileName: string;
  title: string;
  imageUrl: string;
  thumbnailUrl?: string;
  category: Category | string;
  tags: string[];
  dominantColor: DominantColor | string;
  background: 'white' | 'neutral' | 'outdoor' | 'studio' | string;
  orientation: 'landscape' | 'portrait' | 'square';
  style: string[];
  hasPeople: boolean;
  resolution: string;
  fileSize: string;
  fileFormat: string;
  addedAt: string; // ISO date string
  collectionIds: string[];
  isFavourite: boolean;
  photographer?: string;
  // Dynamic search relevance
  relevanceScore?: number;
  isBestMatch?: boolean;
}

export interface Collection {
  id: string;
  name: string;
  description: string;
  assetIds: string[];
  coverImageUrl?: string;
  createdAt: string;
  updatedAt: string;
}

export type ActivityType =
  | 'search'
  | 'ai_query'
  | 'refinement'
  | 'upload'
  | 'download'
  | 'collection_created'
  | 'collection_updated'
  | 'saved_search';

export interface ActivityItem {
  id: string;
  type: ActivityType;
  title: string;
  description: string;
  timestamp: string;
  matchCount?: number;
  metadata?: {
    query?: string;
    assetIds?: string[];
    collectionId?: string;
    filters?: Partial<SearchFilters>;
  };
}

export interface SearchFilters {
  category?: Category | string | null;
  categories?: string[];
  orientation?: Orientation;
  dominantColor?: DominantColor | string | null;
  addedDate?: 'last_7_days' | 'last_30_days' | 'any_time';
  tags?: string[];
  excludePeople?: boolean;
  background?: string | null;
  style?: string | null;
}

export interface SearchQuery {
  rawText?: string;
  isAI?: boolean;
  filters?: SearchFilters;
  sortBy?: 'relevance' | 'newest' | 'oldest' | 'resolution';
}

export interface InterpretedAttributes {
  subject?: string[];
  category?: string;
  dominantColor?: string[];
  background?: string[];
  photographyStyle?: string[];
  orientation?: string | null;
  excludePeople?: boolean;
}

export interface SearchResult {
  assets: Asset[];
  totalMatches: number;
  totalIndexed: number;
  searchTimeMs: number;
  interpretedAttributes?: InterpretedAttributes;
  queryExplanation?: string;
  suggestedRefinements?: RefinementOption[];
}

export interface RefinementOption {
  id: string;
  label: string;
  iconName: 'image' | 'user-x' | 'calendar' | 'maximize' | 'sparkles' | 'sliders';
  apply: Partial<SearchFilters>;
  aiPrompt?: string;
}

export interface AIMessage {
  id: string;
  sender: 'user' | 'assistant';
  timestamp: string;
  text: string;
  resultCount?: number;
  totalIndexed?: number;
  interpretedAttributes?: InterpretedAttributes;
  suggestedRefinements?: RefinementOption[];
}

export * from './video';
