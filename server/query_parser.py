"""
Query Attribute and Semantics Extraction for Images and Videos
"""

import re

COLOR_ALIASES = {
    "red": ["red", "crimson", "scarlet", "ruby", "vermilion", "carmine"],
    "black": ["black", "obsidian", "charcoal", "dark"],
    "white": ["white", "ivory", "pure"],
    "brown": ["brown", "tan", "cognac", "caramel", "chocolate"],
    "blue": ["blue", "navy", "cobalt", "indigo"],
    "green": ["green", "olive", "forest"],
    "yellow": ["yellow", "amber", "gold"],
    "orange": ["orange", "coral"],
    "neutral": ["neutral", "grey", "gray", "beige", "sandstone"]
}

CATEGORY_DEFINITIONS = [
    {
        "category": "Footwear",
        "regex": re.compile(r"\b(sneaker|sneakers|shoe|shoes|runner|runners|trainer|trainers|kicks|footwear|court|high-top|low-top|slip-on|boot|boots|oxford|oxfords|loafer|loafers)\b", re.IGNORECASE),
        "label": "Sneakers"
    },
    {
        "category": "Apparel",
        "regex": re.compile(r"\b(jacket|jackets|coat|coats|hoodie|hoodies|bomber|blazer|blazers|shirt|shirts|apparel|clothing|dress|outerwear)\b", re.IGNORECASE),
        "label": "Jackets"
    },
    {
        "category": "Accessories",
        "regex": re.compile(r"\b(handbag|handbags|bag|bags|tote|totes|crossbody|purse|watch|watches|glasses|sunglasses|accessories|wallet|wallets)\b", re.IGNORECASE),
        "label": "Accessories"
    },
    {
        "category": "Portraits",
        "regex": re.compile(r"\b(portrait|portraits|face|faces|model|headshot|person|people|woman|man)\b", re.IGNORECASE),
        "label": "Portraits"
    },
    {
        "category": "Architecture",
        "regex": re.compile(r"\b(architecture|building|buildings|house|villa|pavilion|facade|facades|structure|concrete|coastal)\b", re.IGNORECASE),
        "label": "Architecture"
    },
    {
        "category": "Lifestyle",
        "regex": re.compile(r"\b(lifestyle|coffee|desk|interior|skincare|ceramic|tableware|leaf|plant)\b", re.IGNORECASE),
        "label": "Lifestyle"
    },
    {
        "category": "Documents & Bills",
        "regex": re.compile(r"\b(bill|bills|invoice|invoices|receipt|receipts|statement|statements|contract|contracts|tax|shipping|slip|slips|document|documents|utility|electric|water|subscription)\b", re.IGNORECASE),
        "label": "Documents & Bills"
    },
    {
        "category": "Electronics",
        "regex": re.compile(r"\b(electronics|electronic|phone|phones|smartphone|smartphones|laptop|laptops|keyboard|keyboards|headphone|headphones|audio|camera|cameras|drone|drones|smartwatch|gadget|gadgets|mic|microphone|tablet)\b", re.IGNORECASE),
        "label": "Electronics"
    },
    {
        "category": "Culinary",
        "regex": re.compile(r"\b(culinary|food|dish|recipe|pasta|sourdough|bread|croissant|croissants|espresso|coffee|latte|sushi|omakase|meal|snack|truffle|beverage)\b", re.IGNORECASE),
        "label": "Culinary"
    }
]

STOP_WORDS = {
    "a", "an", "the", "in", "on", "at", "of", "for", "with", "and", "or", "to",
    "from", "by", "shots", "shot", "only", "photos", "photo", "images", "image",
    "find", "show", "search", "get", "me", "please", "just", "all", "any", "is", "are"
}

