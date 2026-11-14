export type TarotLocale = 'vi' | 'en';
export type TarotSuit = 'wands' | 'cups' | 'swords' | 'pentacles';
export type TarotCardType = 'major' | 'minor';
export type TarotOrientation = 'upright' | 'reversed';
export type TarotPhase = 'idle' | 'drawing' | 'revealing' | 'ready' | 'error';

export interface LocalizedText {
  vi: string;
  en: string;
}

export interface TarotCard {
  id: string;
  name: LocalizedText;
  type: TarotCardType;
  suit?: TarotSuit;
  number: number;
  image: string;
  keywords: {
    upright: LocalizedText[];
    reversed: LocalizedText[];
  };
  meaning: {
    upright: LocalizedText;
    reversed: LocalizedText;
  };
}

export interface TarotSpreadPosition {
  id: string;
  name: LocalizedText;
  description: LocalizedText;
}

export interface TarotSpread {
  id: string;
  name: LocalizedText;
  description: LocalizedText;
  positions: TarotSpreadPosition[];
}

export interface DrawnTarotCard {
  card: TarotCard;
  isReversed: boolean;
  position: TarotSpreadPosition;
}

export interface StoredDrawnTarotCard {
  cardId: string;
  isReversed: boolean;
  positionId: string;
}

export interface TarotSession {
  id: string;
  title: string;
  /** The user's own free-form viewpoint, kept for their own reference only. */
  question: string;
  spreadId: string;
  spread: TarotSpread | null;
  drawnCards: DrawnTarotCard[];
  revealedCardKeys: string[];
  locale: TarotLocale;
  createdAt: string;
  updatedAt: string;
}

export function localize(text: LocalizedText, locale: TarotLocale): string {
  return text[locale];
}
