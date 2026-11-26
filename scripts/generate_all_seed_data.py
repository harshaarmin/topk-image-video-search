#!/usr/bin/env python3
import json
import os
from pathlib import Path

BASE_DIR = Path("/Users/user/Desktop/topk_dark")
PUBLIC_ASSETS = BASE_DIR / "public" / "assets"

# 1. LOAD VIDEO SPECS
with open(BASE_DIR / "scripts" / "video_specs_real.json") as f:
    video_specs = json.load(f)

# Video title & tag presets for high-quality semantic searching
VIDEO_METADATA_MAP = {
    "VID-0001": ("Highway Traffic Flow & Vehicle Motion Tracking", "B-roll", ["car", "traffic", "highway", "vehicles", "driving", "transport", "motion"]),
    "VID-0002": ("Automated Warehouse Logistics & Forklift Fleet", "Technology", ["warehouse", "forklift", "logistics", "automation", "boxes", "industrial"]),
    "VID-0003": ("Modern Construction Site Crane & Architecture", "Industry", ["construction", "crane", "building", "workers", "scaffolding", "architecture"]),
    "VID-0004": ("Pedestrian Crosswalk Urban City Flow", "Lifestyle", ["pedestrians", "city", "crosswalk", "urban", "walking", "commute", "crowd"]),
    "VID-0005": ("City Center Retail Mall Visitors & Escalators", "Commercial", ["mall", "escalator", "retail", "shopping", "store", "commerce", "people"]),
    "VID-0006": ("Boutique Fashion Showroom & Merchandising", "Product", ["apparel", "garments", "fashion", "display", "store", "hangers", "textile"]),
    "VID-0007": ("Multi-Story Vehicle Parking Facility Management", "B-roll", ["parking", "garage", "vehicles", "cars", "spaces", "transport"]),
    "VID-0008": ("Solar Energy Farm Photovoltaic Array Grid", "Technology", ["solar", "panels", "clean energy", "green", "sustainability", "power"]),
    "VID-0009": ("Automated Manufacturing Assembly Robotics", "Industry", ["factory", "robotics", "automation", "manufacturing", "conveyor", "assembly"]),
    "VID-0010": ("Commercial Airport Terminal Passenger Concourse", "Lifestyle", ["airport", "travel", "passengers", "boarding", "luggage", "transit"]),
    "VID-0011": ("Container Port Cargo Crane Shipping Terminal", "Industry", ["shipping", "freight", "containers", "crane", "cargo", "harbor"]),
    "VID-0012": ("Downtown Highway Multi-Lane Flyover Interchange", "B-roll", ["overpass", "highway", "interchange", "traffic", "bridges", "vehicles"]),
    "VID-0013": ("Indoor Commercial Office Lobby Reception Area", "Corporate", ["office", "lobby", "corporate", "interior", "reception", "workplace"]),
    "VID-0014": ("Suburban Train Station Platform Morning Commuters", "Lifestyle", ["train", "platform", "transit", "subway", "commuters", "railway"]),
    "VID-0015": ("Supermarket Grocery Produce Aisles & Shoppers", "Commercial", ["grocery", "supermarket", "produce", "shopping", "fresh", "market"]),
    "VID-0016": ("Heavy Metal Industrial Fabrication Workshop", "Industry", ["machinery", "fabrication", "welding", "workshop", "industrial", "steel"]),
    "VID-0017": ("University Campus Pathway Students Walking", "Lifestyle", ["university", "students", "campus", "academic", "walking", "college"]),
    "VID-0018": ("Big Buck Bunny Open Source 3D Animated Feature", "Animation", ["bunny", "animation", "3d", "character", "forest", "nature"]),
    "VID-0019": ("Minimal Studio Video Audio Test Benchmark", "Technology", ["benchmark", "studio", "test pattern", "video test", "sync"]),
    "VID-0020": ("Classic Cinema Archive 35mm Projector Reel", "Archive", ["cinema", "film", "projector", "vintage", "movie", "archive"]),
    "VID-0021": ("Studio Lighting & Color Grading Benchmark Reel", "Product", ["lighting", "color grading", "studio", "chroma", "contrast"]),
    "VID-0022": ("Coastal Drone Aerial Pacific Ocean Surf Waves", "Nature", ["ocean", "waves", "drone", "aerial", "coast", "surf", "water"]),
    "VID-0023": ("Downtown Night Timelapse Neon City Traffic", "B-roll", ["city", "night", "timelapse", "lights", "traffic", "downtown"]),
    "VID-0024": ("Alpine Mountain Glacier Snow Peak Panorama", "Nature", ["mountains", "snow", "glacier", "alps", "nature", "scenic"]),
    "VID-0025": ("High-Speed Water Droplet Macro Splash Impact", "Product", ["macro", "water", "droplet", "splash", "liquid", "motion"]),
    "VID-0026": ("Global Satellite Earth Cloud Weather Systems", "Space", ["earth", "satellite", "clouds", "weather", "globe", "planet"]),
    "VID-0027": ("International Space Station Orbital Sunrise Timelapse", "Space", ["iss", "space station", "orbit", "earth", "sunrise", "space"]),
    "VID-0028": ("Apollo Lunar Surface Lunar Rover Driving Exploration", "Space", ["moon", "apollo", "lunar rover", "astronaut", "space exploration"]),
    "VID-0029": ("Deep Space Hubble Nebula Star Formation Cluster", "Space", ["nebula", "hubble", "stars", "deep space", "galaxy", "astronomy"]),
    "VID-0030": ("Space Shuttle Atmospheric Launch & Solid Boosters", "Space", ["space shuttle", "rocket launch", "exhaust", "liftoff", "flame"]),
    "VID-0031": ("Mars Curiosity Rover Desert Terrain Exploration", "Space", ["mars", "curiosity", "rover", "red planet", "geology", "space"]),
    "VID-0032": ("Solar Dynamics Observatory Extreme Ultraviolet Flares", "Space", ["sun", "solar flare", "corona", "plasma", "ultraviolet", "solar"]),
    "VID-0033": ("Spacewalk Astronaut Extravehicular Earth Orbit", "Space", ["spacewalk", "astronaut", "earth orbit", "eva", "suit", "space"]),
    "VID-0034": ("James Webb Deep Field Cosmic Galaxy Cluster", "Space", ["james webb", "jwst", "galaxies", "deep space", "infrared"]),
    "VID-0035": ("Supermassive Black Hole Accretion Disk Simulation", "Space", ["black hole", "gravity", "accretion disk", "astrophysics"]),
    "VID-0036": ("Saturn Ring Plane Cassini Spacecraft Flyby", "Space", ["saturn", "cassini", "rings", "planet", "astronomy"]),
    "VID-0037": ("Hurricane Eye Wall Vortex From Space Orbit", "Nature", ["hurricane", "storm", "cyclone", "orbit", "weather", "clouds"]),
    "VID-0038": ("Supercomputer Oceanic Global Circulation Model", "Technology", ["ocean currents", "supercomputer", "data visual", "climate"]),
    "VID-0039": ("Lunar Eclipse Moon Shadows & Orbital Mechanics", "Space", ["eclipse", "moon", "shadow", "lunar", "orbit"]),
    "VID-0040": ("Liquid Rocket Engine RS-25 Stennis Hot Fire Test", "Technology", ["rocket engine", "thrust", "fire", "test stand", "propulsion"]),
    "VID-0041": ("Jupiter Great Red Spot Juno Atmospheric Probe", "Space", ["jupiter", "juno", "red spot", "gas giant", "storms"]),
    "VID-0042": ("Earth Day Global Biosphere Vegetation Seasonal Shift", "Nature", ["earth", "vegetation", "climate", "forests", "biosphere"]),
    "VID-0043": ("Pulsar Magnetosphere High-Energy Beam Radiation", "Space", ["pulsar", "neutron star", "radiation", "magnetic", "astronomy"]),
    "VID-0044": ("Exoplanet Atmosphere Spectral Absorption Discovery", "Space", ["exoplanet", "spectral", "atmosphere", "star transit"]),
    "VID-0045": ("Perseverance Mars Parachute Supersonic Deployment", "Space", ["perseverance", "parachute", "supersonic", "mars landing"]),
    "VID-0046": ("Cosmic Microwave Background Inflation Radiation", "Space", ["cosmic", "big bang", "radiation", "universe", "astrophysics"]),
    "VID-0047": ("Supernova Remnant Crab Nebula Pulsar Shockwaves", "Space", ["supernova", "crab nebula", "shockwave", "stellar"]),
    "VID-0048": ("Antarctica Glacial Ice Sheet Calving & Melting", "Nature", ["antarctica", "ice sheet", "glacier", "polar", "climate"]),
    "VID-0049": ("Solar System Planetary Orbital Dynamics Clockwork", "Space", ["solar system", "planets", "orbits", "astronomy"]),
    "VID-0050": ("Voyager Golden Record Interstellar Message Archive", "Space", ["voyager", "interstellar", "deep space", "golden record"]),
    "VID-0051": ("Mars Ingenuity Helicopter Autonomous Atmospheric Flight", "Space", ["ingenuity", "helicopter", "mars flight", "drone", "red planet"]),
    "VID-0052": ("International Space Station Cupola Window Earth View", "Space", ["iss", "cupola", "earth observation", "astronaut view", "window"]),
    "VID-0053": ("Aurora Borealis Emerald Green Waves From Space Orbit", "Nature", ["aurora", "northern lights", "orbit", "green light", "atmosphere"]),
    "VID-0054": ("Dynamic Solar Prominence Corona Flare Eruption", "Space", ["sun", "solar flare", "prominence", "magnetic loop", "plasma"]),
    "VID-0055": ("James Webb Infrared Deep Galaxy Cluster Unfolding", "Space", ["jwst", "galaxy cluster", "infrared", "deep space", "stars"]),
    "VID-0056": ("Artemis Next-Generation Moon Rocket Pad Liftoff", "Space", ["artemis", "sls", "rocket launch", "moon mission", "liftoff"]),
    "VID-0057": ("Saturn Ice Particle Rings & Shadow Silhouette", "Space", ["saturn", "cassini", "rings", "ice particles", "shadow"]),
    "VID-0058": ("Category 5 Hurricane Eye Vortex Cloud Circulation", "Nature", ["hurricane", "cyclone", "satellite weather", "orbit", "storm"]),
    "VID-0059": ("Space Launch System RS-25 Engine Static Hot Fire", "Technology", ["rs25", "engine test", "thrust plume", "rocket fire", "cryogenic"]),
    "VID-0060": ("Astronaut Exterior Solar Array Repair Spacewalk", "Space", ["astronaut", "spacewalk", "solar array", "repair", "eva", "orbit"]),
    # Legacy Videos
    "VID-0087": ("Coastal Highway Scenic Drive Sunset Horizon", "Campaign", ["highway", "car", "sunset", "scenic", "driving", "coast"]),
    "VID-0149": ("Mountain Range Golden Hour Aerial Glider", "B-roll", ["mountains", "aerial", "golden hour", "glider", "peaks"]),
    "VID-0215": ("Urban Architecture Glass Skyscraper Reflection", "Corporate", ["architecture", "skyscraper", "reflection", "glass", "urban"]),
    "VID-0342": ("Sports Car High Speed Winding Mountain Pass", "Campaign", ["car", "sports car", "driving", "curves", "winding road", "speed", "highway"]),
    "VID-0360": ("Sunset Beach Waves Slow Motion Breaking Surf", "Lifestyle", ["beach", "waves", "sunset", "ocean", "surf", "water"]),
    "VID-0598": ("Downtown Nightlife Street Neon Signs Lights", "Lifestyle", ["neon", "nightlife", "city", "lights", "street", "urban"]),
    "VID-0733": ("Modern Creative Design Studio Collaboration", "Corporate", ["studio", "office", "designers", "creative", "meeting", "work"]),
    "VID-0821": ("Artisan Coffee Pour-Over Brewing Roaster", "Lifestyle", ["coffee", "barista", "brewing", "pour over", "roaster", "cafe"]),
    "VID-0904": ("Forest Canopy Sunlight Rays Morning Mist", "Nature", ["forest", "trees", "sunlight", "rays", "mist", "nature"])
}

