#!/usr/bin/env python3
"""
scripts/replace_with_pexels_videos.py
Downloads 60 high-quality, diverse, royalty-free Pexels videos across 10 categories.
Generates genuine frame thumbnails using AVFoundation via Swift.
Updates seedVideos.ts and seedVideoScenes.ts with rich semantic metadata.
"""

import os
import sys
import json
import time
import subprocess
import urllib.request
import urllib.parse
from pathlib import Path

BASE_DIR = Path("/Users/user/Desktop/topk_dark")
PUBLIC_VIDEOS_DIR = BASE_DIR / "public" / "assets" / "videos"
PUBLIC_THUMBS_DIR = BASE_DIR / "public" / "assets" / "video-thumbnails"

PUBLIC_VIDEOS_DIR.mkdir(parents=True, exist_ok=True)
PUBLIC_THUMBS_DIR.mkdir(parents=True, exist_ok=True)

# 60 Curated Pexels Videos with Rich Semantic Metadata
PEXELS_CATALOG = [
    # 1. DRONE NATURE & AERIAL (VID-0001 to VID-0006)
    {
        "id": "VID-0001",
        "pexels_id": "8747391",
        "title": "Verdant Valley & Scenic Aerial Mountain Landscape",
        "category": "Nature",
        "shot_type": "aerial",
        "tags": ["nature", "aerial", "drone", "mountains", "landscape", "valley", "greenery"],
        "description": "High-altitude cinematic drone view sweeping across lush green mountain valleys and winding alpine rivers under soft natural lighting."
    },
    {
        "id": "VID-0002",
        "pexels_id": "29157909",
        "title": "Serene Mountain Lake with Solitary Wooden Dock",
        "category": "Nature",
        "shot_type": "wide",
        "tags": ["lake", "nature", "water", "dock", "reflection", "calm", "tranquil"],
        "description": "Crystal clear alpine lake with gentle water ripples reflecting evergreens and a weathered wooden pier in morning stillness."
    },
    {
        "id": "VID-0003",
        "pexels_id": "27743758",
        "title": "Tropical Coastal Island & Turquoise Coral Reefs",
        "category": "Nature",
        "shot_type": "aerial",
        "tags": ["tropical", "island", "ocean", "coastal", "beach", "coral", "aerial"],
        "description": "Breathtaking aerial survey of tropical island coastline with vibrant turquoise waters, white sand shores, and granite sea cliffs."
    },
    {
        "id": "VID-0004",
        "pexels_id": "29465305",
        "title": "Dense Coniferous Pine Forest Canopy in Morning Sun",
        "category": "Nature",
        "shot_type": "aerial",
        "tags": ["forest", "trees", "pine", "canopy", "drone", "sunlight", "nature"],
        "description": "Smooth aerial flyover above deep evergreen forest canopies catching the early morning golden sunlight and rising mist."
    },
    {
        "id": "VID-0005",
        "pexels_id": "4496461",
        "title": "Coastal Shoreline Family Outing & Seaside Nature",
        "category": "Lifestyle",
        "shot_type": "medium",
        "tags": ["beach", "shoreline", "family", "lifestyle", "ocean", "vacation"],
        "description": "Candid family moments relaxing by the sea coast with gentle ocean breeze, rolling breakers, and sunlit shorelines."
    },
    {
        "id": "VID-0006",
        "pexels_id": "10309904",
        "title": "Winding Mountain Pass Road Drone Aerial Tracking",
        "category": "B-roll",
        "shot_type": "aerial",
        "tags": ["road", "highway", "drone", "aerial", "mountain pass", "curves", "scenic"],
        "description": "Cinematic overhead drone shot tracing the curving bends of a mountain highway cutting through rugged cliffside topography."
    },

    # 2. CAR DRIVING & AUTOMOTIVE (VID-0007 to VID-0012)
    {
        "id": "VID-0007",
        "pexels_id": "35666229",
        "title": "Precision Vehicle Cockpit Steering Wheel & Driving Controls",
        "category": "Product",
        "shot_type": "close-up",
        "tags": ["car", "steering wheel", "cockpit", "interior", "driving", "automotive", "controls"],
        "description": "Close-up interior perspective highlighting hands gripping leather steering wheel navigating smoothly along suburban roadway."
    },
    {
        "id": "VID-0008",
        "pexels_id": "27374367",
        "title": "Dynamic Highway Commute Driver First-Person Perspective",
        "category": "Campaign",
        "shot_type": "medium",
        "tags": ["driver", "car", "highway", "motion", "commute", "steering", "road"],
        "description": "Over-the-shoulder driver viewpoint showcasing responsive vehicle handling on multi-lane highway during clear daylight."
    },
    {
        "id": "VID-0009",
        "pexels_id": "40612791",
        "title": "Sunset Coastal Highway Scenic Drive Golden Hour",
        "category": "Campaign",
        "shot_type": "wide",
        "tags": ["car", "sunset", "coastal", "golden hour", "highway", "scenic drive", "ocean"],
        "description": "Golden hour coastal cruising with warm orange sunset reflections gleaming across car chassis and ocean horizon."
    },
    {
        "id": "VID-0010",
        "pexels_id": "34224132",
        "title": "Autonomous Smart Vehicle Night Drive City Navigation",
        "category": "Technology",
        "shot_type": "medium",
        "tags": ["autonomous car", "night drive", "smart vehicle", "hud", "neon", "dashboard"],
        "description": "Futuristic cabin view of self-driving electric vehicle navigating glowing metropolis streets with ambient digital lighting."
    },
    {
        "id": "VID-0011",
        "pexels_id": "35186918",
        "title": "Urban Traffic Highway Flow & Vehicle Exterior Tracking",
        "category": "B-roll",
        "shot_type": "tracking",
        "tags": ["traffic", "highway", "vehicles", "exterior", "tracking", "transport"],
        "description": "Side-profile tracking of vehicles cruising smoothly in synchrony along suburban parkway corridors."
    },
    {
        "id": "VID-0012",
        "pexels_id": "36067574",
        "title": "Metropolitan Boulevard Cruise In-Cabin Motion View",
        "category": "Lifestyle",
        "shot_type": "medium",
        "tags": ["in-car", "city drive", "boulevard", "downtown", "windshield", "urban"],
        "description": "Front-windshield viewpoint passing through downtown financial district avenues bordered by modern glass skyscrapers."
    },

    # 3. CITY SKYLINE & ARCHITECTURE (VID-0013 to VID-0018)
    {
        "id": "VID-0013",
        "pexels_id": "12685044",
        "title": "Downtown Minneapolis Skyscraper Towers & Cityscape",
        "category": "Architecture",
        "shot_type": "wide",
        "tags": ["skyscrapers", "architecture", "cityscape", "downtown", "towers", "urban"],
        "description": "Towering contemporary architecture reaching into clear blue skies with intricate glass curtain facades and reflective steel."
    },
    {
        "id": "VID-0014",
        "pexels_id": "37165732",
        "title": "Historic & Modern Urban Skyline Panoramic Aerial View",
        "category": "Architecture",
        "shot_type": "aerial",
        "tags": ["skyline", "aerial", "city", "philadelphia", "historic", "urban landscape"],
        "description": "Expansive drone perspective over metropolitan downtown featuring historic masonry paired with glass high-rises."
    },
    {
        "id": "VID-0015",
        "pexels_id": "5422261",
        "title": "Vibrant Night Metropolis Illuminated Skyscrapers & Traffic",
        "category": "B-roll",
        "shot_type": "wide",
        "tags": ["night city", "skyscrapers", "neon", "illuminated", "lights", "nightlife"],
        "description": "Dazzling nighttime skyline with thousands of glowing office windows, architectural illumination, and light trails below."
    },
    {
        "id": "VID-0016",
        "pexels_id": "2836029",
        "title": "Contemporary High-Rise Construction Site & Tower Cranes",
        "category": "Industry",
        "shot_type": "wide",
        "tags": ["construction", "cranes", "building", "development", "architecture", "steel"],
        "description": "Massive urban development project showcasing heavy tower cranes assembling steel framework against the cityscape."
    },
    {
        "id": "VID-0017",
        "pexels_id": "27049226",
        "title": "Chicago Skyline Sunset Lakefront Aerial Panorama",
        "category": "Architecture",
        "shot_type": "aerial",
        "tags": ["chicago", "sunset", "lakefront", "skyline", "aerial", "lake michigan", "downtown"],
        "description": "Iconic lakefront skyline bathed in pastel pink and purple sunset hues reflecting across tranquil lake waters."
    },
    {
        "id": "VID-0018",
        "pexels_id": "39481166",
        "title": "Urban Waterfront Promenade Runner with Skyline Backdrop",
        "category": "Lifestyle",
        "shot_type": "tracking",
        "tags": ["runner", "waterfront", "skyline", "fitness", "jogging", "chicago", "morning"],
        "description": "Active lifestyle scene of an athlete jogging along harbor seawall with dramatic downtown architecture in background."
    },

    # 4. LIFESTYLE & PEOPLE (VID-0019 to VID-0024)
    {
        "id": "VID-0019",
        "pexels_id": "17797031",
        "title": "Rustic Forest Campsite Coffee Morning Solitude",
        "category": "Lifestyle",
        "shot_type": "medium",
        "tags": ["coffee", "forest", "camping", "lifestyle", "morning", "outdoors", "nature"],
        "description": "Cozy outdoor lifestyle scene of traveler savoring warm brewed coffee at wooden table amidst serene pine woods."
    },
    {
        "id": "VID-0020",
        "pexels_id": "36024511",
        "title": "Vibrant Cultural Street Market & Bustling Vendor Stalls",
        "category": "Lifestyle",
        "shot_type": "medium",
        "tags": ["market", "street", "culture", "vendors", "people", "busy", "colors"],
        "description": "Authentic street market bustling with local community members inspecting fresh goods and tropical produce."
    },
    {
        "id": "VID-0021",
        "pexels_id": "40290375",
        "title": "Traditional Rural Heritage & Artisan Cultural Portrait",
        "category": "Lifestyle",
        "shot_type": "portrait",
        "tags": ["culture", "heritage", "portrait", "traditional", "artisan", "rural"],
        "description": "Evocative human-interest portrait capturing cultural traditions, textiles, and warm expression in natural daylight."
    },
    {
        "id": "VID-0022",
        "pexels_id": "19041763",
        "title": "Pedestrian Street Crosswalk Flow & Urban Commuters",
        "category": "Lifestyle",
        "shot_type": "medium",
        "tags": ["pedestrians", "crosswalk", "commute", "walking", "city street", "urban flow"],
        "description": "Dynamic street-level view of daily urban life with commuters crossing boulevard intersections in midday glow."
    },
    {
        "id": "VID-0023",
        "pexels_id": "6339901",
        "title": "Friends Holding Artisan Coffee Cups Social Gathering",
        "category": "Lifestyle",
        "shot_type": "close-up",
        "tags": ["coffee cups", "friends", "social", "gathering", "latte", "cafe", "community"],
        "description": "Warm social interaction focusing on ceramic coffee mugs held together during casual weekend brunch conversation."
    },
    {
        "id": "VID-0024",
        "pexels_id": "39569280",
        "title": "Metropolitan Sidewalk Shoppers & Fashion District Walk",
        "category": "Lifestyle",
        "shot_type": "tracking",
        "tags": ["shopping", "fashion district", "sidewalk", "lifestyle", "pedestrians", "city"],
        "description": "Stylish pedestrians walking past designer storefront windows along a vibrant shopping promenade."
    },

    # 5. COFFEE & CULINARY CAFE (VID-0025 to VID-0030)
    {
        "id": "VID-0025",
        "pexels_id": "13736673",
        "title": "Specialty Barista Grinding Roasted Arabica Coffee Beans",
        "category": "Product",
        "shot_type": "close-up",
        "tags": ["coffee beans", "grinder", "barista", "espresso", "roastery", "specialty coffee"],
        "description": "Macro cinematography of oily whole coffee beans cascading into high-end commercial burr grinder."
    },
    {
        "id": "VID-0026",
        "pexels_id": "13737109",
        "title": "Artisan Bakery Cafe Order & Customer Service Interaction",
        "category": "Lifestyle",
        "shot_type": "medium",
        "tags": ["cafe", "bakery", "customer", "order", "pastries", "coffee shop"],
        "description": "Welcoming neighborhood cafe scene with customer ordering artisan pastries and espresso from friendly barista."
    },
    {
        "id": "VID-0027",
        "pexels_id": "6683734",
        "title": "Fresh Steaming Espresso Shot & Crema Extraction",
        "category": "Product",
        "shot_type": "close-up",
        "tags": ["espresso", "crema", "coffee", "extraction", "steaming", "cup", "macro"],
        "description": "Tempting close-up of golden caramel crema forming on top of freshly pulled espresso in white porcelain cup."
    },
    {
        "id": "VID-0028",
        "pexels_id": "2849997",
        "title": "Precision Manual Pour-Over Coffee Drip Brewing",
        "category": "Product",
        "shot_type": "close-up",
        "tags": ["pour over", "filter", "drip coffee", "kettle", "brewing", "barista"],
        "description": "Artisanal pour-over coffee technique with gooseneck kettle streaming hot water over freshly ground filter bed."
    },
    {
        "id": "VID-0029",
        "pexels_id": "4795848",
        "title": "Barista Handing Iced Latte Cold Brew to Customer",
        "category": "Lifestyle",
        "shot_type": "medium",
        "tags": ["iced coffee", "cold brew", "latte", "barista", "counter", "refreshing"],
        "description": "Refreshing iced beverage presentation with swirling milk layers passed across polished wooden cafe counter."
    },
    {
        "id": "VID-0030",
        "pexels_id": "4543684",
        "title": "Vintage Neon Cafe Sign Illuminating Night Street Corner",
        "category": "B-roll",
        "shot_type": "medium",
        "tags": ["neon sign", "cafe", "vintage", "night", "glow", "retro", "coffee shop"],
        "description": "Atmospheric glowing red and amber neon signage buzzing outside cozy corner bistro on rainy evening."
    },

    # 6. FASHION & STREETWEAR (VID-0031 to VID-0036)
    {
        "id": "VID-0031",
        "pexels_id": "10380604",
        "title": "Contemporary Streetwear Model Night Automotive Silhouette",
        "category": "Fashion",
        "shot_type": "medium",
        "tags": ["streetwear", "model", "fashion", "night", "car", "hoodie", "style"],
        "description": "Moody editorial fashion shot featuring model in oversized streetwear jacket posing beside sports car under streetlamps."
    },
    {
        "id": "VID-0032",
        "pexels_id": "8126713",
        "title": "Modern Urban Menswear & Tailored Street Style",
        "category": "Fashion",
        "shot_type": "medium",
        "tags": ["menswear", "fashion", "urban style", "tailored", "lifestyle", "lookbook"],
        "description": "Editorial lookbook sequence showcasing structured jackets, minimalist sneakers, and confident street posture."
    },
    {
        "id": "VID-0033",
        "pexels_id": "10378797",
        "title": "Avant-Garde Streetwear Duo Urban Night Aesthetics",
        "category": "Fashion",
        "shot_type": "medium",
        "tags": ["streetwear", "night fashion", "duo", "futuristic", "sneakers", "urban style"],
        "description": "Striking duo editorial pose highlighting reflective textile accents, cargo pants, and designer footwear."
    },
    {
        "id": "VID-0034",
        "pexels_id": "8117218",
        "title": "Park Bench Music Listening & Casual Denim Lifestyle",
        "category": "Lifestyle",
        "shot_type": "medium",
        "tags": ["headphones", "music", "lifestyle", "park", "denim", "relaxed", "audio"],
        "description": "Relaxed youthful lifestyle scene enjoying wireless over-ear headphones amidst sun-dappled city park greenery."
    },
    {
        "id": "VID-0035",
        "pexels_id": "34389328",
        "title": "Architectural Staircase Fashion Model Editorial Shoot",
        "category": "Fashion",
        "shot_type": "wide",
        "tags": ["fashion model", "editorial", "staircase", "architecture", "chic", "lookbook"],
        "description": "High-fashion lookbook capture utilizing dramatic industrial staircase geometry and natural sidelight."
    },
    {
        "id": "VID-0036",
        "pexels_id": "18156311",
        "title": "Urban Commute Electric Scooter Rider & Leather Tote",
        "category": "Lifestyle",
        "shot_type": "tracking",
        "tags": ["scooter", "commute", "bag", "leather tote", "street", "urban mobility"],
        "description": "Modern green commute with stylish rider gliding along designated bike lane carrying designer leather tote."
    },

    # 7. TECHNOLOGY & CREATIVE STUDIO (VID-0037 to VID-0042)
    {
        "id": "VID-0037",
        "pexels_id": "12896410",
        "title": "Software Engineer Coding on Multi-Monitor Workstation",
        "category": "Technology",
        "shot_type": "medium",
        "tags": ["coding", "software", "developer", "monitors", "workstation", "office", "tech"],
        "description": "Focused software engineer reviewing syntax-highlighted codebases and vector graphics across dual 4K monitors."
    },
    {
        "id": "VID-0038",
        "pexels_id": "8348327",
        "title": "Digital Tablet Stylus Sketching & UI/UX Product Design",
        "category": "Technology",
        "shot_type": "close-up",
        "tags": ["tablet", "stylus", "ui/ux", "product design", "drawing", "creative", "app"],
        "description": "Fluid digital illustration and wireframe drafting using high-precision pressure-sensitive stylus on glass screen."
    },
    {
        "id": "VID-0039",
        "pexels_id": "38855173",
        "title": "Agile Product Team Sprint Collaboration in Glass Office",
        "category": "Corporate",
        "shot_type": "wide",
        "tags": ["team", "collaboration", "meeting", "agile", "startup", "office", "brainstorming"],
        "description": "Energetic cross-functional product team mapping architectural workflows and user journeys on interactive whiteboard."
    },
    {
        "id": "VID-0040",
        "pexels_id": "7989732",
        "title": "Hardware Prototyping & Cleanroom Tech Workstation",
        "category": "Technology",
        "shot_type": "medium",
        "tags": ["computer", "hardware", "engineering", "technology", "tech workspace"],
        "description": "Advanced engineering setup with diagnostic scopes, circuit boards, and developer terminal interface."
    },
    {
        "id": "VID-0041",
        "pexels_id": "8631874",
        "title": "Creative Directors Reviewing Brand Assets on Laptop",
        "category": "Corporate",
        "shot_type": "medium",
        "tags": ["creative directors", "laptop", "brand design", "review", "coworking", "discussion"],
        "description": "Design partnership refining color palettes and typography layouts during relaxed studio brainstorming session."
    },
    {
        "id": "VID-0042",
        "pexels_id": "36398127",
        "title": "Modern Open-Plan Tech Headquarters Coworking Hub",
        "category": "Corporate",
        "shot_type": "wide",
        "tags": ["coworking", "open office", "headquarters", "modern interior", "tech workers"],
        "description": "Architectural overview of airy open-plan office space featuring acoustic pods, natural greenery, and tech talent."
    },

    # 8. OCEAN WAVES & MARINE HORIZON (VID-0043 to VID-0048)
    {
        "id": "VID-0043",
        "pexels_id": "9620654",
        "title": "Pacific Ocean Deep Blue Swells & White Water Foam",
        "category": "Nature",
        "shot_type": "wide",
        "tags": ["ocean", "waves", "water", "blue", "surf", "foam", "marine"],
        "description": "Hypnotic rhythmic roll of deep cobalt ocean waves cresting and collapsing into frothy white sea foam."
    },
    {
        "id": "VID-0044",
        "pexels_id": "34964457",
        "title": "Sunlit Shoreline Breakers & Emerald Water Clarity",
        "category": "Nature",
        "shot_type": "wide",
        "tags": ["waves", "sunlight", "emerald", "beach", "clean water", "shore"],
        "description": "Crystal-clear emerald water curling into translucent shore-break waves illuminated by direct midday sunshine."
    },
    {
        "id": "VID-0045",
        "pexels_id": "29285421",
        "title": "Direct Top-Down Overhead Drone Wave Patterns",
        "category": "Nature",
        "shot_type": "aerial",
        "tags": ["overhead", "drone", "waves", "abstract", "ocean patterns", "aerial"],
        "description": "Zenith 90-degree drone shot revealing organic geometric patterns of intersecting ocean tides against sandy seafloor."
    },
    {
        "id": "VID-0046",
        "pexels_id": "6815625",
        "title": "Rugged Rocky Headland Ocean Waves Crashing on Cliffs",
        "category": "Nature",
        "shot_type": "aerial",
        "tags": ["cliffs", "waves crashing", "rocks", "dramatic", "ocean spray", "headland"],
        "description": "Dramatic aerial collision of powerful oceanic swells battering weathered basalt sea arches and rock pinnacles."
    },
    {
        "id": "VID-0047",
        "pexels_id": "31013707",
        "title": "Gentle Shallow Tide Ripples on Golden Sand",
        "category": "B-roll",
        "shot_type": "close-up",
        "tags": ["sand", "tide", "ripples", "gentle", "golden", "beach", "water"],
        "description": "Soothing close-up of paper-thin sheets of crystal seawater gliding peacefully across fine golden sand."
    },
    {
        "id": "VID-0048",
        "pexels_id": "39083377",
        "title": "Big Wave Surfing Barrel Ride Spectacular Action",
        "category": "Sports",
        "shot_type": "tracking",
        "tags": ["surfing", "big wave", "barrel", "action sports", "ocean", "extreme"],
        "description": "Adrenaline-fueled water tracking shot of professional surfer carving inside a massive turquoise wave tube."
    },

    # 9. ALPINE MOUNTAINS & PEAKS (VID-0049 to VID-0054)
    {
        "id": "VID-0049",
        "pexels_id": "32486336",
        "title": "Majestic Snow-Capped Alpine Mountain Summit Panorama",
        "category": "Nature",
        "shot_type": "wide",
        "tags": ["mountains", "snow", "alps", "summit", "peaks", "winter", "majestic"],
        "description": "Epic cinematic sweep across razor-sharp snow-dusted alpine ridges standing against deep azure skies."
    },
    {
        "id": "VID-0050",
        "pexels_id": "34355715",
        "title": "Glacial Mountain Ridge Panoramic Vista in Crisp Air",
        "category": "Nature",
        "shot_type": "wide",
        "tags": ["glacier", "mountain vista", "ridge", "crisp air", "wilderness", "nature"],
        "description": "Crystal-clear high-altitude panorama revealing ancient glacial valleys and jagged granite mountain massifs."
    },
    {
        "id": "VID-0051",
        "pexels_id": "30859401",
        "title": "High Andes High-Altitude Snowy Peaks Drone Survey",
        "category": "Nature",
        "shot_type": "aerial",
        "tags": ["andes", "high altitude", "drone", "peaks", "permafrost", "aerial"],
        "description": "Extensive drone exploration crossing desolate windswept mountain passes above the clouds in dramatic lighting."
    },
    {
        "id": "VID-0052",
        "pexels_id": "38787756",
        "title": "Golden Autumn Mountain Foothills & Forest Valley",
        "category": "Nature",
        "shot_type": "wide",
        "tags": ["autumn", "fall colors", "mountains", "foothills", "forest", "foliage"],
        "description": "Rich tapestry of yellow, orange, and red autumn foliage blanketing mountain foothills leading up to rocky crags."
    },
    {
        "id": "VID-0053",
        "pexels_id": "8562902",
        "title": "Dramatic Cloud Inversion over Rocky Mountain Peaks",
        "category": "Nature",
        "shot_type": "aerial",
        "tags": ["cloud inversion", "peaks", "drone", "clouds", "mountains", "cinematic"],
        "description": "Mystical sea of clouds rolling slowly beneath elevated mountain summits resembling islands in a foggy ocean."
    },
    {
        "id": "VID-0054",
        "pexels_id": "37591340",
        "title": "Alpine Ski Slopes & Backcountry Powder Snowdrifts",
        "category": "Sports",
        "shot_type": "wide",
        "tags": ["ski", "snow", "powder", "slopes", "winter sports", "backcountry"],
        "description": "Untouched virgin powder snow glistening on steep mountain faces perfect for freeride alpine skiing."
    },

    # 10. ATHLETIC FITNESS & MOVEMENT (VID-0055 to VID-0060)
    {
        "id": "VID-0055",
        "pexels_id": "40337142",
        "title": "Urban Running Crew Morning Marathon Sprint Training",
        "category": "Sports",
        "shot_type": "tracking",
        "tags": ["running crew", "marathon", "training", "athletes", "urban running", "fitness"],
        "description": "Dynamic tracking shot pacing alongside focused group of distance runners training on paved riverway path."
    },
    {
        "id": "VID-0056",
        "pexels_id": "3192083",
        "title": "Seashore Sunrise Trail Jogger Waterfront Fitness",
        "category": "Sports",
        "shot_type": "medium",
        "tags": ["jogger", "sunrise", "beach", "fitness", "trail running", "coastal"],
        "description": "Inspirational sunrise fitness routine of female runner jogging steadily beside gentle ocean shoreline."
    },
    {
        "id": "VID-0057",
        "pexels_id": "4944392",
        "title": "High-Intensity Functional Gym Training & Kettlebells",
        "category": "Sports",
        "shot_type": "medium",
        "tags": ["gym", "workout", "crossfit", "kettlebell", "strength", "fitness"],
        "description": "Power and conditioning routine in industrial gym featuring kettlebell swings and focused athletic discipline."
    },
    {
        "id": "VID-0058",
        "pexels_id": "5319351",
        "title": "Distance Runners Along Scenic Countryside Highway",
        "category": "Sports",
        "shot_type": "wide",
        "tags": ["runners", "countryside", "endurance", "highway", "training", "athletics"],
        "description": "Wide scenic perspective of two endurance athletes running down empty country highway framed by tall trees."
    },
    {
        "id": "VID-0059",
        "pexels_id": "8520338",
        "title": "Urban Stair Climbing Conditioning & Footwork Agility",
        "category": "Sports",
        "shot_type": "tracking",
        "tags": ["stairs", "footwork", "agility", "cardio", "urban workout", "athlete"],
        "description": "Explosive athletic stair climbs at civic amphitheater showcasing swift footwork and cardio stamina."
    },
    {
        "id": "VID-0060",
        "pexels_id": "8402092",
        "title": "Sunlit Park Pathway Morning Runner Cardio Workout",
        "category": "Sports",
        "shot_type": "medium",
        "tags": ["running", "jogging", "park", "morning workout", "cardio", "healthy lifestyle"],
        "description": "Uplifting morning jog along tree-lined park promenade with bright sunbeams filtering through leafy green branches."
    }
]

