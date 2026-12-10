import type { Metadata } from 'next';
import { setRequestLocale } from 'next-intl/server';
import PyraHeader from '@/components/sites/chani-com-6d20749d/shared/PyraHeader';
import { BlogDirectory } from '@/components/blog/BlogDirectory';
import { blogPosts } from '@/lib/blog/posts';
import { TOPIC_CLUSTERS } from '@/scripts/lib/categories.mjs';
import { localizedUrl } from '@/lib/seo/metadata';
import styles from '@/components/blog/blog.module.css';

type Props = { params: Promise<{ locale: string }> };

export function generateStaticParams() {
  return [{ locale: 'vi' }, { locale: 'en' }];
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const title = locale === 'vi' ? 'Blog tâm linh Numelyra' : 'Numelyra Spirituality Blog';
  const description = locale === 'vi' ? 'Bài viết về thần số học và khám phá bản thân.' :
    'Explore numerology and self-reflection with practical guides from Numelyra.';
  const url = localizedUrl(locale, '/blog');

  return {
    title, description,
    alternates: { canonical: url, languages: {
      vi: localizedUrl('vi', '/blog'), en: localizedUrl('en', '/blog'),
    } },
    openGraph: { title, description, url },
    twitter: { card: 'summary', title, description },
  };
}

export default async function BlogPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const vi = locale === 'vi';
  const topics = Object.values(TOPIC_CLUSTERS).map(({ id, label, labelVi }) => ({
    id, label: vi ? labelVi : label,
  }));

  return (
    <>
      <PyraHeader />
      <main className={styles.page}>
        <h1>{vi ? 'Blog tâm linh' : 'Spirituality Blog'}</h1>
        <p>{vi ? 'Khám phá thần số học và các bài hướng dẫn bằng tiếng Anh.' :
          'Numerology guides, worked examples and tools for self-reflection.'}</p>
        <BlogDirectory posts={blogPosts} topics={topics} vi={vi} />
      </main>
    </>
  );
}
