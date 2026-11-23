#!/usr/bin/env node
/**
 * TopK Cloud Inspector Tool
 * Based on the official TopK Agent Skill (topk-io/topk)
 */
import { Client } from 'topk-js';
import { select, field } from 'topk-js/query';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.resolve(__dirname, '../.env') });

const apiKey = process.env.TOPK_API_KEY;
const region = process.env.TOPK_REGION || 'aws-us-east-1-elastica';

if (!apiKey) {
  console.error('❌ TOPK_API_KEY environment variable is not set.');
  process.exit(1);
}

const client = new Client({ apiKey, region });

async function run() {
  console.log(`\n🔍 TopK Cloud Diagnostics [Region: ${region}]`);
  console.log(`🔑 API Key: ${apiKey.slice(0, 8)}...${apiKey.slice(-4)}\n`);

  try {
    const listStream = await client.collections().list();
    const collections = [];
    for await (const col of listStream) {
      collections.push(typeof col === 'string' ? col : col.name);
    }

    console.log(`✅ Connection successful! Found ${collections.length} collection(s):\n`);

    for (const name of collections) {
      try {
        const count = await client.collection(name).count();
        console.log(`📦 Collection: "${name}"`);
        console.log(`   └─ Documents: ${count}`);

        // Fetch up to 2 sample documents using official select query
        const sampleQuery = await client.collection(name).query(
          select({ title: field('title') }).limit(2)
        ).catch(() => null);

        if (sampleQuery && sampleQuery.length > 0) {
          console.log(`   └─ Sample IDs: ${sampleQuery.map(d => d._id).join(', ')}`);
        }
        console.log('');
      } catch (err) {
        console.log(`📦 Collection: "${name}" (details: ${err.message})`);
      }
    }
  } catch (err) {
    console.error('❌ Failed to connect to TopK:', err.message);
  }
}

run();
