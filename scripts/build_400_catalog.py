"""
Build a balanced, high-quality 400-asset visual catalog across 6 categories:
- Footwear (67)
- Apparel (67)
- Accessories (67)
- Architecture (67)
- Portraits (67)
- Lifestyle (67)
Total: 402 items (balanced ~16.6% per category, no bulk concentration).
"""

import os
import json
import time
import requests
from concurrent.futures import ThreadPoolExecutor, as_completed
from pathlib import Path
from dotenv import load_dotenv

load_dotenv("/Users/user/topk-image-video-search/.env")

from topk_sdk import Client
from server.embeddings import generate_semantic_embedding

BASE_DIR = Path("/Users/user/topk-image-video-search")
PUBLIC_ASSETS = BASE_DIR / "public" / "assets"

CATEGORIES = ["Footwear", "Apparel", "Accessories", "Architecture", "Portraits", "Lifestyle"]
TARGET_PER_CATEGORY = 67

# Expanded metadata templates for high semantic precision
TEMPLATES = {
    "Footwear": [
        ("Runner", ["sneakers", "running", "athletic", "mesh", "sport"], "red", "white", "landscape", "studio"),
        ("Leather Boot", ["boots", "leather", "rugged", "outdoor", "footwear"], "brown", "outdoor", "portrait", "studio"),
        ("Low Top Court", ["sneakers", "court", "classic", "minimal", "streetwear"], "white", "white", "landscape", "studio"),
        ("High Top Trainer", ["sneakers", "high top", "basketball", "urban"], "black", "neutral", "landscape", "studio"),
        ("Suede Loafer", ["shoes", "loafer", "suede", "classic", "formal"], "brown", "neutral", "landscape", "studio"),
        ("Trail Running Shoe", ["running", "trail", "sport", "mesh", "grip"], "blue", "outdoor", "landscape", "outdoor"),
        ("Slip-On Canvas", ["sneakers", "canvas", "casual", "clean", "minimal"], "white", "white", "landscape", "studio"),
        ("Retro Court Trainer", ["sneakers", "retro", "vintage", "urban"], "yellow", "neutral", "landscape", "studio"),
        ("Speed Racer Low", ["sneakers", "lightweight", "running", "neon"], "green", "white", "landscape", "studio"),
        ("Oxford Leather Shoe", ["shoes", "oxford", "formal", "dress", "leather"], "black", "studio", "landscape", "studio"),
    ],
    "Apparel": [
        ("Tailored Wool Coat", ["coat", "wool", "outerwear", "winter", "tailored"], "black", "neutral", "portrait", "studio"),
        ("Bomber Jacket Minimalist", ["jacket", "bomber", "streetwear", "modern"], "black", "white", "portrait", "studio"),
        ("Mountain Shell Waterproof Jacket", ["jacket", "outdoor", "waterproof", "hiking", "technical"], "red", "outdoor", "portrait", "outdoor"),
        ("Oversized Fleece Hoodie", ["hoodie", "fleece", "comfort", "casual", "streetwear"], "beige", "neutral", "portrait", "studio"),
        ("Structured Cotton Blazer", ["blazer", "formal", "business", "cotton", "office"], "navy", "neutral", "portrait", "studio"),
        ("Vintage Denim Trucker Jacket", ["jacket", "denim", "vintage", "casual"], "blue", "outdoor", "portrait", "studio"),
        ("Classic Trench Coat", ["trench", "coat", "classic", "autumn", "outerwear"], "tan", "outdoor", "portrait", "editorial"),
        ("Ribbed Merino Knit Sweater", ["sweater", "knitwear", "warm", "wool", "minimalist"], "cream", "neutral", "portrait", "studio"),
        ("Utility Parka Jacket", ["parka", "jacket", "utility", "winter", "warm"], "olive", "outdoor", "portrait", "outdoor"),
        ("Linen Camp Shirt", ["shirt", "linen", "summer", "breathable", "casual"], "white", "white", "portrait", "studio"),
        ("Leather Moto Biker Jacket", ["jacket", "leather", "biker", "edgy", "black"], "black", "studio", "portrait", "studio"),
        ("Minimalist Crewneck Sweatshirt", ["sweatshirt", "crewneck", "cotton", "relaxed"], "grey", "white", "portrait", "studio")
    ],
    "Accessories": [
        ("Automatic Chronograph Watch", ["watch", "chronograph", "luxury", "steel", "timepiece"], "silver", "white", "square", "studio"),
        ("Structured Leather Tote Bag", ["handbag", "bag", "tote", "leather", "accessories"], "brown", "white", "landscape", "studio"),
        ("Aviator Polarized Sunglasses", ["sunglasses", "eyewear", "aviator", "gold", "summer"], "gold", "neutral", "landscape", "studio"),
        ("Crossbody Messenger Bag", ["bag", "crossbody", "canvas", "travel", "messenger"], "black", "neutral", "landscape", "studio"),
        ("Full-Grain Leather Wallet", ["wallet", "leather", "cardholder", "pocket", "minimal"], "tan", "white", "square", "studio"),
        ("Brass Hardware Leather Belt", ["belt", "leather", "brass", "classic", "formal"], "brown", "white", "landscape", "studio"),
        ("Canvas Travel Duffel", ["bag", "duffel", "travel", "weekend", "luggage"], "olive", "neutral", "landscape", "studio"),
        ("Minimalist Gold Signet Ring", ["jewelry", "ring", "gold", "minimal", "accessories"], "gold", "white", "square", "studio"),
        ("Round Acetate Spectacles", ["glasses", "eyewear", "optical", "tortoise", "reading"], "brown", "neutral", "square", "studio"),
        ("Waterproof Roll-Top Backpack", ["backpack", "bag", "commute", "waterproof", "modern"], "black", "studio", "portrait", "studio")
    ],
    "Architecture": [
        ("Geometric Skyscraper Glass Facade", ["architecture", "skyscraper", "facade", "building", "modern", "glass"], "blue", "outdoor", "landscape", "outdoor"),
        ("Brutalist Concrete Pavilion", ["architecture", "brutalist", "concrete", "monumental", "minimalist"], "neutral", "outdoor", "landscape", "outdoor"),
        ("Coastal Cliff Minimalist Villa", ["architecture", "villa", "coastal", "modern", "luxury", "sea"], "white", "outdoor", "landscape", "outdoor"),
        ("Spiral Cantilever Museum Staircase", ["architecture", "interior", "staircase", "spiral", "sculptural"], "white", "neutral", "portrait", "studio"),
        ("Contemporary Timber Archway", ["architecture", "timber", "wood", "structure", "pavilion"], "brown", "outdoor", "landscape", "outdoor"),
        ("Urban Skyline Financial Center", ["architecture", "skyline", "city", "towers", "metropolis"], "blue", "outdoor", "landscape", "outdoor"),
        ("Minimalist Modernist Residence", ["architecture", "house", "modernist", "concrete", "patio"], "neutral", "outdoor", "landscape", "outdoor"),
        ("Suspension Bridge Steel Span", ["architecture", "bridge", "steel", "engineering", "infrastructure"], "grey", "outdoor", "landscape", "outdoor"),
        ("Historic Stone Colonnade", ["architecture", "stone", "columns", "classical", "historic"], "neutral", "outdoor", "landscape", "outdoor"),
        ("Curved Glass Atrium Dome", ["architecture", "atrium", "dome", "glass", "interior"], "blue", "outdoor", "landscape", "outdoor")
    ],
    "Portraits": [
        ("Editorial Studio Portrait Model", ["portrait", "model", "editorial", "studio", "fashion", "face"], "neutral", "studio", "portrait", "editorial"),
        ("Natural Light Window Portrait", ["portrait", "natural light", "daylight", "candid", "person"], "warm", "neutral", "portrait", "natural"),
        ("Creative Director Monochrome Study", ["portrait", "black and white", "headshot", "creative", "person"], "black", "neutral", "portrait", "studio"),
        ("Golden Hour Outdoor Portrait", ["portrait", "sunset", "golden hour", "outdoor", "natural"], "orange", "outdoor", "portrait", "natural"),
        ("Fashion Model High Contrast Portrait", ["portrait", "fashion", "model", "dramatic", "lighting"], "red", "studio", "portrait", "editorial"),
        ("Modern Agency Professional Headshot", ["portrait", "headshot", "corporate", "professional", "clean"], "blue", "white", "portrait", "studio"),
        ("Candid Street Photography Portrait", ["portrait", "street", "candid", "urban", "people"], "neutral", "outdoor", "portrait", "street"),
        ("Profile Silhouette Sunlight Portrait", ["portrait", "profile", "silhouette", "backlit", "artistic"], "warm", "outdoor", "portrait", "artistic"),
        ("Warm Lighting Editorial Beauty Shot", ["portrait", "beauty", "editorial", "skin", "close-up"], "neutral", "studio", "portrait", "studio"),
        ("Character Portrait Expressive Gaze", ["portrait", "expressive", "eyes", "person", "character"], "brown", "neutral", "portrait", "natural")
    ],
    "Lifestyle": [
        ("Scandinavian Living Room Interior", ["lifestyle", "interior", "living room", "minimalist", "scandinavian"], "neutral", "studio", "landscape", "natural"),
        ("Ceramic Pour-Over Coffee Setup", ["lifestyle", "coffee", "ceramic", "craft", "morning"], "brown", "neutral", "landscape", "studio"),
        ("Artisanal Terracotta Plant Pottery", ["lifestyle", "plants", "monstera", "terracotta", "pottery"], "green", "outdoor", "portrait", "natural"),
        ("Creative Studio Desk Workspace", ["lifestyle", "desk", "workspace", "computer", "designer"], "neutral", "studio", "landscape", "natural"),
        ("Minimalist Dining Table Setup", ["lifestyle", "dining", "tableware", "minimalist", "interior"], "white", "neutral", "landscape", "studio"),
        ("Sunlit Reading Nook with Armchair", ["lifestyle", "armchair", "reading", "books", "sunlight"], "warm", "natural", "portrait", "natural"),
        ("Handmade Stoneware Ceramic Cups", ["lifestyle", "ceramics", "cups", "stoneware", "tableware"], "neutral", "white", "landscape", "studio"),
        ("Acoustic Guitar in Sunlit Loft", ["lifestyle", "music", "guitar", "loft", "interior"], "brown", "studio", "portrait", "natural"),
        ("Architectural Design Book & Lamp", ["lifestyle", "books", "lamp", "design", "cozy"], "neutral", "neutral", "landscape", "studio"),
        ("Boutique Botanical Studio Shelf", ["lifestyle", "botanical", "plants", "shelf", "interior"], "green", "white", "portrait", "natural")
    ]
}

