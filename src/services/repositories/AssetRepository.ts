import { Asset, Collection, ActivityItem } from '../../types';
import { db } from '../database/db';

export interface AssetRepository {
  getAssets(): Promise<Asset[]>;
  getAssetById(id: string): Promise<Asset | undefined>;
  uploadAssets(files: File[], defaultCategory?: string, defaultTags?: string[]): Promise<Asset[]>;
  updateAsset(id: string, updates: Partial<Asset>): Promise<void>;
  toggleFavourite(id: string): Promise<boolean>;
  deleteAsset(id: string): Promise<void>;

  // Collections
  getCollections(): Promise<Collection[]>;
  getCollectionById(id: string): Promise<Collection | undefined>;
  createCollection(name: string, description: string): Promise<Collection>;
  updateCollection(id: string, updates: Partial<Collection>): Promise<void>;
  deleteCollection(id: string): Promise<void>;
  addAssetsToCollection(collectionId: string, assetIds: string[]): Promise<void>;
  removeAssetFromCollection(collectionId: string, assetId: string): Promise<void>;

  // Activity
  getActivity(): Promise<ActivityItem[]>;
  logActivity(item: Omit<ActivityItem, 'id' | 'timestamp'>): Promise<ActivityItem>;
  clearActivity(): Promise<void>;

  // System
  resetDatabase(): Promise<void>;
}

export class DemoAssetRepository implements AssetRepository {
  async getAssets(): Promise<Asset[]> {
    await db.initializeSeedData();
    return db.assets.toArray();
  }

  async getAssetById(id: string): Promise<Asset | undefined> {
    await db.initializeSeedData();
    return db.assets.get(id);
  }

  async uploadAssets(files: File[], defaultCategory = 'Footwear', defaultTags: string[] = []): Promise<Asset[]> {
    await db.initializeSeedData();
    const uploadedAssets: Asset[] = [];

    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      const id = `UP-${Date.now().toString().slice(-4)}-${Math.floor(100 + Math.random() * 900)}`;
      const fileName = file.name;
      const imageUrl = URL.createObjectURL(file);
      const isJpg = file.type.includes('jpeg') || file.name.endsWith('.jpg');
      const format = isJpg ? 'JPG' : file.type.includes('png') ? 'PNG' : 'WEBP';
      const fileSizeMB = (file.size / (1024 * 1024)).toFixed(1);

      // Estimate dimensions from image object
      const { width, height } = await this.getImageDimensions(file);
      const orientation = width > height ? 'landscape' : width < height ? 'portrait' : 'square';

      const newAsset: Asset = {
        id,
        fileName,
        title: fileName.replace(/\.[^/.]+$/, '').replace(/[-_]/g, ' '),
        imageUrl,
        category: defaultCategory,
        tags: [...new Set(['uploaded', defaultCategory.toLowerCase(), ...defaultTags])],
        dominantColor: 'neutral',
        background: 'neutral',
        orientation,
        style: ['user-upload'],
        hasPeople: false,
        resolution: `${width} x ${height}`,
        fileSize: `${fileSizeMB} MB`,
        fileFormat: format,
        addedAt: new Date().toISOString(),
        collectionIds: [],
        isFavourite: false,
        photographer: 'User Upload'
      };

      await db.assets.add(newAsset);
      uploadedAssets.push(newAsset);
    }

    await this.logActivity({
      type: 'upload',
      title: `Uploaded ${files.length} asset${files.length > 1 ? 's' : ''}`,
      description: files.map(f => f.name).join(', '),
      matchCount: files.length,
      metadata: { assetIds: uploadedAssets.map(a => a.id) }
    });

