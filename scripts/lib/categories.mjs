/**
 * Topic Clusters, Pillar Calculator Routing, and Daily Rotation for numelyra.online
 */

export const TOPIC_CLUSTERS = {
  life_path: {
    id: 'life_path',
    label: 'Life Path Numbers',
    labelVi: 'Số Đường Đời',
    description:
      'Deep dives into Life Path Numbers 1–9 and Master Numbers 11, 22, 33 across career, purpose, money habits, and personal growth.',
    defaultPillarPath: '/life-path-number-calculator',
    secondaryPillarPath: '/indicators',
    defaultWidget: 'life-path',
  },
  compatibility: {
    id: 'compatibility',
    label: 'Numerology Compatibility',
    labelVi: 'Tương Hợp Tình Duyên',
    description:
      'Relationship dynamics, communication tips, marriage outlook, and emotional synastry between Life Path pairs.',
    defaultPillarPath: '/love-compatibility',
    secondaryPillarPath: '/life-path-number-calculator',
    defaultWidget: 'compatibility',
  },
  core_numbers: {
    id: 'core_numbers',
    label: 'Core Name & Birth Numbers',
    labelVi: 'Các Chỉ Số Cốt Lõi',
    description:
      'Expression (Destiny), Soul Urge (Heart’s Desire), Personality, Birthday, Karmic Debt, and Maturity numbers decoded.',
    defaultPillarPath: '/expression-number-calculator',
    secondaryPillarPath: '/indicators',
    defaultWidget: 'expression',
  },
  yearly_cycles: {
    id: 'yearly_cycles',
    label: 'Personal Year & Cycles',
    labelVi: 'Chu Kỳ Năm Cá Nhân',
    description:
      'Navigating the 9-year numerology cycle, Personal Year & Month forecasts, and Universal Year timing.',
    defaultPillarPath: '/personal-year-number-calculator',
    secondaryPillarPath: '/life-path-number-calculator',
    defaultWidget: 'personal-year',
  },
  angel_master: {
    id: 'angel_master',
    label: 'Master & Sacred Numbers',
    labelVi: 'Số Master & Tín Hiệu Số',
    description:
      'Master Numbers 11, 22, 33, repeating number sequences, and classical Pythagorean vs. Chaldean wisdom.',
    defaultPillarPath: '/indicators',
    secondaryPillarPath: '/life-path-number-calculator',
    defaultWidget: 'life-path',
  },
};

export const CLUSTER_ORDER = [
  'core_numbers',
  'compatibility',
  'life_path',
  'yearly_cycles',
  'angel_master',
];

export const VALID_PILLAR_PATHS = new Set([
  '/life-path-number-calculator',
  '/expression-number-calculator',
  '/soul-urge-number-calculator',
  '/personal-year-number-calculator',
  '/personality-number-calculator',
  '/birthday-number-calculator',
  '/maturity-number-calculator',
  '/love-compatibility',
  '/indicators',
  '/chat',
  '/assessment',
]);

/**
 * Resolve the exact calculator pillar path & widget type for any keyword + cluster.
 */
