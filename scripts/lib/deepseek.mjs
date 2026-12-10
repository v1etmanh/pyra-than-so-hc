/**
 * DeepSeek Strict JSON Generator + 1-Pass Self-Heal Fixer (Pure Node 22 fetch, 0 deps)
 */

const DEFAULT_BASE_URL = 'https://api.deepseek.com';
const DEFAULT_MODEL = 'deepseek-chat';

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function extractJsonObject(rawText) {
  const text = String(rawText || '').trim();
  const stripped = text
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();
  try {
    return JSON.parse(stripped);
  } catch {
    const firstBrace = stripped.indexOf('{');
    const lastBrace = stripped.lastIndexOf('}');
    if (firstBrace >= 0 && lastBrace > firstBrace) {
      return JSON.parse(stripped.slice(firstBrace, lastBrace + 1));
    }
    throw new Error('Model response did not contain a valid JSON object.');
  }
}

async function callDeepSeekJson({ systemPrompt, userPrompt, temperature = 0.55 }) {
  const apiKey = (process.env.DEEPSEEK_API_KEY || '').trim();
  if (!apiKey) {
    throw new Error('DEEPSEEK_API_KEY is not configured.');
  }

  const baseUrl = (process.env.DEEPSEEK_API_BASE_URL || DEFAULT_BASE_URL).replace(/\/$/, '');
  const model = (process.env.SEO_DEEPSEEK_MODEL || DEFAULT_MODEL).trim();
  const endpoint = `${baseUrl}/chat/completions`;

  let lastErr = null;
  for (let attempt = 1; attempt <= 3; attempt += 1) {
    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model,
          temperature,
          max_tokens: 4600,
          response_format: { type: 'json_object' },
          messages: [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: userPrompt },
          ],
        }),
        signal: AbortSignal.timeout(95_000),
      });

      if (response.status === 429 || response.status >= 500) {
        const errBody = await response.text().catch(() => '');
        throw new Error(`DeepSeek HTTP ${response.status}: ${errBody.slice(0, 200)}`);
      }

      if (!response.ok) {
        const errBody = await response.text().catch(() => '');
        const fatal = new Error(`DeepSeek fatal HTTP ${response.status}: ${errBody.slice(0, 260)}`);
        fatal.noRetry = true;
        throw fatal;
      }

      const payload = await response.json();
      const content = payload?.choices?.[0]?.message?.content;
      if (!content) {
        throw new Error('DeepSeek returned an empty message content.');
      }
      const parsed = extractJsonObject(content);
      return {
        article: parsed,
        usage: payload?.usage || null,
        model: payload?.model || model,
      };
    } catch (err) {
      lastErr = err;
      if (err.noRetry || attempt === 3) break;
      const backoffMs = 2000 * Math.pow(2, attempt - 1);
      console.warn(`[deepseek] Attempt ${attempt} failed (${err.message}). Retrying in ${backoffMs}ms...`);
      await sleep(backoffMs);
    }
  }

  throw lastErr || new Error('DeepSeek request failed.');
}

