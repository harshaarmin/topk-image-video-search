import { Collection } from '../types';

export const SEED_COLLECTIONS: Collection[] = [
  {
    id: 'col-product',
    name: 'Product Images',
    description: 'High-resolution studio and commercial catalog assets for footwear, accessories, and apparel.',
    assetIds: [
      'SNK-0412', 'SNK-0087', 'SNK-0733', 'SNK-0215', 'SNK-0598',
      'ACC-0201', 'ACC-0202', 'ACC-0203', 'ACC-0204',
      'APP-0107', 'APP-0108', 'APP-0114',
      'LIF-0502', 'LIF-0505', 'LIF-0508'
    ],
    coverImageUrl: '/assets/footwear/SNK-0412.jpg',
    createdAt: '2026-09-01T10:00:00Z',
    updatedAt: '2026-10-18T12:00:00Z'
  },
  {
    id: 'col-campaign',
    name: 'Winter Campaign',
    description: 'Outdoor, architectural, and outerwear visual campaign photography.',
    assetIds: [
      'APP-0101', 'APP-0102', 'APP-0103', 'APP-0104', 'APP-0105', 'APP-0111', 'APP-0112',
      'ARC-0401', 'ARC-0402', 'ARC-0404', 'ARC-0406',
      'SNK-0412', 'ACC-0209', 'LIF-0507'
    ],
    coverImageUrl: '/assets/apparel/APP-0101.jpg',
    createdAt: '2026-09-10T14:30:00Z',
    updatedAt: '2026-10-17T16:20:00Z'
  },
  {
    id: 'col-editorial',
    name: 'Editorial',
    description: 'Fine art portraiture, studio lighting, and high-fashion editorial imagery.',
    assetIds: [
      'POR-0301', 'POR-0302', 'POR-0303', 'POR-0304', 'POR-0305',
      'POR-0306', 'POR-0307', 'POR-0308', 'POR-0309', 'POR-0310',
      'APP-0106', 'APP-0113', 'APP-0115'
    ],
    coverImageUrl: '/assets/portraits/POR-0301.jpg',
    createdAt: '2026-09-15T09:15:00Z',
    updatedAt: '2026-10-18T14:00:00Z'
  },
  {
    id: 'col-social',
    name: 'Social Media Assets',
    description: 'Everyday lifestyle moments, creative desk setups, and aesthetic visual textures for social channels.',
    assetIds: [
      'LIF-0501', 'LIF-0503', 'LIF-0504', 'LIF-0506', 'LIF-0509', 'LIF-0510'
    ],
    coverImageUrl: '/assets/lifestyle/LIF-0501.jpg',
    createdAt: '2026-09-20T11:00:00Z',
    updatedAt: '2026-10-18T08:30:00Z'
  }
];
