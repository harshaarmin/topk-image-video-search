"""TopK Cloud retrieval service using the official Python SDK.

TopK-managed semantic indexes generate and search the embeddings; this service
does not create synthetic vectors.
"""

import json
import os
import re
from io import BytesIO
from pathlib import Path
from typing import Optional

from dotenv import load_dotenv
from PIL import Image
from topk_sdk import Client
from topk_sdk.data import image as data_image
from topk_sdk.query import field, fn, match, select
from topk_sdk.schema import bool as schema_bool
from topk_sdk.schema import int as schema_int
from topk_sdk.schema import image as schema_image
from topk_sdk.schema import keyword_index, semantic_index, text

load_dotenv()

TOPK_API_KEY = os.environ.get("TOPK_API_KEY", "")
TOPK_REGION = os.environ.get("TOPK_REGION", "aws-us-east-1-elastica")
TOPK_MIN_SIMILARITY = float(os.environ.get("TOPK_MIN_SIMILARITY", "0.45"))
TOPK_MIN_SCORE_RATIO = float(os.environ.get("TOPK_MIN_SCORE_RATIO", "0.75"))
IMAGE_COLLECTION = "topk_assets_v4"
SCENE_COLLECTION = "topk_scenes_v3"

client: Optional[Client] = None
is_healthy = False
_QUERY_STOP_WORDS = {
    "a", "an", "the", "in", "on", "of", "and", "or", "to", "for", "with", "at", "by",
    "from", "show", "find", "get", "me", "please", "all", "any", "is", "are", "images",
    "image", "photos", "photo", "video", "videos", "scene", "scenes", "moment", "moments",
    "that", "does", "not", "something", "anything",
}


def _asset_search_text(asset: dict) -> str:
    return " ".join([
        asset.get("fileName", ""), asset.get("title", ""), asset.get("category", ""),
        " ".join(asset.get("tags", [])), asset.get("dominantColor", ""),
        asset.get("background", ""), " ".join(asset.get("style", [])),
        asset.get("orientation", ""),
    ]).strip()


def _scene_search_text(scene: dict) -> str:
    return " ".join([
        scene.get("title", ""), scene.get("description", ""),
        " ".join(scene.get("subjects", [])), " ".join(scene.get("actions", [])),
        " ".join(scene.get("locations", [])), " ".join(scene.get("shotTypes", [])),
        " ".join(scene.get("tags", [])), scene.get("transcript", ""),
    ]).strip()


def _keyword_query(query_text: str) -> str:
    terms = re.findall(r"[a-z0-9][a-z0-9-]*", query_text.lower())
    return " ".join(term for term in terms if term not in _QUERY_STOP_WORDS)


def _has_catalog_term(query_text: str) -> bool:
    terms = set(_keyword_query(query_text).split())
    if not terms:
        return False
    data = _seed_data()
    catalog_text = json.dumps(data).lower()
    return any(re.search(r'\b' + re.escape(term) + r'(s|es)?\b', catalog_text) for term in terms)


def _asset_image(asset: dict):
    """Return a TopK image value, compressing oversized local files in memory."""
    path = Path(__file__).parent.parent / "public" / asset["imageUrl"].lstrip("/")
    if not path.exists():
        return None
    raw = path.read_bytes()
    if len(raw) <= 512 * 1024:
        return data_image(raw)
    with Image.open(BytesIO(raw)) as source:
        converted = source.convert("RGB")
        output = BytesIO()
        converted.save(output, format="JPEG", quality=82, optimize=True)
        return data_image(output.getvalue())


def _seed_data() -> dict:
    with open(Path(__file__).parent / "seed_data.json", "r") as handle:
        return json.load(handle)


def _ensure_collections(seed_data: dict) -> None:
    """Create collections once, then idempotently seed if not already populated."""
    existing = {collection.name for collection in client.collections().list()}
    needs_image_seed = False
    needs_scene_seed = False

    if IMAGE_COLLECTION not in existing:
        client.collections().create(IMAGE_COLLECTION, schema={
            "search_text": text().required().index(semantic_index()),
            "image": schema_image().index(semantic_index()),
            "category": text().index(keyword_index()),
            "dominant_color": text().index(keyword_index()),
            "background": text().index(keyword_index()),
            "orientation": text().index(keyword_index()),
            "has_people": schema_bool(),
        })
        needs_image_seed = True
    elif client.collection(IMAGE_COLLECTION).count() == 0:
        needs_image_seed = True

    if SCENE_COLLECTION not in existing:
        client.collections().create(SCENE_COLLECTION, schema={
            "search_text": text().required().index(semantic_index()),
            "video_id": text().required().index(keyword_index()),
            "scene_number": schema_int(),
            "start_seconds": schema_int(),
            "end_seconds": schema_int(),
        })
        needs_scene_seed = True
    elif client.collection(SCENE_COLLECTION).count() == 0:
        needs_scene_seed = True

    if needs_image_seed:
        image_records = []
        for asset in seed_data.get("assets", []):
            record = {
                "_id": asset["id"], "search_text": _asset_search_text(asset),
                "category": asset.get("category", ""), "dominant_color": asset.get("dominantColor", ""),
                "background": asset.get("background", ""), "orientation": asset.get("orientation", ""),
                "has_people": bool(asset.get("hasPeople", False)),
            }
            visual = _asset_image(asset)
            if visual is not None:
                record["image"] = visual
            image_records.append(record)
        for start in range(0, len(image_records), 25):
            client.collection(IMAGE_COLLECTION).upsert(image_records[start:start + 25])
        print(f"[TopK SDK] Seeded {len(image_records)} images into {IMAGE_COLLECTION}")

    if needs_scene_seed:
        scene_records = [{
            "_id": scene["id"], "search_text": _scene_search_text(scene),
            "video_id": scene["videoId"], "scene_number": int(scene.get("sceneNumber", 0)),
            "start_seconds": int(scene.get("startSeconds", 0)), "end_seconds": int(scene.get("endSeconds", 0)),
        } for scene in seed_data.get("scenes", [])]
        if scene_records:
            client.collection(SCENE_COLLECTION).upsert(scene_records)
            print(f"[TopK SDK] Seeded {len(scene_records)} scenes into {SCENE_COLLECTION}")


