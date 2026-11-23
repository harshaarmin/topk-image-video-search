import { SearchFilters, InterpretedAttributes, RefinementOption } from '../../types';

export interface DemoScenario {
  id: string;
  name: string;
  query: string;
  expectedCategory: string;
  expectedMatches: number;
  interpreted: InterpretedAttributes;
  filters: SearchFilters;
  explanation: string;
  refinements: RefinementOption[];
}

export const DEMO_SCENARIOS: Record<string, DemoScenario> = {
  sneakers: {
    id: 'sneakers',
    name: 'Red Sneakers Studio',
    query: 'red sneakers on a white background, studio shots only',
    expectedCategory: 'Footwear',
    expectedMatches: 21,
    interpreted: {
      subject: ['Sneakers'],
      category: 'Footwear',
      dominantColor: ['Red'],
      background: ['White background'],
      photographyStyle: ['Studio']
    },
    filters: {
      category: 'Footwear',
      dominantColor: 'red',
      background: 'white',
      tags: ['studio', 'white background']
    },
    explanation: 'I found 21 images out of 402 using TopK Cloud vector similarity. The best match is highlighted, and the top 21 are loaded.',
    refinements: [
      {
        id: 'ref-landscape',
        label: 'Only landscape images',
        iconName: 'image',
        apply: { orientation: 'landscape' },
        aiPrompt: 'Show only landscape orientation images'
      },
      {
        id: 'ref-no-people',
        label: 'Exclude images with people',
        iconName: 'user-x',
        apply: { excludePeople: true },
        aiPrompt: 'Exclude images containing people'
      },
      {
        id: 'ref-recent-30',
        label: 'Added in the last 30 days',
        iconName: 'calendar',
        apply: { addedDate: 'last_30_days' },
        aiPrompt: 'Show only assets added in the last 30 days'
      }
    ]
  },
  jackets: {
    id: 'jackets',
    name: 'Outdoor Black Jackets',
    query: 'Show black jackets photographed outdoors',
    expectedCategory: 'Apparel',
    expectedMatches: 12,
    interpreted: {
      subject: ['Jackets'],
      category: 'Apparel',
      dominantColor: ['Black'],
      background: ['Outdoor'],
      photographyStyle: ['Outdoor']
    },
    filters: {
      category: 'Apparel',
      dominantColor: 'black',
      background: 'outdoor'
    },
    explanation: 'Retrieved 12 matching outerwear assets with black colorway photographed in outdoor natural environments.',
    refinements: [
      {
        id: 'ref-app-portrait',
        label: 'Portrait orientation only',
        iconName: 'maximize',
        apply: { orientation: 'portrait' },
        aiPrompt: 'Show only vertical/portrait orientation images'
      },
      {
        id: 'ref-app-no-people',
        label: 'Exclude images with people',
        iconName: 'user-x',
        apply: { excludePeople: true },
        aiPrompt: 'Show jackets on flat lay without people'
      },
      {
        id: 'ref-recent-30',
        label: 'Added in the last 30 days',
        iconName: 'calendar',
        apply: { addedDate: 'last_30_days' },
        aiPrompt: 'Filter to additions from the last 30 days'
      }
    ]
  },
  handbags: {
    id: 'handbags',
    name: 'Leather Handbags',
    query: 'Find brown leather handbags with a neutral background',
    expectedCategory: 'Accessories',
    expectedMatches: 8,
    interpreted: {
      subject: ['Handbags'],
      category: 'Accessories',
      dominantColor: ['Brown'],
      background: ['Neutral background'],
      photographyStyle: ['Studio']
    },
    filters: {
      category: 'Accessories',
      dominantColor: 'brown',
      background: 'neutral'
    },
    explanation: 'Found 8 accessory records matching leather craftsmanship against neutral studio backdrops.',
    refinements: [
      {
        id: 'ref-acc-clean',
        label: 'Studio shots only',
        iconName: 'sparkles',
        apply: { tags: ['studio', 'clean'] },
        aiPrompt: 'Show only clean isolated studio product shots'
      },
      {
        id: 'ref-acc-neutral',
        label: 'Neutral backgrounds',
        iconName: 'image',
        apply: { background: 'neutral' },
        aiPrompt: 'Only keep neutral grey or sandstone backgrounds'
      },
      {
        id: 'ref-acc-closeup',
        label: 'Close-up views',
        iconName: 'maximize',
        apply: { tags: ['close-up'] },
        aiPrompt: 'Show close-up texture detail shots'
      }
    ]
  },
  portraits: {
    id: 'portraits',
    name: 'Editorial Portraits',
    query: 'Find portraits with natural window light and a neutral background',
    expectedCategory: 'Portraits',
    expectedMatches: 10,
    interpreted: {
      subject: ['Portraits'],
      category: 'Portraits',
      dominantColor: ['Neutral'],
      background: ['Neutral background'],
      photographyStyle: ['Natural lighting', 'Editorial']
    },
    filters: {
      category: 'Portraits',
      background: 'neutral',
      tags: ['natural lighting', 'window light']
    },
    explanation: 'Retrieved 10 editorial portraits taken with soft daylight and neutral studio staging.',
    refinements: [
      {
        id: 'ref-por-warm',
        label: 'Softer warm lighting',
        iconName: 'sparkles',
        apply: { dominantColor: 'yellow', tags: ['warm lighting'] },
        aiPrompt: 'Show portraits with warmer golden hour lighting'
      },
      {
        id: 'ref-por-candid',
        label: 'More candid expressions',
        iconName: 'image',
        apply: { tags: ['candid'] },
        aiPrompt: 'Filter to candid natural expressions'
      },
      {
        id: 'ref-por-minimal',
        label: 'Minimalist composition',
        iconName: 'sliders',
        apply: { tags: ['minimal'] },
        aiPrompt: 'Show minimal compositions'
      }
    ]
  },
  architecture: {
    id: 'architecture',
    name: 'Coastal Architecture',
    query: 'Show aerial images of modern coastal buildings',
    expectedCategory: 'Architecture',
    expectedMatches: 10,
    interpreted: {
      subject: ['Architecture'],
      category: 'Architecture',
      dominantColor: ['White', 'Blue'],
      background: ['Outdoor'],
      photographyStyle: ['Aerial', 'Modern', 'Coastal']
    },
    filters: {
      category: 'Architecture',
      tags: ['aerial', 'modern', 'coastal']
    },
    explanation: 'Found 10 architectural assets featuring contemporary coastal structures photographed from aerial perspectives.',
    refinements: [
      {
        id: 'ref-arc-landscape',
        label: 'Only landscape images',
        iconName: 'image',
        apply: { orientation: 'landscape' },
        aiPrompt: 'Restrict to wide landscape aspect ratios'
      },
      {
        id: 'ref-arc-minimal',
        label: 'Minimalist facades',
        iconName: 'sliders',
        apply: { tags: ['minimal'] },
        aiPrompt: 'Focus on minimal geometry and white facades'
      },
      {
        id: 'ref-arc-recent',
        label: 'Added in the last 30 days',
        iconName: 'calendar',
        apply: { addedDate: 'last_30_days' },
        aiPrompt: 'Filter to recent additions'
      }
    ]
  }
};