compiled_videos = []
compiled_scenes = []

for v in video_specs:
    vid_id = v["id"]
    meta = VIDEO_METADATA_MAP.get(vid_id, (f"Curated Visual Footage {vid_id}", "B-roll", ["footage", "video", "visual"]))
    title = meta[0]
    category = meta[1]
    tags = meta[2]
    
    dur_sec = v["durationSeconds"]
    dm, ds = divmod(int(dur_sec), 60)
    dur_fmt = f"{dm:02d}:{ds:02d}"
    
    target_mp4 = PUBLIC_ASSETS / "videos" / v["fileName"]
    file_bytes = target_mp4.stat().st_size if target_mp4.exists() else 5000000
    file_size_mb = f"{round(file_bytes / (1024*1024), 1)} MB"
    
    video_record = {
        "id": vid_id,
        "fileName": v["fileName"],
        "title": title,
        "videoUrl": f"/assets/videos/{v['fileName']}",
        "thumbnailUrl": f"/assets/video-thumbnails/{vid_id}/poster.jpg",
        "category": category,
        "tags": tags,
        "durationSeconds": dur_sec,
        "durationFormatted": dur_fmt,
        "width": v["width"],
        "height": v["height"],
        "resolution": f"{v['width']} × {v['height']}",
        "frameRate": 30 if v["width"] >= 1920 else 24,
        "fileSize": file_size_mb,
        "fileSizeBytes": file_bytes,
        "fileFormat": "MP4",
        "addedAt": f"2026-10-24T12:00:00Z",
        "isFavourite": False,
        "collectionIds": [f"col-{category.lower()}"],
        "totalScenesCount": len(v["scenes"])
    }
    compiled_videos.append(video_record)
    
    for s in v["scenes"]:
        s_num = s["sceneNumber"]
        s_start = s["startSeconds"]
        s_end = s["endSeconds"]
        s_dur = round((s_end - s_start) * 10) / 10.0
        
        sm, ss = divmod(int(s_start), 60)
        em, es = divmod(int(s_end), 60)
        s_start_fmt = f"{sm:02d}:{ss:02d}"
        s_end_fmt = f"{em:02d}:{es:02d}"
        
        scene_title = f"Scene {s_num}: {title.split(' ')[0]} Sequence {s_num}"
        scene_desc = f"{title} captured at timestamp {s_start_fmt} - {s_end_fmt} highlighting key motion, dynamics, and environmental detail."
        
        scene_record = {
            "id": f"SCN-{vid_id.replace('VID-', '')}-{s_num:02d}",
            "videoId": vid_id,
            "sceneNumber": s_num,
            "startSeconds": s_start,
            "endSeconds": s_end,
            "startTimeFormatted": s_start_fmt,
            "endTimeFormatted": s_end_fmt,
            "durationSeconds": s_dur,
            "title": scene_title,
            "description": scene_desc,
            "subjects": tags[:2],
            "actions": ["motion", "activity", "flow"],
            "locations": ["outdoor" if category in ["Nature", "Space", "B-roll", "Campaign"] else "indoor"],
            "shotTypes": ["wide" if s_num == 1 else ("medium" if s_num == 2 else "close-up")],
            "tags": tags + [f"scene-{s_num}"],
            "thumbnailUrl": f"/assets/video-thumbnails/{vid_id}/scene-{s_num}.jpg",
            "transcript": f"Visual progression of {title.lower()} during interval {s_start_fmt} through {s_end_fmt}."
        }
        compiled_scenes.append(scene_record)

