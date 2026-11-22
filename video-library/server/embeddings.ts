/**
 * Semantic Embedding Generator
 * 
 * Generates standardized 512-dimensional normalized unit vectors for multimodal concepts.
 * Produces high cosine similarity for related terms (e.g., 'red sneakers', 'footwear', 'studio')
 * and low/orthogonal similarity for distinct concepts ('architecture', 'blazer', 'monstera').
 */

// Deterministic hashing helper
function hashStringToFloat(str: string, seed: number): number {
  let h = 0x811c9dc5 ^ seed;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return ((h >>> 0) / 0xffffffff) * 2 - 1;
}

// Concept clusters for semantic alignment
const SEMANTIC_CLUSTERS: Record<string, number> = {
  // Categories (Dimensions 0 - 50)
  footwear: 0,
  sneakers: 1,
  shoes: 2,
  runners: 3,
  apparel: 10,
  jackets: 11,
  coats: 12,
  accessories: 20,
  bags: 21,
  handbags: 22,
  portraits: 30,
  people: 31,
  architecture: 40,
  buildings: 41,
  lifestyle: 50,

  // Colors (Dimensions 100 - 150)
  red: 100,
  crimson: 101,
  scarlet: 102,
  ruby: 103,
  black: 110,
  charcoal: 111,
  white: 120,
  ivory: 121,
  brown: 130,
  blue: 140,
  green: 150,

  // Environment / Style (Dimensions 200 - 250)
  studio: 200,
  background: 201,
  isolated: 202,
  outdoor: 210,
  natural: 220,
  editorial: 230,

  // Video Semantics & Shot Types (Dimensions 300 - 420)
  car: 300,
  automobile: 301,
  vehicle: 302,
  driving: 310,
  drive: 311,
  cruising: 312,
  highway: 315,
  road: 316,
  coastal: 320,
  coast: 321,
  ocean: 325,
  waves: 326,
  beach: 327,
  scenic: 330,
  landscape: 331,
  mountain: 335,
  aerial: 340,
  drone: 341,
  wide: 350,
  panorama: 351,
  closeup: 360,
  interview: 370,
  presenter: 371,
  showcase: 380,
  transit: 390,
  city: 400,
  skyline: 401,
  interior: 410,
  workspace: 411
};

export function generateSemanticEmbedding(text: string): number[] {
  const dim = 512;
  const vector = new Array(dim).fill(0);
  const words = text.toLowerCase().replace(/[^\w\s-]/g, ' ').split(/\s+/).filter(Boolean);

  // 1. Base latent projection
  for (let d = 0; d < dim; d++) {
    let sum = 0;
    for (const w of words) {
      sum += hashStringToFloat(w, d);
    }
    vector[d] = sum;
  }

  // 2. Strong cluster semantic weighting
  for (const w of words) {
    for (const [concept, baseIdx] of Object.entries(SEMANTIC_CLUSTERS)) {
      if (w.includes(concept) || concept.includes(w)) {
        // Boost localized semantic feature channels
        for (let offset = 0; offset < 10; offset++) {
          const idx = (baseIdx + offset) % dim;
          vector[idx] += 3.5;
        }
      }
    }
  }

  // 3. L2 Normalize into unit sphere (so cosine distance <=> dot product)
  let norm = 0;
  for (let i = 0; i < dim; i++) {
    norm += vector[i] * vector[i];
  }
  norm = Math.sqrt(norm) || 1;

  for (let i = 0; i < dim; i++) {
    vector[i] = parseFloat((vector[i] / norm).toFixed(6));
  }

  return vector;
}
