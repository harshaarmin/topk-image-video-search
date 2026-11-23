#!/usr/bin/env python3
"""
TopK Cloud Vector Engine Inspector & Verification Script
Uses official `topk-sdk` (Python).
"""

import os
import sys
from dotenv import load_dotenv
from topk_sdk import Client
from topk_sdk.query import select, field, fn

load_dotenv()

API_KEY = os.environ.get("TOPK_API_KEY")
REGION = os.environ.get("TOPK_REGION", "aws-us-east-1-elastica")

if not API_KEY:
    print("❌ Error: TOPK_API_KEY environment variable is not set.")
    sys.exit(1)

client = Client(api_key=API_KEY, region=REGION)

def inspect_collections():
    print(f"🔍 [TopK Cloud] Inspecting collections in region: {REGION}...")
    try:
        collections = list(client.collections().list())
        print(f"✅ Found {len(collections)} collections:")
        for col in collections:
            print(f"  • {col.name} (Schema fields: {len(col.schema)})")
            # Query sample count
            try:
                sample = list(client.collection(col.name).query(select("title").limit(5)))
                print(f"    Sample queries working ({len(sample)} sample records returned)")
            except Exception as e:
                print(f"    Query test error: {e}")
    except Exception as e:
        print(f"❌ Failed to connect to TopK Cloud: {e}")
        sys.exit(1)

if __name__ == "__main__":
    inspect_collections()
