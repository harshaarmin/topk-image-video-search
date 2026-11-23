export interface DemoConfig {
  simulatedTotalIndexedAssets: number;
  defaultQueryTimeMs: number;
  initialQuery: string;
  initialFilters: {
    category: string;
    dominantColor: string;
    background: string;
  };
}

export const DEMO_CONFIG: DemoConfig = {
  // Stored asset count in the TopK Cloud indexed library (402 balanced assets across 6 categories)
  simulatedTotalIndexedAssets: 402,
  defaultQueryTimeMs: 24,
  initialQuery: 'red sneakers on a white background, studio shots only',
  initialFilters: {
    category: 'Footwear',
    dominantColor: 'red',
    background: 'white'
  }
};
