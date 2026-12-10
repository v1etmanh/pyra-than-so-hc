import { TOPIC_CLUSTERS, resolvePillarTarget } from './categories.mjs';
import { slugify } from './env.mjs';
import { countWords, stripHtmlToText } from './validator.mjs';

function escapeHtml(text) {
  return String(text || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/**
 * Sanitize minor formatting quirks in section HTML while preserving clean semantic tags.
 */
export function cleanSectionHtml(rawHtml) {
  return String(rawHtml || '')
    .replace(/<\s*h1\b([^>]*)>/gi, '<h3$1>')
    .replace(/<\s*\/\s*h1\s*>/gi, '</h3>')
    .replace(/<\s*h2\b([^>]*)>/gi, '<h3$1>')
    .replace(/<\s*\/\s*h2\s*>/gi, '</h3>')
    .trim();
}

/**
 * Assemble a normalized, self-contained blog post record + pre-rendered semantic HTML body
 * ready for static Next.js SSG rendering, JSON-LD injection, and sitemap indexing.
 */
export function buildNormalizedPost({
  draft,
  keyword,
  category,
  entity,
  source = 'deepseek',
  publishedAt = new Date().toISOString(),
}) {
  const cluster = TOPIC_CLUSTERS[category] || TOPIC_CLUSTERS.life_path;
  const target = resolvePillarTarget(keyword, category);
  const finalSlug = slugify(draft.slug || draft.title || keyword);

  const sections = (Array.isArray(draft.sections) ? draft.sections : []).map((sec, idx) => {
    const heading = String(sec.heading || '').trim();
    const id = slugify(sec.id || heading || `section-${idx + 1}`, 48) || `section-${idx + 1}`;
    const html = cleanSectionHtml(sec.html);
    return { id, heading, html };
  });

  const faqs = (Array.isArray(draft.faqs) ? draft.faqs : []).map((faq) => ({
    question: String(faq.question || '').trim(),
    answer: stripHtmlToText(faq.answer),
  }));

  const keyTakeaways = (Array.isArray(draft.keyTakeaways) ? draft.keyTakeaways : [])
    .map((item) => stripHtmlToText(item))
    .filter(Boolean)
    .slice(0, 6);

  const plainBody = [
    draft.title,
    draft.quickAnswer,
    ...keyTakeaways,
    ...sections.map((s) => `${s.heading} ${stripHtmlToText(s.html)}`),
    ...faqs.map((f) => `${f.question} ${f.answer}`),
  ].join(' ');

  const wordCount = countWords(plainBody);
  const readingTimeMinutes = Math.max(4, Math.round(wordCount / 210));

  const excerpt =
    stripHtmlToText(draft.excerpt || '').slice(0, 230) ||
    stripHtmlToText(draft.metaDescription || '').slice(0, 200);

  const ctaHref = `/en${target.pillarPath}`;
  const cta = {
    heading:
      String(draft.cta?.heading || '').trim() ||
      `Calculate Your ${cluster.label.replace(/s$/, '')} Instantly`,
    body:
      String(draft.cta?.body || '').trim() ||
      'Enter your birth details in NUMELYRA’s free Pythagorean calculator for a step-by-step breakdown and personalized interpretation.',
    buttonText:
      String(draft.cta?.buttonText || '').trim() || 'Try the Free Numerology Calculator',
    href: ctaHref,
  };

  const renderedHtml = sections
    .map(
      (sec) =>
        `<section id="${escapeHtml(sec.id)}" class="blog-article-section"><h2>${escapeHtml(
          sec.heading
        )}</h2>${sec.html}</section>`
    )
    .join('\n');

  return {
    slug: finalSlug,
    keyword: String(keyword).trim(),
    locale: 'en',
    category: cluster.id,
    categoryLabel: cluster.label,
    entity: entity || finalSlug,
    pillarPath: target.pillarPath,
    secondaryPillarPath: target.secondaryPillarPath,
    calculatorWidget: target.widget,
    title: String(draft.title).trim(),
    metaDescription: String(draft.metaDescription).trim(),
    excerpt,
    quickAnswer: stripHtmlToText(draft.quickAnswer),
    keyTakeaways,
    sections,
    renderedHtml,
    faqs,
    cta,
    wordCount,
    readingTimeMinutes,
    publishedAt,
    updatedAt: publishedAt,
    source,
  };
}

/**
 * Extract lightweight index entry stored in data/blog-posts.json.
 */
export function toBlogIndexEntry(post) {
  return {
    slug: post.slug,
    keyword: post.keyword,
    locale: post.locale || 'en',
    category: post.category,
    categoryLabel: post.categoryLabel,
    entity: post.entity,
    pillarPath: post.pillarPath,
    secondaryPillarPath: post.secondaryPillarPath,
    calculatorWidget: post.calculatorWidget,
    title: post.title,
    metaDescription: post.metaDescription,
    excerpt: post.excerpt,
    readingTimeMinutes: post.readingTimeMinutes,
    wordCount: post.wordCount,
    publishedAt: post.publishedAt,
    updatedAt: post.updatedAt || post.publishedAt,
  };
}
