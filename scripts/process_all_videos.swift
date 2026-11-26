import AVFoundation
import CoreGraphics
import Foundation
import ImageIO
import UniformTypeIdentifiers

struct SceneInfo: Codable {
    let sceneNumber: Int
    let startSeconds: Double
    let endSeconds: Double
    let extractSeconds: Double
}

struct VideoInfo: Codable {
    let id: String
    let fileName: String
    let durationSeconds: Double
    let width: Int
    let height: Int
    let scenes: [SceneInfo]
}

func extractFrame(asset: AVURLAsset, timeSec: Double, outPath: String) -> Bool {
    let generator = AVAssetImageGenerator(asset: asset)
    generator.appliesPreferredTrackTransform = true
    generator.requestedTimeToleranceBefore = .zero
    generator.requestedTimeToleranceAfter = .zero
    generator.maximumSize = CGSize(width: 800, height: 600)
    
    let time = CMTime(seconds: timeSec, preferredTimescale: 600)
    do {
        let cgImage = try generator.copyCGImage(at: time, actualTime: nil)
        let outUrl = URL(fileURLWithPath: outPath) as CFURL
        guard let dest = CGImageDestinationCreateWithURL(outUrl, UTType.jpeg.identifier as CFString, 1, nil) else { return false }
        CGImageDestinationAddImage(dest, cgImage, nil)
        return CGImageDestinationFinalize(dest)
    } catch {
        let fallbackTime = CMTime(seconds: max(0.1, timeSec * 0.5), preferredTimescale: 600)
        if let cgImage = try? generator.copyCGImage(at: fallbackTime, actualTime: nil) {
            let outUrl = URL(fileURLWithPath: outPath) as CFURL
            if let dest = CGImageDestinationCreateWithURL(outUrl, UTType.jpeg.identifier as CFString, 1, nil) {
                CGImageDestinationAddImage(dest, cgImage, nil)
                return CGImageDestinationFinalize(dest)
            }
        }
        return false
    }
}

let baseDir = "/Users/user/Desktop/topk_dark"
let videosDir = "\(baseDir)/public/assets/videos"
let thumbsBase = "\(baseDir)/public/assets/video-thumbnails"

let fm = FileManager.default
let files = try fm.contentsOfDirectory(atPath: videosDir).filter { $0.hasSuffix(".mp4") }.sorted()

var compiledVideoInfos: [VideoInfo] = []
var totalFramesExtracted = 0

print("Processing \(files.count) videos with AVFoundation...")

for f in files {
    let vidId = String(f.dropLast(4))
    let videoPath = "\(videosDir)/\(f)"
    let url = URL(fileURLWithPath: videoPath)
    let asset = AVURLAsset(url: url)
    
    let dur = CMTimeGetSeconds(asset.duration)
    guard dur > 0.5, !dur.isNaN else {
        print("  [SKIP] \(vidId): invalid duration \(dur)")
        continue
    }
    
    var w = 1920
    var h = 1080
    if let track = asset.tracks(withMediaType: .video).first {
        let naturalSize = track.naturalSize.applying(track.preferredTransform)
        w = max(1, Int(abs(naturalSize.width)))
        h = max(1, Int(abs(naturalSize.height)))
    }
    
    // Determine scene count: 3 to 6 scenes depending on duration
    let numScenes = dur >= 30 ? 4 : 3
    var scenes: [SceneInfo] = []
    let sceneDuration = dur / Double(numScenes)
    
    let thumbDir = "\(thumbsBase)/\(vidId)"
    try? fm.createDirectory(atPath: thumbDir, withIntermediateDirectories: true)
    
    // Extract poster frame at 25% of duration or at 1.0s
    let posterTime = max(0.2, min(2.0, dur * 0.25))
    let posterPath = "\(thumbDir)/poster.jpg"
    if extractFrame(asset: asset, timeSec: posterTime, outPath: posterPath) {
        totalFramesExtracted += 1
    }
    
    for i in 0..<numScenes {
        let sNum = i + 1
        let startSec = Double(i) * sceneDuration
        let endSec = (i == numScenes - 1) ? dur : Double(i + 1) * sceneDuration
        let extractSec = min(dur - 0.1, max(0.1, (startSec + endSec) / 2.0))
        
        let scInfo = SceneInfo(
            sceneNumber: sNum,
            startSeconds: round(startSec * 10) / 10.0,
            endSeconds: round(endSec * 10) / 10.0,
            extractSeconds: round(extractSec * 10) / 10.0
        )
        scenes.append(scInfo)
        
        let scenePath = "\(thumbDir)/scene-\(sNum).jpg"
        if extractFrame(asset: asset, timeSec: extractSec, outPath: scenePath) {
            totalFramesExtracted += 1
        }
    }
    
    let vInfo = VideoInfo(
        id: vidId,
        fileName: f,
        durationSeconds: round(dur * 10) / 10.0,
        width: w,
        height: h,
        scenes: scenes
    )
    compiledVideoInfos.append(vInfo)
    print("  [OK] \(vidId) (\(round(dur*10)/10.0)s, \(w)x\(h), \(numScenes) scenes)")
}

let encoder = JSONEncoder()
encoder.outputFormatting = .prettyPrinted
let jsonData = try encoder.encode(compiledVideoInfos)
try jsonData.write(to: URL(fileURLWithPath: "\(baseDir)/scripts/video_specs_real.json"))

print("\nSuccessfully processed \(compiledVideoInfos.count) videos! Extracted \(totalFramesExtracted) genuine video frames!")
