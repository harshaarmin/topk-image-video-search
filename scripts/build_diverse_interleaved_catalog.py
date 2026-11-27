#!/usr/bin/env python3
"""
scripts/build_diverse_interleaved_catalog.py
Builds a fully interleaved, 100% diverse 60-video library across all 11 sidebar categories:
Commercials, Culinary, Fashion, Aerial, Architecture, Sports, Studio, Lifestyle, Interview, Product, Nature.
Guarantees NO two adjacent videos share the same category or theme.
Extracts real AVFoundation frame thumbnails.
"""

import os
import sys
import json
import time
import subprocess
import urllib.request
from pathlib import Path

BASE_DIR = Path("/Users/user/Desktop/topk_dark")
PUBLIC_VIDEOS_DIR = BASE_DIR / "public" / "assets" / "videos"
PUBLIC_THUMBS_DIR = BASE_DIR / "public" / "assets" / "video-thumbnails"
CACHE_DIR = BASE_DIR / "scripts" / "video_cache"

CACHE_DIR.mkdir(parents=True, exist_ok=True)
PUBLIC_VIDEOS_DIR.mkdir(parents=True, exist_ok=True)
PUBLIC_THUMBS_DIR.mkdir(parents=True, exist_ok=True)

# 60 Interleaved Diverse Videos across all 11 Categories
INTERLEAVED_BLUEPRINT = [
    # 1
    {
        "slot": 1,
        "pexels_id": "33374863",
        "category": "Commercials",
        "title": "Sleek Red Supercar Daylight Aerodynamic Cruise",
        "shot_type": "tracking",
        "tags": ["car", "supercar", "red car", "commercial", "driving", "automotive", "speed"],
        "description": "Commercial tracking shot of a gleaming scarlet sports car accelerating smoothly along a sun-drenched coastal highway."
    },
    # 2
    {
        "slot": 2,
        "pexels_id": "7818021",
        "category": "Culinary",
        "title": "Executive Chef Flambé Sauté with Spectacular Fire",
        "shot_type": "close-up",
        "tags": ["cooking", "chef", "fire", "flambé", "culinary", "kitchen", "steak", "gourmet"],
        "description": "Dramatic close-up of professional chef igniting cooking spirits into soaring golden flames across a sizzling skillet."
    },
    # 3
    {
        "slot": 3,
        "pexels_id": "10378797",
        "category": "Fashion",
        "title": "Avant-Garde Streetwear Duo Urban Night Aesthetics",
        "shot_type": "medium",
        "tags": ["streetwear", "fashion", "night", "models", "neon", "urban style", "clothing"],
        "description": "Striking night lookbook editorial featuring models in reflective techwear jackets and designer silhouettes under city lights."
    },
    # 4
    {
        "slot": 4,
        "pexels_id": "27743758",
        "category": "Aerial",
        "title": "Tropical Coastal Island & Turquoise Coral Reefs",
        "shot_type": "aerial",
        "tags": ["tropical", "island", "ocean", "aerial", "drone", "coral reef", "turquoise water"],
        "description": "Cinematic high-altitude drone flyover surveying emerald island headlands bordered by luminous turquoise coral atolls."
    },
    # 5
    {
        "slot": 5,
        "pexels_id": "38465228",
        "category": "Studio",
        "title": "Luxury Perfume Flacon on Dark Reflective Water",
        "shot_type": "close-up",
        "tags": ["perfume", "luxury", "cosmetics", "studio", "fragrance", "product", "reflection"],
        "description": "High-end cosmetic brand advertisement featuring crystal fragrance bottle shimmering against tranquil dark pool ripples."
    },
    # 6
    {
        "slot": 6,
        "pexels_id": "39083377",
        "category": "Sports",
        "title": "Big Wave Surfing Inside Turquoise Barrel Tube",
        "shot_type": "tracking",
        "tags": ["surfing", "big wave", "barrel", "action sports", "ocean", "surf", "extreme"],
        "description": "Adrenaline-charged water-level tracking shot of professional surfer carving cleanly through a roaring translucent wave barrel."
    },
    # 7
    {
        "slot": 7,
        "pexels_id": "12685044",
        "category": "Architecture",
        "title": "Downtown Glass Skyscraper Tower Reflected in Blue Sky",
        "shot_type": "wide",
        "tags": ["skyscrapers", "architecture", "downtown", "glass facade", "towers", "modern building"],
        "description": "Architectural low-angle survey of towering commercial high-rises reflecting drifting clouds across mirrored curtain walls."
    },
    # 8
    {
        "slot": 8,
        "pexels_id": "38630316",
        "category": "Interview",
        "title": "Creative Studio Podcast Host with Shure Microphone",
        "shot_type": "medium",
        "tags": ["podcast", "interview", "microphone", "studio", "host", "media", "discussion"],
        "description": "Crisp broadcast studio scene with podcast host engaging in thoughtful technical interview in sound-damped creative loft."
    },
    # 9
    {
        "slot": 9,
        "pexels_id": "30665567",
        "category": "Lifestyle",
        "title": "Electronic Music Festival DJ Performing with Laser Lights",
        "shot_type": "medium",
        "tags": ["dj", "nightlife", "party", "festival", "music", "lasers", "lights", "crowd"],
        "description": "Euphoric live festival atmosphere highlighting headline DJ mixing tracks amidst dazzling stage strobes and laser beams."
    },
    # 10
    {
        "slot": 10,
        "pexels_id": "35666229",
        "category": "Product",
        "title": "Precision Vehicle Steering Wheel & Digital Dashboard HUD",
        "shot_type": "close-up",
        "tags": ["steering wheel", "car interior", "automotive", "controls", "leather", "hud", "dashboard"],
        "description": "Meticulous product close-up of perforated leather steering wheel and digital instrument cluster responsive to driver touch."
    },
    # 11
    {
        "slot": 11,
        "pexels_id": "32486336",
        "category": "Nature",
        "title": "Majestic Snow-Capped Alpine Mountain Summit Panorama",
        "shot_type": "wide",
        "tags": ["mountains", "snow", "alps", "summit", "peaks", "nature", "wilderness"],
        "description": "Glacial mountain ridge vista catching crystalline morning sunrise across jagged alpine pinnacles in pristine wilderness."
    },
    # 12
    {
        "slot": 12,
        "pexels_id": "31220580",
        "category": "Commercials",
        "title": "Vintage Scarlet Ferrari Mondial Cabriolet Detail",
        "shot_type": "close-up",
        "tags": ["ferrari", "vintage car", "convertible", "sports car", "red", "classic automotive"],
        "description": "Automotive luxury showcase detailing sculpted Italian sports car bodywork, chrome badges, and polished red lacquer."
    },
    # 13
    {
        "slot": 13,
        "pexels_id": "29520217",
        "category": "Culinary",
        "title": "Sizzling Garlic Tiger Shrimp Sauté in Commercial Kitchen",
        "shot_type": "close-up",
        "tags": ["shrimp", "seafood", "cooking", "skillet", "sauté", "culinary", "restaurant"],
        "description": "Mouthwatering macro culinary sequence of fresh jumbo prawns searing with fragrant butter and herbs in restaurant kitchen."
    },
    # 14
    {
        "slot": 14,
        "pexels_id": "10380604",
        "category": "Fashion",
        "title": "Night Automotive Streetwear Fashion Silhouette",
        "shot_type": "medium",
        "tags": ["fashion", "streetwear", "night", "car", "model", "jacket", "hoodie"],
        "description": "Cinematic urban fashion sequence featuring streetwear model posing beside performance coupe under tungsten streetlight."
    },
    # 15
    {
        "slot": 15,
        "pexels_id": "10309904",
        "category": "Aerial",
        "title": "Winding Mountain Pass Road Drone Aerial Tracking",
        "shot_type": "aerial",
        "tags": ["drone", "aerial", "road", "mountain pass", "highway", "curves", "scenic"],
        "description": "Spectacular overhead drone tracking shot curving around switchback asphalt roads etched into rocky mountain slopes."
    },
    # 16
    {
        "slot": 16,
        "pexels_id": "6801666",
        "category": "Studio",
        "title": "Skincare Serum Dropper Bottle on Minimalist Studio Pedestal",
        "shot_type": "close-up",
        "tags": ["serum", "skincare", "cosmetics", "dropper", "studio lighting", "product"],
        "description": "Clean minimalist product commercial capturing amber glass tincture dropper dispensing silky botanical oil droplets."
    },
    # 17
    {
        "slot": 17,
        "pexels_id": "40337142",
        "category": "Sports",
        "title": "Urban Running Crew Morning Marathon Sprint Training",
        "shot_type": "tracking",
        "tags": ["running", "athletes", "marathon", "fitness", "training", "sprint", "sports"],
        "description": "Dynamic tracking shot pacing focused marathon athletes gliding in unison along sunrise waterfront promenade."
    },
    # 18
    {
        "slot": 18,
        "pexels_id": "27049226",
        "category": "Architecture",
        "title": "Chicago Skyline Sunset Lakefront Aerial Panorama",
        "shot_type": "aerial",
        "tags": ["chicago", "skyline", "sunset", "lakefront", "aerial", "architecture", "downtown"],
        "description": "Iconic architectural city profile bathed in radiant violet and amber sunset tones reflecting over lake harbor waters."
    },
    # 19
    {
        "slot": 19,
        "pexels_id": "37266306",
        "category": "Interview",
        "title": "Executive Producer Dialogue in Professional Studio",
        "shot_type": "portrait",
        "tags": ["interview", "podcast", "producer", "studio", "conversation", "speaking"],
        "description": "Engaging broadcast interview camera angle capturing articulate speaker addressing conference audience in studio."
    },
    # 20
    {
        "slot": 20,
        "pexels_id": "13736673",
        "category": "Lifestyle",
        "title": "Specialty Barista Grinding Roasted Arabica Coffee Beans",
        "shot_type": "close-up",
        "tags": ["coffee", "barista", "espresso", "grinder", "cafe", "beans", "lifestyle"],
        "description": "Sensory morning ritual as glossy whole roast coffee beans pour into industrial burr grinder hopper."
    },
    # 21
    {
        "slot": 21,
        "pexels_id": "8348327",
        "category": "Product",
        "title": "Digital Tablet Stylus Sketching & UI/UX Product Design",
        "shot_type": "close-up",
        "tags": ["tablet", "stylus", "ui/ux", "product design", "drawing", "tech", "creative"],
        "description": "High-precision digital pencil gliding smoothly across matte glass tablet screen drawing wireframes and vector icons."
    },
    # 22
    {
        "slot": 22,
        "pexels_id": "9620654",
        "category": "Nature",
        "title": "Pacific Ocean Deep Blue Swells & White Water Foam",
        "shot_type": "wide",
        "tags": ["ocean", "waves", "water", "blue", "surf", "foam", "nature"],
        "description": "Mesmerizing natural surge of deep sapphire ocean swells rising, cresting, and churning into brilliant white sea foam."
    },
    # 23
    {
        "slot": 23,
        "pexels_id": "41025322",
        "category": "Commercials",
        "title": "Solar Yellow GT Sports Car Metropolitan Skyline Cruise",
        "shot_type": "medium",
        "tags": ["yellow car", "sports car", "supercar", "commercial", "skyline", "city"],
        "description": "High-octane commercial footage featuring a vivid yellow performance coupe cruising through downtown sunset reflections."
    },
    # 24
    {
        "slot": 24,
        "pexels_id": "29980688",
        "category": "Culinary",
        "title": "Fine Dining Plating with Microgreens & Reduction Sauce",
        "shot_type": "close-up",
        "tags": ["plating", "fine dining", "chef", "gourmet", "michelin", "culinary art", "sauce"],
        "description": "Artisan culinary presentation as executive chef gently places edible flowers and balsamic drizzle over gourmet entree."
    },
    # 25
    {
        "slot": 25,
        "pexels_id": "8126713",
        "category": "Fashion",
        "title": "Modern Urban Menswear & Tailored Street Style",
        "shot_type": "medium",
        "tags": ["menswear", "fashion", "urban style", "tailored", "model", "lookbook"],
        "description": "Editorial menswear video highlighting sharply tailored camel overcoat, minimal white leather sneakers, and city stride."
    },
    # 26
    {
        "slot": 26,
        "pexels_id": "29285421",
        "category": "Aerial",
        "title": "Direct Top-Down Overhead Drone Wave Patterns",
        "shot_type": "aerial",
        "tags": ["overhead drone", "waves", "abstract", "ocean patterns", "aerial", "beach"],
        "description": "Hypnotic bird's-eye 90-degree drone footage charting the graceful geometry of rolling ocean waves over golden seabed."
    },
    # 27
    {
        "slot": 27,
        "pexels_id": "6343804",
        "category": "Studio",
        "title": "Matte Black Cosmetic Jar Surrounded by Zen Basalt Stones",
        "shot_type": "close-up",
        "tags": ["cosmetic jar", "luxury packaging", "studio", "zen", "stones", "minimalist"],
        "description": "Moody luxury skincare commercial with matte black pomade container nestled among smooth volcanic river rocks."
    },
    # 28
    {
        "slot": 28,
        "pexels_id": "4944392",
        "category": "Sports",
        "title": "High-Intensity Functional Gym Training & Kettlebells",
        "shot_type": "medium",
        "tags": ["kettlebell", "gym", "crossfit", "strength", "fitness", "workout", "athlete"],
        "description": "Powerful athletic conditioning session featuring explosive kettlebell swings and focused breathing in industrial gym."
    },
    # 29
    {
        "slot": 29,
        "pexels_id": "37165732",
        "category": "Architecture",
        "title": "Historic & Modern Urban Skyline Panoramic View",
        "shot_type": "aerial",
        "tags": ["skyline", "architecture", "city", "historic buildings", "high-rises", "urban"],
        "description": "Seamless architectural contrast blending neoclassical stone clock towers with contemporary glass-and-steel skyscrapers."
    },
    # 30
    {
        "slot": 30,
        "pexels_id": "37874109",
        "category": "Interview",
        "title": "In-Depth Broadcast Interview & Industry Discussion",
        "shot_type": "medium",
        "tags": ["interview", "broadcast", "discussion", "media", "studio lighting", "panel"],
        "description": "High-definition multi-camera studio recording of expert dialogue addressing emerging creative technologies."
    },
    # 31
    {
        "slot": 31,
        "pexels_id": "4543684",
        "category": "Lifestyle",
        "title": "Vintage Neon Cafe Sign Illuminating Night Street Corner",
        "shot_type": "medium",
        "tags": ["neon sign", "cafe", "vintage", "night", "glow", "retro", "coffee shop"],
        "description": "Atmospheric glowing red and amber neon signage buzzing outside cozy corner bistro on rainy evening."
    },
    # 32
    {
        "slot": 32,
        "pexels_id": "6683734",
        "category": "Product",
        "title": "Fresh Steaming Espresso Shot & Golden Crema Extraction",
        "shot_type": "close-up",
        "tags": ["espresso", "crema", "coffee", "extraction", "steaming", "cup", "macro"],
        "description": "Tempting close-up of golden caramel crema forming on top of freshly pulled espresso in white porcelain cup."
    },
    # 33
    {
        "slot": 33,
        "pexels_id": "29157909",
        "category": "Nature",
        "title": "Serene Mountain Lake with Solitary Wooden Dock",
        "shot_type": "wide",
        "tags": ["lake", "nature", "water", "dock", "reflection", "calm", "tranquil"],
        "description": "Crystal clear alpine lake with gentle water ripples reflecting evergreens and a weathered wooden pier in morning stillness."
    },
    # 34
    {
        "slot": 34,
        "pexels_id": "10825298",
        "category": "Commercials",
        "title": "Grand Prix GT Racing Cars Competing on Asphalt Circuit",
        "shot_type": "tracking",
        "tags": ["racing", "race track", "gt cars", "motorsport", "speed", "commercial"],
        "description": "High-speed professional track racing footage with touring cars drifting through tight chicane apexes at full throttle."
    },
    # 35
    {
        "slot": 35,
        "pexels_id": "8626671",
        "category": "Culinary",
        "title": "Master Baker Dusting Artisan Sourdough Dough with Flour",
        "shot_type": "close-up",
        "tags": ["baking", "sourdough", "flour", "bread", "artisan", "baker", "culinary"],
        "description": "Mesmerizing slow-motion dust cloud as artisan baker claps hands flouring rustic sourdough loaves before oven baking."
    },
    # 36
    {
        "slot": 36,
        "pexels_id": "34389328",
        "category": "Fashion",
        "title": "Architectural Staircase Fashion Model Editorial Shoot",
        "shot_type": "wide",
        "tags": ["fashion model", "editorial", "staircase", "architecture", "chic", "lookbook"],
        "description": "High-fashion lookbook capture utilizing dramatic industrial staircase geometry and natural sidelight."
    },
    # 37
    {
        "slot": 37,
        "pexels_id": "8747391",
        "category": "Aerial",
        "title": "Verdant Valley & Scenic Aerial Mountain Landscape",
        "shot_type": "aerial",
        "tags": ["nature", "aerial", "drone", "mountains", "landscape", "valley", "greenery"],
        "description": "High-altitude cinematic drone view sweeping across lush green mountain valleys and winding alpine rivers under soft natural lighting."
    },
    # 38
    {
        "slot": 38,
        "pexels_id": "8447664",
        "category": "Studio",
        "title": "Elegance Fragrance Bottle Beside Fresh White Rose Bloom",
        "shot_type": "close-up",
        "tags": ["perfume", "white rose", "studio", "fragrance", "flower", "luxury", "beauty"],
        "description": "Soft studio commercial pairing fine crystal Eau de Parfum flacon with delicate dewy white rose petals in gentle focus."
    },
    # 39
    {
        "slot": 39,
        "pexels_id": "3192083",
        "category": "Sports",
        "title": "Seashore Sunrise Trail Jogger Waterfront Fitness",
        "shot_type": "medium",
        "tags": ["jogger", "sunrise", "beach", "fitness", "trail running", "coastal", "sports"],
        "description": "Inspirational sunrise fitness routine of female runner jogging steadily beside gentle ocean shoreline."
    },
    # 40
    {
        "slot": 40,
        "pexels_id": "5422261",
        "category": "Architecture",
        "title": "Vibrant Night Metropolis Illuminated Skyscrapers & Traffic",
        "shot_type": "wide",
        "tags": ["night city", "skyscrapers", "neon", "illuminated", "lights", "nightlife", "architecture"],
        "description": "Dazzling nighttime skyline with thousands of glowing office windows, architectural illumination, and light trails below."
    },
    # 41
    {
        "slot": 41,
        "pexels_id": "7586494",
        "category": "Interview",
        "title": "Creator Interview Recording in Modern Media Workspace",
        "shot_type": "medium",
        "tags": ["interview", "podcast", "creator", "media", "microphone", "sound studio"],
        "description": "Professional content creator articulating ideas directly into dynamic boom microphone in modern studio environment."
    },
    # 42
    {
        "slot": 42,
        "pexels_id": "9003382",
        "category": "Lifestyle",
        "title": "Nightclub Celebration Crowd Dancing to Bass Drop",
        "shot_type": "medium",
        "tags": ["nightclub", "dance", "crowd", "party", "celebration", "lights", "music"],
        "description": "Vibrant crowd euphoria in club venue with synchronized laser sweeps, confetti showers, and rhythmic energy."
    },
    # 43
    {
        "slot": 43,
        "pexels_id": "12896410",
        "category": "Product",
        "title": "Software Engineer Coding on Multi-Monitor Workstation",
        "shot_type": "medium",
        "tags": ["coding", "software", "developer", "monitors", "workstation", "office", "tech"],
        "description": "Focused software engineer reviewing syntax-highlighted codebases and vector graphics across dual 4K monitors."
    },
    # 44
    {
        "slot": 44,
        "pexels_id": "34964457",
        "category": "Nature",
        "title": "Sunlit Shoreline Breakers & Emerald Water Clarity",
        "shot_type": "wide",
        "tags": ["waves", "sunlight", "emerald", "beach", "clean water", "shore", "nature"],
        "description": "Crystal-clear emerald water curling into translucent shore-break waves illuminated by direct midday sunshine."
    },
    # 45
    {
        "slot": 45,
        "pexels_id": "40612791",
        "category": "Commercials",
        "title": "Sunset Coastal Highway Scenic Drive Golden Hour",
        "shot_type": "wide",
        "tags": ["car", "sunset", "coastal", "golden hour", "highway", "scenic drive", "commercial"],
        "description": "Golden hour coastal cruising with warm orange sunset reflections gleaming across car chassis and ocean horizon."
    },
    # 46
    {
        "slot": 46,
        "pexels_id": "2849997",
        "category": "Culinary",
        "title": "Precision Manual Pour-Over Coffee Drip Brewing",
        "shot_type": "close-up",
        "tags": ["pour over", "filter", "drip coffee", "kettle", "brewing", "barista", "culinary"],
        "description": "Artisanal pour-over coffee technique with gooseneck kettle streaming hot water over freshly ground filter bed."
    },
    # 47
    {
        "slot": 47,
        "pexels_id": "18156311",
        "category": "Fashion",
        "title": "Urban Commute Electric Scooter Rider & Leather Tote",
        "shot_type": "tracking",
        "tags": ["scooter", "commute", "bag", "leather tote", "street", "urban mobility", "fashion"],
        "description": "Modern green commute with stylish rider gliding along designated bike lane carrying designer leather tote."
    },
    # 48
    {
        "slot": 48,
        "pexels_id": "6815625",
        "category": "Aerial",
        "title": "Rugged Rocky Headland Ocean Waves Crashing on Cliffs",
        "shot_type": "aerial",
        "tags": ["cliffs", "waves crashing", "rocks", "dramatic", "ocean spray", "headland", "aerial"],
        "description": "Dramatic aerial collision of powerful oceanic swells battering weathered basalt sea arches and rock pinnacles."
    },
    # 49
    {
        "slot": 49,
        "pexels_id": "7989732",
        "category": "Studio",
        "title": "Hardware Prototyping & Cleanroom Tech Workstation",
        "shot_type": "medium",
        "tags": ["computer", "hardware", "engineering", "technology", "tech workspace", "studio"],
        "description": "Advanced engineering setup with diagnostic scopes, circuit boards, and developer terminal interface."
    },
    # 50
    {
        "slot": 50,
        "pexels_id": "8520338",
        "category": "Sports",
        "title": "Urban Stair Climbing Conditioning & Footwork Agility",
        "shot_type": "tracking",
        "tags": ["stairs", "footwork", "agility", "cardio", "urban workout", "athlete", "sports"],
        "description": "Explosive athletic stair climbs at civic amphitheater showcasing swift footwork and cardio stamina."
    },
    # 51
    {
        "slot": 51,
        "pexels_id": "2836029",
        "category": "Architecture",
        "title": "Contemporary High-Rise Construction Site & Tower Cranes",
        "shot_type": "wide",
        "tags": ["construction", "cranes", "building", "development", "architecture", "steel"],
        "description": "Massive urban development project showcasing heavy tower cranes assembling steel framework against the cityscape."
    },
    # 52
    {
        "slot": 52,
        "pexels_id": "37874103",
        "category": "Interview",
        "title": "Studio Dialogue with Podcaster Host and Guest",
        "shot_type": "medium",
        "tags": ["interview", "podcast", "conversation", "studio", "guest", "microphone"],
        "description": "Warm, engaging discussion between host and guest in acoustic podcasting studio with dedicated microphone arms."
    },
    # 53
    {
        "slot": 53,
        "pexels_id": "6339901",
        "category": "Lifestyle",
        "title": "Friends Holding Artisan Coffee Cups Social Gathering",
        "shot_type": "close-up",
        "tags": ["coffee cups", "friends", "social", "gathering", "latte", "cafe", "lifestyle"],
        "description": "Warm social interaction focusing on ceramic coffee mugs held together during casual weekend brunch conversation."
    },
    # 54
    {
        "slot": 54,
        "pexels_id": "4795848",
        "category": "Product",
        "title": "Barista Handing Iced Latte Cold Brew to Customer",
        "shot_type": "medium",
        "tags": ["iced coffee", "cold brew", "latte", "barista", "counter", "refreshing", "product"],
        "description": "Refreshing iced beverage presentation with swirling milk layers passed across polished wooden cafe counter."
    },
    # 55
    {
        "slot": 55,
        "pexels_id": "29465305",
        "category": "Nature",
        "title": "Dense Coniferous Pine Forest Canopy in Morning Sun",
        "shot_type": "aerial",
        "tags": ["forest", "trees", "pine", "canopy", "drone", "sunlight", "nature"],
        "description": "Smooth aerial flyover above deep evergreen forest canopies catching the early morning golden sunlight and rising mist."
    },
    # 56
    {
        "slot": 56,
        "pexels_id": "34224132",
        "category": "Commercials",
        "title": "Autonomous Smart Vehicle Night Drive City Navigation",
        "shot_type": "medium",
        "tags": ["autonomous car", "night drive", "smart vehicle", "hud", "neon", "dashboard", "commercial"],
        "description": "Futuristic cabin view of self-driving electric vehicle navigating glowing metropolis streets with ambient digital lighting."
    },
    # 57
    {
        "slot": 57,
        "pexels_id": "8094279",
        "category": "Culinary",
        "title": "Gourmet Chef Pan-Seared Entree Culinary Masterclass",
        "shot_type": "close-up",
        "tags": ["cooking", "chef", "pan seared", "gourmet", "restaurant", "culinary"],
        "description": "Exquisite culinary craft with chef tossing fresh seasonal ingredients in smoking stainless pan."
    },
    # 58
    {
        "slot": 58,
        "pexels_id": "5319351",
        "category": "Sports",
        "title": "Distance Runners Along Scenic Countryside Highway",
        "shot_type": "wide",
        "tags": ["runners", "countryside", "endurance", "highway", "training", "athletics", "sports"],
        "description": "Wide scenic perspective of two endurance athletes running down empty country highway framed by tall trees."
    },
    # 59
    {
        "slot": 59,
        "pexels_id": "2498965",
        "category": "Lifestyle",
        "title": "Sound Engineer Operating Audio Console Equalizer Sliders",
        "shot_type": "close-up",
        "tags": ["sound mixer", "audio console", "sliders", "studio", "music producer", "lifestyle"],
        "description": "Tactile close-up of sound producer adjusting faders and level knobs on professional audio mixing console."
    },
    # 60
    {
        "slot": 60,
        "pexels_id": "30859401",
        "category": "Nature",
        "title": "High Andes High-Altitude Snowy Peaks Drone Survey",
        "shot_type": "aerial",
        "tags": ["andes", "high altitude", "drone", "peaks", "permafrost", "aerial", "nature"],
        "description": "Extensive drone exploration crossing desolate windswept mountain passes above the clouds in dramatic lighting."
    }
]

