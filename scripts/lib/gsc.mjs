import { createSign } from 'node:crypto';

const GOOGLE_TOKEN_URL = 'https://oauth2.googleapis.com/token';
const GSC_SCOPE = 'https://www.googleapis.com/auth/webmasters.readonly';

function base64Url(input) {
  return Buffer.from(input).toString('base64url');
}

/**
 * Parse Service Account JSON from raw JSON string or base64-encoded JSON string.
 */
export function parseServiceAccountJson(rawInput) {
  const trimmed = String(rawInput || '').trim();
  if (!trimmed) return null;

  let jsonText = trimmed;
  if (!trimmed.startsWith('{')) {
    jsonText = Buffer.from(trimmed, 'base64').toString('utf8');
  }

  const parsed = JSON.parse(jsonText);
  if (!parsed.client_email || !parsed.private_key) {
    throw new Error('GSC_SERVICE_ACCOUNT_JSON is missing client_email or private_key.');
  }

  return {
    client_email: parsed.client_email,
    private_key: String(parsed.private_key).replace(/\\n/g, '\n'),
  };
}

/**
 * Obtain OAuth2 access token using pure Node.js RS256 JWT signing (0 external deps).
 */
export async function getGscAccessToken(serviceAccount) {
  const now = Math.floor(Date.now() / 1000);
  const header = base64Url(JSON.stringify({ alg: 'RS256', typ: 'JWT' }));
  const payload = base64Url(
    JSON.stringify({
      iss: serviceAccount.client_email,
      scope: GSC_SCOPE,
      aud: GOOGLE_TOKEN_URL,
      iat: now,
      exp: now + 3600,
    })
  );

  const unsigned = `${header}.${payload}`;
  const signer = createSign('RSA-SHA256');
  signer.update(unsigned);
  const signature = signer.sign(serviceAccount.private_key, 'base64url');
  const assertion = `${unsigned}.${signature}`;

  const response = await fetch(GOOGLE_TOKEN_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer',
      assertion,
    }),
    signal: AbortSignal.timeout(15_000),
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok || !data.access_token) {
    throw new Error(
      `GSC OAuth token exchange failed (${response.status}): ${
        data.error_description || data.error || 'Unknown error'
      }`
    );
  }

  return data.access_token;
}

function isoDateDaysAgo(daysAgo) {
  const d = new Date(Date.now() - daysAgo * 24 * 60 * 60 * 1000);
  return d.toISOString().slice(0, 10);
}

/**
 * Query Google Search Console Search Analytics for the last 28 days (accounting for 2-day GSC data lag).
 */
export async function fetchGscQueryRows({
  siteUrl,
  rawServiceAccount,
  days = 28,
  lagDays = 2,
  rowLimit = 250,
}) {
  const account = parseServiceAccountJson(rawServiceAccount);
  if (!account) {
    throw new Error('GSC_SERVICE_ACCOUNT_JSON is empty.');
  }

  const token = await getGscAccessToken(account);
  const startDate = isoDateDaysAgo(days + lagDays - 1);
  const endDate = isoDateDaysAgo(lagDays);

  const endpoint = `https://www.googleapis.com/webmasters/v3/sites/${encodeURIComponent(
    siteUrl
  )}/searchAnalytics/query`;

  const response = await fetch(endpoint, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      startDate,
      endDate,
      dimensions: ['query'],
      dimensionFilterGroups: [{ filters: [{
        dimension: 'page', operator: 'includingRegex', expression: '/en(/|$)',
      }] }],
      rowLimit,
      dataState: 'final',
    }),
    signal: AbortSignal.timeout(20_000),
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const errMsg = data?.error?.message || `HTTP ${response.status}`;
    throw new Error(`GSC searchAnalytics query failed for ${siteUrl}: ${errMsg}`);
  }

  const rows = Array.isArray(data.rows) ? data.rows : [];
  return {
    startDate,
    endDate,
    rows: rows.map((row) => ({
      query: String(row.keys?.[0] || '').trim(),
      clicks: Number(row.clicks || 0),
      impressions: Number(row.impressions || 0),
      ctr: Number(row.ctr || 0),
      position: Number(row.position || 0),
    })),
  };
}
