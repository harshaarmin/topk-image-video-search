#!/usr/bin/env python3
import urllib.request
import os
import sys
from pathlib import Path

BASE = Path("/Users/user/Desktop/topk_dark")
PUBLIC = BASE / "public" / "assets"

PHOTOS = {
    "documents": [
        ("DOC-0101.jpg", "photo-1554224155-8d04cb21cd6c", "Official Personal Tax Return Calculation & Receipts"),
        ("DOC-0102.jpg", "photo-1450133064473-71024230f91b", "Signed Legal Enterprise Consulting Agreement"),
        ("DOC-0103.jpg", "photo-1554224154-26032ffc0d07", "Corporate Accounting Ledger & Monthly Balance Sheet"),
        ("DOC-0104.jpg", "photo-1454165804606-c3d57bc86b40", "Quarterly Financial Analytics Spreadsheet Report"),
        ("DOC-0105.jpg", "photo-1486406146926-c627a92ad1ab", "Commercial Bank Mortgage Statement Document"),
        ("DOC-0106.jpg", "photo-1563986768609-322da13575f3", "Capital Investment Portfolio Growth Analysis"),
        ("DOC-0107.jpg", "photo-1586281380349-632531db7ed4", "Standard Certified Employment History Record"),
        ("DOC-0108.jpg", "photo-1455390582262-044cdead277a", "Drafted Partnership Agreement & Clause Annotations"),
        ("DOC-0109.jpg", "photo-1517842645767-c639042777db", "Official Project Deliverables Audit Checklist"),
        ("DOC-0110.jpg", "photo-1584438784894-089d6a62b8fa", "Medical Insurance Claim Statement & Receipt"),
        ("DOC-0111.jpg", "photo-1554415707-9e49016a3577", "Itemized Monthly Utility & Power Bill Record"),
        ("DOC-0112.jpg", "photo-1520607164020-569062eb8687", "Commercial Property Lease & Rental Contract"),
        ("DOC-0113.jpg", "photo-1507679799987-c73779587ccf", "Executive Board Resolution Legal Document"),
        ("DOC-0114.jpg", "photo-1512758017271-d7b84c2113f1", "Vendor Purchase Order Invoice & Notary Stamp"),
        ("DOC-0115.jpg", "photo-1554224155-6726b3ff858f", "Annual Corporate Tax Audit Worksheet"),
        ("DOC-0116.jpg", "photo-1434030216411-0b793f4b4173", "Professional Industry Certification Document"),
        ("DOC-0117.jpg", "photo-1544717305-2782549b5136", "Academic Peer-Reviewed Research Publication"),
        ("DOC-0118.jpg", "photo-1589829545856-d10d557cf95f", "Legal Counsel Case Brief & Jurisprudence Docket"),
        ("DOC-0119.jpg", "photo-1568234928966-3532cfd52a25", "Corporate Bi-Weekly Payroll Ledger Summary"),
        ("DOC-0120.jpg", "photo-1607604276583-eef5d076aa5f", "Official Certified Notary Public Attestation"),
        ("DOC-0121.jpg", "photo-1568992687947-868a62a9f521", "Internal Department Cost Audit Ledger"),
        ("DOC-0122.jpg", "photo-1618042164219-62c820f10723", "International Cargo Shipping Manifest Bill"),
        ("DOC-0123.jpg", "photo-1568051243851-f9b136146e97", "Commercial Bank Depository Vault Statement"),
        ("DOC-0124.jpg", "photo-1551836022-d5d88e9218df", "Strategic Advisory Management Agreement"),
        ("DOC-0125.jpg", "photo-1516321318423-f06f85e504b3", "Financial Compliance & Risk Assessment Report"),
    ],
    "electronics": [
        ("ELE-0101.jpg", "photo-1587829741301-dc798b83add3", "Custom RGB Mechanical Keyboard Hot-Swappable Switches"),
        ("ELE-0102.jpg", "photo-1505740420928-5e560c06d30e", "Professional Studio Wireless Noise-Cancelling Headphones"),
        ("ELE-0103.jpg", "photo-1517336714731-489689fd1ca8", "Sleek Aluminum Ultrabook Laptop Retina Display"),
        ("ELE-0104.jpg", "photo-1516035069371-29a1b244cc32", "Vintage 35mm Mechanical Rangefinder Camera"),
        ("ELE-0105.jpg", "photo-1511707171634-5f897ff02aa9", "Flagship OLED Smartphone Bezel-less Screen"),
        ("ELE-0106.jpg", "photo-1527443224154-c4a3942d3acf", "Foldable 4K Camera Drone 3-Axis Gimbal"),
        ("ELE-0107.jpg", "photo-1523275335684-37898b6baf30", "Titanium Smartwatch Biosensor Health Tracker"),
        ("ELE-0108.jpg", "photo-1590658268037-6bf12165a8df", "True Wireless Earbuds Compact Matte Charging Case"),
        ("ELE-0109.jpg", "photo-1593642632823-8f785ba67e45", "Minimalist Dual Monitor Desktop Workstation"),
        ("ELE-0110.jpg", "photo-1546435770-a3e426bf472b", "Over-Ear Studio Reference Monitor Headphones"),
        ("ELE-0111.jpg", "photo-1526170375885-4d8ecf77b99f", "Classic Instant Analog Polaroid Print Camera"),
        ("ELE-0112.jpg", "photo-1542751371-adc38448a05e", "High-Precision Ergonomic Gaming Mouse"),
        ("ELE-0113.jpg", "photo-1585060544812-6b45742d762f", "Full-Frame Mirrorless Cinema Camera Rig"),
        ("ELE-0114.jpg", "photo-1583394838336-acd977736f90", "Modular Desktop Analog Sound Synthesizer"),
        ("ELE-0115.jpg", "photo-1579586337278-3befd40fd17a", "Smart Connected Fitness Wrist Tracker"),
        ("ELE-0116.jpg", "photo-1519389950473-47ba0277781c", "Modern Creative Studio Multi-Display Setup"),
        ("ELE-0117.jpg", "photo-1563770660941-20978e870e26", "Rugged 4K Action Camera Waterproof Shell"),
        ("ELE-0118.jpg", "photo-1598488035139-bdbb2231ce04", "USB-C Audio Interface Dual Studio XLR Preamp"),
        ("ELE-0119.jpg", "photo-1544716278-ca5e3f4abd8c", "High-Speed Wi-Fi 7 Gigabit Mesh System"),
        ("ELE-0120.jpg", "photo-1508700115892-45ecd05ae2ad", "Broadcasting Cardioid Studio Condenser Mic"),
    ],
    "culinary": [
        ("CUL-0101.jpg", "photo-1509440159596-0249088772ff", "Crusty Hearth-Baked Artisan Sourdough Loaf"),
        ("CUL-0102.jpg", "photo-1514432324607-a09d9b4aefdd", "Artisanal Double-Shot Espresso Rosette Latte"),
        ("CUL-0103.jpg", "photo-1569718212165-3a8278d5f624", "Authentic Tonkotsu Chashu Ramen Broth Bowl"),
        ("CUL-0104.jpg", "photo-1579871494447-9811cf80d66c", "Gourmet Nigiri & Sashimi Fresh Seafood Platter"),
        ("CUL-0105.jpg", "photo-1565299624946-b28f40a0ae38", "Wood-Fired Neapolitan Margherita Pizza Basil"),
        ("CUL-0106.jpg", "photo-1551183053-bf91a1d81141", "Hand-Rolled Fresh Tagliatelle Shaved Truffle"),
        ("CUL-0107.jpg", "photo-1551024709-8f23befc6f87", "Golden Flaky French Patisserie Butter Croissant"),
        ("CUL-0108.jpg", "photo-1513104890138-7c749659a591", "Crispy Crust Wood-Fired Pepperoni Flatbread"),
        ("CUL-0109.jpg", "photo-1568901346375-23c9450c58cd", "Brioche Smoked Wagyu Cheeseburger Truffle Aioli"),
        ("CUL-0110.jpg", "photo-1514362545857-3bc16c4c7d1b", "Smoked Old Fashioned Craft Mixology Cocktail"),
        ("CUL-0111.jpg", "photo-1555396273-367ea4eb4db5", "Fine Dining Haute Cuisine Tasting Course"),
        ("CUL-0112.jpg", "photo-1540420773420-3366772f4999", "Organic Farm-to-Table Heirloom Salad Bowl"),
        ("CUL-0113.jpg", "photo-1563245372-f21724e3856d", "Street Carnitas Tacos Cilantro Lime Salsa"),
        ("CUL-0114.jpg", "photo-1541544741938-0af808871cc0", "Artisan Dark Chocolate Ganache Berry Tart"),
        ("CUL-0115.jpg", "photo-1536256263959-770b48d82b0a", "Ceremonial Japanese Matcha Whisked Green Tea"),
        ("CUL-0116.jpg", "photo-1546069901-ba9599a7e63c", "Seared Wild Salmon Avocado Quinoa Grain Bowl"),
        ("CUL-0117.jpg", "photo-1559847844-5315695dadae", "Pan-Seared Salmon Fillet Herb Butter Lemon"),
        ("CUL-0118.jpg", "photo-1504674900247-0877df9cc836", "Prime Dry-Aged Grilled Ribeye Steak Rosemary"),
        ("CUL-0119.jpg", "photo-1567620905732-2d1ec7ab7445", "Fluffy Buttermilk Pancakes Fresh Maple Syrup"),
        ("CUL-0120.jpg", "photo-1498837167922-ddd27525d352", "Roasted Mediterranean Vegetables Olive Oil Tapas"),
    ],
    "footwear": [
        ("SNK-0101.jpg", "photo-1549298916-b41d501d3772", "Handcrafted Leather Combat Ankle Boots"),
        ("SNK-0102.jpg", "photo-1525966222134-fcfa99b8ae77", "Classic Low-Top Canvas Skate Shoes"),
        ("SNK-0103.jpg", "photo-1560769629-975ec94e6a86", "Burnished Cognac Calfskin Oxford Dress Shoes"),
        ("SNK-0104.jpg", "photo-1608231387042-66d1773070a5", "Triple White Minimalist Athletic Trainers"),
        ("SNK-0105.jpg", "photo-1539185441755-769473a23570", "Rugged Waterproof Trail Mountain Hiking Boots"),
        ("SNK-0106.jpg", "photo-1595950653106-6c9ebd614d3a", "Chunky Pastel Modern Streetwear Sneakers"),
        ("SNK-0107.jpg", "photo-1584735935682-2f2b69dff9d2", "Hand-Stitched Suede Penny Casual Loafers"),
        ("SNK-0108.jpg", "photo-1606107557195-0e29a4b5b4aa", "Volt Neon Lightweight Carbon Marathon Racers"),
        ("SNK-0109.jpg", "photo-1582588678413-dbf45f4823e9", "Sand Beige Suede Desert Chukka Ankle Boots"),
        ("SNK-0110.jpg", "photo-1600185365926-3a2ce3cdb9eb", "Retro High-Top Suede Basketball Court Shoes"),
        ("SNK-0111.jpg", "photo-1515347619252-60a4bf4fff4f", "Polished Black Pointed Leather Stiletto Heels"),
        ("SNK-0112.jpg", "photo-1575537302964-96cd47c06b1b", "Breathable Mesh Knit Lightweight Road Runners"),
        ("SNK-0113.jpg", "photo-1603808033192-082d6919d3e1", "Formal Black Patent Leather Derby Dress Shoes"),
        ("SNK-0114.jpg", "photo-1595341888016-a392ef81b7de", "Ergonomic Molded Footbed Sport Slide Sandals"),
        ("SNK-0115.jpg", "photo-1562273138-f46be4ebdf33", "Heavy-Duty Alpine Mountaineering Trekking Boots"),
        ("SNK-0116.jpg", "photo-1587563871167-1ee9c731aefb", "Heritage Leather Tennis Court Sneakers"),
        ("SNK-0117.jpg", "photo-1543163521-1bf539c55dd2", "Chocolate Brown Suede Chelsea Boots"),
        ("SNK-0118.jpg", "photo-1512374382149-233c42b6a83b", "Monochrome Stealth Black Cushion Running Shoes"),
        ("SNK-0119.jpg", "photo-1514989940723-e8e51635b782", "Wingtip Brogue Leather Shoes Perforated Trim"),
        ("SNK-0120.jpg", "photo-1579338559194-a162d19bf842", "Mustard Yellow Casual Canvas Slip-Ons"),
        ("SNK-0121.jpg", "photo-1533681478433-718142463b7d", "High-Friction Sticky Rubber Rock Climbing Shoes"),
        ("SNK-0122.jpg", "photo-1551107696-a4b085a6d91a", "Performance Track & Field Sprinting Spikes"),
        ("SNK-0123.jpg", "photo-1542291026-7eec264c27ff", "Single Iconic Crimson Red Athletic Sneaker"),
        ("SNK-0124.jpg", "photo-1520639888713-7851133b1ed0", "Clean White Minimalist Court Leather Plimsolls"),
        ("SNK-0125.jpg", "photo-1581101767113-1677fc2beaa8", "Waterproof Lug-Sole Work Boots Padded Collar"),
        ("SNK-0126.jpg", "photo-1560343090-f0409e92791a", "Handcrafted Espresso Brown Cap-Toe Shoes"),
        ("SNK-0127.jpg", "photo-1576995853123-5a10305d93c0", "Urban Chunky Platform High-Top Canvas Boots"),
    ]
}