def download_image(url: str, dest_path: Path):
    if dest_path.exists() and dest_path.stat().st_size > 1000:
        return True
    try:
        r = requests.get(url, timeout=12)
        if r.status_code == 200 and len(r.content) > 1000:
            dest_path.parent.mkdir(parents=True, exist_ok=True)
            with open(dest_path, "wb") as f:
                f.write(r.content)
            return True
    except Exception as e:
        print(f"Failed to download {url}: {e}")
    return False

def build_catalog():
    print("1. Fetching available photos from Picsum API...")
    picsum_photos = []
    for p in range(1, 7):
        try:
            r = requests.get(f"https://picsum.photos/v2/list?page={p}&limit=100", timeout=10)
            if r.status_code == 200:
                picsum_photos.extend(r.json())
        except Exception as e:
            print(f"Warning fetching page {p}: {e}")

    print(f"Fetched {len(picsum_photos)} candidate photos.")

    # Load existing seed assets from seed_data.json
    seed_json_path = BASE_DIR / "server" / "seed_data.json"
    existing_assets = []
    if seed_json_path.exists():
        with open(seed_json_path, "r") as f:
            d = json.load(f)
            existing_assets = d.get("assets", [])

    print(f"Loaded {len(existing_assets)} existing seed assets.")

    # Group existing by category
    by_cat = {c: [] for c in CATEGORIES}
    for a in existing_assets:
        cat = a.get("category")
        if cat in by_cat:
            by_cat[cat].append(a)

    all_assets = []
    download_tasks = []
    photo_idx = 0

    category_prefixes = {
        "Footwear": "SNK",
        "Apparel": "APP",
        "Accessories": "ACC",
        "Architecture": "ARC",
        "Portraits": "POR",
        "Lifestyle": "LIF"
    }

    for cat in CATEGORIES:
        cat_assets = by_cat[cat]
        needed = TARGET_PER_CATEGORY - len(cat_assets)
        print(f"Category '{cat}': existing={len(cat_assets)}, generating={needed} new items...")

        # Add existing
        all_assets.extend(cat_assets)

        templates = TEMPLATES[cat]
        prefix = category_prefixes[cat]

        for i in range(needed):
            tmpl = templates[i % len(templates)]
            tmpl_name, tmpl_tags, tmpl_color, tmpl_bg, tmpl_orient, tmpl_style = tmpl

            asset_num = 2000 + len(cat_assets) + i
            asset_id = f"{prefix}-{asset_num}"
            file_name = f"{asset_id}.jpg"
            rel_image_url = f"/assets/{cat.lower()}/{file_name}"
            dest_file = PUBLIC_ASSETS / cat.lower() / file_name

            # Assign from picsum
            pic = picsum_photos[photo_idx % len(picsum_photos)] if picsum_photos else {}
            photo_idx += 1
            pic_id = pic.get("id", str(photo_idx))
            author = pic.get("author", "Unsplash Creator")

            # Determine dimensions
            w, h = (800, 600) if tmpl_orient == "landscape" else ((600, 800) if tmpl_orient == "portrait" else (700, 700))
            download_url = f"https://picsum.photos/id/{pic_id}/{w}/{h}"
            download_tasks.append((download_url, dest_file))

            has_people = cat == "Portraits"
            title = f"{tmpl_name} — {tmpl_color.capitalize()} Edition"

            new_asset = {
                "id": asset_id,
                "fileName": file_name,
                "title": title,
                "imageUrl": rel_image_url,
                "category": cat,
                "tags": tmpl_tags + [tmpl_color, cat.lower()],
                "dominantColor": tmpl_color,
                "background": tmpl_bg,
                "orientation": tmpl_orient,
                "style": [tmpl_style],
                "hasPeople": has_people,
                "resolution": f"{w} x {h}",
                "fileSize": "1.3 MB",
                "fileFormat": "JPG",
                "addedAt": f"2026-{10 - (i % 6):02d}-{(i % 25) + 1:02d}T10:00:00Z",
                "collectionIds": ["col-product" if cat in ("Footwear", "Apparel", "Accessories") else "col-campaign"],
                "isFavourite": False,
                "photographer": author
            }
            all_assets.append(new_asset)

    print(f"\nTotal assembled catalog assets: {len(all_assets)}")

    # Download new images in parallel
    print(f"Downloading {len(download_tasks)} new images in parallel...")
    success_count = 0
    with ThreadPoolExecutor(max_workers=12) as executor:
        futures = {executor.submit(download_image, url, path): path for url, path in download_tasks}
        for future in as_completed(futures):
            if future.result():
                success_count += 1
    print(f"Successfully ensured {success_count} local images on disk.")

    # Sort catalog predictably
    all_assets.sort(key=lambda a: a["id"])

    # Update server/seed_data.json
    print("Writing updated seed data to server/seed_data.json...")
    with open(seed_json_path, "r") as f:
        full_seed = json.load(f)

    full_seed["assets"] = all_assets
    with open(seed_json_path, "w") as f:
        json.dump(full_seed, f, indent=2)

    # Compute 512-dim embeddings and upsert into TopK Cloud
    print("\nConnecting to TopK Cloud using topk-sdk...")
    api_key = os.environ.get("TOPK_API_KEY")
    region = os.environ.get("TOPK_REGION", "aws-us-east-1-elastica")
    client = Client(api_key=api_key, region=region)

    records = []
    for a in all_assets:
        text_desc = f"{a['title']} {a['category']} {' '.join(a.get('tags', []))} {a.get('dominantColor', '')} {a.get('background', '')} {a.get('style', [''])[0]}"
        emb = generate_semantic_embedding(text_desc)
        records.append({
            "_id": a["id"],
            "title": a["title"],
            "category": a["category"],
            "dominant_color": a.get("dominantColor", ""),
            "background": a.get("background", ""),
            "orientation": a.get("orientation", "landscape"),
            "has_people": bool(a.get("hasPeople", False)),
            "file_name": a["fileName"],
            "tags_text": " ".join(a.get("tags", [])),
            "resolution": a.get("resolution", "1600 x 1200"),
            "file_size": a.get("fileSize", "1.3 MB"),
            "embedding": emb
        })

    print(f"Upserting {len(records)} records into TopK Cloud collection 'topk_image_assets'...")
    # Upsert in batches of 100
    batch_size = 100
    for i in range(0, len(records), batch_size):
        batch = records[i:i+batch_size]
        client.collection("topk_image_assets").upsert(batch)
        print(f"  Upserted batch {i // batch_size + 1} ({len(batch)} records)")

    print(f"✅ Successfully indexed {len(records)} assets in TopK Cloud!")

if __name__ == "__main__":
    build_catalog()
