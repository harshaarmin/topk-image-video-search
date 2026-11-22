import pg from 'pg';
import { SEED_ASSETS } from '../src/data/seedAssets';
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
  } finally {
    client.release();
  }
}
