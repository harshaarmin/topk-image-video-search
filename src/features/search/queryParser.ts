import { InterpretedAttributes, SearchFilters, Orientation, Category, Asset } from '../../types';

export const COLOR_ALIASES: Record<string, string[]> = {
  red: ['red', 'crimson', 'scarlet', 'ruby', 'vermilion', 'carmine'],
  black: ['black', 'obsidian', 'charcoal', 'dark'],
  white: ['white', 'ivory', 'pure'],
  brown: ['brown', 'tan', 'cognac', 'caramel', 'chocolate'],
  blue: ['blue', 'navy', 'cobalt', 'indigo'],
  green: ['green', 'olive', 'forest'],
  yellow: ['yellow', 'amber', 'gold'],
  orange: ['orange', 'coral'],
  neutral: ['neutral', 'grey', 'gray', 'beige', 'sandstone']
};

export const CATEGORY_DEFINITIONS = [
  {
    category: 'Footwear' as Category,
    regex: /\b(sneaker|sneakers|shoe|shoes|runner|runners|trainer|trainers|kicks|footwear|court|high-top|low-top|slip-on|boot|boots|oxford|oxfords|loafer|loafers)\b/i,
    label: 'Sneakers'
  },
  {
    category: 'Apparel' as Category,
    regex: /\b(jacket|jackets|coat|coats|hoodie|hoodies|bomber|blazer|blazers|shirt|shirts|apparel|clothing|dress|outerwear)\b/i,
    label: 'Jackets'
  },
  {
    category: 'Accessories' as Category,
    regex: /\b(handbag|handbags|bag|bags|tote|totes|crossbody|purse|watch|watches|glasses|sunglasses|accessories|wallet|wallets)\b/i,
    label: 'Accessories'
  },
  {
    category: 'Portraits' as Category,
    regex: /\b(portrait|portraits|face|faces|model|headshot|person|people|woman|man)\b/i,
    label: 'Portraits'
  },
  {
    category: 'Architecture' as Category,
    regex: /\b(architecture|building|buildings|house|villa|pavilion|facade|facades|structure|concrete|coastal)\b/i,
    label: 'Architecture'
  },
  {
    category: 'Lifestyle' as Category,
    regex: /\b(lifestyle|coffee|desk|interior|skincare|ceramic|tableware|leaf|plant)\b/i,
    label: 'Lifestyle'
  },
  {
    category: 'Documents & Bills' as Category,
    regex: /\b(bill|bills|invoice|invoices|receipt|receipts|statement|statements|contract|contracts|tax|shipping|slip|slips|document|documents|utility|electric|water|subscription)\b/i,
    label: 'Documents & Bills'
  },
  {
    category: 'Electronics' as Category,
    regex: /\b(electronics|electronic|phone|phones|smartphone|smartphones|laptop|laptops|keyboard|keyboards|headphone|headphones|audio|camera|cameras|drone|drones|smartwatch|gadget|gadgets|mic|microphone|tablet)\b/i,
    label: 'Electronics'
  },
  {
    category: 'Culinary' as Category,
    regex: /\b(culinary|food|dish|recipe|pasta|sourdough|bread|croissant|croissants|espresso|coffee|latte|sushi|omakase|meal|snack|truffle|beverage)\b/i,
    label: 'Culinary'
  }
];

export const STOP_WORDS = new Set([
  'a', 'an', 'the', 'in', 'on', 'at', 'of', 'for', 'with', 'and', 'or', 'to',
  'from', 'by', 'shots', 'shot', 'only', 'photos', 'photo', 'images', 'image',
  'find', 'show', 'search', 'get', 'me', 'please', 'just', 'all', 'any', 'is', 'are'
]);

export interface ExtractedQueryAttributes {
  detectedCategory: Category | null;
  detectedColor: string | null;
  detectedBackground: string | null;
  detectedOrientation: Orientation | null;
  excludePeople: boolean;
  contentKeywords: string[];
  interpreted: InterpretedAttributes;
  filters: SearchFilters;
}

/**
 * Parses user query string (keyword search or natural language) into structured attributes.
 */
