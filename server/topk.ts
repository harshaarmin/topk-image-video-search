import { Client } from 'topk-js';
import { text, f32Vector, vectorIndex, keywordIndex, int, bool } from 'topk-js/schema';
import { select, field, fn } from 'topk-js/query';
import { SEED_ASSETS } from '../src/data/seedAssets';
import { SEED_VIDEO_SCENES } from '../src/data/seedVideoScenes';
import { generateSemanticEmbedding } from './embeddings';

const TOPK_API_KEY = process.env.TOPK_API_KEY || 'JiwWM692iREqV1MJ6p41hisRkiXpfV5DaRyYJojM5TtvD';
const TOPK_REGION = process.env.TOPK_REGION || 'aws-us-east-1-elastica';

export const topkClient = new Client({
  apiKey: TOPK_API_KEY,
  region: TOPK_REGION,
  retryConfig: {
    maxRetries: 3,
    timeout: 15000,
  }
});

export const IMAGE_COLLECTION = 'topk_image_assets';
export const SCENE_COLLECTION = 'topk_video_scenes';

export interface TopKHealth {
  status: 'connected' | 'offline';
  engine: string;
  imageAssetsIndexed: number;
  videoScenesIndexed: number;
  region: string;
  lastChecked: string;
}

let topkHealthy = false;
let indexedImagesCount = 0;
let indexedScenesCount = 0;

export function isTopKHealthy(): boolean {
  return topkHealthy;
}

export function getTopKStats(): TopKHealth {
  return {
    status: topkHealthy ? 'connected' : 'offline',
    engine: 'TopK Cloud Vector Engine (topk.io)',
    imageAssetsIndexed: indexedImagesCount,
    videoScenesIndexed: indexedScenesCount,
    region: TOPK_REGION,
    lastChecked: new Date().toISOString()
  };
}

/**
 * Initialize TopK collections safely and index exactly 50 images + video scenes in one batch.
 */
export async function initTopKEngine(): Promise<void> {
  console.log(`[TopK Cloud] Connecting to TopK engine (${TOPK_REGION})...`);
  try {
    // 1. Check existing collections
    const collectionsList = await topkClient.collections().list();
    const existing = new Set<string>();
    for await (const col of collectionsList) {
      if (typeof col === 'string') {
        existing.add(col);
      } else if (col && (col as any).name) {
        existing.add((col as any).name);
      }
    }

    // 2. Ensure image collection
    if (!existing.has(IMAGE_COLLECTION)) {
      console.log(`[TopK Cloud] Creating collection: ${IMAGE_COLLECTION}...`);
      await topkClient.collections().create(IMAGE_COLLECTION, {
        title: text().required().index(keywordIndex()),
        file_name: text().required(),
        category: text().required().index(keywordIndex()),
        dominant_color: text(),
        background: text(),
        orientation: text(),
        has_people: bool(),
        resolution: text(),
        file_size: text(),
        tags_text: text().index(keywordIndex()),
        embedding: f32Vector({ dimension: 512 }).index(vectorIndex({ metric: 'cosine' }))
      });
    }

    // Index exactly 50 images as instructed
    const imagesToStore = SEED_ASSETS.slice(0, 50);
    console.log(`[TopK Cloud] Indexing exactly ${imagesToStore.length} images into ${IMAGE_COLLECTION}...`);
    
    const imageDocs = imagesToStore.map(asset => {
      const vec = generateSemanticEmbedding(
        `${asset.title} ${asset.category} ${asset.dominantColor} ${asset.background} ${asset.tags.join(' ')} ${asset.style.join(' ')}`
      );
      return {
        _id: asset.id,
        title: asset.title,
        file_name: asset.fileName,
        category: asset.category,
        dominant_color: asset.dominantColor,
        background: asset.background,
        orientation: asset.orientation,
        has_people: Boolean(asset.hasPeople),
        resolution: asset.resolution,
        file_size: asset.fileSize,
        tags_text: asset.tags.join(' '),
        embedding: vec
      };
    });

    await topkClient.collection(IMAGE_COLLECTION).upsert(imageDocs);
    indexedImagesCount = imagesToStore.length;
    console.log(`[TopK Cloud] Successfully indexed ${indexedImagesCount} images into TopK Cloud!`);

    // 3. Ensure video scenes collection
    if (!existing.has(SCENE_COLLECTION)) {
      console.log(`[TopK Cloud] Creating collection: ${SCENE_COLLECTION}...`);
      await topkClient.collections().create(SCENE_COLLECTION, {
        video_id: text().required().index(keywordIndex()),
        scene_number: int().required(),
        title: text().required().index(keywordIndex()),
        description: text().index(keywordIndex()),
        transcript: text().index(keywordIndex()),
        start_seconds: int().required(),
        end_seconds: int().required(),
        tags_text: text().index(keywordIndex()),
        embedding: f32Vector({ dimension: 512 }).index(vectorIndex({ metric: 'cosine' }))
      });
    }

    // Index all video scenes
    console.log(`[TopK Cloud] Indexing ${SEED_VIDEO_SCENES.length} video scenes into ${SCENE_COLLECTION}...`);
    const sceneDocs = SEED_VIDEO_SCENES.map(scn => {
      const vec = generateSemanticEmbedding(
        `${scn.title} ${scn.description} ${scn.subjects.join(' ')} ${scn.actions.join(' ')} ${scn.locations.join(' ')} ${scn.shotTypes.join(' ')} ${scn.tags.join(' ')} ${scn.transcript || ''}`
      );
      return {
        _id: scn.id,
        video_id: scn.videoId,
        scene_number: Math.round(scn.sceneNumber),
        title: scn.title,
        description: scn.description,
        transcript: scn.transcript || '',
        start_seconds: Math.round(scn.startSeconds),
        end_seconds: Math.round(scn.endSeconds),
        tags_text: scn.tags.join(' ') + ' ' + scn.subjects.join(' '),
        embedding: vec
      };
    });

    await topkClient.collection(SCENE_COLLECTION).upsert(sceneDocs);
    indexedScenesCount = sceneDocs.length;
    console.log(`[TopK Cloud] Successfully indexed ${indexedScenesCount} video scenes into TopK Cloud!`);

    topkHealthy = true;
  } catch (err: any) {
    console.warn(`[TopK Cloud] Notice: TopK cloud connection paused (${err.message}). Local engine will handle queries.`);
    topkHealthy = false;
  }
}

