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
  // Stored asset count in the TopK Cloud indexed library (capped at 50)
  simulatedTotalIndexedAssets: 50,
  defaultQueryTimeMs: 24,
  initialQuery: 'red sneakers on a white background, studio shots only',
  initialFilters: {
    category: 'Footwear',
    dominantColor: 'red',
    background: 'white'
  }
};
