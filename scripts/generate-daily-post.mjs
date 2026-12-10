#!/usr/bin/env node
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import {
  BLOG_DIR,
  SEO_QUEUE_PATH,
  formatDateKey,
  getMaxPostsPerDay,
  parseCliArgs,
  readJson,
  slugify,
  writeJson,
} from './lib/env.mjs';
import {
  classifyKeywordToCluster,
  extractEntityTag,
  getDailyClusterOrder,
  resolvePillarTarget,
} from './lib/categories.mjs';
import { gatherSerpInsights } from './lib/serp.mjs';
import { buildGroundingPromptBlock } from './lib/knowledge.mjs';
import { fixArticleWithDeepSeek, generateArticleWithDeepSeek } from './lib/deepseek.mjs';
import { validateArticleDraft } from './lib/validator.mjs';
import { buildNormalizedPost } from './lib/template.mjs';
import { rebuildBlogLinks } from './rebuild-blog-links.mjs';

/**
 * Select the highest-priority pending keyword that respects:
 * 1. Today's rotated cluster order (never repeating a cluster already published today)
 * 2. Avoiding consecutive duplicate entity tags (e.g. two articles on Number 11 back-to-back)
 * 3. Preferring GSC-sourced opportunities within the target cluster first
 */
function pickNextQueueItem(queue, publishedPosts, todayKey) {
  const publishedKeywords = new Set(publishedPosts.map((post) => slugify(post.keyword)));
  const pendingItems = queue
    .map((item, index) => ({ item, index }))
    .filter(({ item }) => (!item.status || item.status === 'pending') &&
      !publishedKeywords.has(slugify(item.keyword)));

  if (pendingItems.length === 0) return null;

  const publishedToday = publishedPosts.filter(
    (post) => formatDateKey(new Date(post.publishedAt)) === todayKey
  );
  const clustersUsedToday = new Set(publishedToday.map((p) => p.category));
  const lastEntity = publishedPosts[0]?.entity || null;

  const clusterPriority = getDailyClusterOrder(
    todayKey,
    publishedToday.length,
    clustersUsedToday
  );

  for (const targetCluster of clusterPriority) {
    const inCluster = pendingItems.filter(
      ({ item }) => (item.category || classifyKeywordToCluster(item.keyword)) === targetCluster
    );
    if (inCluster.length === 0) continue;

    // Sort GSC items ahead of seed items, then by score descending
    inCluster.sort((a, b) => {
      const aGsc = a.item.source === 'gsc' ? 1 : 0;
      const bGsc = b.item.source === 'gsc' ? 1 : 0;
      if (aGsc !== bGsc) return bGsc - aGsc;
      return (b.item.score || 0) - (a.item.score || 0);
    });

    const nonRepeatingEntity = inCluster.find(({ item }) => {
      const entity = item.entity || extractEntityTag(item.keyword);
      return !lastEntity || entity !== lastEntity;
    });

    if (nonRepeatingEntity) return nonRepeatingEntity;
  }

  return null;
}

