import Link from 'next/link';
import { blogPosts } from '@/lib/blog/posts';
import styles from './blog.module.css';

export function BlogLinks({ locale, pillar }: { locale: string; pillar?: string }) {
  const posts = blogPosts.filter((post) => !pillar ||
    post.pillarPath === pillar || post.secondaryPillarPath === pillar).slice(0, 3);

  if (!posts.length) return null;

  return (
    <section className={styles.related}>
      <h2>{locale === 'vi' ? (pillar ? 'Bài viết liên quan' : 'Bài viết mới') :
        (pillar ? 'Related guides' : 'Latest guides')}</h2>
      <ul>
        {posts.map((post) => (
          <li key={post.slug}><Link href={'/en/blog/' + post.slug} lang="en">{post.title}</Link></li>
        ))}
      </ul>
      <Link href={locale === 'vi' ? '/blog' : '/en/blog'}>{locale === 'vi' ? 'Xem blog' : 'View blog'}</Link>
    </section>
  );
}
