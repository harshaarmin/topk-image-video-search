import Dexie, { Table } from 'dexie';
import { Asset, Collection, ActivityItem } from '../../types';
import { SEED_ASSETS } from '../../data/seedAssets';
import { SEED_COLLECTIONS } from '../../data/seedCollections';

export class TopKDatabase extends Dexie {
  assets!: Table<Asset, string>;
  collections!: Table<Collection, string>;
  activity!: Table<ActivityItem, string>;

  constructor() {
    super('TopKImageLibraryDB');
    this.version(1).stores({
      assets: 'id, fileName, category, dominantColor, background, orientation, hasPeople, isFavourite, addedAt',
      collections: 'id, name, createdAt, updatedAt',
      activity: 'id, type, timestamp'
    });
  }

  async initializeSeedData(forceReset = false): Promise<void> {
    const assetCount = await this.assets.count();
    const hasResetAssets = localStorage.getItem('topk_assets_v3_50');
    if (assetCount === 0 || forceReset || !hasResetAssets || assetCount !== 50) {
      await this.assets.clear();
      await this.collections.clear();
      await this.activity.clear();

      // Store exactly 50 image assets as instructed
      const assetsToStore = SEED_ASSETS.slice(0, 50);
      await this.assets.bulkAdd(assetsToStore);
      await this.collections.bulkAdd(SEED_COLLECTIONS);
      localStorage.setItem('topk_assets_v3_50', 'true');
      localStorage.setItem('topk_unhearted_v1', 'true');

      // Seed initial activity history
      const initialActivity: ActivityItem[] = [
        {
          id: 'act-init-1',
          type: 'search',
          title: 'AI Search: Red sneakers on white background',
          description: 'Executed natural language retrieval query "red sneakers on a white background, studio shots only"',
          timestamp: '2026-10-18T09:52:00Z',
          matchCount: 42,
          metadata: {
            query: 'red sneakers on a white background, studio shots only',
            filters: { category: 'Footwear', dominantColor: 'red', background: 'white' }
          }
        },
        {
          id: 'act-init-2',
          type: 'collection_created',
          title: 'Created collection "Product Images"',
          description: 'Initialized product library collection with 15 assets',
          timestamp: '2026-10-17T11:00:00Z',
          metadata: { collectionId: 'col-product' }
        },
        {
          id: 'act-init-3',
          type: 'upload',
          title: 'Indexed 42 Footwear assets',
          description: 'Batch ingested high-resolution studio footwear catalog',
          timestamp: '2026-10-15T09:30:00Z',
          matchCount: 42
        }
      ];

      await this.activity.bulkAdd(initialActivity);
    }
  }
}

export const db = new TopKDatabase();
