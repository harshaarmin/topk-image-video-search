import { VideoQueryAttributes } from '../../types/video';

const SYNONYMS: Record<string, string> = {
  // Subjects
  car: 'car',
  cars: 'car',
  automobile: 'car',
  vehicle: 'car',
  vehicles: 'car',
  sneaker: 'sneakers',
  sneakers: 'sneakers',
  shoe: 'sneakers',
  shoes: 'sneakers',
  footwear: 'sneakers',
  handbag: 'handbag',
  handbags: 'handbag',
  bag: 'handbag',
  bags: 'handbag',
  purse: 'handbag',
  jacket: 'jacket',
  jackets: 'jacket',
  blazer: 'jacket',
  presenter: 'presenter',
  speaker: 'presenter',
  host: 'presenter',
  cyclist: 'cyclist',
  bicycle: 'bicycle',
  bike: 'bicycle',

  // Actions
  driving: 'driving',
  drive: 'driving',
  cruising: 'driving',
  cruise: 'driving',
  walking: 'walking',
  walk: 'walking',
  striding: 'walking',
  running: 'running',
  jogging: 'running',
  talking: 'speaking',
  speaking: 'speaking',
  discussing: 'speaking',

  // Locations
  coastal: 'coastal',
  coast: 'coastal',
  coastline: 'coastal',
  seaside: 'coastal',
  beach: 'coastal',
  ocean: 'ocean',
  sea: 'ocean',
  water: 'ocean',
  waves: 'ocean',
  highway: 'highway',
  road: 'highway',
  freeway: 'highway',
  mountain: 'mountain',
  mountains: 'mountain',
  alpine: 'mountain',
  urban: 'urban',
  city: 'urban',
  downtown: 'urban',
  studio: 'studio',
  interior: 'interior',
  office: 'interior',
  workspace: 'interior',

  // Shot Types
  wide: 'wide',
  panoramic: 'wide',
  panorama: 'wide',
  scenic: 'wide',
  establishing: 'wide',
  aerial: 'aerial',
  drone: 'aerial',
  birdseye: 'aerial',
  overhead: 'aerial',
  closeup: 'close-up',
  close: 'close-up',
  macro: 'close-up',
  tight: 'close-up',
  tracking: 'tracking',
  profile: 'side view',
  side: 'side view'
};

export function parseVideoQuery(text: string, previousContext?: Partial<VideoQueryAttributes>): {
  attributes: VideoQueryAttributes;
  detectedCategory?: string;
} {
  const clean = text.toLowerCase().replace(/[^\w\s-]/g, ' ');
  const words = clean.split(/\s+/).filter(Boolean);

  const subjects = new Set<string>(previousContext?.subjects || []);
  const actions = new Set<string>(previousContext?.actions || []);
  const locations = new Set<string>(previousContext?.locations || []);
  const shotTypes = new Set<string>(previousContext?.shotTypes || []);
  const scenes = new Set<string>(previousContext?.scenes || []);

  let detectedCategory: string | undefined;

  for (const w of words) {
    // Subject checks
    if (['car', 'vehicle', 'automobile', 'supercar', 'hypercar'].includes(w)) subjects.add('Car');
    if (['sneaker', 'sneakers', 'shoe', 'shoes', 'footwear'].includes(w)) {
      subjects.add('Sneakers');
      detectedCategory = 'Product';
    }
    if (['handbag', 'handbags', 'bag', 'bags', 'purse'].includes(w)) {
      subjects.add('Handbag');
      detectedCategory = 'Product';
    }
    if (['presenter', 'speaker', 'interview', 'physicist', 'director'].includes(w)) {
      subjects.add('Presenter');
      detectedCategory = 'Interview';
    }
    if (['ocean', 'sea', 'waves', 'coral', 'reef'].includes(w)) subjects.add('Ocean');
    if (['mountain', 'mountains', 'alpine', 'peak', 'glacier'].includes(w)) {
      subjects.add('Mountain');
      detectedCategory = 'Nature';
    }
    if (['coffee', 'espresso', 'barista', 'latte', 'roasting', 'sourdough', 'bread', 'baking', 'sushi', 'omakase'].includes(w)) {
      subjects.add('Culinary');
      detectedCategory = 'Culinary';
    }
    if (['racing', 'pitstop', 'track', 'f1', 'speed'].includes(w)) {
      subjects.add('Racing');
      detectedCategory = 'Sports';
    }
    if (['surfing', 'surf', 'wave', 'mtb', 'biking', 'kayak'].includes(w)) {
      subjects.add('Sports');
      detectedCategory = 'Sports';
    }
    if (['drone', 'aerial'].includes(w)) {
      shotTypes.add('Aerial');
      detectedCategory = 'Aerial';
    }
    if (['watch', 'keyboard', 'phone', 'robot', 'robotics'].includes(w)) {
      subjects.add('Tech');
      detectedCategory = 'Studio';
    }
    if (['fashion', 'runway', 'model', 'couture'].includes(w)) {
      subjects.add('Fashion');
      detectedCategory = 'Fashion';
    }
    if (['city', 'skyline', 'traffic'].includes(w)) subjects.add('City');
    if (['building', 'buildings', 'skyscraper', 'skyscrapers', 'architecture'].includes(w)) {
      subjects.add('Building');
      locations.add('City');
      detectedCategory = 'Architecture';
    }

    // Action checks
    if (['driving', 'drive', 'cruising', 'cruise'].includes(w)) actions.add('Driving');
    if (['walking', 'walk', 'stride'].includes(w)) actions.add('Walking');
    if (['running', 'jogging'].includes(w)) actions.add('Running');
    if (['speaking', 'talking', 'interview'].includes(w)) actions.add('Speaking');

    // Location checks
    if (['coastal', 'coast', 'coastline', 'seaside', 'beach'].includes(w)) locations.add('Coastal');
    if (['ocean', 'sea'].includes(w)) locations.add('Ocean');
    if (['highway', 'road'].includes(w)) locations.add('Highway');
    if (['mountain', 'mountains', 'alpine'].includes(w)) locations.add('Mountain');
    if (['urban', 'city', 'downtown'].includes(w)) locations.add('Urban');
    if (['studio'].includes(w)) locations.add('Studio');
    if (['interior', 'office', 'workspace'].includes(w)) locations.add('Interior');

    // Shot types
    if (['wide', 'panoramic', 'panorama', 'scenic'].includes(w)) shotTypes.add('Wide');
    if (['aerial', 'drone'].includes(w)) shotTypes.add('Aerial');
    if (['close', 'closeup', 'close-up', 'tight', 'macro'].includes(w)) shotTypes.add('Close-up');
    if (['tracking'].includes(w)) shotTypes.add('Tracking');
    if (['side', 'profile'].includes(w)) shotTypes.add('Side view');
  }

  // Preset detection for coastal car driving
  if (clean.includes('coastal') && (clean.includes('car') || clean.includes('driving'))) {
    detectedCategory = 'Campaign';
    subjects.add('Car');
    actions.add('Driving');
    locations.add('Coastal');
    if (clean.includes('wide') || clean.includes('scenic')) {
      shotTypes.add('Wide');
      scenes.add('Scenic');
    }
  }

  return {
    attributes: {
      subjects: Array.from(subjects),
      actions: Array.from(actions),
      locations: Array.from(locations),
      shotTypes: Array.from(shotTypes),
      scenes: Array.from(scenes),
      excludePeople: clean.includes('no people') || clean.includes('without people')
    },
    detectedCategory
  };
}