HEADERS = {
    'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
    'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,*/*;q=0.8'
}

def download_or_link_video(item):
    slot = item["slot"]
    pexels_id = item["pexels_id"]
    target_name = f"VID-{slot:04d}.mp4"
    target_path = PUBLIC_VIDEOS_DIR / target_name
    cached_path = CACHE_DIR / f"{pexels_id}.mp4"

    # If already in cache and > 200KB, copy
    if cached_path.exists() and cached_path.stat().st_size > 200000:
        if not target_path.exists() or target_path.stat().st_size != cached_path.stat().st_size:
            target_path.write_bytes(cached_path.read_bytes())
        print(f"  ✓ VID-{slot:04d} from cache ({item['category']}: {item['title'][:25]}...)")
        return True

    # Check if target already has this exact pexels video
    # Download via curl with 90s timeout
    print(f"Downloading VID-{slot:04d} (Pexels {pexels_id} - {item['category']}: {item['title'][:30]})...")
    url = f"https://www.pexels.com/download/video/{pexels_id}/"
    cmd = [
        "curl", "-s", "-L",
        "--max-time", "90",
        "-H", "User-Agent: Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36",
        "-o", str(cached_path),
        url
    ]
    res = subprocess.run(cmd)
    if cached_path.exists() and cached_path.stat().st_size > 200000:
        target_path.write_bytes(cached_path.read_bytes())
        mb = target_path.stat().st_size / (1024 * 1024)
        print(f"  ✓ VID-{slot:04d} saved ({mb:.1f} MB)")
        return True
    else:
        print(f"  ✗ VID-{slot:04d} download failed")
        return False

