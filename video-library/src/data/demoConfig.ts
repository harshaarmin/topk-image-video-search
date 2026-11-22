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
  // Real dynamic asset count in the TopK indexed library
  simulatedTotalIndexedAssets: 99,
  defaultQueryTimeMs: 24,
  initialQuery: 'red sneakers on a white background, studio shots only',
  initialFilters: {
    category: 'Footwear',
    dominantColor: 'red',
    background: 'white'
  }
};
