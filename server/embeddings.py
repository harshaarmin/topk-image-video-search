"""
Semantic Embedding Generator (Python)
Generates standardized 512-dimensional normalized unit vectors for multimodal concepts.
Produces high cosine similarity for related terms (e.g., 'red sneakers', 'footwear', 'studio')
and low/orthogonal similarity for distinct concepts ('architecture', 'blazer', 'monstera').
"""

import math
import re

def _hash_string_to_float(s: str, seed: int) -> float:
    # 32-bit FNV-1a hash matching the JS Math.imul implementation
    h = (0x811c9dc5 ^ seed) & 0xffffffff
    for char in s:
        h ^= ord(char)
        h = ((h * 0x01000193) & 0xffffffff)
    return (h / 0xffffffff) * 2.0 - 1.0

# Concept clusters for semantic alignment
SEMANTIC_CLUSTERS = {
    # Categories (Dimensions 0 - 50)
    "footwear": 0,
    "sneakers": 1,
    "shoes": 2,
    "runners": 3,
    "apparel": 10,
    "jackets": 11,
    "coats": 12,
    "accessories": 20,
    "bags": 21,
    "handbags": 22,
    "portraits": 30,
    "people": 31,
    "architecture": 40,
    "buildings": 41,
    "lifestyle": 50,

    # Colors (Dimensions 100 - 150)
    "red": 100,
    "crimson": 101,
    "scarlet": 102,
    "ruby": 103,
    "black": 110,
    "charcoal": 111,
    "white": 120,
    "ivory": 121,
    "brown": 130,
    "blue": 140,
    "green": 150,

    # Environment / Style (Dimensions 200 - 250)
    "studio": 200,
    "background": 201,
    "isolated": 202,
    "outdoor": 210,
    "natural": 220,
    "editorial": 230,

    # Video Semantics & Shot Types (Dimensions 300 - 420)
    "car": 300,
    "automobile": 301,
    "vehicle": 302,
    "driving": 310,
    "drive": 311,
    "cruising": 312,
    "highway": 315,
    "road": 316,
    "coastal": 320,
    "coast": 321,
    "ocean": 325,
    "waves": 326,
    "beach": 327,
    "scenic": 330,
    "landscape": 331,
    "mountain": 335,
    "aerial": 340,
    "drone": 341,
    "wide": 350,
    "panorama": 351,
    "closeup": 360,
    "interview": 370,
    "presenter": 371,
    "showcase": 380,
    "transit": 390,
    "city": 400,
    "skyline": 401,
    "interior": 410,
    "workspace": 411,
}

def generate_semantic_embedding(text: str) -> list[float]:
    dim = 512
    vector = [0.0] * dim
    clean = re.sub(r"[^\w\s-]", " ", text.lower())
    words = [w for w in clean.split() if w]

    # 1. Base latent projection
    for d in range(dim):
        total = 0.0
        for w in words:
            total += _hash_string_to_float(w, d)
        vector[d] = total

    # 2. Strong cluster semantic weighting
    for w in words:
        for concept, base_idx in SEMANTIC_CLUSTERS.items():
            if w in concept or concept in w:
                for offset in range(10):
                    idx = (base_idx + offset) % dim
                    vector[idx] += 3.5

    # 3. L2 Normalize into unit sphere
    norm = math.sqrt(sum(v * v for v in vector)) or 1.0
    return [round(v / norm, 6) for v in vector]