headers = {"User-Agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)"}

print("Removing synthetic SVGs...")
deleted_svgs = 0
for svg_file in PUBLIC.glob("**/*.svg"):
    svg_file.unlink()
    deleted_svgs += 1
print(f"Deleted {deleted_svgs} synthetic SVGs.")

total_downloaded = 0
for cat, items in PHOTOS.items():
    cat_dir = PUBLIC / cat
    cat_dir.mkdir(parents=True, exist_ok=True)
    print(f"\nProcessing real photos for {cat} ({len(items)} items)...")
    for fname, pid, title in items:
        target = cat_dir / fname
        if target.exists() and target.stat().st_size > 5000:
            total_downloaded += 1
            continue
        url = f"https://images.unsplash.com/{pid}?w=1000&auto=format&fit=crop&q=85"
        try:
            req = urllib.request.Request(url, headers=headers)
            with urllib.request.urlopen(req, timeout=15) as resp:
                data = resp.read()
                if len(data) > 5000:
                    target.write_bytes(data)
                    print(f"  [OK] {fname}: {len(data)} bytes - {title}")
                    total_downloaded += 1
                else:
                    print(f"  [WARN] {fname} response too small ({len(data)} bytes)")
        except Exception as e:
            print(f"  [ERROR] {fname} from {pid}: {e}")

print(f"\nFinished! Total real photos ready: {total_downloaded}")