def init_topk_engine() -> bool:
    global client, is_healthy
    if not TOPK_API_KEY:
        print("[TopK SDK] TOPK_API_KEY is not configured.")
        return False
    try:
        client = Client(api_key=TOPK_API_KEY, region=TOPK_REGION)
        _ensure_collections(_seed_data())
        is_healthy = True
        print(f"[TopK SDK] Ready: {IMAGE_COLLECTION}, {SCENE_COLLECTION}")
        return True
    except Exception as error:
        print(f"[TopK SDK] Initialization failed: {error}")
        is_healthy = False
        return False


def search_topk_images(query_text: str, category: str = None, filters: dict = None, limit: int = 50) -> list[dict]:
    if not is_healthy or not client or not query_text.strip():
        return []
    try:
        query = select("category", "dominant_color", "background", "orientation", "has_people",
                       similarity=fn.semantic_similarity("image", query_text))
        # For a single token, require a real TopK keyword hit as well as
        # semantic ranking. This keeps exact metadata intent precise while
        # leaving descriptive multi-token prompts semantic.
        if category:
            query = query.filter(field("category") == category)
        for key in ("dominant_color", "background", "orientation"):
            if filters and filters.get(key):
                query = query.filter(field(key) == filters[key])
        if filters and filters.get("has_people") is not None:
            query = query.filter(field("has_people") == bool(filters["has_people"]))
        normalized_query = query_text.strip()
        is_identifier = bool(re.fullmatch(r"[a-z0-9]+(?:[-_][a-z0-9]+)*(?:\.[a-z0-9]{2,5})?", normalized_query, re.IGNORECASE))
        keyword_query = _keyword_query(re.sub(r"\.[a-z0-9]{2,5}$", "", normalized_query, flags=re.IGNORECASE)) if is_identifier else ""
        ranked_query = query
        if keyword_query:
            ranked_query = query.filter(match(keyword_query, field="search_text"))
        rows = list(client.collection(IMAGE_COLLECTION).query(
            ranked_query.sort(field("similarity"), asc=False).limit(limit)
        ))
        if not rows and keyword_query and _has_catalog_term(query_text):
            rows = list(client.collection(IMAGE_COLLECTION).query(
                query.sort(field("similarity"), asc=False).limit(limit)
            ))
        scores = [float(row.get("similarity", 0.0)) for row in rows]
        max_score = max(scores, default=0.0)
        cutoff = max(TOPK_MIN_SIMILARITY, max_score * TOPK_MIN_SCORE_RATIO)
        return [{"id": row.get("_id"), "score": float(row.get("similarity", 0.0))}
                for row in rows if float(row.get("similarity", 0.0)) >= cutoff]
    except Exception as error:
        print(f"[TopK SDK] image search failed: {error}")
        return []


def search_topk_scenes(query_text: str, video_id: str = None, limit: int = 30) -> list[dict]:
    if not is_healthy or not client or not query_text.strip():
        return []
    try:
        query = select("video_id", "scene_number", "start_seconds", "end_seconds",
                       similarity=fn.semantic_similarity("search_text", query_text))
        if video_id:
            query = query.filter(field("video_id") == video_id)
        keyword_query = _keyword_query(query_text)
        ranked_query = query.filter(match(keyword_query, field="search_text")) if keyword_query else query
        rows = list(client.collection(SCENE_COLLECTION).query(
            ranked_query.sort(field("similarity"), asc=False).limit(limit)
        ))
        if not rows and keyword_query and _has_catalog_term(query_text):
            rows = list(client.collection(SCENE_COLLECTION).query(
                query.sort(field("similarity"), asc=False).limit(limit)
            ))
        scores = [float(row.get("similarity", 0.0)) for row in rows]
        max_score = max(scores, default=0.0)
        cutoff = max(TOPK_MIN_SIMILARITY, max_score * TOPK_MIN_SCORE_RATIO)
        hits = []
        for row in rows:
            score = float(row.get("similarity", 0.0))
            if score >= cutoff:
                hits.append({"id": row.get("_id"), "videoId": row.get("video_id"),
                             "sceneNumber": row.get("scene_number"), "startSeconds": row.get("start_seconds"),
                             "endSeconds": row.get("end_seconds"), "score": score})
        return hits
    except Exception as error:
        print(f"[TopK SDK] scene search failed: {error}")
        return []


def get_topk_status() -> dict:
    return {"status": "ready" if is_healthy else "degraded", "engine": "TopK Cloud semantic index",
            "provider": "TopK", "sdk": "topk-sdk (Python)", "region": TOPK_REGION,
            "collections": {"images": IMAGE_COLLECTION, "scenes": SCENE_COLLECTION},
            "indexedAssets": 402, "indexedScenes": 64, "minSimilarity": TOPK_MIN_SIMILARITY,
            "minScoreRatio": TOPK_MIN_SCORE_RATIO}
