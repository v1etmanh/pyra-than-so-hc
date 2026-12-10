import { safeArticleHtml } from '../../lib/blog/article-html.mjs';
import { VALID_PILLAR_PATHS } from './categories.mjs';

const BANNED_PATTERNS = [
  { pattern: /\bguaranteed\s+wealth\b/i, label: 'guaranteed wealth' },
  { pattern: /\bwin\s+the\s+lottery\b/i, label: 'win the lottery' },
  { pattern: /\blottery\s+numbers?\b/i, label: 'lottery numbers' },
  { pattern: /\bcures?\s+(depression|anxiety|cancer|illness|disease)\b/i, label: 'medical cure claim' },
  { pattern: /\breplaces?\s+(medical|therapy|psychiatric|financial|legal)\s+advice\b/i, label: 'replaces professional advice' },
  { pattern: /\b100%\s+guaranteed\b/i, label: '100% guaranteed outcome' },
  { pattern: /\bremove\s+a?\s*curse\b/i, label: 'curse removal superstition' },
  { pattern: /\bblack\s+magic\b/i, label: 'black magic' },
  { pattern: /\bpredict(?:s|ing)?\s+(?:your\s+)?death\b/i, label: 'death prediction' },
  { pattern: /\bas\s+an\s+ai\s+language\s+model\b/i, label: 'AI self-reference' },
];

const DISALLOWED_HTML_PATTERNS = [
  { pattern: /<\s*script\b/i, label: '<script> tag' },
  { pattern: /<\s*iframe\b/i, label: '<iframe> tag' },
  { pattern: /<\s*style\b/i, label: '<style> tag' },
  { pattern: /\bon[a-z]+\s*=/i, label: 'inline JS event handler' },
  { pattern: /javascript:/i, label: 'javascript: URI' },
];