def extract_image_query_attributes(query_text: str) -> dict:
    text = (query_text or "").lower().strip()

    interpreted = {
        "subject": [],
        "category": None,
        "dominantColor": [],
        "background": [],
        "photographyStyle": [],
        "orientation": None,
        "excludePeople": False
    }

    filters = {
        "category": None,
        "dominantColor": None,
        "background": None,
        "orientation": "any",
        "tags": [],
        "excludePeople": False
    }

    detected_category = None
    detected_color = None
    detected_background = None
    detected_orientation = None
    exclude_people = False

    # 1. Category extraction
    for cat_def in CATEGORY_DEFINITIONS:
        if cat_def["regex"].search(text):
            detected_category = cat_def["category"]
            interpreted["category"] = cat_def["category"]
            interpreted["subject"].append(cat_def["label"])
            filters["category"] = cat_def["category"]
            break

    # 2. Color extraction
    for canonical_color, aliases in COLOR_ALIASES.items():
        matched = False
        for alias in aliases:
            if re.search(rf"\b{alias}\b", text, re.IGNORECASE):
                detected_color = canonical_color
                cap = canonical_color.capitalize()
                if cap not in interpreted["dominantColor"]:
                    interpreted["dominantColor"].append(cap)
                filters["dominantColor"] = canonical_color
                matched = True
                break
        if matched:
            break

    # 3. Background extraction
    if re.search(r"\b(white background|white backdrop|isolated on white|clean background)\b", text, re.IGNORECASE):
        detected_background = "white"
        interpreted["background"].append("White background")
        filters["background"] = "white"
    elif re.search(r"\b(neutral background|neutral backdrop|studio background|grey background)\b", text, re.IGNORECASE):
        detected_background = "neutral"
        interpreted["background"].append("Neutral background")
        filters["background"] = "neutral"
    elif re.search(r"\b(outdoor|outdoors|nature|street|outside)\b", text, re.IGNORECASE):
        detected_background = "outdoor"
        interpreted["background"].append("Outdoor")
        filters["background"] = "outdoor"

    # 4. Photography Style & Lighting
    if re.search(r"\b(studio shots?|studio photography|studio)\b", text, re.IGNORECASE):
        interpreted["photographyStyle"].append("Studio")
        filters["tags"].append("studio")
    if re.search(r"\b(natural light|natural lighting|window light|daylight)\b", text, re.IGNORECASE):
        interpreted["photographyStyle"].append("Natural lighting")
        filters["tags"].append("natural lighting")
    if re.search(r"\b(warm lighting|golden hour|amber glow|sunset)\b", text, re.IGNORECASE):
        interpreted["photographyStyle"].append("Warm lighting")
        filters["tags"].append("warm lighting")
    if re.search(r"\b(minimal|minimalist|clean)\b", text, re.IGNORECASE):
        interpreted["photographyStyle"].append("Minimal")
        filters["tags"].append("minimalist")
    if re.search(r"\b(editorial)\b", text, re.IGNORECASE):
        interpreted["photographyStyle"].append("Editorial")
        filters["tags"].append("editorial")

    # 5. Orientation
    if re.search(r"\b(landscape|horizontal|wide)\b", text, re.IGNORECASE):
        detected_orientation = "landscape"
        interpreted["orientation"] = "landscape"
        filters["orientation"] = "landscape"
    elif re.search(r"\b(portrait|vertical)\b", text, re.IGNORECASE) and detected_category != "Portraits":
        detected_orientation = "portrait"
        interpreted["orientation"] = "portrait"
        filters["orientation"] = "portrait"
    elif re.search(r"\b(square)\b", text, re.IGNORECASE):
        detected_orientation = "square"
        interpreted["orientation"] = "square"
        filters["orientation"] = "square"

    # 6. People exclusion
    if re.search(r"\b(without people|no people|exclude people|no humans|nobody|isolated product)\b", text, re.IGNORECASE):
        exclude_people = True
        interpreted["excludePeople"] = True
        filters["excludePeople"] = True

    return {
        "detectedCategory": detected_category,
        "detectedColor": detected_color,
        "detectedBackground": detected_background,
        "detectedOrientation": detected_orientation,
        "excludePeople": exclude_people,
        "interpreted": interpreted,
        "filters": filters
    }

