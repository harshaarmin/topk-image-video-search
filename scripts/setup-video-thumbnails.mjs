import fs from 'fs';
import path from 'path';

const THUMBNAILS_ROOT = '/Users/user/topk-image-library/public/assets/video-thumbnails';
const ASSETS_ROOT = '/Users/user/topk-image-library/public/assets';

const VIDEO_CONFIGS = [
  {
    id: 'VID-0342',
    poster: 'architecture/ARC-0401.jpg',
    scenes: [
      'architecture/ARC-0402.jpg', // Scene 1: Coastal road — wide shot
      'architecture/ARC-0403.jpg', // Scene 2: Ocean view — driving
      'architecture/ARC-0404.jpg', // Scene 3: Car close-up
      'architecture/ARC-0405.jpg', // Scene 4: Highway entry
      'architecture/ARC-0406.jpg', // Scene 5: Vehicle tracking
      'architecture/ARC-0407.jpg', // Scene 6: Cabin interior
      'architecture/ARC-0408.jpg', // Scene 7: Aerial curve
      'architecture/ARC-0409.jpg', // Scene 8: Sunset mirror
      'architecture/ARC-0410.jpg', // Scene 9: Sunset panorama
      'architecture/ARC-0411.jpg', // Scene 10: Coastline drive
      'architecture/ARC-0412.jpg', // Scene 11: Ocean perspective
      'architecture/ARC-0401.jpg'  // Scene 12: Winding curve
    ]
  },
  {
    id: 'VID-0087',
    poster: 'footwear/SNK-0412.jpg',
    scenes: [
      'footwear/SNK-0087.jpg',
      'footwear/SNK-0733.jpg',
      'footwear/SNK-0215.jpg',
      'footwear/SNK-0345.jpg',
      'footwear/SNK-0456.jpg',
      'footwear/SNK-0904.jpg',
      'footwear/SNK-0112.jpg',
      'footwear/SNK-0149.jpg'
    ]
  },
  {
    id: 'VID-0733',
    poster: 'apparel/APP-0101.jpg',
    scenes: [
      'apparel/APP-0102.jpg',
      'apparel/APP-0103.jpg',
      'apparel/APP-0104.jpg',
      'apparel/APP-0105.jpg',
      'apparel/APP-0106.jpg',
      'apparel/APP-0107.jpg',
      'apparel/APP-0108.jpg'
    ]
  },
  {
    id: 'VID-0215',
    poster: 'architecture/ARC-0403.jpg',
    scenes: [
      'architecture/ARC-0401.jpg',
      'architecture/ARC-0402.jpg',
      'architecture/ARC-0404.jpg',
      'architecture/ARC-0408.jpg',
      'architecture/ARC-0410.jpg',
      'architecture/ARC-0411.jpg',
      'architecture/ARC-0412.jpg'
    ]
  },
  {
    id: 'VID-0598',
    poster: 'accessories/ACC-0201.jpg',
    scenes: [
      'accessories/ACC-0202.jpg',
      'accessories/ACC-0203.jpg',
      'accessories/ACC-0204.jpg',
      'accessories/ACC-0205.jpg',
      'accessories/ACC-0206.jpg',
      'accessories/ACC-0207.jpg'
    ]
  },
  {
    id: 'VID-0149',
    poster: 'lifestyle/LIF-0501.jpg',
    scenes: [
      'lifestyle/LIF-0502.jpg',
      'lifestyle/LIF-0503.jpg',
      'lifestyle/LIF-0504.jpg',
      'lifestyle/LIF-0505.jpg',
      'lifestyle/LIF-0506.jpg',
      'lifestyle/LIF-0507.jpg'
    ]
  },
  {
    id: 'VID-0821',
    poster: 'lifestyle/LIF-0503.jpg',
    scenes: [
      'lifestyle/LIF-0504.jpg',
      'lifestyle/LIF-0505.jpg',
      'lifestyle/LIF-0506.jpg',
      'lifestyle/LIF-0507.jpg',
      'architecture/ARC-0402.jpg',
      'architecture/ARC-0408.jpg'
    ]
  },
  {
    id: 'VID-0360',
    poster: 'architecture/ARC-0405.jpg',
    scenes: [
      'architecture/ARC-0406.jpg',
      'architecture/ARC-0407.jpg',
      'architecture/ARC-0408.jpg',
      'architecture/ARC-0409.jpg',
      'architecture/ARC-0410.jpg',
      'architecture/ARC-0411.jpg'
    ]
  },
  {
    id: 'VID-0904',
    poster: 'portraits/POR-0301.jpg',
    scenes: [
      'portraits/POR-0302.jpg',
      'portraits/POR-0303.jpg',
      'portraits/POR-0304.jpg',
      'portraits/POR-0305.jpg',
      'portraits/POR-0306.jpg',
      'portraits/POR-0307.jpg'
    ]
  }
];

function setupThumbnails() {
  console.log('🖼 Setting up video poster and scene thumbnails...');
  for (const cfg of VIDEO_CONFIGS) {
    const dir = path.join(THUMBNAILS_ROOT, cfg.id);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }

    // Poster
    const posterSrc = path.join(ASSETS_ROOT, cfg.poster);
    const posterDst = path.join(dir, 'poster.jpg');
    if (fs.existsSync(posterSrc)) {
      fs.copyFileSync(posterSrc, posterDst);
    }

    // Scenes
    cfg.scenes.forEach((srcRel, idx) => {
      const sceneSrc = path.join(ASSETS_ROOT, srcRel);
      const sceneDst = path.join(dir, `scene-${idx + 1}.jpg`);
      if (fs.existsSync(sceneSrc)) {
        fs.copyFileSync(sceneSrc, sceneDst);
      }
    });

    console.log(`✓ Configured ${cfg.id} with poster + ${cfg.scenes.length} scene thumbnails`);
  }
  console.log('🎉 Video thumbnails created successfully.');
}

setupThumbnails();