export async function runDailyGeneration({
  dryRun = false,
  force = false,
  manualKeyword = '',
  manualCategory = '',
  maxCount = 1,
} = {}) {
  const todayKey = formatDateKey(new Date());
  const maxPerDay = getMaxPostsPerDay();
  if (!Number.isInteger(maxCount) || maxCount < 1 || (manualKeyword && maxCount > 1)) {
    throw new Error('Use a positive integer --count, or one article for --keyword.');
  }
  let publishedPosts = rebuildBlogLinks({ dryRun: true });
  const queue = readJson(SEO_QUEUE_PATH, []);

  const postsTodayCount = publishedPosts.filter(
    (p) => formatDateKey(new Date(p.publishedAt)) === todayKey
  ).length;

  if (!force && !manualKeyword && postsTodayCount >= maxPerDay) {
    console.log(
      `[generate-daily] Daily quota already reached for ${todayKey} (${postsTodayCount}/${maxPerDay} posts). Nothing to do.`
    );
    return { generated: [], skippedQuota: true };
  }

  const remainingQuota = force || manualKeyword ? maxCount : Math.min(maxCount, maxPerDay - postsTodayCount);
  const generatedPosts = [];

  for (let step = 0; step < remainingQuota; step += 1) {
    let targetItem;
    let queueIndex = -1;

    if (manualKeyword) {
      const category = manualCategory || classifyKeywordToCluster(manualKeyword);
      const resolved = resolvePillarTarget(manualKeyword, category);
      targetItem = {
        keyword: manualKeyword.trim(),
        category,
        pillarPath: resolved.pillarPath,
        entity: extractEntityTag(manualKeyword),
        source: 'manual',
      };
    } else {
      const picked = pickNextQueueItem(queue, publishedPosts, todayKey);
      if (!picked) {
        console.log('[generate-daily] No pending keywords left in data/seo-queue.json.');
        break;
      }
      targetItem = picked.item;
      queueIndex = picked.index;
    }

    const keyword = targetItem.keyword;
    const category = targetItem.category || classifyKeywordToCluster(keyword);
    const resolved = resolvePillarTarget(keyword, category);
    const entity = targetItem.entity || extractEntityTag(keyword);

    console.log(
      `\n[generate-daily] ▶ Target keyword: "${keyword}" | Cluster: ${category} | Pillar: /en${resolved.pillarPath}`
    );

    const groundingBlock = buildGroundingPromptBlock({
      category,
      pillarPath: resolved.pillarPath,
      secondaryPillarPath: resolved.secondaryPillarPath,
      existingPosts: publishedPosts,
    });
    const serp = await gatherSerpInsights(keyword);
    console.log(
      `[generate-daily] SERP insights loaded via ${serp.provider} (organic=${serp.topOrganic.length}, PAA=${serp.peopleAlsoAsk.length}, related=${serp.relatedSearches.length}).`
    );

    if (dryRun && !(process.env.DEEPSEEK_API_KEY || '').trim()) {
      console.log(
        '[generate-daily] Dry-run without DEEPSEEK_API_KEY: queue rotation, SERP lookup, and grounding verified successfully.'
      );
      return {
        generated: [],
        dryRunPreview: {
          keyword,
          category,
          pillarPath: resolved.pillarPath,
          serpProvider: serp.provider,
        },
      };
    }

    const existingSlugs = new Set(publishedPosts.map((p) => p.slug));

    console.log('[generate-daily] Requesting structured JSON article from DeepSeek...');
    let { article: draft, usage } = await generateArticleWithDeepSeek({
      keyword,
      category,
      pillarPath: resolved.pillarPath,
      secondaryPillarPath: resolved.secondaryPillarPath,
      serp,
      groundingBlock,
    });

    if (!draft || typeof draft !== 'object' || Array.isArray(draft)) draft = {};
    if (!draft.slug) {
      draft.slug = slugify(draft.title || keyword);
    } else {
      draft.slug = slugify(draft.slug);
    }

    let check = validateArticleDraft(draft, { existingSlugs });
    if (!check.valid) {
      console.warn(
        `[generate-daily] Pass 1 validation found ${check.errors.length} issue(s): ${check.errors.join(
          ' | '
        )}`
      );
      console.log('[generate-daily] Running 1-pass Auto-Fix with DeepSeek...');
      const fixedResp = await fixArticleWithDeepSeek({
        draft,
        errors: check.errors,
        keyword,
        groundingBlock,
      });
      draft = fixedResp.article && typeof fixedResp.article === 'object' ? fixedResp.article : {};
      usage = fixedResp.usage || usage;
      draft.slug = slugify(draft.slug || draft.title || keyword);
      check = validateArticleDraft(draft, { existingSlugs });
    }

    if (!check.valid) {
      const msg = `Article failed validation after Auto-Fix. Aborting publish to protect site quality:\n - ${check.errors.join(
        '\n - '
      )}`;
      if (queueIndex >= 0 && !dryRun) {
        queue[queueIndex].status = 'failed';
        queue[queueIndex].lastError = check.errors.slice(0, 4).join('; ');
        queue[queueIndex].failedAt = new Date().toISOString();
        writeJson(SEO_QUEUE_PATH, queue);
      }
      throw new Error(msg);
    }

    const finalPost = buildNormalizedPost({
      draft,
      keyword,
      category,
      entity,
      source: targetItem.source || 'deepseek',
      publishedAt: new Date().toISOString(),
    });

    console.log(
      `[generate-daily] ✓ Validated "${finalPost.title}" (/en/blog/${finalPost.slug}, ${finalPost.wordCount} words, ${finalPost.sections.length} H2s, ${finalPost.faqs.length} FAQs).`
    );
    if (usage) {
      console.log(
        `[generate-daily] Token usage: prompt=${usage.prompt_tokens}, completion=${usage.completion_tokens}, total=${usage.total_tokens}`
      );
    }

    if (!dryRun) {
      const postPath = path.join(BLOG_DIR, `${finalPost.slug}.json`);
      writeJson(postPath, finalPost);

      if (queueIndex >= 0) {
        queue[queueIndex].status = 'published';
        queue[queueIndex].publishedSlug = finalPost.slug;
        queue[queueIndex].publishedAt = finalPost.publishedAt;
        writeJson(SEO_QUEUE_PATH, queue);
      }

      publishedPosts = rebuildBlogLinks({ dryRun: false });
      generatedPosts.push(finalPost);
    } else {
      console.log('[generate-daily] Dry-run enabled — article validated cleanly, no files written.');
      generatedPosts.push(finalPost);
      publishedPosts = [finalPost, ...publishedPosts];
    }
  }

  return { generated: generatedPosts, skippedQuota: false };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const args = parseCliArgs();
  runDailyGeneration({
    dryRun: Boolean(args['dry-run']),
    force: Boolean(args.force),
    manualKeyword: typeof args.keyword === 'string' ? args.keyword : '',
    manualCategory: typeof args.category === 'string' ? args.category : '',
    maxCount: args.count ? Number(args.count) : 1,
  }).catch((err) => {
    console.error(`[generate-daily] Fatal: ${err.message}`);
    process.exitCode = 1;
  });
}
