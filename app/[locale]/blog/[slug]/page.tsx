import { readFile } from 'node:fs/promises';
import path from 'node:path';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound, permanentRedirect } from 'next/navigation';
import { setRequestLocale } from 'next-intl/server';
import PyraHeader from '@/components/sites/chani-com-6d20749d/shared/PyraHeader';
import { BlogCalculator } from '@/components/blog/BlogCalculator';
import { blogPosts, type BlogPost } from '@/lib/blog/posts';
import { safeArticleHtml } from '@/lib/blog/article-html.mjs';
import { localizedUrl } from '@/lib/seo/metadata';
import styles from '@/components/blog/blog.module.css';

type Props = { params: Promise<{ locale: string; slug: string }> };

export function generateStaticParams() {
  return blogPosts.flatMap(({ slug }) => [{ locale: 'en', slug }, { locale: 'vi', slug }]);
}

export const dynamicParams = false;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const entry = blogPosts.find((post) => post.slug === slug);
  if (!entry) notFound();
  const url = localizedUrl('en', '/blog/' + slug);
  const { title, metaDescription: description, publishedAt, updatedAt } = entry;
  return {
    title, description,
    alternates: { canonical: url },
    openGraph: { type: 'article', title, description, url, publishedTime: publishedAt, modifiedTime: updatedAt },
    twitter: { card: 'summary', title, description },
  };
}

export default async function BlogArticle({ params }: Props) {
  const { locale, slug } = await params;
  if (!blogPosts.some((post) => post.slug === slug)) notFound();
  if (locale !== 'en') permanentRedirect('/en/blog/' + slug);
  setRequestLocale(locale);

  const post: BlogPost = JSON.parse(await readFile(path.join(process.cwd(), 'data', 'blog', slug + '.json'), 'utf8'));
  const url = localizedUrl('en', '/blog/' + slug);
  const schema = [
    { '@context': 'https://schema.org', '@type': 'Article', headline: post.title, description: post.metaDescription,
      datePublished: post.publishedAt, dateModified: post.updatedAt, mainEntityOfPage: url, inLanguage: 'en',
      author: { '@type': 'Organization', name: 'Numelyra', url: localizedUrl('en', '') },
      publisher: { '@type': 'Organization', name: 'Numelyra' } },
    { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Blog', item: localizedUrl('en', '/blog') },
      { '@type': 'ListItem', position: 2, name: post.title, item: url },
    ] },
    { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: post.faqs.map(({ question, answer }) => ({
      '@type': 'Question', name: question, acceptedAnswer: { '@type': 'Answer', text: answer },
    })) },
  ];

  return (
    <>
      <PyraHeader />
      <main className={styles.page + ' ' + styles.article}>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, '\\u003c') }} />
        <Link href="/en/blog">← Blog</Link>
        <h1>{post.title}</h1>
        <p><time dateTime={post.publishedAt}>{post.publishedAt.slice(0, 10)}</time> · {post.readingTimeMinutes} min read</p>
        <p><strong>{post.quickAnswer}</strong></p>
        <BlogCalculator widget={post.calculatorWidget} href={'/en' + post.pillarPath} cta={post.cta} />
        {!!post.keyTakeaways.length && <ul>{post.keyTakeaways.map((item, index) => <li key={index}>{item}</li>)}</ul>}
        {post.sections.map((section, index) => (
          <section key={index}>
            <h2>{section.heading}</h2>
            <div dangerouslySetInnerHTML={{ __html: safeArticleHtml(section.html) }} />
          </section>
        ))}
        <h2>Frequently asked questions</h2>
        {post.faqs.map(({ question, answer }, index) => <details key={index}><summary>{question}</summary><p>{answer}</p></details>)}
      </main>
    </>
  );
}
