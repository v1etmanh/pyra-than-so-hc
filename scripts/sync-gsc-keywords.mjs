#!/usr/bin/env node
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import {
  PROJECT_ROOT,
  BLOG_INDEX_PATH,
  GSC_SITE_URL,
  SEO_QUEUE_PATH,
  parseCliArgs,
  readJson,
  slugify,
  writeJson,
} from './lib/env.mjs';
import { fetchGscQueryRows } from './lib/gsc.mjs';
import {
  classifyKeywordToCluster,
  extractEntityTag,
  resolvePillarTarget,
} from './lib/categories.mjs';

const BRAND_PATTERNS = [/\bnumelyra\b/i, /\bnumleyra\b/i, /\bnumina\b/i];

function isBrandedOrInvalidQuery(query) {
  const cleaned = String(query || '').trim();
  if (!cleaned) return true;
  const words = cleaned.split(/\s+/).filter(Boolean);
  if (words.length < 2) return true;
  if (cleaned.length < 10 || cleaned.length > 110) return true;
  // Require standard Latin characters for English SEO queue
  if (!/^[a-z0-9\s'’-]+$/i.test(cleaned)) return true;
  return BRAND_PATTERNS.some((pattern) => pattern.test(cleaned));
}

function computeOpportunityScore({ impressions, ctr, position }) {
  const boost = position >= 8 && position <= 55 ? 1.5 : 1.0;
  return Number((impressions * (1 - Math.min(ctr, 1)) * boost).toFixed(2));
}

export async function syncGscKeywords({ dryRun = false, maxAdd = 15 } = {}) {
  const file = process.env.GSC_SERVICE_ACCOUNT_FILE?.trim();
  const rawSa = process.env.GSC_SERVICE_ACCOUNT_JSON?.trim() ||
    (file && readFileSync(path.resolve(PROJECT_ROOT, file), 'utf8').replace(/^\uFEFF/, ''));
  if (!rawSa) {
    console.log(
      '[sync-gsc] GSC_SERVICE_ACCOUNT_JSON is not set. Skipping GSC sync (using existing data/seo-queue.json).'
    );
    return { skipped: true, added: [] };
  }

  console.log(`[sync-gsc] Querying Google Search Console for ${GSC_SITE_URL} (last 28 days)...`);
  const { startDate, endDate, rows } = await fetchGscQueryRows({
    siteUrl: GSC_SITE_URL,
    rawServiceAccount: rawSa,
    days: 28,
    rowLimit: 250,
  });

  console.log(`[sync-gsc] Retrieved ${rows.length} raw query rows (${startDate} -> ${endDate}).`);

  const publishedPosts = readJson(BLOG_INDEX_PATH, []);
  const queue = readJson(SEO_QUEUE_PATH, []);

  const knownKeywords = new Set([
    ...publishedPosts.map((p) => String(p.keyword || '').toLowerCase().trim()),
    ...queue.map((q) => String(q.keyword || '').toLowerCase().trim()),
  ]);

  const knownSlugs = new Set([
    ...publishedPosts.map((p) => String(p.slug || '').trim()),
    ...queue.map((q) => slugify(q.keyword)),
  ]);

  const candidates = [];
  for (const row of rows) {
    const query = row.query.toLowerCase().replace(/\s+/g, ' ').trim();
    if (isBrandedOrInvalidQuery(query)) continue;
    if (!/\b(numerology|life path|expression number|destiny number|soul urge|personality number|birthday number|maturity number|karmic debt|master number|angel number|personal year|personal month|personal day|universal year)\b/i.test(query)) continue;
    if (row.impressions < 5) continue;
    if (!(row.position >= 5 || row.ctr < 0.05)) continue;

    const candidateSlug = slugify(query);
    if (!candidateSlug || knownKeywords.has(query) || knownSlugs.has(candidateSlug)) {
      continue;
    }

    const score = computeOpportunityScore(row);
    const category = classifyKeywordToCluster(query);
    const target = resolvePillarTarget(query, category);

    candidates.push({
      keyword: query,
      category,
      pillarPath: target.pillarPath,
      entity: extractEntityTag(query),
      source: 'gsc',
      status: 'pending',
      score,
      gscMetrics: {
        impressions: row.impressions,
        clicks: row.clicks,
        ctr: Number(row.ctr.toFixed(4)),
        position: Number(row.position.toFixed(1)),
        window: `${startDate}..${endDate}`,
      },
      addedAt: new Date().toISOString(),
    });

    knownKeywords.add(query);
    knownSlugs.add(candidateSlug);
  }

  candidates.sort((a, b) => b.score - a.score);
  const selected = candidates.slice(0, maxAdd);

  if (selected.length === 0) {
    console.log('[sync-gsc] No new GSC opportunity keywords matched thresholds today.');
    return { skipped: false, added: [] };
  }

  console.log(`[sync-gsc] Top ${selected.length} GSC opportunity keywords discovered:`);
  for (const item of selected) {
    console.log(
      `  + "${item.keyword}" [${item.category}] score=${item.score} (imp=${item.gscMetrics.impressions}, pos=${item.gscMetrics.position})`
    );
  }

  if (!dryRun) {
    // Prepend GSC opportunities ahead of seed keywords while preserving existing top GSC items
    const updatedQueue = [...selected, ...queue];
    writeJson(SEO_QUEUE_PATH, updatedQueue);
    console.log(`[sync-gsc] Prepended ${selected.length} GSC keywords into data/seo-queue.json.`);
  } else {
    console.log('[sync-gsc] Dry-run enabled — data/seo-queue.json was not modified.');
  }

  return { skipped: false, added: selected };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const args = parseCliArgs();
  syncGscKeywords({
    dryRun: Boolean(args['dry-run']),
    maxAdd: args.max ? Number(args.max) : 15,
  }).catch((err) => {
    console.error(`[sync-gsc] Error: ${err.message}`);
    process.exitCode = 1;
  });
}
