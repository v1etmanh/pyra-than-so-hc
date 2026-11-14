import { NextRequest } from 'next/server';
import { getKnowledgeByIndicator } from '@/lib/supabaseClient';
import { readJsonBody, requestLimitResponse } from '@/lib/security/request';
import { buildIndicatorKnowledgeFallback } from './fallback';
import { lazyIndicatorRequestSchema, type LazyIndicatorRequest } from '@/lib/security/schemas';

export const maxDuration = 30;
export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

export async function POST(req: NextRequest) {
  try {
    const body = lazyIndicatorRequestSchema.parse(await readJsonBody<LazyIndicatorRequest>(req, 128 * 1024));
    const { fullName, indicatorKey, indicatorName, indicatorValue, language = 'Vietnamese' } = body;

    if (!indicatorKey || indicatorValue === undefined) {
      return new Response(
        JSON.stringify({ error: 'Missing indicatorKey or indicatorValue' }),
        { status: 400 }
      );
    }

    // Direct Knowledge Retrieval from Supabase PostgreSQL (O(1) search < 50ms),
    // falling back to the local knowledge/*.md library. No AI model is used.
    const knowledgeLocale = language === 'English' ? 'en' : 'vi';
    const knowledgeRecord = await getKnowledgeByIndicator(indicatorKey, indicatorValue, knowledgeLocale);

    const content = buildIndicatorKnowledgeFallback({
      fullName,
      indicatorName,
      indicatorValue,
      language,
      knowledgeRecord
    });

    if (!content) {
      return Response.json({
        content: language === 'English'
          ? 'No reference reading is available yet for this indicator.'
          : 'Chưa có lời giải tham khảo cho chỉ số này.',
        source: 'none'
      });
    }

    return Response.json({ content, source: 'knowledge' });
  } catch (error) {
    const limited = requestLimitResponse(error);
    if (limited) return limited;
    if (error instanceof Error && error.name === 'ZodError') {
      return new Response(JSON.stringify({ error: 'Invalid indicator request.' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' }
      });
    }
    console.error('Lazy indicator API error:', error);
    return new Response(JSON.stringify({ error: 'Internal server error' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
}