export function resolvePillarTarget(keyword, categoryId = 'core_numbers') {
  const q = String(keyword || '').toLowerCase();

  if (q.includes('soul urge') || q.includes('heart desire') || q.includes("heart's desire")) {
    return {
      pillarPath: '/soul-urge-number-calculator',
      secondaryPillarPath: '/expression-number-calculator',
      widget: 'soul-urge',
    };
  }
  if (q.includes('personality number')) {
    return {
      pillarPath: '/personality-number-calculator',
      secondaryPillarPath: '/soul-urge-number-calculator',
      widget: 'personality',
    };
  }
  if (q.includes('birthday number') || q.includes('born on the') || q.includes('karmic debt')) {
    return {
      pillarPath: '/birthday-number-calculator',
      secondaryPillarPath: '/life-path-number-calculator',
      widget: 'birthday',
    };
  }
  if (q.includes('maturity number') || q.includes('after age 35') || q.includes('midlife')) {
    return {
      pillarPath: '/maturity-number-calculator',
      secondaryPillarPath: '/life-path-number-calculator',
      widget: 'maturity',
    };
  }
  if (q.includes('expression number') || q.includes('destiny number')) {
    return {
      pillarPath: '/expression-number-calculator',
      secondaryPillarPath: '/life-path-number-calculator',
      widget: 'expression',
    };
  }
  if (
    q.includes('personal year') ||
    q.includes('personal month') ||
    q.includes('universal year') ||
    q.includes('9 year cycle') ||
    q.includes('9-year cycle')
  ) {
    return {
      pillarPath: '/personal-year-number-calculator',
      secondaryPillarPath: '/life-path-number-calculator',
      widget: 'personal-year',
    };
  }
  if (
    categoryId === 'compatibility' ||
    q.includes('compatibility') ||
    q.includes('marriage') ||
    q.includes('soulmate') ||
    q.includes('twin flame')
  ) {
    return {
      pillarPath: '/love-compatibility',
      secondaryPillarPath: '/life-path-number-calculator',
      widget: 'compatibility',
    };
  }

  const cluster = TOPIC_CLUSTERS[categoryId] || TOPIC_CLUSTERS.life_path;
  return {
    pillarPath: cluster.defaultPillarPath,
    secondaryPillarPath: cluster.secondaryPillarPath,
    widget: cluster.defaultWidget,
  };
}

/**
 * Classify an arbitrary GSC search query into one of the 5 topic clusters.
 */
export function classifyKeywordToCluster(keyword) {
  const q = String(keyword || '').toLowerCase();

  if (
    /\b(compatibility|compatible|marriage|soulmate|relationship|love match|and \d+\b|with life path)\b/.test(
      q
    )
  ) {
    return 'compatibility';
  }
  if (
    /\b(personal year|personal month|personal day|universal year|2026|2027|cycle)\b/.test(q)
  ) {
    return 'yearly_cycles';
  }
  if (
    /\b(expression|destiny|soul urge|heart's desire|personality number|birthday number|maturity number|karmic debt|middle name|full name)\b/.test(
      q
    )
  ) {
    return 'core_numbers';
  }
  if (
    /\b(master number|angel number|111|222|333|444|555|666|777|888|999|1111|chaldean|pythagorean|11|22|33)\b/.test(
      q
    ) &&
    !q.includes('life path')
  ) {
    return 'angel_master';
  }
  return 'life_path';
}

/**
 * Extract a normalized entity tag (e.g. "pair-3-7", "num-11", "angel-444")
 * so two consecutive articles do not hammer the exact same number/pair.
 */
export function extractEntityTag(keyword) {
  const q = String(keyword || '').toLowerCase();
  const pairMatch = q.match(/\b(\d{1,2})\s+(?:and|&|vs\.?|with)\s+(\d{1,2})\b/);
  if (pairMatch) {
    const sorted = [Number(pairMatch[1]), Number(pairMatch[2])].sort((a, b) => a - b);
    return `pair-${sorted[0]}-${sorted[1]}`;
  }
  const angelMatch = q.match(/\b(111|222|333|444|555|666|777|888|999|1010|1111|1212)\b/);
  if (angelMatch) {
    return `angel-${angelMatch[1]}`;
  }
  const numMatch = q.match(/\b(11|22|33|13|14|16|19|[1-9])\b/);
  if (numMatch) {
    return `num-${numMatch[1]}`;
  }
  if (q.includes('chaldean')) return 'chaldean-vs-pythagorean';
  if (q.includes('expression') && q.includes('life path')) return 'life-path-vs-expression';
  return q.split(/\s+/).slice(0, 3).join('-');
}

/**
 * Compute rotated cluster priority order for a given date + posts already published today.
 * Guarantees morning & evening runs pick different clusters.
 */
export function getDailyClusterOrder(dateKey, postsTodayCount = 0, excludedClusters = new Set()) {
  const daySeed = String(dateKey || '')
    .split('')
    .reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
  const offset = (daySeed + postsTodayCount) % CLUSTER_ORDER.length;
  const rotated = [];
  for (let i = 0; i < CLUSTER_ORDER.length; i += 1) {
    const clusterId = CLUSTER_ORDER[(offset + i) % CLUSTER_ORDER.length];
    if (!excludedClusters.has(clusterId)) {
      rotated.push(clusterId);
    }
  }
  return rotated;
}