export function extractQueryAttributes(queryText: string): ExtractedQueryAttributes {
  const text = queryText.toLowerCase().trim();

  const interpreted: InterpretedAttributes = {
    subject: [],
    category: undefined,
    dominantColor: [],
    background: [],
    photographyStyle: [],
    orientation: null,
    excludePeople: false
  };

  const filters: SearchFilters = {
    category: null,
    dominantColor: null,
    background: null,
    orientation: 'any',
    tags: [],
    excludePeople: false
  };

  let detectedCategory: Category | null = null;
  let detectedColor: string | null = null;
  let detectedBackground: string | null = null;
  let detectedOrientation: Orientation | null = null;
  let excludePeople = false;

  // 1. Category extraction
  for (const catDef of CATEGORY_DEFINITIONS) {
    if (catDef.regex.test(text)) {
      detectedCategory = catDef.category;
      interpreted.category = catDef.category;
      interpreted.subject?.push(catDef.label);
      filters.category = catDef.category;
      break;
    }
  }

  // 2. Color extraction (must be standalone word)
  for (const [canonicalColor, aliases] of Object.entries(COLOR_ALIASES)) {
    let matched = false;
    for (const alias of aliases) {
      if (new RegExp(`\\b${alias}\\b`, 'i').test(text)) {
        detectedColor = canonicalColor;
        const capitalized = canonicalColor.charAt(0).toUpperCase() + canonicalColor.slice(1);
        if (!interpreted.dominantColor?.includes(capitalized)) {
          interpreted.dominantColor?.push(capitalized);
        }
        filters.dominantColor = canonicalColor;
        matched = true;
        break;
      }
    }
    if (matched) break;
  }

  // 3. Background extraction
  if (/\b(white background|white backdrop|isolated on white|clean background)\b/i.test(text)) {
    detectedBackground = 'white';
    interpreted.background?.push('White background');
    filters.background = 'white';
  } else if (/\b(neutral background|neutral backdrop|studio background|grey background)\b/i.test(text)) {
    detectedBackground = 'neutral';
    interpreted.background?.push('Neutral background');
    filters.background = 'neutral';
  } else if (/\b(outdoor|outdoors|nature|street|outside)\b/i.test(text)) {
    detectedBackground = 'outdoor';
    interpreted.background?.push('Outdoor');
    filters.background = 'outdoor';
  }

  // 4. Photography Style & Lighting
  if (/\b(studio shots?|studio photography|studio)\b/i.test(text)) {
    interpreted.photographyStyle?.push('Studio');
    filters.tags?.push('studio');
  }
  if (/\b(natural light|natural lighting|window light|daylight)\b/i.test(text)) {
    interpreted.photographyStyle?.push('Natural lighting');
    filters.tags?.push('natural lighting');
  }
  if (/\b(warm lighting|golden hour|amber glow|sunset)\b/i.test(text)) {
    interpreted.photographyStyle?.push('Warm lighting');
    filters.tags?.push('warm lighting');
  }
  if (/\b(minimal|minimalist|clean)\b/i.test(text)) {
    interpreted.photographyStyle?.push('Minimal');
    filters.tags?.push('minimalist');
  }
  if (/\b(editorial)\b/i.test(text)) {
    interpreted.photographyStyle?.push('Editorial');
    filters.tags?.push('editorial');
  }

  // 5. Orientation
  if (/\b(landscape|horizontal|wide)\b/i.test(text)) {
    detectedOrientation = 'landscape';
    interpreted.orientation = 'landscape';
    filters.orientation = 'landscape';
  } else if (/\b(portrait|vertical)\b/i.test(text) && detectedCategory !== 'Portraits') {
    detectedOrientation = 'portrait';
    interpreted.orientation = 'portrait';
    filters.orientation = 'portrait';
  } else if (/\b(square)\b/i.test(text)) {
    detectedOrientation = 'square';
    interpreted.orientation = 'square';
    filters.orientation = 'square';
  }

  // 6. People exclusion
  if (/\b(without people|no people|exclude people|no humans|nobody|isolated product)\b/i.test(text)) {
    excludePeople = true;
    interpreted.excludePeople = true;
    filters.excludePeople = true;
  }

  // 7. Extract remaining content keywords
  const rawTokens = text.replace(/[^\w\s-]/g, ' ').split(/\s+/).filter(Boolean);
  const contentKeywords = rawTokens.filter(word => {
    if (STOP_WORDS.has(word)) return false;
    if (detectedColor && COLOR_ALIASES[detectedColor]?.includes(word)) return false;
    if (detectedCategory) {
      const def = CATEGORY_DEFINITIONS.find(c => c.category === detectedCategory);
      if (def && def.regex.test(word)) return false;
    }
    if (word === 'studio' || word === 'background' || word === 'white' || word === 'shots' || word === 'shot') return false;
    return true;
  });

  return {
    detectedCategory,
    detectedColor,
    detectedBackground,
    detectedOrientation,
    excludePeople,
    contentKeywords,
    interpreted,
    filters
  };
}

/**
 * Checks whether an asset strictly matches a target color.
 * Uses exact dominantColor equality or whole-word regex on title and tags.
 * Crucially prevents words like "tailored", "structured", "textured" from matching "red".
 */
export function assetMatchesColor(asset: Asset, targetColor: string): boolean {
  const normTarget = targetColor.toLowerCase();
  const assetColor = (asset.dominantColor || '').toLowerCase();
  if (assetColor === normTarget) return true;

  // Exact tag equality
  if (asset.tags.some(t => t.toLowerCase() === normTarget)) return true;

  // Check aliases with whole word boundary
  const aliases = COLOR_ALIASES[normTarget] || [normTarget];
  for (const alias of aliases) {
    if (new RegExp(`\\b${alias}\\b`, 'i').test(asset.title)) return true;
    if (asset.tags.some(t => new RegExp(`\\b${alias}\\b`, 'i').test(t))) return true;
  }

  return false;
}

/**
 * Checks whether an asset strictly matches a target category.
 */
export function assetMatchesCategory(asset: Asset, targetCategory: string): boolean {
  const normCat = targetCategory.toLowerCase();
  if (asset.category.toLowerCase() === normCat) return true;

  const def = CATEGORY_DEFINITIONS.find(c => c.category.toLowerCase() === normCat);
  if (def) {
    if (def.regex.test(asset.title)) return true;
    if (asset.tags.some(t => def.regex.test(t))) return true;
  }

  return false;
}

/**
 * Fallback backward compatibility export for parseNaturalLanguageQuery.
 */
export function parseNaturalLanguageQuery(queryText: string): {
  interpreted: InterpretedAttributes;
  filters: SearchFilters;
} {
  const parsed = extractQueryAttributes(queryText);
  return {
    interpreted: parsed.interpreted,
    filters: parsed.filters
  };
}