const SYSTEM_PROMPT = `You are the Senior Pythagorean Numerology Editor at NUMELYRA (numelyra.online).
You write deeply practical, clear, empathetic, high-authority English guides grounded in classical Pythagorean numerology and modern self-reflection.

Return STRICTLY a single valid JSON object matching this exact schema (no markdown fences, no commentary outside JSON):
{
  "title": "Compelling SEO H1 title (42–78 characters, naturally includes primary topic)",
  "slug": "clean-ascii-kebab-case-slug",
  "metaDescription": "Actionable meta description (120–165 characters) inviting readers to explore & calculate",
  "excerpt": "2-sentence editorial summary for cards (140–220 characters)",
  "quickAnswer": "Direct, high-clarity 45–85 word answer optimized for Google Featured Snippets & AI Overviews",
  "keyTakeaways": [
    "3 to 5 concise, specific bullet takeaways (plain text strings)"
  ],
  "sections": [
    {
      "id": "kebab-section-id",
      "heading": "Descriptive H2 Heading Matching Real Search Intent",
      "html": "Rich semantic HTML body using ONLY <p>, <h3>, <ul>, <ol>, <li>, <strong>, <em>, <blockquote>, <table>, <thead>, <tbody>, <tr>, <th>, <td>, and <a href=\"/en/...\"> internal links."
    }
  ],
  "faqs": [
    {
      "question": "Specific user question ending with a question mark?",
      "answer": "Clear, complete plain-text answer (2–4 sentences, 120–360 characters)."
    }
  ],
  "cta": {
    "heading": "Short invitation heading tied to the topic",
    "body": "1–2 sentences explaining what the reader will uncover with the calculator",
    "buttonText": "Action button label (e.g., Calculate My Expression Number)"
  }
}

MANDATORY QUALITY RULES:
1. Write 5 to 6 distinct H2 sections totaling 950 to 1,450 words across the article.
2. Include at least ONE worked calculation example or comparison <table> inside the sections HTML so the guide delivers concrete utility, not vague fluff.
3. Include 2 to 4 natural internal <a href="/en/..."> links across the section HTML pointing ONLY to the verified NUMELYRA URLs provided (never link to external domains).
4. Provide 4 distinct FAQs addressing real People Also Ask / long-tail questions without repeating section text verbatim.
5. Never use generic AI filler ("In today's fast-paced world", "delve into", "tapestry", "unlock the secrets of the universe") or superstitious/medical/financial guarantees.`;

export async function generateArticleWithDeepSeek({ keyword, category, pillarPath, secondaryPillarPath, serp, groundingBlock }) {
  const serpSummary = [
    serp.topOrganic?.length
      ? `TOP RANKING SERP COMPETITORS (cover gaps & surpass their clarity):\n${serp.topOrganic
          .map((o) => `  ${o.rank}. ${o.title} — ${o.snippet}`)
          .join('\n')}`
      : 'TOP RANKING SERP COMPETITORS: (Not fetched — focus on comprehensive search intent coverage)',
    serp.peopleAlsoAsk?.length
      ? `PEOPLE ALSO ASK QUESTIONS TO ADDRESS:\n${serp.peopleAlsoAsk.map((q) => `  - ${q}`).join('\n')}`
      : '',
    serp.relatedSearches?.length
      ? `RELATED SEARCHES & SUBTOPICS:\n${serp.relatedSearches.map((q) => `  - ${q}`).join('\n')}`
      : '',
  ]
    .filter(Boolean)
    .join('\n\n');

  const userPrompt = `TARGET PRIMARY KEYWORD: "${keyword}"
TOPIC CLUSTER: "${category}"
PRIMARY CALCULATOR PILLAR: "/en${pillarPath}"
SECONDARY CALCULATOR PILLAR: "/en${secondaryPillarPath}"

${serpSummary}

${groundingBlock}

Write the complete JSON article now, ensuring accurate Pythagorean math, practical real-life examples (love, career, communication, personal growth), and clean semantic HTML in each section.`;

  return callDeepSeekJson({
    systemPrompt: SYSTEM_PROMPT,
    userPrompt,
    temperature: 0.55,
  });
}

export async function fixArticleWithDeepSeek({ draft, errors, keyword, groundingBlock }) {
  const userPrompt = `Your previous JSON draft for keyword "${keyword}" failed our automated SEO & editorial validator with these exact issues:

${errors.map((e, idx) => `${idx + 1}. ${e}`).join('\n')}

${groundingBlock}

PREVIOUS DRAFT JSON:
${JSON.stringify(draft, null, 2)}

Fix EVERY listed validation error while preserving the strong parts of the article. Return the complete corrected JSON object matching the exact schema.`;

  return callDeepSeekJson({
    systemPrompt: SYSTEM_PROMPT,
    userPrompt,
    temperature: 0.35,
  });
}
