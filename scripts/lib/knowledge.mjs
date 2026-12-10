/**
 * Grounding Knowledge Base for numelyra.online
 * Injects verified Pythagorean formulas, exact Y-vowel rules, Universal Year math,
 * and real internal tool URLs so AI articles reflect Numelyra's actual engine.
 */

export const NUMELYRA_INTERNAL_TOOLS = [
  {
    name: 'Life Path Number Calculator',
    url: '/en/life-path-number-calculator',
    whenToLink: 'Calculating Life Path (1–9, 11, 22, 33) from full birth date',
  },
  {
    name: 'Expression (Destiny) Number Calculator',
    url: '/en/expression-number-calculator',
    whenToLink: 'Calculating Expression/Destiny Number from all letters in full birth name',
  },
  {
    name: 'Soul Urge (Heart’s Desire) Calculator',
    url: '/en/soul-urge-number-calculator',
    whenToLink: 'Calculating Soul Urge from vowels in full birth name',
  },
  {
    name: 'Personality Number Calculator',
    url: '/en/personality-number-calculator',
    whenToLink: 'Calculating outer Personality Number from consonants in birth name',
  },
  {
    name: 'Personal Year Number Calculator',
    url: '/en/personal-year-number-calculator',
    whenToLink: 'Calculating current Personal Year in the 9-year cycle',
  },
  {
    name: 'Birthday Number Calculator',
    url: '/en/birthday-number-calculator',
    whenToLink: 'Decoding innate gift or Karmic Debt from exact day of birth (1–31)',
  },
  {
    name: 'Maturity Number Calculator',
    url: '/en/maturity-number-calculator',
    whenToLink: 'Combining Life Path + Expression for second-half-of-life purpose (age 35+)',
  },
  {
    name: 'Love & Synastry Compatibility Tool',
    url: '/en/love-compatibility',
    whenToLink: 'Analyzing romantic harmony, couple communication, and relationship cycles',
  },
  {
    name: 'Full 24-Indicator Master Numerology Chart',
    url: '/en/indicators',
    whenToLink: 'Mapping all 24 Pythagorean indicators, Pinnacles, Challenges, Bridges, and 3x3 Birth Chart',
  },
];

export const PYTHAGOREAN_GROUNDING_FACTS = `
VERIFIED NUMELYRA PYTHAGOREAN ENGINE FACTS (USE THESE EXACT FORMULAS — NEVER CONTRADICT THEM):
1. Pythagorean Letter-to-Number Chart (1 to 9):
   - 1 = A, J, S
   - 2 = B, K, T
   - 3 = C, L, U
   - 4 = D, M, V
   - 5 = E, N, W
   - 6 = F, O, X
   - 7 = G, P, Y
   - 8 = H, Q, Z
   - 9 = I, R

2. Numelyra's Vowel vs. Consonant Rule for Letter 'Y':
   - Standard vowels are A, E, I, O, U.
   - Letter Y is counted as a VOWEL when that specific word contains NO other standard vowel (e.g., "Lynn", "Sky", "Fly").
   - If the word already contains at least one standard vowel (A, E, I, O, U), Y acts as a CONSONANT (e.g., "Maya", "Taylor").

3. Core Number Calculation Formulas:
   - Life Path Number: Reduce Birth Month, Birth Day, and Birth Year separately to single digits, sum the three components, then reduce while preserving Master Numbers 11, 22, and 33 (note: 10 reduces to 1 + 0 = 1).
   - Expression (Destiny) Number: Sum the Pythagorean values of ALL letters in the full birth certificate name (first, middle, and last name), reducing each name part or total while preserving Master Numbers 11, 22, 33.
   - Soul Urge (Heart's Desire) Number: Sum ONLY the vowels of the full birth name; preserve 11, 22, 33.
   - Personality Number: Sum ONLY the consonants of the full birth name; preserve 11, 22, 33.
   - Maturity Number: Add Life Path Number + Expression Number and reduce (preserving 11, 22, 33); activates most strongly around ages 35–45.
   - Personal Year Number: Reduce (Birth Month + Birth Day + Target Calendar Year) strictly to a single digit 1–9.
     * Universal Year 2026 = 2 + 0 + 2 + 6 = 10 -> 1 (Universal Year 1: new 9-year cycle beginnings).
     * Universal Year 2027 = 2 + 0 + 2 + 7 = 11 / 2 (Universal Year 2 / 11 Master vibration: intuition, partnerships, diplomacy).
   - Four Karmic Debt Numbers: 13/4 (discipline & focus), 14/5 (grounded freedom & moderation), 16/7 (ego humility & inner truth), 19/1 (self-reliance balanced with mutual support).

4. Editorial Tone & E-E-A-T Standards for numelyra.online:
   - Warm, insightful, psychologically grounded, modern self-reflection tone.
   - Frame numerology as a symbolic mirror for self-awareness, communication, and intentional decision-making — NEVER fatalistic fortune-telling.
   - STRICTLY FORBIDDEN claims: never promise guaranteed wealth, lottery wins, medical/mental health cures (depression, anxiety, illness), curse removal, or 100% predestined marriage outcomes.
`.trim();

export function buildGroundingPromptBlock({ category, pillarPath, secondaryPillarPath, existingPosts = [] }) {
  const recentLinks = existingPosts
    .slice(0, 8)
    .map((post) => `- "${post.title}" -> /en/blog/${post.slug}`)
    .join('\n');

  const toolLines = NUMELYRA_INTERNAL_TOOLS.map(
    (t) => `- ${t.name}: ${t.url} (${t.whenToLink})`
  ).join('\n');

  return `
${PYTHAGOREAN_GROUNDING_FACTS}

PRIMARY PILLAR CALCULATOR FOR THIS ARTICLE (MUST BE LINKED NATURALLY IN BODY HTML):
- Primary URL: /en${pillarPath}
- Secondary URL: /en${secondaryPillarPath}
- Topic Cluster: ${category}

VERIFIED INTERNAL TOOL URLS ON NUMELYRA.ONLINE (ONLY USE THESE EXACT URLS — DO NOT INVENT OTHER TOOL URLS):
${toolLines}
${recentLinks ? `\nRECENT PUBLISHED BLOG GUIDES YOU MAY ALSO CROSS-LINK IF RELEVANT:\n${recentLinks}` : ''}
`.trim();
}
