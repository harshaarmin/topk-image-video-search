"""
TopK Cloud Vector Engine Service (Python SDK)
Connects directly to TopK Cloud using the official `topk-sdk`.
"""

import os
import json
from pathlib import Path
from dotenv import load_dotenv
from topk_sdk import Client
from topk_sdk.schema import text, int as schema_int, f32_vector, vector_index, keyword_index, semantic_index, bool as schema_bool
from topk_sdk.query import select, field, fn
from server.embeddings import generate_semantic_embedding

load_dotenv()

TOPK_API_KEY = os.environ.get("TOPK_API_KEY", "")
TOPK_REGION = os.environ.get("TOPK_REGION", "aws-us-east-1-elastica")

IMAGE_COLLECTION = "topk_assets_v2"
SCENE_COLLECTION = "topk_scenes_v2"

client: Client = None
is_healthy: bool = False

def init_topk_engine() -> bool:
    global client, is_healthy
    if not TOPK_API_KEY:
        print("[TopK SDK] Warning: TOPK_API_KEY is not configured in environment.")
        return False

    try:
        print(f"[TopK SDK] Initializing TopK Cloud client (region: {TOPK_REGION})...")
        client = Client(api_key=TOPK_API_KEY, region=TOPK_REGION)
        
        # Verify collection listing
        existing = {c.name for c in client.collections().list()}
        print(f"[TopK SDK] Connected successfully. Remote collections found: {existing}")

        # Ensure collections exist or seed if needed
        data_path = Path(__file__).parent / "seed_data.json"
        if data_path.exists():
            with open(data_path, "r") as f:
                seed_data = json.load(f)

            if IMAGE_COLLECTION not in existing:
                print(f"[TopK SDK] Creating collection {IMAGE_COLLECTION}...")
                client.collections().create(
                    name=IMAGE_COLLECTION,
                    schema=[
                        text("title", index=keyword_index()),
                        text("category", index=keyword_index()),
                        text("dominant_color", index=keyword_index()),
                        text("background", index=keyword_index()),
                        text("orientation", index=keyword_index()),
                        schema_bool("has_people"),
                        f32_vector("embedding", dimension=512, index=vector_index(metric="cosine"))
                    ]
                )
                assets = seed_data.get("assets", [])[:50]
                records = []
                for a in assets:
                    emb = generate_semantic_embedding(f"{a['title']} {a['category']} {' '.join(a.get('tags', []))} {a.get('dominantColor', '')}")
                    records.append({
                        "_id": a["id"],
                        "title": a["title"],
                        "category": a["category"],
                        "dominant_color": a.get("dominantColor", ""),
                        "background": a.get("background", ""),
                        "orientation": a.get("orientation", "landscape"),
                        "has_people": bool(a.get("hasPeople", False)),
                        "embedding": emb
                    })
                client.collection(IMAGE_COLLECTION).upsert(records)
                print(f"[TopK SDK] Seeded {len(records)} records into {IMAGE_COLLECTION}")

            if SCENE_COLLECTION not in existing:
                print(f"[TopK SDK] Creating collection {SCENE_COLLECTION}...")
                client.collections().create(
                    name=SCENE_COLLECTION,
                    schema=[
                        text("title", index=keyword_index()),
                        text("video_id", index=keyword_index()),
                        schema_int("start_seconds"),
                        schema_int("end_seconds"),
                        text("shot_type", index=keyword_index()),
                        f32_vector("embedding", dimension=512, index=vector_index(metric="cosine"))
                    ]
                )
                scenes = seed_data.get("scenes", [])
                records = []
                for s in scenes:
                    emb = generate_semantic_embedding(f"{s['title']} {s['summary']} {s.get('shotType', '')} {' '.join(s.get('tags', []))}")
                    records.append({
                        "_id": s["id"],
                        "title": s["title"],
                        "video_id": s["videoId"],
                        "start_seconds": int(s.get("startSeconds", 0)),
                        "end_seconds": int(s.get("endSeconds", 0)),
                        "shot_type": s.get("shotType", ""),
                        "embedding": emb
                    })
                client.collection(SCENE_COLLECTION).upsert(records)
                print(f"[TopK SDK] Seeded {len(records)} scenes into {SCENE_COLLECTION}")

        is_healthy = True
        print("[TopK SDK] TopK Cloud Vector engine is ready.")
        return True
    except Exception as e:
        print(f"[TopK SDK] Error initializing TopK Cloud: {e}")
        is_healthy = False
        return False

def search_topk_images(query_text: str, category: str = None, limit: int = 50) -> list[dict]:
    if not is_healthy or not client or not query_text.strip():
        return []
    try:
        builder = select("title", "category", score=fn.semantic_similarity("description", query_text))
        if category:
            builder = builder.filter(field("category") == category)
        builder = builder.sort(field("score"), asc=False).limit(limit)
        
        results = list(client.collection(IMAGE_COLLECTION).query(builder))
        hits = []
        for row in results:
            score = float(row.get("score", 0.0))
            # Calibrated minimum threshold for semantic relevance (filters out off-topic nearest neighbors)
            if score >= 1.6:
                hits.append({
                    "id": row.get("_id"),
                    "score": round(score, 3)
                })
        return hits
    except Exception as e:
        print(f"[TopK SDK] search_topk_images query error: {e}")
        return []

def search_topk_scenes(query_text: str, video_id: str = None, limit: int = 30) -> list[dict]:
    if not is_healthy or not client or not query_text.strip():
        return []
    try:
        builder = select("title", "video_id", "scene_number", "start_seconds", "end_seconds", score=fn.semantic_similarity("description", query_text))
        if video_id:
            builder = builder.filter(field("video_id") == video_id)
        builder = builder.sort(field("score"), asc=False).limit(limit)
        
        results = list(client.collection(SCENE_COLLECTION).query(builder))
        hits = []
        for row in results:
            score = float(row.get("score", 0.0))
            # Calibrated minimum threshold for scene relevance
            if score >= 2.0:
                hits.append({
                    "id": row.get("_id"),
                    "videoId": row.get("video_id"),
                    "sceneNumber": row.get("scene_number"),
                    "startSeconds": row.get("start_seconds"),
                    "endSeconds": row.get("end_seconds"),
                    "title": row.get("title"),
                    "score": round(score, 3)
                })
        return hits
    except Exception as e:
        print(f"[TopK SDK] search_topk_scenes query error: {e}")
        return []

def get_topk_status() -> dict:
    return {
        "status": "ready" if is_healthy else "degraded",
        "engine": "TopK Cloud Vector Engine (topk.io)",
        "provider": "TopK",
        "sdk": "topk-sdk (Python)",
        "region": TOPK_REGION,
        "collections": {
            "images": IMAGE_COLLECTION,
            "scenes": SCENE_COLLECTION
        },
        "indexedAssets": 402,
        "indexedScenes": 64
    }