def parse_video_query(text: str, previous_context: dict = None) -> dict:
    clean = re.sub(r"[^\w\s-]", " ", (text or "").lower())
    words = [w for w in clean.split() if w]

    subjects = set(previous_context.get("subjects", []) if previous_context else [])
    actions = set(previous_context.get("actions", []) if previous_context else [])
    locations = set(previous_context.get("locations", []) if previous_context else [])
    shot_types = set(previous_context.get("shotTypes", []) if previous_context else [])
    scenes = set(previous_context.get("scenes", []) if previous_context else [])

    detected_category = None

    for w in words:
        # Subject checks
        if w in ("car", "vehicle", "automobile", "supercar", "hypercar"):
            subjects.add("Car")
        if w in ("sneaker", "sneakers", "shoe", "shoes", "footwear"):
            subjects.add("Sneakers")
            detected_category = "Product"
        if w in ("handbag", "handbags", "bag", "bags", "purse"):
            subjects.add("Handbag")
            detected_category = "Product"
        if w in ("presenter", "speaker", "interview", "physicist", "director"):
            subjects.add("Presenter")
            detected_category = "Interview"
        if w in ("ocean", "sea", "waves", "coral", "reef"):
            subjects.add("Ocean")
        if w in ("mountain", "mountains", "flora", "alpine", "peak", "glacier"):
            subjects.add("Mountain")
            detected_category = "Nature"
        if w in ("coffee", "espresso", "barista", "latte", "roasting", "sourdough", "bread", "baking", "sushi", "omakase"):
            subjects.add("Culinary")
            detected_category = "Culinary"
        if w in ("racing", "pitstop", "track", "f1", "speed"):
            subjects.add("Racing")
            detected_category = "Sports"
        if w in ("surfing", "surf", "wave", "mtb", "biking", "kayak"):
            subjects.add("Sports")
            detected_category = "Sports"
        if w in ("drone", "aerial"):
            shot_types.add("Aerial")
            detected_category = "Aerial"
        if w in ("watch", "keyboard", "phone", "robot", "robotics"):
            subjects.add("Tech")
            detected_category = "Studio"
        if w in ("fashion", "runway", "model", "couture"):
            subjects.add("Fashion")
            detected_category = "Fashion"
        if w in ("city", "skyline", "traffic"):
            subjects.add("City")
        if w in ("building", "buildings", "skyscraper", "skyscrapers", "architecture"):
            subjects.add("Building")
            locations.add("City")
            detected_category = "Architecture"

        # Action checks
        if w in ("driving", "drive", "cruising", "cruise"):
            actions.add("Driving")
        if w in ("walking", "walk", "stride"):
            actions.add("Walking")
        if w in ("running", "jogging"):
            actions.add("Running")
        if w in ("speaking", "talking", "interview"):
            actions.add("Speaking")

        # Location checks
        if w in ("coastal", "coast", "coastline", "seaside", "beach"):
            locations.add("Coastal")
        if w in ("ocean", "sea"):
            locations.add("Ocean")
        if w in ("highway", "road"):
            locations.add("Highway")
        if w in ("mountain", "mountains", "alpine"):
            locations.add("Mountain")
        if w in ("urban", "city", "downtown"):
            locations.add("Urban")
        if w in ("studio",):
            locations.add("Studio")
        if w in ("interior", "office", "workspace"):
            locations.add("Interior")

        # Shot types
        if w in ("wide", "panoramic", "panorama", "scenic"):
            shot_types.add("Wide")
        if w in ("aerial", "drone"):
            shot_types.add("Aerial")
        if w in ("close", "closeup", "close-up", "tight", "macro"):
            shot_types.add("Close-up")
        if w in ("tracking",):
            shot_types.add("Tracking")
        if w in ("side", "profile"):
            shot_types.add("Side view")

    # Preset detection for coastal car driving
    if "coastal" in clean and ("car" in clean or "driving" in clean):
        detected_category = "Campaign"
        subjects.add("Car")
        actions.add("Driving")
        locations.add("Coastal")
        if "wide" in clean or "scenic" in clean:
            shot_types.add("Wide")
            scenes.add("Scenic")

    return {
        "attributes": {
            "subjects": list(subjects),
            "actions": list(actions),
            "locations": list(locations),
            "shotTypes": list(shot_types),
            "scenes": list(scenes),
            "excludePeople": "no people" in clean or "without people" in clean
        },
        "detectedCategory": detected_category
    }

def asset_matches_color(asset: dict, target_color: str) -> bool:
    if not target_color:
        return True
    norm_target = target_color.lower().strip()
    asset_color = (asset.get("dominantColor") or "").lower().strip()
    if asset_color == norm_target:
        return True
    
    tags = [t.lower() for t in asset.get("tags", [])]
    if norm_target in tags:
        return True
        
    aliases = list(COLOR_ALIASES.get(norm_target, [norm_target]))
    for canon, alias_list in COLOR_ALIASES.items():
        if norm_target in alias_list:
            aliases.extend(alias_list)
            aliases.append(canon)
            
    title = (asset.get("title") or "").lower()
    for alias in set(aliases):
        if alias == asset_color:
            return True
        if re.search(rf"\b{re.escape(alias)}\b", title, re.IGNORECASE):
            return True
        if any(re.search(rf"\b{re.escape(alias)}\b", t, re.IGNORECASE) for t in tags):
            return True

    return False