print(f"Compiled {len(compiled_videos)} videos and {len(compiled_scenes)} scenes.")

# 2. LOAD & ASSEMBLE 513 REAL PHOTOGRAPHIC ASSETS
# Categories: accessories, apparel, architecture, lifestyle, portraits, footwear, documents, electronics, culinary
CATEGORIES = [
    ("accessories", "Accessories"),
    ("apparel", "Apparel"),
    ("architecture", "Architecture"),
    ("lifestyle", "Lifestyle"),
    ("portraits", "Portraits"),
    ("footwear", "Footwear"),
    ("documents", "Documents & Bills"),
    ("electronics", "Electronics"),
    ("culinary", "Culinary")
]

all_assets = []
asset_index = 1000

for folder_name, cat_display in CATEGORIES:
    cat_dir = PUBLIC_ASSETS / folder_name
    if not cat_dir.exists():
        continue
    files = sorted([f for f in cat_dir.iterdir() if f.suffix.lower() in [".jpg", ".jpeg", ".png"]])
    print(f"Processing {len(files)} photos from {folder_name}...")
    
    for idx, f in enumerate(files):
        asset_index += 1
        stem = f.stem
        # Use stem as ID if formatted like DOC-0101, ELE-0101, CUL-0101, SNK-0101, etc., else generate
        if "-" in stem and len(stem.split("-")[0]) <= 4:
            aid = stem
        else:
            aid = f"{folder_name[:3].upper()}-{asset_index}"
            
        clean_title = stem.replace("-", " ").replace("_", " ").title()
        
        # Tags tailored to category
        if folder_name == "documents":
            tags = ["document", "invoice", "receipt", "bill", "finance", "accounting", "paper", "tax", "report", "statement"]
            dom_col = "white"
            bg = "white"
        elif folder_name == "electronics":
            tags = ["electronics", "gadget", "technology", "hardware", "device", "tech", "computer", "audio", "studio"]
            dom_col = "black"
            bg = "studio"
        elif folder_name == "culinary":
            tags = ["culinary", "food", "gourmet", "restaurant", "meal", "coffee", "artisan", "delicious", "fresh"]
            dom_col = "orange" if idx % 2 == 0 else "brown"
            bg = "neutral"
        elif folder_name == "footwear":
            tags = ["footwear", "shoes", "sneakers", "boots", "oxfords", "leather", "running", "casual", "apparel"]
            dom_col = "white" if idx % 4 == 0 else ("black" if idx % 4 == 1 else ("brown" if idx % 4 == 2 else "blue"))
            bg = "neutral"
        elif folder_name == "apparel":
            tags = ["apparel", "clothing", "fashion", "garment", "outfit", "style", "wear"]
            dom_col = "neutral"
            bg = "outdoor" if idx % 2 == 0 else "studio"
        elif folder_name == "accessories":
            tags = ["accessories", "watch", "jewelry", "bag", "leather", "luxury", "style"]
            dom_col = "gold" if idx % 3 == 0 else "silver"
            bg = "studio"
        elif folder_name == "architecture":
            tags = ["architecture", "building", "modern", "facade", "interior", "exterior", "minimalist"]
            dom_col = "gray"
            bg = "outdoor"
        elif folder_name == "lifestyle":
            tags = ["lifestyle", "travel", "leisure", "people", "urban", "living", "wellness"]
            dom_col = "warm"
            bg = "outdoor"
        else: # portraits
            tags = ["portrait", "person", "face", "expression", "model", "people", "headshot"]
            dom_col = "warm"
            bg = "studio"
            
        size_kb = round(f.stat().st_size / 1024, 1)
        
        asset_obj = {
            "id": aid,
            "fileName": f.name,
            "title": f"{cat_display}: {clean_title}",
            "imageUrl": f"/assets/{folder_name}/{f.name}",
            "thumbnailUrl": f"/assets/{folder_name}/{f.name}",
            "category": cat_display,
            "tags": tags,
            "dominantColor": dom_col,
            "background": bg,
            "orientation": "landscape" if idx % 3 == 0 else ("square" if idx % 3 == 1 else "portrait"),
            "style": ["Modern", "Authentic", "Commercial"],
            "hasPeople": folder_name in ["portraits", "lifestyle"],
            "resolution": "1000 × 1000",
            "fileSize": f"{size_kb} KB",
            "fileFormat": f.suffix.upper().replace(".", ""),
            "addedAt": f"2026-10-{max(1, 28 - (idx % 27)):02d}T10:00:00Z",
            "collectionIds": [f"col-{folder_name}"],
            "isFavourite": False
        }
        all_assets.append(asset_obj)

