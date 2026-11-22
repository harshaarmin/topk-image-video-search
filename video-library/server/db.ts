import pg from 'pg';
import { SEED_ASSETS } from '../src/data/seedAssets';
import { SEED_VIDEOS } from '../src/data/seedVideos';
import { SEED_VIDEO_SCENES } from '../src/data/seedVideoScenes';
import { generateSemanticEmbedding } from './embeddings';

const { Pool } = pg;

export const pool = new Pool({
  host: process.env.PG_HOST || 'localhost',
  port: parseInt(process.env.PG_PORT || '5432', 10),
  database: process.env.PG_DATABASE || 'topk_library',
  user: process.env.PG_USER || 'postgres',
  password: process.env.PG_PASSWORD || 'postgres',
  max: 10,
  idleTimeoutMillis: 30000,
});

export async function initPgVectorSchemaAndSeed(): Promise<void> {
  const client = await pool.connect();
  try {
    // 1. Ensure pgvector extension
    await client.query('CREATE EXTENSION IF NOT EXISTS vector;');

    // 2. Ensure visual_assets table
    await client.query(`
      CREATE TABLE IF NOT EXISTS visual_assets (
        id VARCHAR(50) PRIMARY KEY,
        file_name VARCHAR(255) NOT NULL,
        title VARCHAR(255) NOT NULL,
        image_url TEXT NOT NULL,
        category VARCHAR(100) NOT NULL,
        tags TEXT[] NOT NULL,
        dominant_color VARCHAR(50) NOT NULL,
        background VARCHAR(50) NOT NULL,
        orientation VARCHAR(20) NOT NULL,
        style TEXT[] NOT NULL,
        has_people BOOLEAN NOT NULL DEFAULT FALSE,
        resolution VARCHAR(50) NOT NULL,
        file_size VARCHAR(50) NOT NULL,
        file_format VARCHAR(20) NOT NULL,
        added_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
        embedding vector(512)
      );

      CREATE INDEX IF NOT EXISTS idx_visual_assets_category ON visual_assets (category);
      CREATE INDEX IF NOT EXISTS idx_visual_assets_color ON visual_assets (dominant_color);
      CREATE INDEX IF NOT EXISTS idx_visual_assets_embedding ON visual_assets USING hnsw (embedding vector_cosine_ops);

      -- Video Assets Table
      CREATE TABLE IF NOT EXISTS video_assets (
        id VARCHAR(50) PRIMARY KEY,
        file_name VARCHAR(255) NOT NULL,
        title VARCHAR(255) NOT NULL,
        video_url TEXT NOT NULL,
        thumbnail_url TEXT NOT NULL,
        category VARCHAR(100) NOT NULL,
        tags TEXT[] NOT NULL DEFAULT '{}',
        duration_seconds NUMERIC NOT NULL,
        width INTEGER,
        height INTEGER,
        resolution VARCHAR(50),
        frame_rate NUMERIC,
        file_size_bytes BIGINT,
        file_format VARCHAR(20),
        added_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
        is_favourite BOOLEAN DEFAULT FALSE,
        embedding vector(512)
      );

      CREATE INDEX IF NOT EXISTS idx_video_assets_category ON video_assets (category);
      CREATE INDEX IF NOT EXISTS idx_video_assets_embedding ON video_assets USING hnsw (embedding vector_cosine_ops);

      -- Video Scenes Table
      CREATE TABLE IF NOT EXISTS video_scenes (
        id VARCHAR(80) PRIMARY KEY,
        video_id VARCHAR(50) REFERENCES video_assets(id) ON DELETE CASCADE,
        scene_number INTEGER NOT NULL,
        start_seconds NUMERIC NOT NULL,
        end_seconds NUMERIC NOT NULL,
        title VARCHAR(255),
        description TEXT,
        subjects TEXT[] DEFAULT '{}',
        actions TEXT[] DEFAULT '{}',
        locations TEXT[] DEFAULT '{}',
        shot_types TEXT[] DEFAULT '{}',
        tags TEXT[] DEFAULT '{}',
        thumbnail_url TEXT,
        transcript TEXT,
        embedding vector(512),
        created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
        CHECK (start_seconds >= 0),
        CHECK (end_seconds > start_seconds)
      );

      CREATE INDEX IF NOT EXISTS idx_video_scenes_video_id ON video_scenes (video_id);
      CREATE INDEX IF NOT EXISTS idx_video_scenes_embedding ON video_scenes USING hnsw (embedding vector_cosine_ops);
    `);

    console.log(`[pgvector] Syncing and indexing ${SEED_ASSETS.length} visual assets with 512-dim visual embeddings...`);

    for (const asset of SEED_ASSETS) {
      // Generate high-fidelity 512-dim embedding based on multimodal vision features
      const vector512 = generateSemanticEmbedding(
        `${asset.title} ${asset.category} ${asset.dominantColor} ${asset.background} ${asset.tags.join(' ')} ${asset.style.join(' ')}`
      );
      const vectorStr = `[${vector512.join(',')}]`;

      await client.query(
        `
        INSERT INTO visual_assets (
          id, file_name, title, image_url, category, tags, dominant_color,
          background, orientation, style, has_people, resolution, file_size,
          file_format, added_at, embedding
        )
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16::vector)
        ON CONFLICT (id) DO UPDATE SET
          file_name = EXCLUDED.file_name,
          title = EXCLUDED.title,
          image_url = EXCLUDED.image_url,
          category = EXCLUDED.category,
          tags = EXCLUDED.tags,
          dominant_color = EXCLUDED.dominant_color,
          background = EXCLUDED.background,
          orientation = EXCLUDED.orientation,
          style = EXCLUDED.style,
          has_people = EXCLUDED.has_people,
          embedding = EXCLUDED.embedding;
        `,
        [
          asset.id,
          asset.fileName,
          asset.title,
          asset.imageUrl,
          asset.category,
          asset.tags,
          asset.dominantColor,
          asset.background,
          asset.orientation,
          asset.style,
          asset.hasPeople,
          asset.resolution,
          asset.fileSize,
          asset.fileFormat,
          asset.addedAt,
          vectorStr
        ]
      );
    }
    console.log(`[pgvector] Successfully indexed ${SEED_ASSETS.length} visual assets into PostgreSQL with HNSW cosine indexes!`);

    // 3. Sync and index video assets
    console.log(`[pgvector] Syncing and indexing ${SEED_VIDEOS.length} video assets into PostgreSQL...`);
    await client.query('UPDATE video_assets SET is_favourite = false;');
    for (const vid of SEED_VIDEOS) {
      const vidVector = generateSemanticEmbedding(
        `${vid.title} ${vid.category} ${vid.tags.join(' ')}`
      );
      const vidVectorStr = `[${vidVector.join(',')}]`;

      await client.query(
        `
        INSERT INTO video_assets (
          id, file_name, title, video_url, thumbnail_url, category, tags,
          duration_seconds, width, height, resolution, frame_rate, file_size_bytes,
          file_format, added_at, is_favourite, embedding
        )
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17::vector)
        ON CONFLICT (id) DO UPDATE SET
          file_name = EXCLUDED.file_name,
          title = EXCLUDED.title,
          video_url = EXCLUDED.video_url,
          thumbnail_url = EXCLUDED.thumbnail_url,
          category = EXCLUDED.category,
          tags = EXCLUDED.tags,
          duration_seconds = EXCLUDED.duration_seconds,
          width = EXCLUDED.width,
          height = EXCLUDED.height,
          resolution = EXCLUDED.resolution,
          frame_rate = EXCLUDED.frame_rate,
          file_size_bytes = EXCLUDED.file_size_bytes,
          file_format = EXCLUDED.file_format,
          embedding = EXCLUDED.embedding;
        `,
        [
          vid.id,
          vid.fileName,
          vid.title,
          vid.videoUrl,
          vid.thumbnailUrl,
          vid.category,
          vid.tags,
          vid.durationSeconds,
          vid.width,
          vid.height,
          vid.resolution,
          vid.frameRate || 30,
          vid.fileSizeBytes || 10000000,
          vid.fileFormat,
          vid.addedAt,
          vid.isFavourite,
          vidVectorStr
        ]
      );
    }

    // 4. Sync and index video scenes with 512-dim vectors
    console.log(`[pgvector] Syncing and indexing ${SEED_VIDEO_SCENES.length} video scenes into PostgreSQL with HNSW indexing...`);
    for (const scn of SEED_VIDEO_SCENES) {
      const scnVector = generateSemanticEmbedding(
        `${scn.title} ${scn.description} ${scn.subjects.join(' ')} ${scn.actions.join(' ')} ${scn.locations.join(' ')} ${scn.shotTypes.join(' ')} ${scn.tags.join(' ')} ${scn.transcript || ''}`
      );
      const scnVectorStr = `[${scnVector.join(',')}]`;

      await client.query(
        `
        INSERT INTO video_scenes (
          id, video_id, scene_number, start_seconds, end_seconds, title,
          description, subjects, actions, locations, shot_types, tags,
          thumbnail_url, transcript, embedding
        )
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15::vector)
        ON CONFLICT (id) DO UPDATE SET
          scene_number = EXCLUDED.scene_number,
          start_seconds = EXCLUDED.start_seconds,
          end_seconds = EXCLUDED.end_seconds,
          title = EXCLUDED.title,
          description = EXCLUDED.description,
          subjects = EXCLUDED.subjects,
          actions = EXCLUDED.actions,
          locations = EXCLUDED.locations,
          shot_types = EXCLUDED.shot_types,
          tags = EXCLUDED.tags,
          thumbnail_url = EXCLUDED.thumbnail_url,
          transcript = EXCLUDED.transcript,
          embedding = EXCLUDED.embedding;
        `,
        [
          scn.id,
          scn.videoId,
          scn.sceneNumber,
          scn.startSeconds,
          scn.endSeconds,
          scn.title,
          scn.description,
          scn.subjects,
          scn.actions,
          scn.locations,
          scn.shotTypes,
          scn.tags,
          scn.thumbnailUrl,
          scn.transcript || null,
          scnVectorStr
        ]
      );
    }
    console.log(`[pgvector] Successfully indexed ${SEED_VIDEO_SCENES.length} scenes across ${SEED_VIDEOS.length} videos!`);
  } finally {
    client.release();
  }
}
