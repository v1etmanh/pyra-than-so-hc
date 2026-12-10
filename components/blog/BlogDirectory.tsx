'use client';

import { useState } from 'react';
import Link from 'next/link';
import type { BlogEntry } from '@/lib/blog/posts';
import styles from './blog.module.css';

export function BlogDirectory({ posts, topics, vi }: {
  posts: readonly BlogEntry[];
  topics: { id: string; label: string }[];
  vi: boolean;
}) {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('');
  const visible = posts.filter((post) =>
    (!category || post.category === category) &&
    [post.title, post.excerpt].some((value) => value.toLowerCase().includes(query.trim().toLowerCase())));

  return (
    <>
      <div className={styles.filters}>
        <label>{vi ? 'Tìm bài viết' : 'Search guides'}
          <input type="search" value={query} onChange={(event) => setQuery(event.target.value)} />
        </label>
        <label>{vi ? 'Chuyên mục' : 'Topic'}
          <select value={category} onChange={(event) => setCategory(event.target.value)}>
            <option value="">{vi ? 'Tất cả' : 'All topics'}</option>
            {topics.map(({ id, label }) => <option key={id} value={id}>{label}</option>)}
          </select>
        </label>
      </div>
      {!visible.length && <p role="status">{vi ? 'Chưa có bài viết phù hợp.' : 'No matching guides.'}</p>}
      <div className={styles.grid} lang="en">
        {visible.map((post) => (
          <article className={styles.card} key={post.slug}>
            <small>{post.categoryLabel} · {post.readingTimeMinutes} min read</small>
            <h2><Link href={'/en/blog/' + post.slug}>{post.title}</Link></h2>
            <p>{post.excerpt}</p>
          </article>
        ))}
      </div>
    </>
  );
}
