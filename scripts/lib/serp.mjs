/**
 * SERP Insights Fetcher:
 * - Primary: Serper.dev Google Search API (gl: 'us', hl: 'en') — Top 5 organic, PAA, Related Searches
 * - Automatic 0-cost fallback: Google Autocomplete Suggest API (US English)
 */

async function fetchSerperInsights(keyword, apiKey) {
  const response = await fetch('https://google.serper.dev/search', {
    method: 'POST',
    headers: {
      'X-API-KEY': apiKey,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      q: keyword,
      gl: 'us',
      hl: 'en',
      num: 6,
    }),
    signal: AbortSignal.timeout(15_000),
  });

  if (!response.ok) {
    const text = await response.text().catch(() => '');
    throw new Error(`Serper HTTP ${response.status}: ${text.slice(0, 180)}`);
  }

  const data = await response.json();
  const topOrganic = (Array.isArray(data.organic) ? data.organic : [])
    .slice(0, 5)
    .map((item, index) => ({
      rank: index + 1,
      title: String(item.title || '').trim(),
      snippet: String(item.snippet || '').trim(),
      link: String(item.link || '').trim(),
    }))
    .filter((item) => item.title);

  const peopleAlsoAsk = (Array.isArray(data.peopleAlsoAsk) ? data.peopleAlsoAsk : [])
    .slice(0, 6)
    .map((item) => String(item.question || '').trim())
    .filter(Boolean);

  const relatedSearches = (Array.isArray(data.relatedSearches) ? data.relatedSearches : [])
    .slice(0, 8)
    .map((item) => String(item.query || '').trim())
    .filter(Boolean);

  return {
    provider: 'serper',
    keyword,
    topOrganic,
    peopleAlsoAsk,
    relatedSearches,
  };
}

async function queryGoogleSuggest(query) {
  const url = `https://suggestqueries.google.com/complete/search?client=firefox&hl=en&gl=us&q=${encodeURIComponent(
    query
  )}`;
  const response = await fetch(url, {
    headers: {
      'User-Agent': 'Mozilla/5.0 (compatible; NumelyraSEOBot/1.0)',
    },
    signal: AbortSignal.timeout(10_000),
  });
  if (!response.ok) return [];
  const payload = await response.json().catch(() => []);
  return Array.isArray(payload?.[1])
    ? payload[1].map((item) => String(item || '').trim()).filter(Boolean)
    : [];
}

async function fetchGoogleSuggestFallback(keyword) {
  const [baseSuggestions, howSuggestions, whatSuggestions] = await Promise.all([
    queryGoogleSuggest(keyword).catch(() => []),
    queryGoogleSuggest(`how ${keyword}`).catch(() => []),
    queryGoogleSuggest(`what does ${keyword}`).catch(() => []),
  ]);

  const dedupedRelated = [...new Set(baseSuggestions)]
    .filter((q) => q.toLowerCase() !== keyword.toLowerCase())
    .slice(0, 8);

  const questionCandidates = [...new Set([...howSuggestions, ...whatSuggestions])]
    .filter((q) => q.toLowerCase() !== keyword.toLowerCase())
    .slice(0, 6)
    .map((q) => (q.endsWith('?') ? q : `${q}?`));

  return {
    provider: 'google-suggest-fallback',
    keyword,
    topOrganic: [],
    peopleAlsoAsk: questionCandidates,
    relatedSearches: dedupedRelated,
  };
}

export async function gatherSerpInsights(keyword) {
  const serperKey = (process.env.SERPER_API_KEY || '').trim();
  if (serperKey) {
    try {
      return await fetchSerperInsights(keyword, serperKey);
    } catch (err) {
      console.warn(
        `[serp] Serper unavailable (${err.message}). Falling back to free Google Suggest.`
      );
    }
  }
  return fetchGoogleSuggestFallback(keyword);
}