print(f"Total compiled real photographic assets: {len(all_assets)}")

# 3. WRITE OUT SEED FILES
# server/seed_data.json
server_payload = {
    "assets": all_assets,
    "videos": compiled_videos,
    "scenes": compiled_scenes
}
with open(BASE_DIR / "server" / "seed_data.json", "w") as f:
    json.dump(server_payload, f, indent=2)
print("Updated server/seed_data.json.")

# src/data/seedVideos.ts
v_ts = f"""import {{ VideoAsset }} from '../types/video';

export const SEED_VIDEOS: VideoAsset[] = {json.dumps(compiled_videos, indent=2)};
"""
(BASE_DIR / "src" / "data" / "seedVideos.ts").write_text(v_ts, encoding="utf-8")
print("Updated src/data/seedVideos.ts.")

# src/data/seedVideoScenes.ts
s_ts = f"""import {{ VideoScene }} from '../types/video';

export const SEED_VIDEO_SCENES: VideoScene[] = {json.dumps(compiled_scenes, indent=2)};
"""
(BASE_DIR / "src" / "data" / "seedVideoScenes.ts").write_text(s_ts, encoding="utf-8")
print("Updated src/data/seedVideoScenes.ts.")

# src/data/seedAssets.ts
a_ts = f"""import {{ Asset }} from '../types';

export const SEED_ASSETS: Asset[] = {json.dumps(all_assets, indent=2)};
"""
(BASE_DIR / "src" / "data" / "seedAssets.ts").write_text(a_ts, encoding="utf-8")
print("Updated src/data/seedAssets.ts.")

print("All seed files updated successfully!")
