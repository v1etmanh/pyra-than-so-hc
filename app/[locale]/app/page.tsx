import type { Metadata } from 'next';
import { AppPromoPage } from '@/components/AppPromo/AppPromoPage';
import { buildPageMetadata } from '@/lib/seo/metadata';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  return buildPageMetadata(locale, '/app');
}

export default async function AppRoute({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  return <AppPromoPage locale={locale} />;
}
