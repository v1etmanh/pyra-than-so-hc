#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import {
  BLOG_DIR,
  BLOG_INDEX_PATH,
  parseCliArgs,
  readJson,
  writeJson,
} from './lib/env.mjs';
import { toBlogIndexEntry } from './lib/template.mjs';

/**
 * Rebuild data/blog-posts.json from all individual article files in data/blog/*.json.
 * Because numelyra.online runs Next.js App Router SSG:
 * - Home page (ChaniHomePage) automatically renders the 3 newest posts from data/blog-posts.json
 * - All 7 Pillar Calculator pages (CalculatorShell) + Love Compatibility automatically render the 3 closest cluster posts
 * - Blog Hub (/en/blog & /blog) renders the searchable, filterable index
 * - app/sitemap.ts automatically includes every post URL & updatedAt timestamp
 */
export function rebuildBlogLinks({ dryRun = false } = {}) {
  const files = (fs.existsSync(BLOG_DIR) ? fs.readdirSync(BLOG_DIR) : [])
    .filter((f) => f.endsWith('.json'))
    .sort();

  const entries = [];
  const seenSlugs = new Set();

  for (const filename of files) {
    const filePath = path.join(BLOG_DIR, filename);
    const post = readJson(filePath, null);
    if (!post?.title || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(post.slug) || filename !== post.slug + '.json') {
      throw new Error(`Invalid blog article: ${filename}`);
    }
    if (seenSlugs.has(post.slug)) {
      throw new Error(`Duplicate blog slug "${post.slug}" detected in ${filename}`);
    }
    seenSlugs.add(post.slug);
    entries.push(toBlogIndexEntry(post));
  }

  entries.sort(
    (a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime()
  );

  const clusterCounts = entries.reduce((acc, item) => {
    acc[item.category] = (acc[item.category] || 0) + 1;
    return acc;
  }, {});

  if (!dryRun) {
    writeJson(BLOG_INDEX_PATH, entries);
    console.log(
      `[rebuild-blog] Synced ${entries.length} articles into data/blog-posts.json (clusters: ${JSON.stringify(
        clusterCounts
      )}).`
    );
  } else {
    console.log(
      `[rebuild-blog] Dry-run verified ${entries.length} articles (clusters: ${JSON.stringify(
        clusterCounts
      )}).`
    );
  }

  return entries;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const args = parseCliArgs();
  try {
    rebuildBlogLinks({ dryRun: Boolean(args['dry-run']) });
  } catch (err) {
    console.error(`[rebuild-blog] Error: ${err.message}`);
    process.exitCode = 1;
  }
}