export function stripHtmlToText(html) {
  return String(html || '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/\s+/g, ' ')
    .trim();
}

export function countWords(text) {
  const cleaned = String(text || '').trim();
  if (!cleaned) return 0;
  return cleaned.split(/\s+/).filter(Boolean).length;
}

/**
 * Validate internal & external hrefs inside generated section HTML.
 */
function validateHtmlLinks(html, validBlogSlugs = new Set()) {
  const issues = [];
  const hrefRegex = /<a\b[^>]*?\bhref\s*=\s*["']([^"']+)["'][^>]*>/gi;
  let match;
  let internalCount = 0;

  while ((match = hrefRegex.exec(html)) !== null) {
    const href = match[1].trim();
    if (/^https?:\/\//i.test(href) && !href.startsWith('https://numelyra.online')) {
      issues.push(`External link "${href}" is not allowed in article body HTML.`);
      continue;
    }

    const pathOnly = href
      .replace(/^https:\/\/numelyra\.online/i, '')
      .split('?')[0]
      .split('#')[0];

    if (!pathOnly.startsWith('/en/')) {
      issues.push(
        `Internal link "${href}" must use the canonical English prefix "/en/..." (e.g. "/en/life-path-number-calculator").`
      );
      continue;
    }

    const strippedLocale = pathOnly.replace(/^\/en/, '');
    if (strippedLocale.startsWith('/blog/')) {
      const targetSlug = strippedLocale.replace(/^\/blog\//, '').replace(/\/$/, '');
      if (targetSlug && !validBlogSlugs.has(targetSlug)) {
        issues.push(`Internal blog link "${href}" points to non-existent blog slug "${targetSlug}".`);
      } else {
        internalCount += 1;
      }
    } else if (strippedLocale === '/blog' || VALID_PILLAR_PATHS.has(strippedLocale)) {
      internalCount += 1;
    } else {
      issues.push(`Internal tool link "${href}" is not a valid NUMELYRA route.`);
    }
  }

  return { issues, internalCount };
}

/**
 * Validate a candidate blog post object before allowing publication.
 */
export function validateArticleDraft(draft, { existingSlugs = new Set(), allowOverwrite = false } = {}) {
  const errors = [];

  if (!draft || typeof draft !== 'object') {
    return { valid: false, errors: ['Draft is not a JSON object.'], wordCount: 0 };
  }

  const title = String(draft.title || '').trim();
  if (title.length < 25 || title.length > 92) {
    errors.push(`"title" length must be 25–92 characters (got ${title.length}).`);
  }

  const slug = String(draft.slug || '').trim();
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) || slug.length < 10 || slug.length > 85) {
    errors.push(`"slug" must be valid ASCII kebab-case between 10 and 85 chars (got "${slug}").`);
  } else if (!allowOverwrite && existingSlugs.has(slug)) {
    errors.push(`"slug" "${slug}" already exists in published blog posts.`);
  }

  const metaDescription = String(draft.metaDescription || '').trim();
  if (metaDescription.length < 80 || metaDescription.length > 220) {
    errors.push(
      `"metaDescription" length must be 80–220 characters (got ${metaDescription.length}).`
    );
  }

  const quickAnswer = String(draft.quickAnswer || '').trim();
  const quickAnswerWords = countWords(quickAnswer);
  if (quickAnswer.length < 130 || quickAnswer.length > 620 || quickAnswerWords < 25) {
    errors.push(
      `"quickAnswer" must be 130–620 characters and at least 25 words for Featured Snippets (got ${quickAnswer.length} chars, ${quickAnswerWords} words).`
    );
  }

  const sections = Array.isArray(draft.sections) ? draft.sections : [];
  if (sections.length < 4) {
    errors.push(`Article must contain at least 4 H2 sections (got ${sections.length}).`);
  }

  let totalInternalLinks = 0;
  const textChunks = [title, metaDescription, quickAnswer, draft.excerpt,
    draft.cta?.heading, draft.cta?.body, draft.cta?.buttonText,
    ...(Array.isArray(draft.keyTakeaways) ? draft.keyTakeaways : [])];

  sections.forEach((sec, idx) => {
    const heading = String(sec?.heading || '').trim();
    const html = String(sec?.html || '').trim();
    if (heading.length < 8) {
      errors.push(`Section #${idx + 1} has an invalid or too-short heading.`);
    }
    if (html.length < 140) {
      errors.push(`Section #${idx + 1} ("${heading}") HTML body is too short (${html.length} chars).`);
    }
    for (const rule of DISALLOWED_HTML_PATTERNS) {
      if (rule.pattern.test(html)) {
        errors.push(`Section #${idx + 1} contains disallowed HTML: ${rule.label}.`);
      }
    }
    if (safeArticleHtml(html) !== html) {
      errors.push(`Section #${idx + 1} must use only the allowed HTML tags and canonical links.`);
    }
    const { issues, internalCount } = validateHtmlLinks(html, existingSlugs);
    totalInternalLinks += internalCount;
    errors.push(...issues);
    textChunks.push(heading, stripHtmlToText(html));
  });

  if (totalInternalLinks < 1) {
    errors.push(
      'Article sections must include at least 1 valid internal <a href="/en/..."> link to a NUMELYRA calculator.'
    );
  }

  const faqs = Array.isArray(draft.faqs) ? draft.faqs : [];
  if (faqs.length < 3) {
    errors.push(`Article must include at least 3 FAQs (got ${faqs.length}).`);
  }
  faqs.forEach((faq, idx) => {
    const q = String(faq?.question || '').trim();
    const a = stripHtmlToText(faq?.answer || '');
    if (q.length < 12 || !q.endsWith('?')) {
      errors.push(`FAQ #${idx + 1} question must be >=12 chars and end with "?" (got "${q}").`);
    }
    if (a.length < 60) {
      errors.push(`FAQ #${idx + 1} answer must be >=60 chars (got ${a.length}).`);
    }
    textChunks.push(q, a);
  });

  const fullPlainText = textChunks.join(' ');
  const totalWords = countWords(fullPlainText);
  if (totalWords < 720) {
    errors.push(`Total article word count must be at least 720 words (got ${totalWords} words).`);
  }
  if (totalWords > 3200) {
    errors.push(`Total article word count is too long (${totalWords} words; max 3200).`);
  }

  for (const banned of BANNED_PATTERNS) {
    if (banned.pattern.test(fullPlainText)) {
      errors.push(`Article contains prohibited claim/phrase: "${banned.label}".`);
    }
  }

  return {
    valid: errors.length === 0,
    errors,
    wordCount: totalWords,
  };
}
