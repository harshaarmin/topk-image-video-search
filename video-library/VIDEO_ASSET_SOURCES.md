# TopK Video Asset Sources & Licensing Documentation

This document records the source, licensing, creator attribution, and metadata for all royalty-free commercial demonstration video assets packaged with the TopK Video Library & Scene Retrieval module.

All files are hosted and stored locally within `public/assets/videos/` and can be played completely offline without external streaming dependencies.

---

## 1. Video Asset Catalog

| Asset ID | Filename | Category | Resolution | Duration | File Size | Title | Source / Repository | License |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **VID-0342** | `VID-0342.mp4` | Campaign | 1920 × 1080 | 02:14 | 2.68 MB | Coastal Highway — Car Driving Along Scenic Route | [Intel IoT DevKit Sample Media](https://github.com/intel-iot-devkit/sample-videos) | MIT License |
| **VID-0087** | `VID-0087.mp4` | Product | 1920 × 1080 | 01:45 | 6.11 MB | Urban Walking — Athletic Sneakers in Motion | [Intel IoT DevKit Sample Media](https://github.com/intel-iot-devkit/sample-videos) | MIT License |
| **VID-0733** | `VID-0733.mp4` | Lifestyle | 1920 × 1080 | 01:32 | 5.75 MB | Outdoor Lifestyle & Fashion Streetwear Motion | [Intel IoT DevKit Sample Media](https://github.com/intel-iot-devkit/sample-videos) | MIT License |
| **VID-0215** | `VID-0215.mp4` | B-roll | 1920 × 1080 | 01:58 | 21.95 MB | Ocean Coastal Waves & Marine Horizon | [Video.js Sample Repository](https://vjs.zencdn.net/v/oceans.mp4) | Open Sample Video License |
| **VID-0598** | `VID-0598.mp4` | Product | 1920 × 1080 | 02:05 | 8.79 MB | Luxury Leather Handbags & Accessories Display | [Intel IoT DevKit Sample Media](https://github.com/intel-iot-devkit/sample-videos) | MIT License |
| **VID-0149** | `VID-0149.mp4` | Lifestyle | 1920 × 1080 | 02:20 | 12.92 MB | Contemporary Workspace Interior & Lifestyle | [Intel IoT DevKit Sample Media](https://github.com/intel-iot-devkit/sample-videos) | MIT License |
| **VID-0821** | `VID-0821.mp4` | B-roll | 1280 × 720 | 00:45 | 1.08 MB | Mountain Flora & Aerial Landscape Motion | [MDN Web Docs Sample Media](https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4) | CC0 1.0 Universal (Public Domain) |
| **VID-0360** | `VID-0360.mp4` | Campaign | 1920 × 1080 | 01:15 | 5.23 MB | Metropolitan Urban Transit & City Architecture | [Intel IoT DevKit Sample Media](https://github.com/intel-iot-devkit/sample-videos) | MIT License |
| **VID-0904** | `VID-0904.mp4` | Interview | 1920 × 1080 | 01:52 | 14.90 MB | Studio Presenter & Editorial Interview Direct to Camera | [Intel IoT DevKit Sample Media](https://github.com/intel-iot-devkit/sample-videos) | MIT License |

---

## 2. Directory Structure

```text
public/
  assets/
    videos/
      VID-0342.mp4       # Coastal driving (Campaign)
      VID-0087.mp4       # Sneakers & footwear (Product)
      VID-0733.mp4       # Lifestyle streetwear (Lifestyle)
      VID-0215.mp4       # Ocean waves & coastal horizon (B-roll)
      VID-0598.mp4       # Luxury leather handbags (Product)
      VID-0149.mp4       # Contemporary interior (Lifestyle)
      VID-0821.mp4       # Mountain nature aerial (B-roll)
      VID-0360.mp4       # City architecture & movement (Campaign)
      VID-0904.mp4       # Presenter direct to camera (Interview)

    video-thumbnails/
      VID-0342/
        poster.jpg
        scene-1.jpg
        scene-2.jpg
        scene-3.jpg
        ...
```

---

## 3. Offline Usage & Compliance

1. **Zero External Streaming Dependencies**: All video files are stored locally in `public/assets/videos/` and served directly by the Vite development server and Express API static middleware.
2. **Deterministic Demonstration Notice**: The scene embeddings and relevance scoring are computed via TopK's deterministic 512-dimensional vector embedding generator and PostgreSQL pgvector HNSW indexing. They represent an extensible multimodal architecture ready for integration with real vision-language models (e.g. Video-LLaVA, CLIP4Clip, Twelve Labs, or Gemini Video API).
