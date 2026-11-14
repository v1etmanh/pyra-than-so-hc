import type { NumerologyKnowledgeRecord } from '@/lib/supabaseClient';

type IndicatorLanguage = 'Vietnamese' | 'English';

export interface IndicatorFallbackInput {
  fullName?: string;
  indicatorName: string;
  indicatorValue: string | number;
  language?: IndicatorLanguage;
  knowledgeRecord: Pick<NumerologyKnowledgeRecord, 'content'> | null;
}

/**
 * Builds the reference reading for an indicator straight from the knowledge
 * article (Supabase `numerology_knowledge`, falling back to `knowledge/*.md`).
 * This is the only source of indicator content; no AI model is involved.
 */
export function buildIndicatorKnowledgeFallback({
  fullName,
  indicatorName,
  indicatorValue,
  language = 'Vietnamese',
  knowledgeRecord
}: IndicatorFallbackInput): string | null {
  const content = knowledgeRecord?.content;
  if (!content?.trim()) return null;

  const name = fullName?.trim() || (language === 'English' ? 'you' : 'bạn');
  const intro = language === 'English'
    ? `**${name}**, here is the reference interpretation for **${indicatorName} ${indicatorValue}**, taken from NUMELYRA's knowledge library.`
    : `**${name}**, dưới đây là lời giải tham khảo cho **${indicatorName} ${indicatorValue}**, được lấy từ kho kiến thức của NUMELYRA.`;

  return `${intro}\n\n${content}`;
}
