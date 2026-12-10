import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const PROJECT_ROOT = path.resolve(__dirname, '..', '..');
export const DATA_DIR = path.join(PROJECT_ROOT, 'data');
export const BLOG_DIR = path.join(DATA_DIR, 'blog');
export const BLOG_INDEX_PATH = path.join(DATA_DIR, 'blog-posts.json');
export const SEO_QUEUE_PATH = path.join(DATA_DIR, 'seo-queue.json');

/**
 * Load .env and .env.local without overriding existing process.env variables.
 */
export function loadLocalEnv() {
  const candidates = ['.env.local', '.env'];
  for (const filename of candidates) {
    const fullPath = path.join(PROJECT_ROOT, filename);
    if (!fs.existsSync(fullPath)) continue;
    const raw = fs.readFileSync(fullPath, 'utf8');
    for (const line of raw.split(/\r?\n/)) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith('#')) continue;
      const eqIdx = trimmed.indexOf('=');
      if (eqIdx <= 0) continue;
      const key = trimmed.slice(0, eqIdx).trim();
      let value = trimmed.slice(eqIdx + 1).trim();
      if (
        (value.startsWith('"') && value.endsWith('"')) ||
        (value.startsWith("'") && value.endsWith("'"))
      ) {
        value = value.slice(1, -1);
      }
      if (process.env[key] === undefined) {
        process.env[key] = value;
      }
    }
  }
}

loadLocalEnv();

export const SITE_URL = (
  process.env.SEO_SITE_URL ||
  process.env.NEXT_PUBLIC_SITE_URL ||
  'https://numelyra.online'
).replace(/\/$/, '');

export const GSC_SITE_URL = (
  process.env.GSC_SITE_URL || 'sc-domain:numelyra.online'
).trim();

export const BLOG_LOCALE = 'en';
export const BLOG_URL_PREFIX = '/en/blog';

export function getMaxPostsPerDay() {
  const parsed = Number.parseInt(process.env.SEO_MAX_POSTS_PER_DAY || '2', 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : 2;
}

/**
 * Convert an English phrase to a clean ASCII kebab-case slug.
 */
export function slugify(input, maxLen = 78) {
  const base = String(input || '')
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/['’]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .replace(/-{2,}/g, '-');

  if (base.length <= maxLen) return base;
  const cut = base.slice(0, maxLen);
  const lastDash = cut.lastIndexOf('-');
  return (lastDash > 24 ? cut.slice(0, lastDash) : cut).replace(/-+$/g, '');
}

/**
 * Format YYYY-MM-DD in a target IANA timezone (defaults to America/New_York for US market).
 */
export function formatDateKey(date = new Date(), timeZone = 'America/New_York') {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(date);
  const map = Object.fromEntries(parts.map((p) => [p.type, p.value]));
  return `${map.year}-${map.month}-${map.day}`;
}

export function ensureDir(dirPath) {
  if (!fs.existsSync(dirPath)) {
    fs.mkdirSync(dirPath, { recursive: true });
  }
}

export function readJson(filePath, fallback) {
  if (!fs.existsSync(filePath)) return fallback;
  try {
    const raw = fs.readFileSync(filePath, 'utf8');
    return JSON.parse(raw);
  } catch (err) {
    throw new Error(`Failed to parse JSON at ${filePath}: ${err.message}`);
  }
}

export function writeJson(filePath, data) {
  ensureDir(path.dirname(filePath));
  fs.writeFileSync(filePath, `${JSON.stringify(data, null, 2)}\n`, 'utf8');
}

export function parseCliArgs(argv = process.argv.slice(2)) {
  const flags = {};
  for (const arg of argv) {
    if (!arg.startsWith('--')) continue;
    const eq = arg.indexOf('=');
    if (eq === -1) {
      flags[arg.slice(2)] = true;
    } else {
      flags[arg.slice(2, eq)] = arg.slice(eq + 1);
    }
  }
  return flags;
}