    return uploadedAssets;
  }

  private getImageDimensions(file: File): Promise<{ width: number; height: number }> {
    return new Promise((resolve) => {
      const img = new Image();
      img.onload = () => {
        resolve({ width: img.naturalWidth || 1600, height: img.naturalHeight || 1200 });
      };
      img.onerror = () => {
        resolve({ width: 1600, height: 1200 });
      };
      img.src = URL.createObjectURL(file);
    });
  }

  async updateAsset(id: string, updates: Partial<Asset>): Promise<void> {
    await db.assets.update(id, updates);
  }

  async toggleFavourite(id: string): Promise<boolean> {
    const asset = await db.assets.get(id);
    if (!asset) return false;
    const newState = !asset.isFavourite;
    await db.assets.update(id, { isFavourite: newState });
    return newState;
  }

  async deleteAsset(id: string): Promise<void> {
    await db.assets.delete(id);
  }

  async getCollections(): Promise<Collection[]> {
    await db.initializeSeedData();
    return db.collections.toArray();
  }

  async getCollectionById(id: string): Promise<Collection | undefined> {
    await db.initializeSeedData();
    return db.collections.get(id);
  }

  async createCollection(name: string, description: string): Promise<Collection> {
    await db.initializeSeedData();
    const id = `col-${Date.now()}`;
    const collection: Collection = {
      id,
      name,
      description,
      assetIds: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    await db.collections.add(collection);
    await this.logActivity({
      type: 'collection_created',
      title: `Created collection "${name}"`,
      description,
      metadata: { collectionId: id }
    });
    return collection;
  }

  async updateCollection(id: string, updates: Partial<Collection>): Promise<void> {
    await db.collections.update(id, { ...updates, updatedAt: new Date().toISOString() });
  }

  async deleteCollection(id: string): Promise<void> {
    await db.collections.delete(id);
  }

  async addAssetsToCollection(collectionId: string, assetIds: string[]): Promise<void> {
    const col = await db.collections.get(collectionId);
    if (!col) return;
    const updatedIds = [...new Set([...col.assetIds, ...assetIds])];
    await db.collections.update(collectionId, {
      assetIds: updatedIds,
      updatedAt: new Date().toISOString(),
      coverImageUrl: col.coverImageUrl || (await db.assets.get(assetIds[0]))?.imageUrl
    });

    // Also update asset record
    for (const aId of assetIds) {
      const asset = await db.assets.get(aId);
      if (asset && !asset.collectionIds.includes(collectionId)) {
        await db.assets.update(aId, { collectionIds: [...asset.collectionIds, collectionId] });
      }
    }

    await this.logActivity({
      type: 'collection_updated',
      title: `Added ${assetIds.length} asset${assetIds.length > 1 ? 's' : ''} to "${col.name}"`,
      description: `Collection updated with ${updatedIds.length} total assets`,
      metadata: { collectionId, assetIds }
    });
  }

  async removeAssetFromCollection(collectionId: string, assetId: string): Promise<void> {
    const col = await db.collections.get(collectionId);
    if (!col) return;
    const updatedIds = col.assetIds.filter(id => id !== assetId);
    await db.collections.update(collectionId, {
      assetIds: updatedIds,
      updatedAt: new Date().toISOString()
    });

    const asset = await db.assets.get(assetId);
    if (asset) {
      await db.assets.update(assetId, {
        collectionIds: asset.collectionIds.filter(c => c !== collectionId)
      });
    }
  }

  async getActivity(): Promise<ActivityItem[]> {
    await db.initializeSeedData();
    return db.activity.orderBy('timestamp').reverse().toArray();
  }

  async logActivity(item: Omit<ActivityItem, 'id' | 'timestamp'>): Promise<ActivityItem> {
    const fullItem: ActivityItem = {
      ...item,
      id: `act-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      timestamp: new Date().toISOString()
    };
    await db.activity.add(fullItem);
    return fullItem;
  }

  async clearActivity(): Promise<void> {
    await db.activity.clear();
  }

  async resetDatabase(): Promise<void> {
    await db.initializeSeedData(true);
  }
}

export const assetRepository: AssetRepository = new DemoAssetRepository();
