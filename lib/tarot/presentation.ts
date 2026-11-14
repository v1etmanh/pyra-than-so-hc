import type { DrawnTarotCard } from './types.ts';

export interface TarotRevealProgress {
  revealed: number;
  total: number;
  remaining: number;
  complete: boolean;
}

export function getTarotCardRevealKey(drawn: DrawnTarotCard): string {
  return `${drawn.position.id}:${drawn.card.id}`;
}

export function normalizeTarotRevealKeys(
  cards: DrawnTarotCard[],
  storedKeys: unknown,
  revealLegacyCards = false
): string[] {
  const validKeys = new Set(cards.map(getTarotCardRevealKey));
  if (!Array.isArray(storedKeys)) return revealLegacyCards ? Array.from(validKeys) : [];
  return Array.from(new Set(
    storedKeys.filter((key): key is string => typeof key === 'string' && validKeys.has(key))
  ));
}

export function getTarotRevealProgress(
  cards: DrawnTarotCard[],
  revealedCardKeys: string[] | undefined
): TarotRevealProgress {
  const revealedKeys = new Set(revealedCardKeys ?? []);
  const revealed = cards.reduce(
    (count, card) => count + (revealedKeys.has(getTarotCardRevealKey(card)) ? 1 : 0),
    0
  );
  const total = cards.length;

  return {
    revealed,
    total,
    remaining: Math.max(0, total - revealed),
    complete: total > 0 && revealed === total
  };
}