/**
 * Perform high-speed vector retrieval for images directly via TopK Cloud
 */
export async function searchTopKImages(params: {
  queryVector: number[];
  category?: string | null;
  dominantColor?: string | null;
  background?: string | null;
  orientation?: string | null;
  excludePeople?: boolean;
  limit?: number;
}): Promise<Array<{ id: string; similarity: number }>> {
  if (!topkHealthy) return [];

  try {
    let query = topkClient.collection(IMAGE_COLLECTION).query(
      select({
        title: field('title'),
        category: field('category'),
        dist: fn.vectorDistance('embedding', params.queryVector)
      })
      .sort(field('dist'), true)
      .limit(params.limit || 50)
    );

    if (params.category) {
      query = query.filter(field('category').eq(params.category));
    }

    const results = await query;
    return (results as any[]).map(row => {
      const distance = typeof row.dist === 'number' ? row.dist : 0.5;
      const sim = Math.max(0, Math.min(1, 1 - distance));
      return {
        id: row._id,
        similarity: parseFloat(sim.toFixed(4))
      };
    });
  } catch (e: any) {
    console.warn('[TopK Cloud] Query error, falling back:', e.message);
    return [];
  }
}

/**
 * Perform high-speed vector retrieval for video scenes directly via TopK Cloud
 */
export async function searchTopKScenes(params: {
  queryVector: number[];
  videoId?: string;
  limit?: number;
}): Promise<Array<{ id: string; similarity: number }>> {
  if (!topkHealthy) return [];

  try {
    let query = topkClient.collection(SCENE_COLLECTION).query(
      select({
        title: field('title'),
        video_id: field('video_id'),
        dist: fn.vectorDistance('embedding', params.queryVector)
      })
      .sort(field('dist'), true)
      .limit(params.limit || 30)
    );

    if (params.videoId) {
      query = query.filter(field('video_id').eq(params.videoId));
    }

    const results = await query;
    return (results as any[]).map(row => {
      const distance = typeof row.dist === 'number' ? row.dist : 0.5;
      const sim = Math.max(0, Math.min(1, 1 - distance));
      return {
        id: row._id,
        similarity: parseFloat(sim.toFixed(4))
      };
    });
  } catch (e: any) {
    console.warn('[TopK Cloud] Scene query error, falling back:', e.message);
    return [];
  }
}
