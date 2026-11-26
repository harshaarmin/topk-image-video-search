import AVFoundation
import CoreGraphics
import Foundation
import ImageIO
import UniformTypeIdentifiers

struct SceneSpec: Codable {
    let sceneNumber: Int
    let startSeconds: Double
}

struct VideoSpec: Codable {
    let id: String
    let durationSeconds: Double
    let scenes: [SceneSpec]
}

func extractFrame(videoPath: String, timeSec: Double, outPath: String) -> Bool {
    let url = URL(fileURLWithPath: videoPath)
    guard FileManager.default.fileExists(atPath: videoPath) else {
        print("Video missing: \(videoPath)")
        return false
    }
    let asset = AVURLAsset(url: url)
    let generator = AVAssetImageGenerator(asset: asset)
    generator.appliesPreferredTrackTransform = true
    generator.maximumSize = CGSize(width: 800, height: 600)
    
    // Add small offset to avoid 0.0 black frame
    let targetTime = max(0.5, timeSec)
    let time = CMTime(seconds: targetTime, preferredTimescale: 600)
    do {
        let cgImage = try generator.copyCGImage(at: time, actualTime: nil)
        let outUrl = URL(fileURLWithPath: outPath) as CFURL
        guard let dest = CGImageDestinationCreateWithURL(outUrl, UTType.jpeg.identifier as CFString, 1, nil) else { return false }
        CGImageDestinationAddImage(dest, cgImage, nil)
        return CGImageDestinationFinalize(dest)
    } catch {
        // Fallback to time 0.1 if requested time failed
        let fallbackTime = CMTime(seconds: 0.1, preferredTimescale: 600)
        if let cgImage = try? generator.copyCGImage(at: fallbackTime, actualTime: nil) {
            let outUrl = URL(fileURLWithPath: outPath) as CFURL
            if let dest = CGImageDestinationCreateWithURL(outUrl, UTType.jpeg.identifier as CFString, 1, nil) {
                CGImageDestinationAddImage(dest, cgImage, nil)
                return CGImageDestinationFinalize(dest)
            }
        }
        print("Frame error for \(videoPath) at \(timeSec)s: \(error.localizedDescription)")
        return false
    }
}

let args = CommandLine.arguments
guard args.count > 1 else {
    print("Usage: swift extract_all_frames.swift <specs_json_path>")
    exit(1)
}

let jsonPath = args[1]
let data = try Data(contentsOf: URL(fileURLWithPath: jsonPath))
let specs = try JSONDecoder().decode([VideoSpec].self, from: data)

let baseDir = "/Users/user/Desktop/topk_dark"
var totalExtracted = 0

for v in specs {
    let videoFile = "\(baseDir)/public/assets/videos/\(v.id).mp4"
    let thumbDir = "\(baseDir)/public/assets/video-thumbnails/\(v.id)"
    try? FileManager.default.createDirectory(atPath: thumbDir, withIntermediateDirectories: true)
    
    // Poster frame
    let posterPath = "\(thumbDir)/poster.jpg"
    let posterTime = min(2.0, max(0.5, v.durationSeconds / 4.0))
    if extractFrame(videoPath: videoFile, timeSec: posterTime, outPath: posterPath) {
        totalExtracted += 1
    }
    
    // Scene frames
    for s in v.scenes {
        let scenePath = "\(thumbDir)/scene-\(s.sceneNumber).jpg"
        let sceneTime = max(0.5, s.startSeconds + 0.5)
        if extractFrame(videoPath: videoFile, timeSec: sceneTime, outPath: scenePath) {
            totalExtracted += 1
        }
    }
}

print("Swift extraction completed: extracted \(totalExtracted) genuine video frames across \(specs.count) videos!")