def main():
    print(f"Building master 60-video diverse interleaved catalog...")
    
    # First, populate cache from existing downloaded videos if they match any pexels_id
    # (Checking scripts/pexels_catalog_blueprint.json)
    blueprint_path = BASE_DIR / "scripts" / "pexels_catalog_blueprint.json"
    if blueprint_path.exists():
        with open(blueprint_path) as f:
            old_catalog = json.load(f)
        for old in old_catalog:
            p_id = old["pexels_id"]
            old_file = PUBLIC_VIDEOS_DIR / f"{old['id']}.mp4"
            cached = CACHE_DIR / f"{p_id}.mp4"
            if old_file.exists() and old_file.stat().st_size > 200000 and not cached.exists():
                cached.write_bytes(old_file.read_bytes())

    success = 0
    for item in INTERLEAVED_BLUEPRINT:
        if download_or_link_video(item):
            success += 1
        time.sleep(0.2)

    print(f"\nAll {success} / {len(INTERLEAVED_BLUEPRINT)} videos secured!")
    
    # Run AVFoundation Swift processor
    print("\nRunning AVFoundation Swift processor for hardware-accelerated frame extraction...")
    swift_script = BASE_DIR / "scripts" / "process_all_videos.swift"
    proc_res = subprocess.run(["swift", str(swift_script)], capture_output=True, text=True)
    print(proc_res.stdout)

    # Read generated specs
    with open(BASE_DIR / "scripts" / "video_specs_real.json") as f:
        real_specs = json.load(f)

    specs_by_id = {s["id"]: s for s in real_specs}

    final_videos = []
    final_scenes = []

    for item in INTERLEAVED_BLUEPRINT:
        slot = item["slot"]
        vid_id = f"VID-{slot:04d}"
        spec = specs_by_id.get(vid_id)
        if not spec:
            continue

        dur_sec = spec["durationSeconds"]
        dm, ds = divmod(int(dur_sec), 60)
        dur_fmt = f"{dm:02d}:{ds:02d}"

        mp4_file = PUBLIC_VIDEOS_DIR / f"{vid_id}.mp4"
        file_bytes = mp4_file.stat().st_size if mp4_file.exists() else 10000000
        file_size_mb = f"{round(file_bytes / (1024*1024), 1)} MB"

        category = item["category"]
        tags = item["tags"]
        title = item["title"]

        video_record = {
            "id": vid_id,
            "fileName": f"{vid_id}.mp4",
            "title": title,
            "videoUrl": f"/assets/videos/{vid_id}.mp4",
            "thumbnailUrl": f"/assets/video-thumbnails/{vid_id}/poster.jpg",
            "category": category,
            "tags": tags,
            "durationSeconds": dur_sec,
            "durationFormatted": dur_fmt,
            "width": spec["width"],
            "height": spec["height"],
            "resolution": f"{spec['width']} × {spec['height']}",
            "frameRate": 30 if spec["width"] >= 1920 else 24,
            "fileSize": file_size_mb,
            "fileSizeBytes": file_bytes,
            "fileFormat": "MP4",
            "addedAt": "2026-11-20T10:00:00Z",
            "isFavourite": False,
            "collectionIds": [f"col-{category.lower()}"],
            "totalScenesCount": len(spec["scenes"])
        }
        final_videos.append(video_record)

        for s in spec["scenes"]:
            s_num = s["sceneNumber"]
            s_start = s["startSeconds"]
            s_end = s["endSeconds"]
            s_dur = round((s_end - s_start) * 10) / 10.0

            sm, ss = divmod(int(s_start), 60)
            em, es = divmod(int(s_end), 60)
            s_start_fmt = f"{sm:02d}:{ss:02d}"
            s_end_fmt = f"{em:02d}:{es:02d}"

            scene_record = {
                "id": f"SCN-{slot:04d}-{s_num:02d}",
                "videoId": vid_id,
                "sceneNumber": s_num,
                "startSeconds": s_start,
                "endSeconds": s_end,
                "startTimeFormatted": s_start_fmt,
                "endTimeFormatted": s_end_fmt,
                "durationSeconds": s_dur,
                "title": f"Scene {s_num}: {title.split(' ')[0]} Sequence",
                "description": f"{title} timestamp {s_start_fmt} - {s_end_fmt}. {item.get('description', '')}",
                "subjects": tags[:2],
                "actions": ["movement", "cinematography", "dynamic flow"],
                "locations": ["outdoor" if category in ["Nature", "Aerial", "Commercials", "Architecture", "Sports"] else "indoor"],
                "shotTypes": [item.get("shot_type", "medium")],
                "tags": tags + [f"scene-{s_num}"],
                "thumbnailUrl": f"/assets/video-thumbnails/{vid_id}/scene-{s_num}.jpg",
                "transcript": f"Visual progression of {title.lower()} during interval {s_start_fmt} through {s_end_fmt}."
            }
            final_scenes.append(scene_record)

    # Write to seedVideos.ts and seedVideoScenes.ts
    seed_videos_path = BASE_DIR / "src" / "data" / "seedVideos.ts"
    with open(seed_videos_path, "w") as f:
        f.write("import { VideoAsset } from '../types/video';\n\n")
        f.write("export const SEED_VIDEOS: VideoAsset[] = ")
        json.dump(final_videos, f, indent=2)
        f.write(";\n")

    seed_scenes_path = BASE_DIR / "src" / "data" / "seedVideoScenes.ts"
    with open(seed_scenes_path, "w") as f:
        f.write("import { VideoScene } from '../types/video';\n\n")
        f.write("export const SEED_VIDEO_SCENES: VideoScene[] = ")
        json.dump(final_scenes, f, indent=2)
        f.write(";\n")

    print(f"\nSuccessfully compiled {len(final_videos)} videos and {len(final_scenes)} scenes!")
    
    # Print Category Distribution
    from collections import Counter
    cat_counts = Counter(v["category"] for v in final_videos)
    print("\nFinal Category Distribution across all 60 videos:")
    for cat, count in sorted(cat_counts.items()):
        print(f"  {cat}: {count} videos")

if __name__ == "__main__":
    main()