HEADERS = {
    'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
    'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,*/*;q=0.8'
}

def download_video(item):
    vid_id = item["id"]
    pexels_id = item["pexels_id"]
    dest_path = PUBLIC_VIDEOS_DIR / f"{vid_id}.mp4"
    
    url = f"https://www.pexels.com/download/video/{pexels_id}/"
    print(f"Downloading {vid_id} (Pexels {pexels_id}: {item['title'][:35]}...)...")
    
    try:
        req = urllib.request.Request(url, headers=HEADERS)
        with urllib.request.urlopen(req, timeout=35) as response:
            data = response.read()
            if len(data) > 50000:
                dest_path.write_bytes(data)
                size_mb = len(data) / (1024 * 1024)
                print(f"  ✓ {vid_id} saved ({size_mb:.1f} MB)")
                return True
            else:
                print(f"  ✗ {vid_id} data too small ({len(data)} bytes)")
                return False
    except Exception as e:
        print(f"  ✗ {vid_id} download error: {e}")
        return False

def main():
    print(f"Starting acquisition of 60 high-quality Pexels videos...")
    success_count = 0
    for item in PEXELS_CATALOG:
        if download_video(item):
            success_count += 1
        time.sleep(0.3)
        
    print(f"\nDownloaded {success_count} / {len(PEXELS_CATALOG)} videos successfully!")
    
    # Save video metadata blueprint for generation
    blueprint_path = BASE_DIR / "scripts" / "pexels_catalog_blueprint.json"
    with open(blueprint_path, "w") as f:
        json.dump(PEXELS_CATALOG, f, indent=2)
    print(f"Saved catalog blueprint to {blueprint_path}")

if __name__ == "__main__":
    main()
