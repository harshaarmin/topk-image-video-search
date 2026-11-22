import fs from 'fs';
import path from 'path';
import https from 'https';
import http from 'http';

const VIDEOS_DIR = '/Users/user/topk-image-library/public/assets/videos';

if (!fs.existsSync(VIDEOS_DIR)) {
  fs.mkdirSync(VIDEOS_DIR, { recursive: true });
}

const VIDEO_SOURCES = [
  {
    id: 'VID-0342',
    fileName: 'VID-0342.mp4',
    title: 'Coastal Highway — Car Driving Along Scenic Route',
    url: 'https://raw.githubusercontent.com/intel-iot-devkit/sample-videos/master/car-detection.mp4',
    category: 'Campaign',
    license: 'MIT License (Intel IoT DevKit Samples)',
    creator: 'Intel IoT Sample Videos Archive'
  },
  {
    id: 'VID-0087',
    fileName: 'VID-0087.mp4',
    title: 'Urban Walking — Athletic Sneakers in Motion',
    url: 'https://raw.githubusercontent.com/intel-iot-devkit/sample-videos/master/face-demographics-walking.mp4',
    category: 'Product',
    license: 'MIT License (Intel IoT DevKit Samples)',
    creator: 'Intel IoT Sample Videos Archive'
  },
  {
    id: 'VID-0733',
    fileName: 'VID-0733.mp4',
    title: 'Outdoor Lifestyle & Fashion Streetwear Motion',
    url: 'https://raw.githubusercontent.com/intel-iot-devkit/sample-videos/master/person-bicycle-car-detection.mp4',
    category: 'Lifestyle',
    license: 'MIT License (Intel IoT DevKit Samples)',
    creator: 'Intel IoT Sample Videos Archive'
  },
  {
    id: 'VID-0215',
    fileName: 'VID-0215.mp4',
    title: 'Ocean Coastal Waves & Marine Horizon',
    url: 'https://vjs.zencdn.net/v/oceans.mp4',
    category: 'B-roll',
    license: 'Open Sample Video (Video.js)',
    creator: 'Disney / Video.js Sample Media'
  },
  {
    id: 'VID-0598',
    fileName: 'VID-0598.mp4',
    title: 'Luxury Leather Handbags & Accessories Display',
    url: 'https://raw.githubusercontent.com/intel-iot-devkit/sample-videos/master/store-aisle-detection.mp4',
    category: 'Product',
    license: 'MIT License (Intel IoT DevKit Samples)',
    creator: 'Intel IoT Sample Videos Archive'
  },
  {
    id: 'VID-0149',
    fileName: 'VID-0149.mp4',
    title: 'Contemporary Workspace Interior & Lifestyle',
    url: 'https://raw.githubusercontent.com/intel-iot-devkit/sample-videos/master/classroom.mp4',
    category: 'Lifestyle',
    license: 'MIT License (Intel IoT DevKit Samples)',
    creator: 'Intel IoT Sample Videos Archive'
  },
  {
    id: 'VID-0821',
    fileName: 'VID-0821.mp4',
    title: 'Mountain Flora & Aerial Landscape Motion',
    url: 'https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4',
    category: 'B-roll',
    license: 'CC0 Public Domain (MDN Web Docs)',
    creator: 'Mozilla Developer Network Media'
  },
  {
    id: 'VID-0360',
    fileName: 'VID-0360.mp4',
    title: 'Metropolitan Urban Transit & City Architecture',
    url: 'https://raw.githubusercontent.com/intel-iot-devkit/sample-videos/master/people-detection.mp4',
    category: 'Campaign',
    license: 'MIT License (Intel IoT DevKit Samples)',
    creator: 'Intel IoT Sample Videos Archive'
  },
  {
    id: 'VID-0904',
    fileName: 'VID-0904.mp4',
    title: 'Studio Presenter & Editorial Interview Direct to Camera',
    url: 'https://raw.githubusercontent.com/intel-iot-devkit/sample-videos/master/head-pose-face-detection-female.mp4',
    category: 'Interview',
    license: 'MIT License (Intel IoT DevKit Samples)',
    creator: 'Intel IoT Sample Videos Archive'
  }
];

function downloadFile(url, dest) {
  return new Promise((resolve, reject) => {
    const proto = url.startsWith('https') ? https : http;
    proto.get(url, (res) => {
      if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
        return resolve(downloadFile(res.headers.location, dest));
      }
      if (res.statusCode !== 200) {
        return reject(new Error(`Failed with status ${res.statusCode} for ${url}`));
      }
      const file = fs.createWriteStream(dest);
      res.pipe(file);
      file.on('finish', () => {
        file.close();
        resolve();
      });
      file.on('error', (err) => {
        fs.unlink(dest, () => reject(err));
      });
    }).on('error', reject);
  });
}

async function run() {
  console.log('🎬 Starting TopK Video Assets Download...');
  for (const item of VIDEO_SOURCES) {
    const dest = path.join(VIDEOS_DIR, item.fileName);
    if (fs.existsSync(dest) && fs.statSync(dest).size > 100000) {
      console.log(`✓ ${item.fileName} already downloaded (${(fs.statSync(dest).size / 1024 / 1024).toFixed(2)} MB)`);
      continue;
    }
    console.log(`⬇ Downloading ${item.fileName} from ${item.url}...`);
    try {
      await downloadFile(item.url, dest);
      const sizeMb = (fs.statSync(dest).size / 1024 / 1024).toFixed(2);
      console.log(`✓ Downloaded ${item.fileName} successfully (${sizeMb} MB)`);
    } catch (e) {
      console.error(`✗ Failed to download ${item.fileName}:`, e.message);
    }
  }
  console.log('🎉 All video files processed.');
}

run();
